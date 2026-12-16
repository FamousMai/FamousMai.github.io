import { local, box, sky, poly, path, oval, dot, grad, line, sparks, star, mix, clamp } from '../mini/art.js';
import { grid, neighbor, swipe, dirs, dpad, options } from '../mini/grid.js';

// P = courier, o = mail, H = post box, # = iceberg. A move only stops at an edge or ice.
export const maps = [
  ['P..o....' + '.##.H..o',5],
  ['#.#..H.#....#.oo......P#.',9],
  ['.H#o...o.#...##....##oP..',11],
  ['#P.#.....o.Ho#...#...#....##.....#o.',13],
  ['..o##...#..H#o....#.o#.#...#o.#.P...',15],
  ['#..#..o.o.H.#.##.o.o#....##...#........P##..o....',17]
];

function ice(c,x,y,s,big=false) {
  local(c,x,y,s/80);
  box(c,-38,-29,76,70,12,'#358dca');
  box(c,-38,-37,76,72,12,grad(c,-37,32,'#d5fcff','#86d5f9'),'#f3ffff',2);
  poly(c,'#fff7',[-33,6,-12,-32,3,-32,-29,20]);
  poly(c,'#fff4',[6,19,28,-13,28,1,16,19]);
  if (big) {
    oval(c,0,18,34,13,'#19519766');
    poly(c,'#275498',[-32,16,-27,-18,-12,-36,15,-33,27,-14,33,21,8,30,-19,27],'#255492',2);
    poly(c,'#4d7aca',[-32,16,-27,-19,-11,-32,5,-4,-20,23]);
    poly(c,'#507fc5',[5,-4,25,-17,31,20,10,27]);
    poly(c,'#fff',[-30,-14,-18,-36,4,-41,22,-31,30,-14,14,-15,7,-4,-10,-13,-18,-10]);
    poly(c,'#bde6fb',[1,-40,22,-31,30,-14,14,-15,7,-4]);
  }
  c.restore();
}
function mail(c,x,y,s,a=0) {
  local(c,x,y,s,a);
  oval(c,0,17,26,6,'#184d7540');
  box(c,-23,-18,46,34,5,'#fff3b4','#bd6537',2.7);
  poly(c,'#ffd56b',[-21,13,0,-3,21,13]);
  path(c,'M-21 -14 L-3 0 Q0 3 3 0 L21 -14',null,'#bd6537',2.6);
  dot(c,0,0,6,'#fa5342','#fff',1.5);
  c.restore();
}
function post(c,x,y,s) {
  local(c,x,y,s);
  oval(c,0,25,29,8,'#1a446c6b');
  box(c,-21,19,42,9,4,'#432e5e');
  box(c,-10,9,20,15,2,'#b3274b');
  box(c,-24,-31,48,46,[15,15,4,4],grad(c,-30,15,'#ff8a59','#ee3455'),'#76294e',2.4);
  box(c,-17,-20,34,7,3,'#3a2743');
  line(c,'#fff',3,-8,-5,8,-5); line(c,'#fff',3,0,-5,0,6);
  path(c,'M-22 -24Q-17 -40 0 -36Q19 -38 24 -25Q15 -29 10 -23Q7 -29 -4 -27Z','#fff');
  c.restore();
}
function penguin(c,x,y,s,a=0) {
  local(c,x,y,s,a);
  const ink='#172b55';
  for (const d of [-1,1]) {
    oval(c,d*13,23,11,6,'#ffa632','#a44e36',1.5,-d*.3);
    oval(c,d*23,-1,7,17,'#315393',ink,2,d*.84);
  }
  oval(c,0,-3,24,30,grad(c,-30,30,'#34579c','#172c56'),ink,2.3);
  oval(c,0,8,18,17,'#fff');
  for(const d of [-1,1]) {
    oval(c,d*8,-11,11,13,'#fff');
    oval(c,d*9,-12,3,4.6,ink); dot(c,d*9+1,-14,1.2,'white');
    oval(c,d*14,-5,4,2.7,'#ffa199');
  }
  poly(c,'#ffb333',[-7,-6,0,-9,7,-6,0,-1],'#df7037',.8);
  path(c,'M-18 2 Q-34 8 -46 -3 L-46 9 Q-32 17 -16 10Z','#fc4a42','#a72b4b',1.5);
  path(c,'M-22 1 Q0 7 22 0 L21 8 Q0 15 -22 8Z','#ff5542','#a52a41',1.5);
  path(c,'M-19 -26 Q-12 -44 13 -36 L27 -28 L18 -23 Q0 -31 -19 -22Z','#ee4a4c',ink,1.7);
  box(c,-22,-29,44,7,3,'#ffeeb6',ink,1.3);
  dot(c,25,-30,5,'#fff9d4');
  c.restore();
}
export function cover(c) {
  sky(c,'#3479da','#91eeff','#d8faff');
  dot(c,465,61,39,'#fff4b9');
  for(let i=0;i<8;i++) {
    const x=i*105-64, y=i%3*32+7;
    poly(c,i%2?'#a3d6fc':'#72b2ef',[x-143,186,x,y,x+165,173]);
    poly(c,'#f6ffff',[x-56,y+70,x,y,x+65,y+69,x+27,y+46,x+8,y+67,x-10,y+39]);
  }
  box(c,0,156,640,240,0,'#338dda');
  local(c,283,270,1,-.15,.73);
  for(let j=-1;j<2;j++)for(let i=-2;i<3;i++)ice(c,i*177,j*165,180);
  c.restore();
  sparks(c,181,85,'#fff9',640,360,2.6);
  post(c,534,137,2.65); mail(c,444,254,2.3,.23); mail(c,100,93,1.9,-.23);
  for (let i=0;i<4;i++) line(c,'#fff',5+i,-40,260+24*i,175,215+23*i);
  oval(c,239,289,118,27,'#1359a765');
  penguin(c,225,185,3.75,.24);
  star(c,383,93,18,'#fff'); star(c,532,283,17,'#fff6ad');
}

export default function create(api, level) {
  const [layout,limit]=maps[level], n=Math.sqrt(layout.length), board=grid(n,n,430);
  const goal=layout.indexOf('H'), items=Array.from(layout.matchAll(/o/g),m=>m.index);
  let pos=layout.indexOf('P'), remaining=[...items], slide, origin, queued;
  const history=[];
  function possible(k) {
    const b=neighbor(pos,k,n);
    return b>=0 && layout[b]!=='#';
  }
  function go(k) {
    if (!dirs[k]) return;
    if (slide) {queued=k; return;}
    if (!possible(k)) {api.hint('这边有冰，换个方向吧'); return;}
    if (history.length>=limit) {api.hint('步数用完，撤销一步或重玩'); return;}
    const from=pos, cells=[];
    history.push({pos,remaining:[...remaining]});
    while(possible(k)) {pos=neighbor(pos,k,n); cells.push(pos);}
    slide={from,cells,k,travel:0};
    api.note(420,'sine',.14);
  }
  function update(dt) {
    if (!slide) return;
    slide.travel+=dt*12;
    for (let j=0;j<slide.cells.length;j++) {
      const id=slide.cells[j];
      if (slide.travel>j+.56 && remaining.includes(id)) {
        remaining=remaining.filter(i=>i!==id);
        api.fx(...board.at(id),'#ffe167'); api.note(892);
      }
    }
    if (slide.travel<slide.cells.length) return;
    slide=null;
    if (pos===goal && !remaining.length) { api.win('收齐 '+items.length+' 封信，顺利投递！',history.length); return; }
    if (pos===goal) api.hint('还有 '+remaining.length+' 封信没收齐');
    if (history.length===limit) api.hint('步数用完，撤销一步或重玩',3);
    if (queued) {const k=queued; queued=null; go(k);}
  }
  function undo() {
    const h=history.pop();
    if(!h) return;
    slide=queued=null; pos=h.pos; remaining=h.remaining;
    api.note(300);
  }
  function draw(c,t) {
    sky(c,'#4781cd','#84e9f8');
    sparks(c,947,98,'#fff7');
    board.each((i,x,y,s)=>ice(c,x,y,s,layout[i]==='#'));
    if (!remaining.length) {
      const [x,y]=board.at(goal);
      dot(c,x,y,board.size*.46,'#fdf686','#fff',2);
    }
    post(c,...board.at(goal),board.size/84);
    for(const i of remaining) {
      const [x,y]=board.at(i); mail(c,x,y+Math.sin(t*3+i)*3,board.size/82,-.1);
    }
    let [x,y]=board.at(pos),angle=0;
    if (slide) {
      const [X,Y]=board.at(slide.from);
      const p=clamp(slide.travel/slide.cells.length);
      x=mix(X,x,p);y=mix(Y,y,p);
      angle=dirs[slide.k][0]*.26;
      line(c,'#ffffff8f',8,X,Y,x,y);
    } else options(c,board,pos,possible,'#1460a8');
    oval(c,x,y+board.size*.32,board.size*.31,board.size*.09,'#246b9985');
    penguin(c,x,y,board.size/84,angle);
  }
  return {
    moves:true,goal:'收齐 '+items.length+' 封信，停在红邮筒',
    tip:'每次滑到冰山或边缘才会停。滑动或点企鹅四周选方向，走错可以撤销。',
    keys:'方向键滑行 · Z 撤销', buttons:dpad,undo,update,draw,
    stats:()=>['已收 '+(items.length-remaining.length)+' / '+items.length, '剩 '+(limit-history.length)+' 步'],
    down(x,y) {origin=[x,y];},
    up(x,y) {
      if(!origin) return;
      const [x0,y0]=origin, [X,Y]=board.at(pos);
      const dir=swipe(x-x0,y-y0) || swipe(x-X,y-Y);
      if (dir) go(dir);
      origin=null;
    },
    cancel(){origin=null;queued=null;},key(k,on){if(on) go(k);}
  };
}
