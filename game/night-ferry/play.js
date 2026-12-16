import { sky, local, box, poly, oval, dot, line, grad, rng, path, glow, star, label, arrow, trail, mix, mod, dist } from '../mini/art.js';
const colors=['#ff9c60','#58efe4','#f7df63','#f6a4fa'];
function buoy(c,x,y,r,k) {
  local(c,x,y,r/20);
  dot(c,0,0,20,colors[k],'#101d43',2);
  const ink='#172249';
  if(k===0)star(c,0,-1,14,ink,5,0,.55);
  if(k===1)dot(c,0,0,8,null,ink,5);
  if(k===2)poly(c,ink,[-12,9,0,-12,12,9]);
  if(k===3)poly(c,ink,[0,-13,12,0,0,13,-12,0]);
  c.restore();
}
function ship(c,x,y,s,k,angle) {
  local(c,x,y,s,angle);
  for(const d of [-1,1]) {
    path(c,'M0 10 Q'+(d*31)+' 8 '+(d*23)+' -42',null,'#c4fcffa8',3);
    line(c,'#b8eeff66',3,12*d,-20,d*19,-58);
  }
  path(c,'M-17 -19L-16 9Q-14 25 0 32Q14 25 16 9L17 -19Z','#e9f8ff','#192048',2);
  path(c,'M-14 -17L-13 8Q-10 23 0 28Q10 23 13 8L14 -17Z',colors[k]);
  box(c,-11,-17,22,17,3,'#fffddf','#25294c',1.8);
  box(c,-8,-14,16,6,2,'#32558b');
  dot(c,-5,-22,4,'#c55247','#1b1943',1.6);
  dot(c,5,-22,4,'#c55247','#1b1943',1.6);
  buoy(c,0,6,13,k);
  c.restore();
}
function sea(c,t,w=480) {
  sky(c,'#0a3864','#11749b','#193d79');
  const r=rng(941);
  for(let j=0;j<91;j++) {
    const x=r()*w, y=mod(r()*480+t*14,480);
    line(c,'#adf4ff30',1.6,x,y,x+5+r()*14,y);
  }
  for(const d of [0,w]) {
    for(let i=0;i<7;i++) {
      const y=63*i+6;
      oval(c,d,y,17+i%3*6,39,'#7be9f346');
      oval(c,d,y,13+i%3*6,35,'#1c2851');
      oval(c,d,y-4,11+i%3*6,25,'#3c5385');
      if(i%2) {glow(c,d,y,31,'#ffe67c85');dot(c,d,y,7,'#ffd877');}
    }
  }
}
function quay(c,x,y,s,k) {
  local(c,x,y,s);
  glow(c,0,30,56,colors[k]+'69');
  box(c,-46,14,92,67,5,'#0d2149');
  box(c,-42,12,84,70,4,'#965849');
  for(let j=0;j<6;j++)box(c,-42,12+j*12,84,10,2,j%2?'#e19f6f':'#eaba80');
  for(const d of [-1,1]) {
    box(c,34*d-6,-5,12,48,4,'#673646','#252048',1.5);
    dot(c,d*34,-4,8,colors[k],'#252048',2);
    glow(c,d*34,-4,22,colors[k]+'bf');
  }
  buoy(c,0,9,23,k);c.restore();
}
function sign(c,x,y,s,state,i) {
  local(c,x,y,s);
  glow(c,0,0,42,'#88ffc685');
  dot(c,0,3,27,'#111c45');
  dot(c,0,0,26,grad(c,-26,26,'#435481','#17274e'),'#a8ffe4',2.5);
  arrow(c,0,0,state?Math.PI*.28:Math.PI*.72,'#a8ffe4',1.22);
  dot(c,-23,-20,12,'#e5fff7','#163460',2);
  label(c,String(i+1),-23,-20,15,'#163460');
  c.restore();
}
export function cover(c) {
  sea(c,.1,640);
  line(c,'#0c2e5d',38,291,-10,291,140,111,283);
  line(c,'#9dffe8b9',5,292,-12,292,140,111,283);
  trail(c,'#deedff77',6,20,291,140,521,280);
  quay(c,111,278,1.68,0);quay(c,524,278,1.68,1);
  sign(c,290,137,1.48,false,0);
  ship(c,184,170,2.9,0,.68);ship(c,455,119,3.1,1,-.69);
  for(const [x,y] of [[74,82],[363,224],[562,56],[340,314]])star(c,x,y,10,'#d0ffff');
}

export function schedule(level,seed=0) {
  const count=[4,7,8,10,11,13][level],spacing=[2.13,1.9,1.68,1.48,1.31,1.12][level];
  const pattern=level===0?[0,1,1,0]:[0,3,1,2,3,0,2,1,0,3,2,1,0];
  const rand=rng(seed);
  const ships=Array.from({length:count},(_,i)=>({
    dest:level<2?pattern[i]:mod(pattern[i]+(level%4),4),
    start:i*spacing + (i && level>2?rand()*.22:0)
  }));
  return {ships, speed:[86,91,101,108,116,121][level],allowed:[1,1,1,1,1,0][level]};
}

export default function create(api,level) {
  const {ships,speed,allowed}=schedule(level,api.seed);
  const switches=level?[[240,137],[123,275],[357,275]]:[[240,206]];
  const ports=level?[66,180,300,414]:[114,366];
  const active=[0,0,0],end=403;
  let t=0,bad=0,good=0;
  function toggle(i) {
    if(!switches[i])return;
    active[i]=1-active[i];api.note(active[i]?628:473,'triangle',.2);
  }
  function update(dt,time) {
    t=time;
    for(const b of ships) {
      if(b.done)continue;
      const y=Math.max(b===ships[0]?53:-50,(t-b.start)*speed-24);
      if(y>=switches[0][1] && b.branch===undefined) {
        b.branch=active[0];
        if(!level)b.port=b.branch;
      }
      if(level && y>=275 && b.port===undefined)b.port=b.branch*2+active[b.branch+1];
      if(y<end)continue;
      b.done=true;
      if(b.port===b.dest) {
        good++;api.fx(ports[b.port],end,colors[b.dest]);api.note(680);api.note(940,'sine',.16,.055);
      } else {
        bad++;api.note(172,'triangle',.3);
        if(bad>allowed) {api.lose('送错了 '+bad+' 艘。\n船头到达路口前切换，先看船上的图案。');return;}
        api.hint('走错港口了',.7);
      }
      if(good+bad===ships.length){api.win('正确引导 '+good+' 艘船归港。',good*100);return;}
    }
  }
  function draw(c) {
    sea(c,t);
    function lane(x,y,X,Y,on) {
      line(c,'#072d568a',27,x,y,X,Y);
      if(on)line(c,'#80fbd4bd',4,x,y,X,Y);
      else trail(c,'#c6eeff9e',4,12,x,y,X,Y);
      arrow(c,mix(x,X,.55),mix(y,Y,.55),Math.atan2(Y-y,X-x),on?'#b2ffdb':'#c4e2fbb5',.76);
    }
    line(c,'#08204c6e',23,240,0,...switches[0]);
    trail(c,'#c8fffa7e',4,14,240,0,...switches[0]);
    if(level)for(let j=0;j<2;j++)lane(...switches[0],...switches[j+1],active[0]===j);
    ports.forEach((x,i)=>{
      const idx=level?1+Math.floor(i/2):0;
      lane(...switches[idx],x,end,active[idx]===i%2);
      quay(c,x,end,1,i);
    });
    switches.forEach(([x,y],i)=>sign(c,x,y,1,active[i],i));
    for(const b of ships) {
      const y=Math.max(b===ships[0]?53:-50,(t-b.start)*speed-24);
      if (y< -30 || b.done)continue;
      let from=[240,-24],to=switches[0];
      if(b.branch!==undefined) {
        from=to;
        to=level?switches[1+b.branch]:[ports[b.port],end];
      }
      if(level && b.port!==undefined){from=to;to=[ports[b.port],end];}
      const x=mix(from[0],to[0],(y-from[1])/(to[1]-from[1]));
      ship(c,x,y,1.13,b.dest,-Math.atan2(to[0]-from[0],to[1]-from[1]));
    }
  }
  return {
    goal:'送 '+ships.length+' 艘船进港，'+(allowed?'最多错 1 艘':'不能送错'),
    tip:level?'点圆形航标切换方向。先分左右，再选下游码头，让船和码头的图案相同。':'点圆形航标改变方向。星星向左，圆圈向右，在船到达路口前切换。',
    keys:level?'数字键 1、2、3 切换航标':'数字键 1 或空格切换',startOnly:true,points:true,
    buttons:level?switches.map((v,i)=>[String(i+1),['1 上游','2 左下','3 右下'][i]]):[['1','切换航标']],
    down(x,y){const i=switches.findIndex(p=>dist(x,y,...p)<65);toggle(level?i:0);},
    key(k,on){if(on)toggle(k==='ok'?0:Number(k)-1);},update,draw,
    stats:()=>['进港 '+(good+bad)+' / '+ships.length,'送错 '+bad+' / '+allowed]
  };
}
