import { sky, box, local, line, dot, grad, rng, label, star } from '../mini/art.js';
import { grid, dirs } from '../mini/grid.js';

// Dimensions, unusable deck cells, and local (x,y) cells in each cargo piece.
export const holds=[
  [3,2,[],['00 10 01','10 01 11']],
  [4,4,[],['10 11 12 01 02','20 10 00','01 11 21 20','10 11 01 02']],
  [5,4,[0,4],['02 01 00 11','20 21 10 00','10 11 01','31 21 11 10 00','00 10']],
  [5,5,[20,24],['10 11 12 00 02','01 00 11 21','10 01 11 21 22','21 11 00 01','31 21 20 10 00']],
  [6,5,[0,5,29],['11 12 00 01 02','12 02 11 20 10 00','01 00 10 21 20','01 00 11 21 20','21 11 01 10','00 01']],
  [6,5,[],['20 21 22 10 00 01','21 11 01 10','10 11 12 02','03 12 02 01 10 00','02 13 12 11 10','03 13 12 11 10']]
];
const paints=[
  ['#ffdd8b','#f77435','#a13e2b'],['#9cf5ff','#4296fa','#254caa'],
  ['#fff69e','#ffcc37','#ad6b2c'],['#b3ffcb','#39c677','#198065'],
  ['#ffe2f9','#f36993','#a13669'],['#dfbeff','#aa81ef','#5642a3']
];
const shape=s=>s.split(' ').map(pair=>Array.from(pair,Number));
const size=(piece,d)=>1+Math.max(...piece.map(p=>p[d]));
const first=piece=>piece.reduce((a,b)=>a[1]*10+a[0]<b[1]*10+b[0]?a:b);
function crate(c,x,y,s,i,anchor=false,mini=false) {
  const [hi,base,ink]=paints[i];
  local(c,x,y,s/60);
  box(c,-29,-27,58,56,7,ink);
  box(c,-29,-30,58,54,6,grad(c,-29,27,hi,base),ink,1.8);
  box(c,-21,-22,42,39,3,base,ink,1.5);
  line(c,ink,8,-19,15,19,-18);
  line(c,hi,6,-20,13,18,-20);
  if(!mini) {
    for(const d of [-1,1])for(const v of [-1,1])dot(c,d*24,v*22-3,1.9,ink);
  }
  if(anchor)dot(c,0,-2,mini?10:7,'#fff',ink,1.7);
  c.restore();
}
function dock(c,w=480) {
  sky(c,'#207ca3','#4cbaba','#157aaa');
  const r=rng(352);
  for(let i=0;i<86;i++) {
    const x=r()*w,y=r()*480;
    line(c,'#c3faff63',2,x,y,x+5,y+2,x+10,y,x+16,y+2);
  }
}
function vessel(c,x,y,w,h){
  local(c,x,y);
  box(c,-w/2+8,-h/2+13,w,h,25,'#11557d99');
  box(c,-w/2,-h/2,w,h,23,'#f47b43','#643d3c',3);
  box(c,-w/2+3,-h/2+3,w-6,h-10,21,'#d69c64','#fff1d9',5);
  box(c,-w/2+16,-h/2+16,w-32,h-36,9,'#623e38','#99604a',3);
  for(const d of [-1,1])for(const y of [-.25,.25]) {
    const a=d*w/2,b=y*h;
    box(c,a-9,b-24,18,48,7,'#192f47','#1e3657',3);
    line(c,'#6083a6',2,a-5,b-16,a-5,b+14);
  }
  c.restore();
}
export function cover(c) {
  dock(c,640);
  local(c,295,161,1,-.18);
  vessel(c,0,0,488,365);
  const order=[0,0,1,3,0,1,1,3,2,2,1,3];
  order.forEach((v,i)=>{if(i===2||i===3||i===7)return;crate(c,i%4*106-159,Math.floor(i/4)*105-105,105,v);});
  c.restore();
  local(c,495,119,1,.18);
  for(const [x,y] of [[-73,-38],[25,-38],[25,60]])crate(c,x,y,98,4);
  c.restore();
  for(let j=0;j<4;j++)star(c,[66,380,544,192][j],[158,93,257,59][j],16,'#fff5ce');
}

export default function create(api,level) {
  const [w,h,gaps,data]=holds[level],board=grid(w,h,372,284,240,168);
  const pieces=data.map(shape),n=data.length,step=450/n,history=[];
  let loaded=Array(n).fill(null),active=0,preview=-1,dragging=false,tray=-1;
  const locate=i=>loaded.findIndex(p=>p?.includes(i));
  function rotate() {
    const p=pieces[active],H=size(p,1);
    pieces[active]=p.map(([x,y])=>[H-y-1,x]);
    api.note(540,'triangle',.16);preview=-1;
  }
  function footprint(i) {
    const part=pieces[active], [x0,y0]=first(part);
    return part.map(([a,b])=>{
      const x=i%w+a-x0,y=Math.floor(i/w)+b-y0;
      return x<0||y<0||x>=w||y>=h?-1:y*w+x;
    });
  }
  function available(cells){return cells.every(i=>i>=0 && !gaps.includes(i) && locate(i)<0);}
  function take(k) {
    if(k<0||k>=n)return;
    preview=-1;
    if(loaded[k]){
      history.push({loaded:[...loaded],active});loaded[k]=null;active=k;
    }else if(k===active)rotate();
    else active=k;
    api.note(370);
  }
  function place(i) {
    if(i<0)return;
    const owner=locate(i);
    if(owner>=0&&tray<0){take(owner);return;}
    const cells=footprint(i);
    if(!available(cells)){api.hint('放不下，白点对准空位再试');return;}
    history.push({loaded:[...loaded],active});
    loaded[active]=cells; api.note(681,'triangle',.2);
    cells.forEach(j=>api.fx(...board.at(j),'#ffeca5',4));
    if(loaded.every(Boolean)) {api.win('船舱已装满，准备出发！');return;}
    active=loaded.indexOf(null);preview=-1;
  }
  function draw(c) {
    dock(c);vessel(c,240,170,board.size*w+39,board.size*h+43);
    const ghost=preview>=0?footprint(preview):[],valid=available(ghost);
    board.each((i,x,y,s)=>{
      if(gaps.includes(i)) {
        dot(c,x,y,s*.39,'#303749','#a58b7e',3);dot(c,x,y,s*.17,'#736356');return;
      }
      const k=locate(i);
      if(k>=0)crate(c,x,y,s,k);
      else {
        box(c,x-s*.46,y-s*.46,s*.92,s*.92,4,'#95644e','#aa7760',1);
        line(c,'#d8ac8475',1.5,x-6,y,x+6,y);line(c,'#d8ac8475',1.5,x,y-6,x,y+6);
        if(ghost.includes(i)){
          if(valid){c.globalAlpha=.7;crate(c,x,y,s,active,i===preview);c.globalAlpha=1;}
          else box(c,x-s*.44,y-s*.44,s*.88,s*.88,4,'#ff647482','#ffcdc9',2);
        }
      }
    });
    board.cursor.draw(c);
    for(let k=0;k<n;k++){
      const x=15+step*(k+.5),y=401,width=Math.min(step-5,130);
      const p=pieces[k],W=size(p,0),H=size(p,1);
      const s=Math.min(34,(width-12)/W,76/H),pin=first(p);
      box(c,x-width/2,y-55,width,117,13,k===active?'#fff3d7':'#144971c9',k===active?'#ffbc48':'#9acce1',k===active?4:1);
      c.globalAlpha=loaded[k] ? .24 : 1;
      for(const cell of p){
        const [a,b]=cell;
        crate(c,x+(a-(W-1)/2)*s,y-7+(b-(H-1)/2)*s,s,k,cell===pin,true);
      }
      c.globalAlpha=1;
      if(loaded[k])line(c,'#c9ffde',4,x-13,y-5,x-2,y+6,x+17,y-16);
      label(c,String(k+1),x,y+46,15,k===active?'#75462e':'#fff3d5');
    }
  }
  return {
    goal:'用 '+n+' 块货箱填满船舱',
    tip:'选货箱，点空格放下白点所在的小箱。再点同一块可旋转，点已装的货箱能取回。',
    keys:'数字选块 · Q 旋转 · 方向键定位 · 空格放置',buttons:[['q','旋转 ↻']],
    stats:()=>['装船 '+loaded.filter(Boolean).length+' / '+n,'当前 '+(active+1)+' 号'],
    draw,
    down(x,y){
      board.cursor.show=false;preview=-1;tray=-1;
      if(y>340){
        const k=Math.floor((x-15)/step);
        if(k>=0 && k<n) {
          tray=k;
          if(k!==active || loaded[k]){take(k);tray=n;}
          dragging=true;
        }
      } else {preview=board.hit(x,y);dragging=true;}
    },
    move(x,y){if(dragging)preview=board.hit(x,y);},
    hover(x,y){preview=board.hit(x,y);},
    up(x,y){
      if(dragging) {
        if(tray===active && y>340 && Math.floor((x-15)/step)===active) rotate();
        else place(board.hit(x,y));
      }
      dragging=false;preview=tray=-1;
    },
    cancel(){dragging=false;preview=tray=-1;},
    key(k,on){
      if(!on)return;
      if(Number(k))take(Number(k)-1);
      if(k==='q'||k==='e')rotate();
      if(dirs[k]||k==='ok')board.cursor.key(k,place);
      preview=board.cursor.i;
    },
    undo(){const last=history.pop();if(last){({loaded,active}=last);api.note(235);}preview=-1;}
  };
}
