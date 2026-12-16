import { sky, grad, local, box, dot, oval, line, path, arc, poly, glow, star, trail, rng, TAU, mix, mod } from '../mini/art.js';

function water(c,t=0) {
  sky(c,'#145c66','#1e9892','#62d2ae');
  const rand = rng(78);
  for (let i = 0; i < 56; i++) {
    const x = rand()*680-20, y = rand()*480, s = rand()*22;
    oval(c,x+3*Math.sin(t*.6+i),y,5+s,s*.2,'#bfffde23');
    if (i % 7 === 0) star(c,x,y,5,'#faffcdcc');
    if (i % 9 === 0) {
      local(c,x,y,.7+rand()*.4,i);
      oval(c,0,0,7,19,'#05364642');
      poly(c,'#05364642',[0,16,-9,27,7,27]);
      c.restore();
    }
  }
  for (let i = 0; i < 6; ++i) {
    local(c,rand()*640,rand()*480,1,.3,.42);
    arc(c,0,0,16+mod(t*9+i*12,52),i,i+4,'#abffef4d',2); c.restore();
  }
}
function pad(c,x,y,r,a=0,goal=false) {
  local(c,x,y,r/50,a);
  oval(c,2,10,52,49,'#073d4e66');
  for (let i=0;i<2;i++) {
    c.beginPath(); c.moveTo(1,0); c.arc(0,5-i*5,50,.46,TAU+.07);
    c.closePath(); c.fillStyle = i ? grad(c,-50,50,'#d3ff71','#7bd648','#48b353') : '#1c805b'; c.fill();
  }
  for (let j=0;j<7;j++) {
    const b = j*.78+.85;
    line(c,'#4ba9458a',2,0,0,Math.cos(b)*44,Math.sin(b)*44);
  }
  arc(c,0,0,47,3.65,5.6,'#e7ffa3',3);
  oval(c,-21,12,6,5,'#d0ffd9a6','#51ae78',1);
  dot(c,-22,10,2,'#fff');
  if (goal) {
    arc(c,0,0,41,.55,6.2,'#fffcc3',2.6);
    star(c,0,0,14,'#fdf084',5,0,.56); dot(c,-1,-3,2,'#fff');
  }
  c.restore();
}
function lotus(c,x,y,s) {
  local(c,x,y,s);
  oval(c,0,7,24,14,'#14565ea8');
  for (let j=0;j<2;j++) {
    for (let i=0;i<7;i++) {
      local(c,0,0,j?.68:1,TAU*(i+j*.5)/7);
      path(c,'M0 1 Q-21 -12 0 -30 Q21 -12 0 1',grad(c,-30,0,j?'#fff':'#ffdae5',j?'#ffa5b2':'#ef4886'));
      c.restore();
    }
  }
  dot(c,0,0,7,'#ffbe33','#fff58b',3);
  c.restore();
}
function frog(c,x,y,s,angle,jump,squish=0) {
  local(c,x,y,s*(1+squish*.15),angle,s*(1-squish*.18));
  const ink = '#11473c';
  for (const side of [-1,1]) {
    local(c,side*16,14,side,0,1);
    line(c,ink,11,0,-4,13,6,-1+jump*13,12+jump*17);
    line(c,'#72bc4e',7,0,-4,13,6,-1+jump*13,12+jump*17);
    const xx = jump*13, yy = 12+jump*17;
    for (let j=-1;j<2;j++) {
      line(c,'#f59134',3,xx,yy,xx+4+j*5,yy+7); dot(c,xx+4+j*5,yy+7,2.7,'#ffce65');
    }
    c.restore();
  }
  oval(c,0,7,22,23,grad(c,-12,30,'#9cf24a','#56be57'),ink,3);
  oval(c,0,13,17,14,'#feffbc');
  for (const d of [-1,1]) {
    local(c,d*16,4,d,0,1);
    line(c,ink,9,0,4,13+jump*8,10-jump*23);
    line(c,'#b8eb5d',5,0,4,13+jump*8,10-jump*23);
    for (let i=0;i<3;i++) dot(c,14+jump*8+i*3,5-jump*23+i*4,3.2,'#ffb449',ink,.9);
    c.restore();
  }
  path(c,'M-30 -6 Q-32 -15 -24 -18 C-26 -39 -6 -39 -3 -24 H3 C7 -39 27 -39 24 -18 Q33 -14 30 -4 Q27 11 0 11 Q-28 11 -30 -6Z',
    grad(c,-32,13,'#d9ff7d','#92e649','#73c53e'),ink,3);
  for (const d of [-1,1]) {
    dot(c,d*14,-23,8.5,'#fffdef',ink,1.5);
    dot(c,d*13,-24,5.5,ink); dot(c,d*13-1,-26,2,'white');
    oval(c,d*21,-5,5,3,'#ff9676');
    dot(c,d*3,-12,1.3,ink);
  }
  path(c,'M-10 -6Q0 4 10 -6',null,ink,2.2);
  c.restore();
}

export function cover(c) {
  water(c);
  pad(c,77,305,132,-.8); pad(c,510,55,112,1.5,true);
  pad(c,620,302,88,3.8); pad(c,83,31,68,.6); lotus(c,80,39,2.15);
  lotus(c,595,291,2.7); lotus(c,156,342,1.65);
  trail(c,'#e8ffd6ac',9,24,98,300,188,276,307,180,503,56);
  for (const [x,y,s] of [[165,224,8],[166,249,15],[210,292,10],[224,313,5],[122,175,6]]) {
    oval(c,x,y,s,s*1.7,'#94f9ff','#e1fffc',3,.65);
  }
  glow(c,300,179,205,'#eeffc4a1');
  oval(c,309,276,87,27,'#053d503d');
  frog(c,300,158,3.05,.49,1);
  for (let i=0;i<5;i++) star(c,[435,499,386,170,214][i],[157,241,38,119,56][i],i%2?13:9,'#fffdd9');
}

const launch = [240,380];
export function target(level,i,t) {
  const angle = [-.42,.34,-.2,.45,.14,-.38,.25,-.15,.42,-.3][i%10];
  const radius = [55,34,32,31,29,27][level];
  const center = level === 0 ? [186,257,221][i] : [233,169,278,195,255,177,264,226,189,261][i];
  const speed = [0,2.1,2.4,2.6,2.85,3.1][level] * (i%2===0?1:1.13);
  const d = center + [0,31,36,41,44,46][level] * Math.sin(t*speed+i*2.5);
  return {x:launch[0]+d*Math.sin(angle),y:launch[1]-d*Math.cos(angle),radius,d,angle};
}
export default function create(api,level) {
  const need = [3,5,6,7,8,9][level], speed = [225,273,296,316,337,352][level];
  let done=0, perfect=0, t=0, charge=0, holding=false, flight=0, slide=0, jumpTo, origin;
  const power = () => 45 + (1-Math.abs(1-mod(charge*speed/296,2))) * 296;
  function hold() {
    if (holding || flight || slide) return;
    charge=0; holding=true; api.note(240,'sine',.08);
  }
  function release() {
    if (!holding) return;
    holding=false;
    const {angle}=target(level,done,t), d=power();
    jumpTo = {x:240+Math.sin(angle)*d,y:380-Math.cos(angle)*d,angle,d};
    flight=.001;
    api.note(360,'triangle',.13); api.note(650,'sine',.18,.05);
  }
  function update(dt, time) {
    t=time;
    if (holding) charge+=dt;
    if (slide) {slide=Math.max(0,slide-dt*2.5); return;}
    if (!flight) return;
    flight=Math.min(1,flight+dt/.49);
    if (flight<1) return;
    const dest=target(level,done,t), miss=jumpTo.d-dest.d;
    if (Math.abs(miss)>dest.radius) {
      api.fx(jumpTo.x,jumpTo.y,'#c4ffff',28);
      api.lose('第 '+(done+1)+' 跳'+(miss>0?'跳远了，下次早点松手。':'力气小了，下次多蓄一会儿。')+
        (level?'\n荷叶还会漂半秒，留点提前量。':'\n白圈落进荷叶里再松手。'));
      return;
    }
    if (Math.abs(miss)<dest.radius*.38) {perfect++; api.note(990,'sine',.16,.07);}
    api.fx(dest.x,dest.y,'#e9ff9a'); api.note(740);
    origin=dest; done++; flight=0; charge=0; slide=1;
    if (done===need) api.win('连跳 '+need+' 片，正中叶心 '+perfect+' 次。',done*100+perfect*50);
  }
  function draw(c) {
    water(c,t);
    for (const [x,y,s,i] of [[10,98,52,.5],[460,34,62,2],[38,395,72,1],[474,342,54,4],[413,464,40,3]]) {
      pad(c,x,y,s,i); lotus(c,x-10,y-12,s/53);
    }
    const shift = slide*slide*(3-2*slide);
    const x=240+shift*((origin?.x||240)-240), y=380+shift*((origin?.y||380)-380);
    const dest=target(level,Math.min(done,need-1),t);
    pad(c,x,y,52,.9+done);
    let fx=x,fy=y,rot=dest.angle, jump=0;
    if (done<need) {
      const X=dest.x+x-240, Y=dest.y+y-380;
      oval(c,X,Y+4,dest.radius+10,dest.radius+7,null,'#c2fff596',2);
      pad(c,X,Y,dest.radius,-1+t*.07,true);
      trail(c,'#edfff3a6',4,14,x,y,X,Y);
      if (!flight && !slide) {
        const d=power(), px=240+Math.sin(rot)*d,py=380-Math.cos(rot)*d;
        if (holding) {
          line(c,'#fefcb0',4,x,y,px,py);
          dot(c,px,py,13,'#fffbd943','#fff',3);
          dot(c,px,py,3,'#fff');
        }
        box(c,102,441,276,18,9,'#09454fdb','#b9fed78c',1.5);
        const gx = 108 + (dest.d-45)/296*264;
        box(c,gx-dest.radius*.89,444,dest.radius*1.78,12,5,'#98ec6f');
        const ax=108+(d-45)/296*264;
        box(c,ax-4,438,8,24,3,'#fff9da','#164d50',2);
      }
      if (flight) {
        jump=Math.sin(flight*Math.PI);
        fx=mix(x,jumpTo.x,flight); fy=mix(y,jumpTo.y,flight);
        oval(c,fx,fy+7,20-jump*4,16,'#04465273');
        fy-=jump*52;
      }
    }
    frog(c,fx,fy,1.07+jump*.23,rot,jump,holding?(power()/340):0);
  }
  return {
    goal:'连跳 '+need+' 片荷叶', points:true,
    tip:level?'按住蓄力，松手跳。白圈是落点，预判荷叶半秒后的位置。':'按住画面蓄力，白圈落在荷叶上时松手。跳到星星上有加分。',
    keys:'按住空格蓄力 · 松开起跳',buttons:[['ok','按住蓄力 · 松开跳']],
    down:hold, up:release, cancel() {holding=false;charge=0;},
    key(k,on){ if(k==='ok') on?hold():release(); },update,draw,
    stats:()=>['落地 '+done+' / '+need, '正中叶心 '+perfect]
  };
}
