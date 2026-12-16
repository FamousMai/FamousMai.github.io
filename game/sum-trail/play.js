import { local, table, box, line, dot, grad, star, arc, poly, mix, label } from '../mini/art.js';
import { grid, around } from '../mini/grid.js';

export const tables=[
  [3,3,10,'235163541'],
  [4,3,10,'547111261813'],
  [5,3,12,'215613913872813'],
  [4,4,16,'5671323226596241'],
  [5,4,18,'63283765352435553915'],
  [6,4,20,'991767119848551232957173']
];

function jade(c,x,y,s,n,selected,rot=0) {
  local(c,x,y,s/100,rot);
  const color=selected?'#a74c26':'#127155';
  dot(c,1,5,43,'#182f3091');
  dot(c,0,3,41,color);
  dot(c,0,-2,41,selected?grad(c,-44,38,'#fff498','#ffc348','#f6992e'):grad(c,-43,41,'#e5ffe3','#a7ecc4','#53bd93'),'#fffad2',1.7);
  dot(c,0,-2,33,null,selected?'#e6812d':'#48ab85',2.4);
  arc(c,0,-2,35,3.5,5,'#fff9cdbb',2.5);
  for(const d of [-1,1])star(c,d*33,-2,5,color);
  label(c,String(n),0,-1,46,selected?'#6f3626':'#0b5645',900);
  c.restore();
}
function field(c,w=480) {
  table(c,'#174c49','#0c3438','#0b1f2d29');
  for(const d of [-1,1]){
    local(c,d===1?6:w-6,0,d,0,1);
    line(c,'#edc47985',2,26,14,0,14,0,467,26,467);
    for(const y of [28,452])poly(c,'#f7cf8f',[0,y-8,6,y,0,y+8,-5,y]);
    c.restore();
  }
}
export function cover(c) {
  field(c,640);
  local(c,320,180,1,-.17);
  const path=[[-201,36],[-13,36],[-13,-116],[177,-116]];
  for(let i=0;i<3;i++) {
    line(c,'#ba7335',28,...path[i],...path[i+1]);line(c,'#ffda6e',18,...path[i],...path[i+1]);
  }
  for(const [i,[x,y]] of path.entries())jade(c,x,y,177,[2,3,4,1][i],true);
  jade(c,172,60,171,6,false);
  jade(c,-185,-129,165,8,false);
  jade(c,0,198,179,9,false);jade(c,-231,216,164,5,false);
  c.restore();
  star(c,403,193,22,'#fffdb3');star(c,136,152,13,'#eeffba');
}

// Enumerate legal groups as bit masks. A small exact-cover check catches stranded
// numbers immediately, so the player can undo just the step that caused the trap.
export function combinations(cols,k,sum,values) {
  const groups=new Set(),neighbors=values.map((_,i)=>around(i,cols,values.length/cols));
  function extend(i,mask,depth,v) {
    if(mask & 1<<i)return;
    mask|=1<<i; v+=values[i];
    if(depth===k){if(v===sum)groups.add(mask);return;}
    if(v>=sum)return;
    for(const j of neighbors[i])extend(j,mask,depth+1,v);
  }
  values.forEach((_,i)=>extend(i,0,1,0));
  const memo=new Map([[0,true]]);
  function possible(mask) {
    if(memo.has(mask))return memo.get(mask);
    for(const g of groups) {
      if(g & (mask & -mask) && (mask&g)===g && possible(mask^g)) {
        memo.set(mask,true);return true;
      }
    }
    memo.set(mask,false);return false;
  }
  return possible;
}
export default function create(api,level) {
  const [cols,k,sum,layout]=tables[level],nums=Array.from(layout,Number),rows=layout.length/cols;
  const board=grid(cols,rows,433,353,240,275),history=[],possible=combinations(cols,k,sum,nums);
  let selected=[], remaining=(1<<nums.length)-1,drag,locked=false;
  const total=()=>selected.reduce((a,i)=>a+nums[i],0);
  function add(i,initial) {
    if(i<0||!(remaining & 1<<i)||(!initial&&locked))return;
    if(selected.at(-1)===i){
      if(initial)selected.pop();return;
    }
    if(selected.includes(i)){selected.splice(selected.indexOf(i)+1);return;}
    if(selected.length && !around(selected.at(-1),cols,rows).includes(i)){
      if(!initial)return;
      selected=[];
    }
    selected.push(i);api.note(388+selected.length*110);
    if(selected.length<k && total()<sum)return;
    if(selected.length===k && total()===sum) {
      history.push(remaining);
      for(const j of selected){remaining^=1<<j;api.fx(...board.at(j),'#ffda6d',11);}
      api.note(940,'sine',.18,.04);
      if(!remaining)api.win('正好分成 '+history.length+' 组，一个都没剩！');
      else if(!possible(remaining))api.hint('剩下的数字分不完，试试撤销',2.4);
    }else{
      api.hint('这组是 '+total()+'，需要 '+k+' 个数合计 '+sum);
      api.note(177,'triangle',.2);
    }
    selected=[];locked=true;
  }
  function move(x,y){
    if(!drag || locked)return;
    const [a,b]=drag,N=Math.ceil(Math.hypot(x-a,y-b)/(board.size*.32));
    for(let j=1;j<=N;j++)add(board.hit(mix(a,x,j/N),mix(b,y,j/N)),false);
    drag=[x,y];
  }
  function draw(c) {
    field(c);
    const parts=Array.from({length:k},(_,j)=>selected[j]===undefined?'?':String(nums[selected[j]]));
    box(c,41,22,398,62,17,'#0e2a31','#bc995e',2);
    label(c,parts.join('  +  ')+'  =  '+sum,240,53,24,'#ffde88',800);
    board.each((i,x,y,s)=>dot(c,x,y,s*.39,'#132c34aa','#59998888',2));
    for(let j=1;j<selected.length;j++)line(c,'#ffd34a',board.size*.2,...board.at(selected[j-1]),...board.at(selected[j]));
    board.each((i,x,y,s)=>{if(remaining&1<<i)jade(c,x,y,s*.97,nums[i],selected.includes(i));});
    board.cursor.draw(c);
  }
  return {
    goal:'每 '+k+' 个数凑成 '+sum+'，清空棋盘',
    tip:'横竖相邻的数字可以连起来。点选或拖动都行。'+(level?'别让剩下的数字落单。':'试试第一行的 2、3、5。'),
    keys:'方向键选数 · 空格连接 · Z 撤销',
    stats:()=>['清除 '+history.length+' / '+nums.length/k+' 组','已选 '+total()+' / '+sum],
    down(x,y){drag=[x,y];locked=false;board.cursor.show=false;add(board.hit(x,y),true);},
    move,up(x,y){move(x,y);drag=null;},cancel(){drag=null;},
    key(k,on){if(on)board.cursor.key(k,i=>add(i,true));},
    undo(){if(selected.length)selected.pop();else if(history.length)remaining=history.pop();api.note(259);},
    draw
  };
}
