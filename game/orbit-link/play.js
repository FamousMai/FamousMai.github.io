import { sky, sparks, dot, box, oval, local, arc, star, path, poly, trail, grad, glow, radial, TAU, dist } from '../mini/art.js';

function cosmos(c,w=480) {
  sky(c,'#151137','#112253','#37165d');
  glow(c,88,315,275,'#7549f56b'); glow(c,377,37,228,'#1accfc33');
  local(c,278,277,1,-.67,.28);glow(c,0,0,453,'#dca5ff3c');c.restore();
  sparks(c,953,210,'#c9e4ffb3',w);
}
const colors=[
  ['#fffad5','#ffa552','#eb5569','#7b284e'],
  ['#dffff1','#42e4e2','#1892d2','#284f97'],
  ['#fae6ff','#ce99ff','#7462f3','#4c2b99'],
  ['#cffedb','#71eda4','#259aa8','#275e78']
];
function planet(c,x,y,r,index,angle=0) {
  local(c,x,y,r/50,angle);
  const [hi,mid,lo,dark]=colors[index%4];
  glow(c,0,0,78,mid+'c5');
  if(index%2) oval(c,0,0,80,19,null,mid+'94',4);
  dot(c,0,0,50,radial(c,-25,-31,87,hi,mid,lo,dark),hi+'b0',1.4);
  c.save();c.clip();
  if(index%2) {
    for(let j=0;j<6;j++) {
      c.translate(0,14);
      path(c,'M-55 -63 Q-15 -47 52 -64',null,j%2?hi+'72':lo+'9e',j===3?8:4);
    }
  } else {
    for (const [a,b,s] of [[-22,-19,9],[31,15,13],[8,23,5],[-23,17,13],[5,-40,7],[12,-12,3]]) {
      oval(c,a,b+2,s,s*.82,hi+'77');oval(c,a,b,s,s*.82,dark+'64');
    }
  }
  c.restore();
  if(index%2) {
    path(c,'M-80 0 C-80 27 80 27 80 0',null,hi,5);
    path(c,'M-80 4 C-72 31 73 31 80 4',null,mid,2);
  }
  arc(c,0,0,48,3.26,4.9,hi,3);
  c.restore();
}
function probe(c,x,y,s,angle,t) {
  local(c,x,y,s,angle);
  const edge='#1b1c4d',len=18+Math.sin(t*20)*5;
  poly(c,'#3cd7ff',[-11,-6,-len-12,0,-11,6]);
  poly(c,'#e6ffff',[-11,-3,-len-6,0,-11,3]);
  for (const d of [-1,1]) {
    poly(c,'#ff7f50',[-12,0,-16,14*d,-3,10*d,5,0],edge,1.3);
  }
  box(c,-15,-6,7,12,2,'#9a90e1',edge,1.2);
  path(c,'M-11 -7 Q6 -14 21 0 Q6 14 -11 7Z',grad(c,-9,8,'#fff','#f6fcff','#9bafe4'),edge,1.5);
  dot(c,4,0,5.5,'#297ce3',edge,1.6); dot(c,3,-1,2.7,'#6cfaf8'); dot(c,2,-2,1.3,'#fff');
  c.restore();
}
export function cover(c) {
  cosmos(c,640);
  planet(c,127,330,124,0,.3);
  planet(c,497,88,76,1,-.35);
  planet(c,616,329,52,2,.15);
  planet(c,69,42,25,3,-.29);
  arc(c,127,330,191,3.3,6.4,'#ffc773a3',4);
  arc(c,497,88,128,0,TAU,'#66edff88',3);
  trail(c,'#ffe7a8ce',8,17,125,275,486,89);
  glow(c,253,179,125,'#86ccff91');
  probe(c,293,174,3.9,-.5,0);
  for(const [x,y,r]of [[101,150,12],[382,309,15],[280,40,13],[576,222,14]])star(c,x,y,r,'#ffffed');
}

const route=[[116,335],[350,125],[336,351],[129,211],[338,102],[199,357],[105,116],[359,248],[147,340]];
export function transfer(level,i,t) {
  const [x,y]=route[i+1];
  const sway=[0,0,20,23,26,30][level],a=t*1.3+i;
  return {x:x+sway*Math.cos(a),y:y+sway*Math.sin(a),radius:[61,44,42,40,38,36][level]};
}
export const angularSpeed=[1.04,1.52,1.64,1.73,1.88,1.99];
export const velocity=356, radius=69;
export default function create(api,level) {
  const speed=angularSpeed[level],need=[3,4,5,6,7,8][level],crumbs=[];
  let [x,y]=route[0],angle=-3.51,dir=1,flight,t=0,count=0,wait=0;
  function current() {
    if(flight) return flight;
    return {x:x+radius*Math.cos(angle),y:y+radius*Math.sin(angle),a:angle+dir*Math.PI/2};
  }
  function launch() {
    if(flight || wait>0)return;
    flight=current();
    api.note(420,'triangle',.23);api.note(790,'sine',.2,.05);
  }
  function update(dt,time) {
    t=time; wait-=dt;
    if (!flight) angle+=dt*speed*dir;
    else {
      const p=flight, g=transfer(level,count,t);
      p.x+=Math.cos(p.a)*velocity*dt; p.y+=Math.sin(p.a)*velocity*dt;
      if(dist(p.x,p.y,g.x,g.y)<=g.radius) {
        angle=Math.atan2(p.y-g.y,p.x-g.x); x=g.x; y=g.y; count++;
        flight=null; wait=.16;
        dir=level && count%2 ? -1 : 1;
        api.note(783);api.note(1047,'sine',.23,.09);api.fx(p.x,p.y,'#a7fef9',18);
        crumbs.length=0;
        if(count===need)api.win('连续完成 '+count+' 次转移。');
      } else if(p.x<0||p.y<0||p.x>480||p.y>480) {
        api.fx(p.x,p.y);
        api.lose('第 '+(count+1)+' 次转移错过了。\n'+(level>=2?'目标也在移动，瞄准它的前方。':'等虚线指向外圈再点，飞船会直线飞行。'));
      }
    }
    const p=current();
    if(!crumbs.length||t-crumbs.at(-1).t>.023){crumbs.push({...p,t}); if(crumbs.length>19)crumbs.shift();}
  }
  function draw(c) {
    cosmos(c);
    dot(c,x,y,radius,null,'#b8b4ff71',2);
    planet(c,x,y,35,count,-.42);
    const p=current(),g=count<need?transfer(level,count,t):null;
    if(g) {
      glow(c,g.x,g.y,g.radius*1.8,'#6fffe974');
      dot(c,g.x,g.y,g.radius,'#63ffdb15','#8efadb',2);
      for(let k=0;k<3;k++) {
        const a=t+k*TAU/3;
        arc(c,g.x,g.y,g.radius+5,a,a+.72,'#e3fff7',3);
      }
      planet(c,g.x,g.y,g.radius*.55,count+1,-.42);
    }
    for(let j=0;j<crumbs.length;j++) {
      const q=crumbs[j]; dot(c,q.x,q.y,1+j/6,'#90ddff85');
    }
    if (!flight && g) {
      const dx=Math.cos(p.a),dy=Math.sin(p.a);
      const aim=(g.x-p.x)*dx+(g.y-p.y)*dy;
      const inLine=aim>0 && dist(g.x,g.y,p.x+dx*aim,p.y+dy*aim)<g.radius;
      const length=level<2?540:194;
      trail(c,level===0&&inLine?'#94ff8c':'#fff4c7c7',4,12,p.x,p.y,p.x+dx*length,p.y+dy*length);
      if(level===0&&inLine)dot(c,g.x,g.y,g.radius+1,null,'#baff86',5);
    }
    probe(c,p.x,p.y,.97,p.a,t);
  }
  return {
    goal:'连续转移 '+need+' 次', startOnly:true,
    tip:level>=2?'轻点脱离轨道，飞船会沿虚线直飞。目标在移动，要瞄准前方。':
      level?'轻点沿切线飞出，进入薄荷色外圈。每到一站，绕行方向都会反转。':'等虚线对准下一颗星、变成绿色时点一下。错过可以等下一圈。',
    keys:'空格脱离轨道',buttons:[['ok','脱离轨道']],down:launch,key(k,on){if(on&&k==='ok')launch();},
    stats:()=>['抵达 '+count+' / '+need, flight?'转移中':dir>0?'顺时针 ↻':'逆时针 ↺'],
    draw,update
  };
}
