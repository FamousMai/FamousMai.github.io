import { sky, box, local, dot, line, star, poly, path, arc, mix } from '../mini/art.js';
import { grid, dirs, around } from '../mini/grid.js';

export const boards=[
  [3,[[0,2],[3,7],[4,8]]],
  [4,[[12,7],[3,5],[1,10]]],
  [5,[[16,20],[15,23],[24,0],[1,14]]],
  [6,[[1,25],[26,16],[10,14],[8,34],[28,0]]],
  [6,[[7,28],[22,31],[30,10],[4,20]]],
  [7,[[12,0],[1,20],[27,29],[36,32],[31,15],[22,14]]]
];
const threads=['#ff708b','#4be2e9','#ffcd64','#a7e662','#c897ff','#ff995c'];
function fabric(c) {
  sky(c,'#492856','#24183d');
  for(let i=-520;i<670;i+=12) {
    line(c,'#25163961',4,i,0,i+480,480);
    line(c,'#cea8ff0d',3,i+480,0,i,480);
  }
}
function stitch(c,x,y,X,Y,s,k) {
  const col=threads[k];
  line(c,'#1b0e2a88',s*.33,x,y+4,X,Y+4);
  line(c,col,s*.29,x,y,X,Y);
  const a=Math.atan2(Y-y,X-x),len=Math.hypot(X-x,Y-y);
  local(c,x,y,1,a);
  for(let i=s*.07;i<len;i+=s*.13){
    line(c,'#541b522e',s*.036,i-s*.04,-s*.1,i+s*.04,s*.1);
    line(c,'#fff7',s*.021,i-s*.015,-s*.1,i+s*.047,s*.065);
  }
  line(c,'#ffffff43',s*.045,0,-s*.06,len,-s*.06);
  c.restore();
}
function pin(c,x,y,s,k,joined=false) {
  local(c,x,y,s/100);
  const col=threads[k],ink='#452448';
  dot(c,1,4,34,'#1b0c2b8c');
  dot(c,0,1,32,col,ink,3);
  dot(c,0,-2,30,col,joined?'#ffffef':'#ffffff9e',2);
  dot(c,0,-2,24,col,'#5a213c40',2);
  arc(c,0,-2,27,3.53,4.45,'#fff9',3);
  if(k===0)path(c,'M0 15Q-21 2 -15 -10Q-9 -19 0 -10Q12 -21 17 -7Q19 2 0 15',ink);
  if(k===1)star(c,0,-2,20,ink,5,0,.52);
  if(k===2)poly(c,ink,[0,-20,15,-2,0,17,-15,-2]);
  if(k===3) {
    for(let i=0;i<4;i++)dot(c,Math.cos(i*1.57)*10,Math.sin(i*1.57)*10-2,8,ink);
    dot(c,0,-2,5,col);
  }
  if(k===4)dot(c,0,-2,12,null,ink,7);
  if(k===5)poly(c,ink,[0,-20,18,11,-18,11]);
  c.restore();
}
export function cover(c) {
  fabric(c);local(c,294,186,1,-.15);
  const paths=[
    [[-260,-120],[-110,-120],[-110,0],[22,0],[22,138]],
    [[-233,26],[-230,116],[-104,116]],
    [[12,-121],[253,-121],[253,6],[154,6]],
    [[153,135],[298,135],[298,248]]
  ];
  paths.forEach((p,k)=>{
    for(let j=1;j<p.length;j++)stitch(c,...p[j-1],...p[j],143,k);
    pin(c,...p[0],188,k);pin(c,...p.at(-1),188,k);
  });
  c.restore();
  star(c,250,133,14,'#fffbc0');star(c,511,290,12,'#fffcdc');
}
export default function create(api,level) {
  const [n,pairs]=boards[level],board=grid(n,n,444);
  let routes=pairs.map(()=>[]),active=-1,last;
  const history=[];
  const complete=k=>routes[k].length>1&&pairs[k].includes(routes[k].at(-1));
  const joined=()=>pairs.reduce((a,_,k)=>a+Number(complete(k)),0);
  const occupied=()=>routes.reduce((a,v)=>a+Math.max(v.length,2),0);
  const endpoint=i=>pairs.findIndex(pair=>pair.includes(i));
  const owner=i=>routes.findIndex(route=>route.includes(i));
  function begin(i,k) {
    history.push(routes.map(v=>v.slice()));
    active=k;routes[k]=[i];api.note(340+80*k);
  }
  function visit(i,initial) {
    if (i<0)return;
    const k=endpoint(i),p=owner(i),route=routes[active];
    if(route && route.at(-1)===i)return;
    if(route && around(route.at(-1),n).includes(i)) {
      if(route.includes(i)) {
        route.splice(route.indexOf(i)+1);api.note(300,'sine',.045);return;
      }
      if((p<0 || p===active) && (k<0 || k===active)) {
        route.push(i);
        api.note(345+route.length*32,'sine',.07);
        if(k===active){
          api.fx(...board.at(i),threads[active]);api.note(815);
          active=-1;
          if(joined()===pairs.length) {
            if(occupied()===n*n)api.win('所有线都接好了，织板没有留空。');
            else api.hint('还差 '+(n*n-occupied())+' 格，点端点可以改线',2);
          }
        }
        return;
      }
    }
    if(initial && k>=0)begin(i,k);
    else if(initial && p>=0){
      history.push(routes.map(v=>v.slice()));routes[p].splice(routes[p].indexOf(i)+1);active=p;
    }else if(initial)api.hint(active===-1?'先点一枚纽扣':'从线头走到相邻空格');
  }
  function move(x,y) {
    if(!last||active<0)return;
    const [a,b]=last;
    const count=Math.max(1,Math.ceil(Math.hypot(x-a,y-b)/(board.size*.3)));
    for(let j=1;j<=count && active>=0;j++)visit(board.hit(mix(a,x,j/count),mix(b,y,j/count)),false);
    last=[x,y];
  }
  function draw(c,t) {
    fabric(c);
    board.each((i,x,y,s)=>{
      const b=s*.472;
      box(c,x-b,y-b,2*b,2*b,s*.14,'#c199e51a','#deb4f124',1.2);
      dot(c,x,y,s*.047,'#efdfff69');
    });
    routes.forEach((p,k)=>{
      for(let j=1;j<p.length;j++)stitch(c,...board.at(p[j-1]),...board.at(p[j]),board.size,k);
    });
    pairs.forEach((pair,k)=>pair.forEach(i=>pin(c,...board.at(i),board.size,k,complete(k))));
    if(active>=0) {
      const [x,y]=board.at(routes[active].at(-1));
      dot(c,x,y,board.size*(.39+.024*Math.sin(t*6)),null,'white',3);
    }
    board.cursor.draw(c);
  }
  return {
    goal:'连接 '+pairs.length+' 对纽扣，铺满织板',
    tip:'从纽扣拖到相同图案，只能横竖走，线不能交叉。沿线退回或点端点重画。',
    keys:'空格选线头 · 方向键走线 · Z 撤销',draw,
    stats:()=>['连好 '+joined()+' / '+pairs.length,'空格 '+(n*n-occupied())],
    down(x,y){last=[x,y];board.cursor.show=false;visit(board.hit(x,y),true);},
    move,up(x,y){move(x,y);last=null;},cancel(){last=null;},
    key(k,on){
      if(!on)return;
      const old=board.cursor.i;
      board.cursor.key(k,i=>visit(i,true));
      if(dirs[k] && old!==board.cursor.i && active>=0) {
        visit(board.cursor.i,false);
        if(active>=0&&routes[active].at(-1)!==board.cursor.i)board.cursor.i=old;
      }
    },
    undo(){if(history.length){routes=history.pop();active=-1;last=null;api.note(263);}}
  };
}
