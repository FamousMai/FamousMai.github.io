import { sky, grad, box, oval, line, poly, dot, path, local, sparks, rng, star, clamp, mod, label } from '../mini/art.js';

function pine(c,x,y,s) {
  local(c,x,y,s);
  oval(c,12,4,34,9,'#5b8ed85e');
  box(c,-4,-32,8,34,2,'#624261');
  for(let i=0;i<3;i++) {
    const a=28-i*5,Y=-13-i*18;
    poly(c,['#1c5167','#127077','#419583'][i],[-a,Y,0,Y-42,a,Y,3,Y+4]);
    poly(c,'#eaffff',[-a+2,Y-3,0,Y-42,a-2,Y-3,3,Y-12,-3,Y-6,-9,Y-11]);
  }
  c.restore();
}
function slope(c,t,w=480) {
  sky(c,'#a5d7ff','#f3feff','#c2e7ff');
  const rand=rng(730);
  for(const d of [0,1]){
    local(c,d*w,0,d?-1:1,0,1);
    poly(c,'#95c7f1',[0,0,47,0,22,147,38,270,29,357,50,480,0,480]);
    for(let i=0;i<12;i++) {
      const x=rand()*38,y=mod(i*88-t+247*d,1056)-232;
      pine(c,x,y,.54+rand()*.42);
    }
    c.restore();
  }
  for(let i=0;i<51;i++){
    const x=rand()*w,y=mod(rand()*550-t,550)-35;
    line(c,'#6aa8e147',1.3,x,y,x+1,y+rand()*37);
  }
  for(let i=0;i<22;i++){
    const x=rand()*w,y=mod(rand()*510-t,510)-15;
    star(c,x,y,3+rand()*5,'#ffffffc8');
  }
}
function skier(c,x,y,s,angle) {
  local(c,x,y,s,angle);
  const ink='#153259';
  oval(c,5,7,25,23,'#355e974a');
  for(const d of [-1,1]) {
    local(c,d*9,0,1,-d*.035);
    box(c,-4.5,-24,9,64,5,'#ff623d',ink,1.8);
    line(c,'#fff4e1',2,-3,26,3,30);line(c,'#fff4e1',2,-3,21,3,25);
    box(c,-5,0,10,17,4,'#243359',ink,1);
    line(c,ink,2,d*10,0,d*22,-34);dot(c,d*20,-29,3,ink);
    c.restore();
  }
  path(c,'M-7 -8Q-4 -22 -11 -31L-4 -39Q-1 -31 12 -28L10 -8Z','#ea3941',ink,1.4);
  oval(c,0,0,15,19,'#f27037',ink,2.4);
  for(const d of [-1,1]){
    line(c,ink,12,d*13,0,d*21,4,d*24,-6);
    line(c,'#ff8c32',8,d*13,0,d*21,4,d*24,-6);
    dot(c,d*24,-6,6,ink);
  }
  dot(c,0,-5,19,grad(c,-26,8,'#ffe761','#ff8135','#f03737'),ink,2);
  path(c,'M-17 -6L-20 2Q0 14 20 2L17 -6Q0 -2 -17 -6Z','#39dafa',ink,2);
  line(c,'#d0ffff',3,-12,-1,-6,4);
  line(c,'#fff6bf',3,-10,-16,-6,-19);
  dot(c,0,-23,7,'#fff4db',ink,1.6);
  c.restore();
}
function flag(c,x,y,s,side,blue) {
  local(c,x,y,s*side,0,s);
  const tone=blue?'#146ce1':'#ff503f';
  line(c,'#5483bb54',4,-2,2,27,11);
  line(c,'#284772',5,0,0,0,-41);
  line(c,'#fafaff',2.3,0,0,0,-41);
  path(c,'M0 -40 Q11 -48 30 -33 L20 -28 L31 -22 Q18 -27 0 -20Z',tone);
  line(c,'#fff8df',2,6,-36,13,-34,6,-29);
  dot(c,0,0,6,tone,'white',2);
  c.restore();
}
export function cover(c) {
  sky(c,'#249eef','#aff3ff','#d8faff');
  dot(c,468,61,44,'#fff6bc');
  for(let i=0;i<6;i++) {
    const x=120*i-83, y=i%3*31;
    poly(c,'#648cce',[x-215,233,x,y,x+140,227]);
    poly(c,'#92baeb',[x-215,233,x,y,x-19,y+66,x-97,203]);
    poly(c,'#fff',[x-87,y+93,x,y,x+54,y+89,x+31,y+66,x+22,y+84,x-17,y+55]);
  }
  poly(c,'#d5f4ff',[0,136,640,89,640,360,0,360]);
  for(let i=0;i<4;i++)pine(c,42+100*i,166-i*5,1.45-i*.17);
  pine(c,616,173,1.6);
  path(c,'M-14 157Q272 126 284 224',null,'#9accf6',9);
  path(c,'M-18 180Q241 153 259 255',null,'#fff',19);
  flag(c,523,273,2.75,1,false);
  flag(c,86,286,2.6,-1,false);
  for(let i=0;i<15;i++)oval(c,120+mod(i*87,175),231+Math.sin(i)*37,24,20,'#fff9');
  skier(c,327,176,4.1,-.56);
  sparks(c,15,91,'#fff',640,360,3.1);
}

export function piste(level) {
  const speed=[151,186,202,219,236,249][level],interval=[1.39,1.18,1.07,1.01,.95,.88][level];
  const pattern=[237,132,303,363,204,113,281,201,339,240,113,290,369,224,111,285,359,202];
  const gates=Array.from({length:[5,9,11,13,15,18][level]},(_,i)=>({
    when:1.53+i*interval, center:level?pattern[i]:[233,127,161,317,344][i],
    width:[186,138,124,116,108,100][level], icy:level>=3 && (i===3||i===8||i===14)
  }));
  return {speed,interval,gates,lives:[1,1,1,1,1,0][level]};
}
export default function create(api,level) {
  const {speed,gates,lives,interval}=piste(level);
  const py=128,tracks=[],keys=new Set();
  let x=240,vx=0,t=0,touch=null,next=0,miss=0,perfect=0,ice=false,flash=-1;
  function update(dt,time) {
    t=time;
    const gate=gates[next];
    ice=gate.icy && gate.when-time<interval*.8;
    const direct=+keys.has('right')-keys.has('left');
    const aim=touch===null?direct*365:clamp((touch-x)*7,-365,365);
    vx+=(aim-vx)*dt*(ice?3.2:6.9);
    x=clamp(x+vx*dt,46,434);
    if(x===46||x===434)vx=0;
    if(!tracks.length||time-tracks.at(-1).t>.021){
      tracks.push({x,t}); if(tracks.length>48)tracks.shift();
    }
    if(time<gate.when)return;
    const diff=Math.abs(x-gate.center);
    next++;
    if(diff>gate.width/2-8){
      miss++;flash=t;
      api.note(174,'triangle',.24);
      if(miss>lives){api.lose('漏过 '+miss+' 道旗门。\n进门前松开方向键，给惯性留一点距离。');return;}
    } else {
      if(diff<gate.width*.17) {perfect++;api.fx(x,py,'#fff',14);api.note(969,'triangle');}
      api.note(600);
    }
    if(next===gates.length) api.win('通过 '+(next-miss)+' 道，正中 '+perfect+' 道。',(next-miss)*100+perfect*75);
  }
  function draw(c) {
    slope(c,speed*t);
    for(let i=0;i<gates.length;i++) {
      const g=gates[i],y=py+(g.when-t)*speed;
      if(y< -25 || y>560)continue;
      if(g.icy){
        box(c,37,y-speed*interval*.8,406,speed*interval*.8,14,'#71b5f460','#5aaefe',1.3);
        label(c,'冰面',240,y-37,15,'#3275bf');
      }
      const a=g.center-g.width/2,b=g.center+g.width/2;
      line(c,i%2?'#3188dc58':'#ff696676',5,a,y,b,y);
      flag(c,a,y,1,-1,i%2);flag(c,b,y,1,1,i%2);
      star(c,g.center,y,10,'#ffb62c',5,0,.54);
    }
    for(let i=1;i<tracks.length;i++) {
      const a=tracks[i-1],b=tracks[i];
      for(const d of [-8,8])line(c,'#76a8d4a8',3,a.x+d,py-(t-a.t)*speed,b.x+d,py-(t-b.t)*speed);
    }
    skier(c,x,py,.97,-vx*.00156);
    if(t-flash<.3)box(c,3,3,474,474,18,null,'#ff7f69',6);
  }
  return {
    goal:'穿过 '+gates.length+' 道旗门，'+(lives?'最多漏 '+lives+' 道':'一道也别漏'),points:true,startOnly:true,
    tip:'按住画面左右拖动，滑过两面旗之间。提早回正，正中星星加分。'+(level>2?'蓝色冰面更滑。':''),
    keys:'按住 ← → 控制转向',buttons:[['left','← 左转'],['right','右转 →']],
    down(x){touch=x;},move(x){touch=x;},up(){touch=null;},key(k,on){on?keys.add(k):keys.delete(k);},
    cancel(){keys.clear();touch=null;},update,draw,stats:()=>['旗门 '+next+' / '+gates.length,'漏旗 '+miss+' / '+lives]
  };
}
