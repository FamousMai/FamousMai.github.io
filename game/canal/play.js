import { local, box, dot, oval, grad, line, star, arc, rng, shuffle, TAU, sky, path } from '../mini/art.js';
import { grid, directions, neighbor } from '../mini/grid.js';

const rotate = mask => ((mask << 1) & 15) | (mask >> 3);
const flower = m => !(m & (m - 1));
const canTurn = m => !flower(m) && m !== 15;
const arm = [[0,-1],[1,0],[0,1],[-1,0]];
// Start with a spanning tree, then turn pieces backwards. Reversing those turns
// guarantees a solution even if shorter alternate layouts exist.
export function layout(level) {
  const n=[3,4,5,5,6,6][level], random=rng([182,52,199,349,42,347][level]);
  const source = level===0?3:Math.floor(n/2)*n;
  const pipes=Array(n*n).fill(0), built=[source];
  while(built.length<n*n) {
    const choices=[];
    for(const i of built) {
      directions.forEach((d,k)=>{
        const j=neighbor(i,d,n);
        if(j!==-1 && !built.includes(j) && (i!==source || !pipes[source])) choices.push([i,j,k]);
      });
    }
    const [i,j,k]=choices[Math.floor(random()*choices.length)];
    pipes[i]|=1<<k; pipes[j]|=1<<((k+2)%4); built.push(j);
  }
  const turns=Array(n*n).fill(0);
  const eligible=shuffle(pipes.map((m,i)=>canTurn(m)?i:-1).filter(i=>i>=0),random);
  for(const i of eligible.slice(0,[2,7,11,14,19,26][level])) {
    const m=pipes[i];
    turns[i] = level===0 || [5,10].includes(m) ? 1 : Math.floor(random()*3)+1;
    for(let k=turns[i];k<4;k++) pipes[i]=rotate(pipes[i]);
  }
  return {n,source,pipes,turns,budget:turns.reduce((a,b)=>a+b,0)+[5,6,7,6,5,3][level]};
}
export function flow(pipes,n,source) {
  const wet=new Set([source]);
  for(const i of wet) {
    directions.forEach((d,k)=>{
      if(!(pipes[i]&(1<<k))) return;
      const j=neighbor(i,d,n);
      if(j>=0 && (pipes[j]&(1<<((k+2)%4)))) wet.add(j);
    });
  }
  return wet;
}

function bloom(c,x,y,s,open,kind) {
  local(c,x,y,s);
  oval(c,-11,6,13,7,'#67c74c','#336a37',2,.4);
  oval(c,11,8,13,7,'#98de48','#336a37',2,-.4);
  if(!open) {
    path(c,'M0 10Q-20 0 -8 -14L-3 -9L1 -16L6 -8L12 -10Q16 4 0 10Z','#efd198','#905941',2);
  } else {
    const colors=['#ffe972','#ff99be','#fff2e4','#ffc467'];
    for(let j=0;j<6;j++) {
      local(c,0,-2,1,TAU*j/6);
      oval(c,0,-11,8,12,colors[kind%4],'#b1624936',1.5);c.restore();
    }
    dot(c,0,-2,9,'#ffb423','#ffe25c',2);
    dot(c,-2,-5,3,'#fff5b5');
  }
  c.restore();
}
function tile(c,x,y,size,mask,wet,source,i,t) {
  local(c,x,y,size/80);
  c.beginPath(); c.rect(-40,-40,80,80); c.clip();
  box(c,-39,-36,78,77,9,'#6e7841');
  box(c,-39,-39,78,76,9,grad(c,-39,40,'#dce77b','#93c450'),'#e3ec95',1.6);
  for (const k of [-1,1]) {
    line(c,'#6d9e3b99',2.5,25*k,26,22*k,20);
    line(c,'#6d9e3b99',2,24*k,26,29*k,18);
    dot(c,26*k,-27,2.1,'#fdf7ac');
  }
  if (canTurn(mask)) arc(c,0,0,31,.4,.91,'#f7ffc7',2.5);
  for(const [width,color] of [[29,'#777343'],[25,'#ffe4a6'],[18,wet?'#1788cd':'#ab814e'],[13,wet?'#4be7fb':'#c79657']]) {
    for(let k=0;k<4;k++) {
      if(!(mask & (1<<k)))continue;
      const [dx,dy]=arm[k];
      line(c,color,width,0,0,dx*40,dy*40);
    }
  }
  if(wet)for(let k=0;k<4;k++){
    if(mask & (1<<k)) {
      const d=13+Math.sin(t*3+i)*7, [dx,dy]=arm[k];
      line(c,'#efffff9c',3,dx*d,dy*d,dx*(d+7),dy*(d+7));
    }
  }
  if (source) {
    dot(c,0,0,25,'#2ca4d9','#fff1b7',4);
    path(c,'M0 -18C-8 -6 -15 0 -11 9C-7 19 11 17 12 5Q12 -1 0 -18Z','#edffff');
    arc(c,0,3,7,1.8,3,'#6eeaff',3);
  } else if (flower(mask)) bloom(c,0,0,1,wet,i);
  c.restore();
}
function garden(c) {
  sky(c,'#4b9959','#38724c');
  const r=rng(58);
  for(let j=0;j<88;j++){
    const x=r()*640,y=r()*480;
    oval(c,x,y,4+r()*9,3+r()*4,'#84c2587d',null,1,r()*3);
  }
}
export function cover(c) {
  garden(c);
  local(c,313,173,1,-.14);
  const pipes=[4,2,12,4,4,3,10,11,13,9,2,14,10,11,8,1,1,2,10,8];
  pipes.forEach((m,i)=>tile(c,(i%5-2)*152,(Math.floor(i/5)-1.35)*145,151,m,i!==1,i===10,i,0));
  c.restore();
  bloom(c,495,215,3.3,true,1); bloom(c,100,82,2.7,true,0);
  for (const [x,y,r] of [[73,210,14],[242,223,11],[433,120,13],[579,294,10]]) star(c,x,y,r,'#ffffe2');
}
export default function create(api,level) {
  const {n,source,pipes,budget}=layout(level), board=grid(n,n,440);
  const history=[];
  let wet=flow(pipes,n,source);
  board.cursor.i=pipes.findIndex(canTurn);
  function turn(i) {
    if(i<0) return;
    if(!canTurn(pipes[i])) {api.hint('泉眼、花和十字渠不用转'); return;}
    if(history.length>=budget) {api.hint('次数用完，撤销一步或重玩'); return;}
    history.push(i); pipes[i]=rotate(pipes[i]);
    const after=flow(pipes,n,source);
    for(const j of after) if(!wet.has(j)) api.fx(...board.at(j),'#bffaff',6);
    api.note(after.size>wet.size?745:402,'sine',.15);
    wet=after;
    if(wet.size===pipes.length) api.win('所有水渠都通了，花园开满了花。',history.length);
    else if(history.length===budget) api.hint('次数用完，撤销一步或重玩',3);
  }
  function undo() {
    if(!history.length) return;
    const i=history.pop();
    pipes[i]=rotate(rotate(rotate(pipes[i])));
    wet=flow(pipes,n,source);api.note(267);
  }
  return {
    moves:true,goal:'让泉水流遍 '+pipes.length+' 格',
    tip:'点水渠顺时针转动。蓝色代表已通水，从水滴和花苞两头往中间接。',
    keys:'方向键选择 · 空格旋转 · Z 撤销',
    draw(c,t) {
      garden(c);
      board.each((i,x,y,s)=>tile(c,x,y,s,pipes[i],wet.has(i),i===source,i,t));
      board.cursor.draw(c);
    },
    undo,down(x,y){board.cursor.show=false;turn(board.hit(x,y));},
    key(k,on){if(on)board.cursor.key(k,turn);},
    stats:()=>['通水 '+wet.size+' / '+pipes.length,'剩 '+(budget-history.length)+' 次']
  };
}
