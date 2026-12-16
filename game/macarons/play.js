import { sky, grad, local, box, dot, oval, line, path, poly, star, rng, label, mod, mix } from '../mini/art.js';
import { dirs } from '../mini/grid.js';

export const stacks = [
  ['0001','1110',''],
  ['1312','1013','2330','2200','',''],
  ['0131','3122','0044','2423','4031','',''],
  ['1032','0544','4205','3410','5531','2213','',''],
  ['1232','4505','4120','0015','3254','3314','',''],
  ['6642','5303','4451','6510','5312','2062','4013','','']
];
const limits=[7,18,20,22,21,26];
const palette=[
  ['#ffacbe','#ff587a','#a12857'], ['#8bfee3','#26c69d','#147765'],
  ['#fff39c','#ffbc38','#b55825'], ['#dfbaff','#a675ef','#65439d'],
  ['#9ee9ff','#52a6ff','#3861bc'], ['#eeb792','#b57053','#703a3e'], ['#e0ff7e','#9ad12f','#4f831e']
];
function mac(c,x,y,s,type,angle=0) {
  const [light,main,edge]=palette[type];
  local(c,x,y,s,angle);
  const ink='#682e47';
  oval(c,0,13,38,6,'#79344a30');
  box(c,-38,-5,76,20,11,grad(c,-5,16,main,edge),ink,1.6);
  box(c,-37,-4,74,11,5,'#fff7df',edge,1.4);
  for (let i=-3;i<=3;i++) oval(c,10*i,3,6,3,'#ffefd8');
  path(c,'M-39 0Q-42 -17 -17 -18L17 -18Q41 -17 39 0Z',grad(c,-19,1,light,main),edge,1.7);
  for(let i=-5;i<=5;i++) oval(c,i*6.6,-1,3.8,2.6,main);
  line(c,light,2.2,-25,-11,-17,-13);
  local(c,0,-7,.8);
  if(type==0) path(c,'M0 7Q-12 0 -7 -5Q-3 -8 0 -4Q4 -8 8 -5Q12 0 0 7Z',edge);
  if(type==1) poly(c,edge,[0,-7,8,0,0,7,-8,0]);
  if(type==2) star(c,0,0,8,edge,5,0,.55);
  if(type==3) dot(c,0,0,5,null,edge,3.5);
  if(type==4) line(c,edge,3,-8,4,0,-4,8,4);
  if(type==5) box(c,-6,-5,12,10,2,edge);
  if(type==6) { for(let i=-1;i<=1;i++)dot(c,i*6,0,2.5,edge); }
  c.restore();c.restore();
}
function bakery(c,w=480) {
  sky(c,'#ffaabc','#ffdfce','#ffcac8');
  for (let x=0;x<w;x+=42) box(c,x,0,21,480,0,'#fff4d939');
  const r=rng(31);
  for(let i=0;i<55;i++)star(c,r()*w,r()*460,3+r()*7,'#fffbd999');
}
function saucer(c,x,y,s) {
  local(c,x,y,s);
  oval(c,0,10,47,10,'#a4505838');
  oval(c,0,5,48,12,'#b67a95');
  oval(c,0,2,51,12,'#fff7f4','#904b72',1.5);
  oval(c,0,2,42,8,'#e6b4c7','#e8a73e',1.5);
  c.restore();
}
export function cover(c) {
  bakery(c,640);
  oval(c,304,307,295,66,'#fff6e7','#ffae6c',5);
  oval(c,304,309,254,50,'#ffe2cf','#d47771',4);
  for(const [x,y,n] of [[119,284,0],[326,295,1],[509,277,3]]) {
    saucer(c,x,y,2);
    mac(c,x,y-23,2.21,n); mac(c,x+2,y-86,2.2,n+1,.05);
    mac(c,x-3,y-149,2.21,n+2,-.04);
  }
  mac(c,318,59,2.32,0,-.23);
  for(let i=0;i<12;i++)star(c,51+i*101%553,23+i*145%327,6+i%3*4,'#fff9d2');
}

const full = pile => /^(.)\1{3}$/.test(pile);
export default function create(api,level) {
  let piles=stacks[level].slice(), pick=-1, cursor=-1, motion;
  const history=[],limit=limits[level], n=piles.length;
  const cols=n===9?5:n===3?3:Math.ceil(n/2), rows=Math.ceil(n/cols);
  const w=Math.min(140,452/cols),s=w/110;
  function loc(i) {
    const j=Math.floor(i/cols),count=Math.min(n-j*cols,cols);
    return [240+(i%cols-(count-1)/2)*w,240+(j-(rows-1)/2)*223+58*s];
  }
  const count=()=>piles.filter(full).length;
  function tap(i) {
    if(i<0||i>=n)return;
    motion=null;
    if(pick===i){pick=-1;return;}
    if(pick<0) {
      if(!piles[i]) {api.hint('先选一叠甜点');return;}
      pick=i; api.note(447); return;
    }
    const a=piles[pick],b=piles[i];
    if(b.length===4 || (b && b.at(-1)!==a.at(-1))) {
      pick=i;api.hint('只能放到空盘或同款上，已改选');return;
    }
    if(history.length>=limit){api.hint('步数用完，撤销一步或重玩');return;}
    history.push([...piles]);
    const num=Math.min(4-b.length,a.match(/(.)\1*$/)[0].length);
    piles[pick]=a.slice(0,-num);
    piles[i]+=a.slice(-num);
    motion={from:pick,to:i,num,p:0}; pick=-1;
    api.note(full(piles[i])?880:610,'triangle',.2);
    if(full(piles[i]))api.fx(...loc(i),'#fffdc9');
    if(count()===n-(level===0?1:2)) {
      motion=null;
      api.win('所有甜点都分装好了。',history.length);
    } else if(history.length>=limit) api.hint('步数用完，撤销一步或重玩',3);
  }
  function draw(c,t) {
    bakery(c);
    for(let i=0;i<n;i++) {
      const [x,y]=loc(i),list=piles[i];
      const active=i===pick,done=full(list),width=w-6;
      box(c,x-width/2,y-144*s,width,174*s,20,active?'#fffdebdf':done?'#d6ffda91':'#fff1e36b',
        cursor===i?'#77277c':active?'#e7547f':done?'#51a985':'#fff5dfb0',cursor===i||active?3:1.6);
      saucer(c,x,y,s);
      if(!list) label(c,'空盘',x,y-56*s,17,'#ab5571');
      for(let j=0;j<list.length;j++) {
        if(motion?.to===i && j>=list.length-motion.num)continue;
        const up=active&&j===list.length-1?12+Math.sin(t*5)*3:0;
        mac(c,x,y-(12+j*31)*s-up,s*1.06,list[j]);
      }
      if(done)star(c,x,y-132*s,11,'#ffa131',5,0,.6);
      label(c,String(i+1),x,y+21*s,14,'#864451');
    }
    if(motion) {
      const {from,to,num,p}=motion;
      const [x,y]=loc(from),[X,Y]=loc(to);
      for(let j=0;j<num;j++) {
        const a=piles[from].length+j,b=piles[to].length-num+j;
        mac(c,mix(x,X,p),mix(y-(12+a*31)*s,Y-(12+b*31)*s,p)-Math.sin(p*3.14)*34,s*1.06,piles[to].at(-1));
      }
    }
  }
  return {
    moves:true,goal:'每盘装满 4 个同款甜点',
    tip:'先点起点，再点空盘或同款。顶层相同的会一起移动，每盘最多 4 个。',
    keys:'数字键选盘 · Z 撤销',
    stats:()=>['装好 '+count()+' / '+(n-(level===0?1:2)),'剩 '+(limit-history.length)+' 步'],
    draw,update(dt){if(motion&&(motion.p+=dt*6.2)>=1)motion=null;},
    undo(){pick=-1;motion=null;if(history.length)piles=history.pop();},
    down(x,y) {
      cursor=-1;
      for(let i=0;i<n;i++) {
        const [X,Y]=loc(i);
        if(Math.abs(x-X)<w/2 && y>Y-155*s && y<Y+36*s) {tap(i);return;}
      }
      pick=-1;
    },
    key(k,on) {
      if(!on)return;
      if(Number(k)) {cursor=Number(k)-1;tap(cursor);}
      else if(k==='ok') tap(Math.max(0,cursor));
      else if(dirs[k])cursor=mod(Math.max(0,cursor)+dirs[k][0]+dirs[k][1]*cols,n);
    }
  };
}
