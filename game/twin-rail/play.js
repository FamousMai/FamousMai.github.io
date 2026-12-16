import { local, sky, poly, line, oval, dot, grad, glow, box, star, path, trail, rng, sparks, mix, mod } from '../mini/art.js';

function tunnel(c,scroll,w=480) {
  sky(c,'#10153a','#144769','#16143a');
  const r=rng(501);
  for(let j=0;j<35;j++){
    const x=mod(j*34-scroll*.14,1190)-235,h=12+r()*154;
    poly(c,'#4affdb10',[x,0,x+47,0,x+156,h+68,x+99,h+28]);
    line(c,'#55fbe626',3,x+5,0,x+106,h+43);
  }
  for(let i=0;i<16;i++){
    const x=mod(i*87-scroll*.26,1392)-254,y=189+r()*182;
    poly(c,'#0d2244',[x-121,425,x,y,x+112,420]);
    poly(c,'#36708f55',[x-121,425,x,y,x-16,y+70]);
  }
  sparks(c,313,85,'#d1f8ff8f',w,435,1.3);
}
function rail(c,y,sign,offset,w=480) {
  local(c,0,y,1,0,sign);
  box(c,0,0,w,82,0,grad(c,0,82,'#60fff8','#17869e','#094971','#071636'));
  for(let i=0;i<17;i++){
    const x=mod(i*48-offset,816)-60;
    poly(c,'#07284e',[x,20,x+34,20,x+49,58,x+17,58]);
    line(c,'#1c5695',4,x+11,27,x+22,51);
    line(c,'#99ffff',3,x,9,x+15,9);
  }
  line(c,'#eeffff',5,0,1,w,1);c.restore();
}
function crystal(c,x,y,sign,s) {
  local(c,x,y,s,0,s*sign);
  glow(c,0,-57,64,'#fd267380');
  for(const d of [1,-1,0]){
    local(c,d*13,0,d?.56:1,d*.18);
    poly(c,'#ff428a',[-22,0,-16,-48,0,-107,18,-41,22,0],'#ffbacc',2);
    poly(c,'#ffd47d',[-16,-48,0,-107,5,-46]);
    poly(c,'#ff8ca2',[-22,0,-16,-48,5,-46,-16,-6]);
    poly(c,'#ad226d',[1,0,5,-46,18,-41,22,0]);c.restore();
  }
  box(c,-28,-5,56,6,3,'#ffcebe');
  c.restore();
}
function runner(c,x,y,s,angle,t) {
  local(c,x,y,s,angle);
  const ink='#141536';
  for(const d of [-1,1]) {
    const a=d*Math.sin(t*18)*8;
    line(c,ink,8,-5,4,a,14,d*10+a,22);
    line(c,d<0?'#6679d6':'#d9f3ff',5,-5,4,a,14,d*10+a,22);
    line(c,'#55ffdd',5,d*10+a-3,22,d*10+a+4,22);
  }
  path(c,'M-2 -11Q-12 -18 -27 -13T-55 -20Q-36 2 -19 -4L-4 -2Z','#f6e45a');
  box(c,-16,-12,25,23,7,grad(c,-11,10,'#effdff','#91a8f3'),ink,2);
  dot(c,-4,1,5,'#4d5cb6');
  line(c,'#081e4c',8,-5,-3,-18,3,-23,0);
  line(c,'#a0edff',4,-5,-3,-18,3,-23,0);
  box(c,-12,-34,35,26,10,'#e5fbff',ink,2);
  box(c,-2,-30,27,17,7,'#11224c');
  for(const d of [8,17])box(c,d,-26,3,9,2,'#7cfff9');
  dot(c,-7,-20,5,'#5a74c7',ink,1.5);
  line(c,'#a4ecff',2,-9,-27,-16,-35);dot(c,-17,-36,3,'#fff587');
  c.restore();
}
function ring(c,x,y,s) {
  local(c,x,y,s);
  glow(c,0,0,100,'#ffad3c66');
  oval(c,0,0,23,81,null,'#ffc245',7);
  oval(c,0,0,22,80,null,'#fff7b3',2);
  star(c,0,-81,11,'#fff');star(c,0,81,11,'#fff');c.restore();
}
export function cover(c) {
  tunnel(c,312,640);
  rail(c,36,-1,32,640);rail(c,312,1,51,640);
  crystal(c,482,310,1,1.64);crystal(c,156,37,-1,1.1);
  ring(c,591,160,1.07);
  for(let i=0;i<5;i++)line(c,i%2?'#6bd8ff':'#75fffc',3+i,3,286+i*9,208,163+i*15);
  glow(c,284,165,148,'#87fff673');
  runner(c,293,171,3.77,-.36,.11);
  star(c,426,75,12,'#d3ffff');
}

const rhythms=['BTBTB','BTTBTBBTB','BTBMTTBBTM','TBTMBTTMBTBT','BTMTBBTMBBTTMB','TBBMTBTMBTBMTBBTM'];
export const flipTime=.46;
export function race(level) {
  const speed=[168,205,222,240,263,284][level],space=[1.41,1.04,.98,.94,.88,.82][level];
  const gates=Array.from(rhythms[level],(kind,i)=>({
    kind,when:1.61+i*space+((i%4===2 && level)?-.08:0)
  }));
  return {speed,gates};
}
export default function create(api,level) {
  const {speed,gates}=race(level);
  const px=97,tail=[];
  let t=0,y=377,top=false,flip=0,progress=0,changes=0,blocked=false;
  function swap() {
    if(flip)return;
    flip=.0001;changes++;api.note(top?452:660,'triangle',.2);
    api.fx(px,y,'#7ef9fd',5);
  }
  function update(dt,time) {
    t=time;
    if(flip) {
      flip=Math.min(1,flip+dt/flipTime);
      const d=(1-Math.cos(flip*Math.PI))*.5;
      y=top?mix(103,377,d):mix(377,103,d);
      if(flip>=1){top=!top;flip=0;}
    }
    if(!tail.length||t-tail.at(-1).t>.02) {
      tail.push({t,y}); if(tail.length>30)tail.shift();
    }
    const gate=gates[progress],dx=(gate.when-t)*speed;
    const near=Math.abs(dx);
    if(gate.kind==='M') {
      if(dx>0)return;
      if(Math.abs(y-240)>89) {api.lose('错过金环。\n金环中心对准底下黄色标记时翻转。');return;}
      api.fx(px,y,'#fff19c',20);api.note(1078);
    } else {
      const margin=near<12?124:Math.max(0,124-(near-12)*4.5);
      if(near<36 && (gate.kind==='B'?396-y:y-84)<margin) {
        blocked=true;api.fx(px,y,'#ff92ae',26);
        api.lose('第 '+(progress+1)+' 处碰到了晶石。\n看到同一侧连续出现晶石时，先别急着翻回去。');return;
      }
      if(dx> -37)return;
    }
    progress++; api.note(775,'sine',.09);
    if(progress===gates.length)api.win('穿出冰洞，翻转了 '+changes+' 次。',1500-10*changes);
  }
  function draw(c) {
    tunnel(c,t*speed);
    rail(c,77,-1,t*speed);rail(c,403,1,t*speed);
    for(const gate of gates) {
      const x=px+(gate.when-t)*speed;
      if(x< -60||x>550)continue;
      if(gate.kind==='M'){
        ring(c,x,240,1);
        const trigger=px+speed*flipTime/2;
        for(const yy of [82,399]) {
          star(c,trigger,yy,13,'#ffe56f',4);
          line(c,'#fff495',3,trigger,yy,trigger,yy+(yy<120?38:-38));
        }
        trail(c,'#ffdf7398',4,13,x,109,x,371);
      }else {
        const high=gate.kind==='T';
        crystal(c,x,high?80:400,high?-1:1,1);
      }
    }
    for(let i=1;i<tail.length;i++){
      const a=tail[i-1],b=tail[i];
      line(c,'#7bffff99',.2+i*.33,px-(t-a.t)*speed,a.y,px-(t-b.t)*speed,b.y);
    }
    local(c,px,y,1,0,top?-1:1);
    runner(c,0,0,1.01,flip?-Math.PI*flip:0,t);
    c.restore();
    if(blocked)glow(c,px,y,54,'#ff4685cb');
  }
  return {
    goal:'穿过 '+gates.length+' 处障碍',points:true,startOnly:true,
    tip:level<2?'点一下翻转重力，避开粉色晶石。翻转途中不能再翻，少翻几次分更高。':
      '点按换轨躲晶石。遇到金环，等它的虚线对准黄色刻度时点一下，从环中间穿过。',
    keys:'空格或 ↑ 翻转重力',buttons:[['ok','翻转重力']],
    down:swap,key(k,on){if(on&&(k==='ok'||k==='up'))swap();},draw,update,
    stats:()=>['通过 '+progress+' / '+gates.length,'翻转 '+changes+' 次']
  };
}
