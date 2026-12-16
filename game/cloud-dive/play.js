import { sky, local, box, dot, line, path, poly, glow, star, trail, rng, mod } from '../mini/art.js';

function cloud(c,x,y,s,fill) {
  local(c,x,y,s);
  path(c,'M-89 8 Q-72 -8 -57 -4 Q-40 -37 -17 -18 C-6 -54 43 -40 48 -17 Q66 -23 74 -7 L110 7 Q55 13 -89 8Z',fill);
  c.restore();
}
function canyon(c,scroll,w=480) {
  sky(c,'#5b61b2','#f69579','#ffe1a0','#f68868');
  glow(c,338,154,189,'#fffba4ce');
  dot(c,338,154,58,'#ffefb5');
  for (let i=0;i<14;i++) {
    const y=139+9*i;
    line(c,'#ffbb8359',1+i*.1,265,y,402,y);
  }
  for (let j=0;j<8;j++) {
    const x = mod(j*187-scroll*.09, w+220)-100;
    cloud(c,x,61+mod(j*79,190),.42+j%4*.18,'#ffe8c06b');
  }
  for(let layer=0;layer<3;layer++) {
    const r=rng(71+layer);
    const fill=['#c76f80','#a15172','#5a3d6a'][layer],shade=['#eb8f88','#c96674','#8b4a6b'][layer];
    for(let i=0;i<11;i++) {
      const x=mod(i*92-scroll*(.14+layer*.1),1012)-142;
      const y=205+layer*67+r()*102;
      poly(c,fill,[x-107,487,x-58,y+97,x-18,y+33,x,y,x+33,y+8,x+53,y+66,x+140,490]);
      poly(c,shade,[x-24,y+44,x,y,x+33,y+8,x+23,y+28,x-2,y+50,x-61,y+138]);
      poly(c,fill,[x-43,y+67,x-14,y+32,x+8,y+19,x-19,y+84]);
    }
  }
  for(let j=0;j<4;j++) cloud(c,mod(j*318-scroll*.32,w+265)-110,301+j*43,1.48,'#ffe8cd80');
  const r=rng(259);
  for(let i=0;i<27;i++) {
    const x=mod(r()*(w+70)-scroll*.71,w+70)-60, y=r()*470;
    line(c,'#fffad780',.75+r(),x,y,x+r()*40,y);
  }
}
function pillar(c,x,y,top,s=1) {
  local(c,x,y,s,0,top?-s:s);
  poly(c,'#4a304f',[-20,525,-18,69,-26,33,-21,3,5,0,26,4,21,62,26,526]);
  poly(c,'#794063',[-20,525,-18,69,-26,33,-21,3,-3,0,-8,63,0,137,-11,191,-6,525]);
  poly(c,'#bd585e',[-26,33,-21,3,18,2,-12,23,-18,77,-19,40]);
  for(let i=0;i<8;i++) {
    const y=i*74;
    poly(c,'#391f44',[20,y+68,11,y+49,16,y+21,5,y+55,19,y+97]);
  }
  box(c,-25,-1,50,7,2,'#ffbe66');
  box(c,-23,8,46,4,1,'#f48a54');
  for(let j=-2;j<=2;j++) {
    line(c,'#572a56',4,j*9,0,j*9+5,6);
  }
  c.restore();
}
function plane(c,x,y,s,a) {
  local(c,x,y,s,a);
  poly(c,'#ffc147',[-52,-27,58,0,-21,19,-17,5],'#9f482b',1.8);
  poly(c,'#df4d3b',[-43,-20,58,0,-18,7]);
  poly(c,'#ffda82',[-21,19,-14,0,58,0]);
  poly(c,'#fd7948',[-34,28,-14,0,58,0],'#ad4537',1.5);
  poly(c,'#fffcec',[-34,28,-5,-8,58,0],null);
  poly(c,'#fff4dc',[-52,-27,58,0,-5,-8]);
  poly(c,'#ff774c',[-24,16,18,-2,30,-1,-31,24]);
  poly(c,'#ff6745',[-52,-27,-35,-23,-24,-14,-39,-17]);
  line(c,'#fffffc',1,-34,28,58,0,-52,-27);
  c.restore();
}
function coin(c,x,y,s=1) {
  glow(c,x,y,20*s,'#fffa9a');
  star(c,x,y,10*s,'#fff8a4',5,0,.54);
  star(c,x,y,6*s,'#ffa52d',5,0,.5);
}

export function cover(c) {
  canyon(c,50,640);
  pillar(c,553,75,true,1.43); pillar(c,553,276,false,1.43);
  pillar(c,34,268,false,1.92); pillar(c,34,10,true,1.92);
  cloud(c,143,337,1.82,'#ffeac9'); cloud(c,470,360,1.46,'#febc97');
  for(let i=0;i<3;i++) {
    local(c,0,0,1,0,1);
    c.translate(0,i*15);
    path(c,'M-15 202 Q56 309 231 186',null,i===1?'#fffdee':'#fff8d3ac',i===1?6:3);
    c.restore();
  }
  plane(c,291,172,3.1,-.29);
  coin(c,480,180,2); coin(c,553,159,2.7); coin(c,623,175,1.6);
}

export function course(level) {
  const speed=[128,158,172,181,190,202][level], gap=[208,145,136,128,118,110][level];
  const heights=[244,184,288,216,302,174,268,194,272,167,255,296,206,290,204,254];
  const gates=Array.from({length:[4,7,9,10,12,14][level]},(_,i)=>({
    x:350+i*[252,223,218,222,225,232][level], base:level?heights[i]:[244,208,261,235][i],
    sway: level >= 2 && (i%2 || level>3) ? 8+level*3 : 0, phase: i*1.6
  }));
  return {gates,speed,gap};
}
export const center=(g,t)=>g.base+g.sway*Math.sin(t*1.65+g.phase);
export default function create(api,level) {
  const {gates,speed,gap}=course(level), px=107, tail=[];
  let y=237,vy=0,lift=false,progress=0,stars=0,t=0,started=false;
  function update(dt,time) {
    t=time;
    if (started || time>.76) {
      const v = lift?-197:174;
      vy += (v-vy)*dt*4.35;
      y += vy*dt;
    }
    if(!tail.length||time-tail[tail.length-1].t>.022) {
      tail.push({y,t}); if(tail.length>32)tail.shift();
    }
    if(y<8||y>472) {api.lose(y<8?'飞得太高了，提前松手滑翔。':'太低了，短按几次就能维持高度。');return;}
    const gate=gates[progress],dx=gate.x-speed*t-px,err=Math.abs(center(gate,t)-y);
    if (Math.abs(dx)<29 && err>gap/2-7) {
      api.fx(px,y,'#fff9ca',20);
      api.lose('飞过 '+progress+' / '+gates.length+' 道门。\n'+
        (y<center(gate,t)?'撞到上沿，进门前早点松手。':'撞到下沿，进门前早点抬头。'));
      return;
    }
    if (!gate.caught && Math.abs(dx)<16 && err<20) {
      gate.caught=true; stars++; api.note(950); api.fx(px+10,y,'#fff8a2');
    }
    if(dx < -31) {
      progress++; api.note(498+progress*25,'triangle');
      if(progress===gates.length) api.win('穿过全部石门，收下 '+stars+' 颗星。',progress*100+stars*75);
    }
  }
  function draw(c) {
    canyon(c,t*speed);
    for(const g of gates) {
      const x=g.x-t*speed, y=center(g,t);
      if (x < -60 || x > 540) continue;
      pillar(c,x,y-gap/2,true,.9); pillar(c,x,y+gap/2,false,.9);
      trail(c,'#fff8bd99',3,11,x,y-gap/2+9,x,y+gap/2-9);
      if(!g.caught && x>px-20) coin(c,x,y,1.4);
    }
    for(let i=1;i<tail.length;i++) {
      const a=tail[i-1], b=tail[i];
      line(c,'#fffbe5b8',.3+i*.09,px-11-(t-a.t)*speed,a.y,px-11-(t-b.t)*speed,b.y);
    }
    if(!tail.length) trail(c,'#fffadfc9',4,14,0,y+8,px-22,y+8);
    plane(c,px,y,.55,Math.atan2(vy,290));
  }
  function press(){lift=started=true;}
  function release(){lift=false;}
  return {
    goal:'飞过 '+gates.length+' 道石门', points:true,startOnly:true,
    tip:'按住上升，松开下降。短按保持高度，穿过门心的星星能加分。'+(level>=2?'注意移动的门。':''),
    buttons:[['ok','按住上升 · 松开滑翔']], keys:'按住空格升高 · 松开下降',
    down:press,up:release,cancel:release,key(k,on){if(k==='ok'||k==='up')on?press():release();},
    update,draw,stats:()=>['石门 '+progress+' / '+gates.length, '星星 '+stars]
  };
}
