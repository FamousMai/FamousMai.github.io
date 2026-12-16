import { local, table, box, path, line, poly, oval, dot, star, grad, mix } from '../mini/art.js';
import { grid, dpad, dirs, swipe, directions, neighbor } from '../mini/grid.js';

export const rooms=[
  '..../Po.x/.##./....',
  '#..../.oox./.#.../.x.P./#....',
  'P...../#.#oxx/...o../#...../#....#/....#.',
  '....x./...P#./##xox./..#.../.o..o./.....#',
  '.....#P/#..ox../x....../....###/#.o.#../.##..o./..x....',
  '.o..x.#/......./.#..#x./.o.o.../..##.P./x#..#../x..o...'
];
function rice(c,x,y,s,angle=0) {
  local(c,x,y,s,angle);
  path(c,'M-24 4L-10 -17Q-1 -29 10 -17L25 5Q30 18 18 20L-18 20Q-30 18 -24 4Z',grad(c,-18,18,'#fff','#fff7da','#ffdfb5'),'#672e30',2.7);
  box(c,-9,2,18,18,2,'#263835');
  for(const d of [-1,1]){
    dot(c,11*d,-2,2.4,'#411d2b');oval(c,15*d,3,3,2,'#ff957f');
    line(c,'#e8d9be',1.6,d*4,-16,d*6,-14);
  }
  c.restore();
}
function carton(c,x,y,s,done=false) {
  local(c,x,y,s);
  box(c,-33,-24,66,59,8,done?'#217655':'#914433','#653336',2.6);
  box(c,-33,-32,66,58,8,done?'#66de8d':'#de523c','#8a3330',2);
  box(c,-29,-28,58,50,6,done?'#1d875e':'#6f2a35');
  rice(c,0,-3,.93);
  if(done){dot(c,23,-24,12,'#169255','#fff8cf',2);line(c,'white',3,17,-24,22,-19,29,-28);}
  c.restore();
}
function cat(c,x,y,s,face=1) {
  const ink='#643338';
  local(c,x,y,s*face,0,s);
  path(c,'M14 25Q38 28 32 4',null,ink,10);path(c,'M14 25Q38 28 32 4',null,'#ffaf48',6);
  oval(c,0,19,18,15,'#f89639',ink,2);
  for(const d of [-1,1])oval(c,12*d,29,7,5,'#fff7dd',ink,2);
  path(c,'M-26 -9L-24 -32L-10 -22Q-1 -25 10 -22L26 -32L26 -9Q37 19 0 20Q-36 19 -26 -9Z',grad(c,-22,14,'#ffd77a','#f59634'),ink,2.7);
  for(const d of [-1,1])poly(c,'#f1856a',[d*22,-25,d*22,-16,d*15,-20]);
  path(c,'M-25 6 Q-15 -1 0 2 Q21 -1 26 6 Q21 18 0 18 Q-21 18 -25 6Z','#fffce4');
  for(const d of [-1,1]){
    oval(c,d*11+2,-2,2.8,4.5,ink);oval(c,d*18,4,4,2,'#fc8763');
  }
  path(c,'M-5 7Q-2 11 1 6Q5 11 8 7',null,ink,1.9);
  oval(c,1,4,3,2,ink);
  path(c,'M-26 -18Q0 -13 26 -18L27 -11Q0 -6 -27 -11Z','#fffce5',ink,1.6);
  dot(c,1,-13,4,'#ff5940');
  line(c,'#cf3b35',7,-15,18,14,18); dot(c,1,20,4.5,'#ffe352',ink,1.2);
  c.restore();
}
function shelf(c,x,y,s) {
  local(c,x,y,s/80);
  box(c,-39,-30,78,72,6,'#603137');
  box(c,-39,-40,78,64,5,grad(c,-39,27,'#b86043','#914333'),'#773738',2);
  for (let j=-1;j<=1;j++) {
    box(c,-28,-13+j*16,56,9,2,'#622a32');
    line(c,'#da8451',2,-28,-2+j*16,28,-2+j*16);
  }
  c.restore();
}
export function cover(c) {
  table(c,'#ffcd7f','#d07946','#71312432');
  for(let i=0;i<6;i++)box(c,i*110-6,-44,108,112,[0,0,30,30],i%2?'#802c33':'#b33134');
  for(let i=0;i<5;i++)line(c,'#ffe4a8',5,i*110+13,39,i*110+86,39);
  oval(c,312,324,245,24,'#8a382f77');
  shelf(c,75,279,149); carton(c,503,232,3);
  for(let i=0;i<3;i++)line(c,'#fff8e4',6,36+i*16,114+i*25,159,114+i*25);
  local(c,268,166,4.23,.1);cat(c,0,0,1);c.restore();
  star(c,397,101,19,'#fffbd1');star(c,578,125,13,'#fffcd2');
}
export default function create(api,level) {
  const map=rooms[level].replaceAll('/',''),n=Math.sqrt(map.length),board=grid(n,n,444);
  const crates=Array.from(map.matchAll(/o/g),m=>m.index),history=[];
  let catPos=map.indexOf('P'),motion,face=1,origin,held,repeat=0;
  const wall=i=>i<0||map[i]==='#';
  const delivered=()=>crates.filter(i=>map[i]==='x').length;
  function walk(d,quiet=false) {
    if(!dirs[d])return;
    const to=neighbor(catPos,d,n);
    face=dirs[d][0]||face;
    if(wall(to))return;
    const idx=crates.indexOf(to),target=neighbor(to,d,n);
    if(idx>=0 && (wall(target)||crates.includes(target))) {
      if(!quiet) api.hint('后面没空位，绕到另一侧试试');
      return;
    }
    history.push({catPos,idx});
    motion={from:catPos,idx,p:0};
    catPos=to;
    if(idx===-1){api.note(228,'triangle',.06,0,.024);return;}
    crates[idx]=target;
    if(map[target]==='x') {
      api.fx(...board.at(target),'#fff5ad',11);api.note(822);
      if(delivered()===crates.length) {
        motion=null;api.win('所有饭团都送到了。',history.length);
      }
    } else {
      api.note(351,'triangle',.16);
      const blocked=directions.map(k=>wall(neighbor(target,k,n)));
      if((blocked[0]||blocked[2])&&(blocked[1]||blocked[3]))api.hint('卡在角落了，试试撤销');
    }
  }
  function undo() {
    held=null;motion=null;
    const h=history.pop();if(!h)return;
    if(h.idx>=0)crates[h.idx]=catPos;
    catPos=h.catPos;api.note(281);
  }
  function update(dt) {
    if(motion&&(motion.p+=dt*8.6)>=1)motion=null;
    if(held && (repeat-=dt)<0){repeat=.155;walk(held,true);}
  }
  function draw(c,t) {
    table(c,'#ffca88','#d68655','#863e292e');
    board.each((i,x,y,s)=>{
      const a=s/80;
      box(c,x-s*.49,y-s*.49,s*.98,s*.98,6,(i%n+Math.floor(i/n))%2?'#ffe0a6':'#ffebb5','#c6824a',1);
      if(map[i]==='#')shelf(c,x,y,s);
      if(map[i]==='x'){
        const r=s*.36;
        box(c,x-r,y-r,r*2,r*2,12*a,'#9cd68b','#247859',3*a);
        star(c,x,y,r*.8,'#278562',5,0,.55);
      }
    });
    function tween(from,to){
      const [x,y]=board.at(from),[X,Y]=board.at(to);
      return [mix(x,X,motion.p),mix(y,Y,motion.p)-Math.sin(motion.p*3.14)*4];
    }
    crates.forEach((i,k)=>carton(c,...(motion?.idx===k?tween(catPos,i):board.at(i)),board.size/80,map[i]==='x'));
    const [x,y]=motion?tween(motion.from,catPos):board.at(catPos);
    oval(c,x,y+board.size*.37,board.size*.4,board.size*.09,'#a8423545');
    cat(c,x,y+Math.sin(t*3)*1.1,board.size/82,face);
  }
  return {
    moves:true,goal:'把 '+crates.length+' 盒饭团推到星星上',
    tip:'滑动或用方向键移动小猫。一次只能推一盒，不能往回拉。卡住可以撤销。',
    keys:'方向键移动 · Z 撤销',buttons:dpad,undo,draw,update,
    down(x,y){origin=[x,y];},
    up(x,y){
      if(!origin)return;
      const [a,b]=origin,[X,Y]=board.at(catPos);
      walk(swipe(x-a,y-b)||swipe(x-X,y-Y)); origin=null;
    },
    key(k,on){if(!dirs[k])return;if(on){held=k;repeat=.34;walk(k);}else if(held===k)held=null;},
    cancel(){held=origin=null;},stats:()=>['送达 '+delivered()+' / '+crates.length, '移动 '+history.length+' 步']
  };
}
