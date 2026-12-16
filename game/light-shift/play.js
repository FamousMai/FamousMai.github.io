import { box, dot, line, local, sky, grad, glow, star, sparks, arc, TAU } from '../mini/art.js';
import { grid, around } from '../mini/grid.js';

export const levels=[
  ['010111010',[],4],
  ['0001000001110100',[],7],
  ['0011111011100011',[],9],
  ['0110011101001110110010111',[7,17],11],
  ['1101001110111110110001100',[6,8,16,18],12],
  ['101110001011110110001111001110110011',[8,9,26,27],15]
];
function cosmos(c,w=480) {
  sky(c,'#221947','#4c2375','#261349');
  glow(c,w*.22,148,212,'#8051db91');glow(c,w*.85,344,210,'#bc4cbb63');
  sparks(c,338,254,'#f4e3ffaa',w,480,1.3);
  arc(c,28,246,338,-.8,2,'#dec9ff2e',2);
  arc(c,30,242,333,-1.6,3,'#ffcf9829',2);
}
function lamp(c,x,y,s,on,locked,angle=0) {
  local(c,x,y,s/100,angle);
  if(on)glow(c,0,0,75,'#ffbc4599');
  dot(c,0,3,37,'#170f32');
  dot(c,0,0,36,grad(c,-36,36,'#674a94','#231843'),on?'#ffca71':'#a382da',2);
  dot(c,0,0,29,on?grad(c,-30,32,'#ff985a','#b4455c'):'#18102f',on?'#fff098':'#422d6d',2);
  if(on) {
    glow(c,0,0,38,'#ffd359');
    star(c,0,1,26,'#b84e41',5,0,.55);
    star(c,0,-1,26,'#fff8ac',5,0,.54);
    star(c,0,0,16,'#ffc539',5,0,.48);
    star(c,-17,-21,6,'#fff');
  }else{
    star(c,0,0,24,'#5e4b8c',5,0,.54);
    star(c,0,0,18,'#251e4b',5,0,.54);
  }
  for(let i=0;i<4;i++)dot(c,32*Math.cos(i*1.57+.785),32*Math.sin(i*1.57+.785),2.2,on?'#fff8ce':'#c5a1e3');
  if(locked){
    dot(c,24,24,15,'#21133c','#ddc7fe',1.7);
    arc(c,24,23,5,Math.PI,TAU,'#f3edff',2.6);
    box(c,16,23,16,10,2,'#f3edff');
  }
  c.restore();
}
export function cover(c) {
  cosmos(c,640);
  local(c,310,173,1,-.21);
  for(let j=-1;j<=1;j++){
    line(c,'#bdaeec',3,j*191,-300,j*191,300);
    line(c,'#bdaeec',3,-430,j*152,430,j*152);
  }
  for(let j=-1;j<=1;j++)for(let i=-2;i<=2;i++) {
    const center=i===0&&j===0;
    lamp(c,i*191,j*152,center?286:153,i===0||j===0||i+j===-2,false,.21);
  }
  c.restore();
  for(const [x,y,r] of [[423,83,20],[187,230,11],[535,294,16],[75,84,10]])star(c,x,y,r,'#fffecf');
}
export default function create(api,level) {
  const [layout,locked,limit]=levels[level],n=Math.sqrt(layout.length),board=grid(n,n,435);
  const on=Array.from(layout,v=>v==='0'),history=[];
  let hover=-1,flash=0,changed=[];
  const count=()=>on.filter(Boolean).length;
  const neighbors=i=>[i,...around(i,n)];
  function flip(i) {
    changed=neighbors(i); flash=1;
    changed.forEach(j=>{on[j]=!on[j];if(on[j])api.fx(...board.at(j),'#fff58c',5);});
    api.note(386+count()*24,'sine',.23);
  }
  function tap(i) {
    if(i<0)return;
    if(locked.includes(i)){api.hint('锁住的星灯要靠邻居点亮');return;}
    if(history.length>=limit){api.hint('步数用完，撤销一步或重玩');return;}
    history.push(i); flip(i);
    if(count()===on.length)api.win('整片星空都亮了！',history.length);
    else if(history.length===limit)api.hint('步数用完，撤销一步或重玩',3);
  }
  function draw(c,t) {
    cosmos(c);
    const highlight=board.cursor.show?board.cursor.i:hover;
    const selected=highlight>=0&&!locked.includes(highlight)?neighbors(highlight):[];
    board.each((i,x,y,s)=>{
      for(const j of around(i,n)) {
        if(j<i)continue;
        line(c,on[i]&&on[j]?'#ffe28a':'#aa84d495',on[i]&&on[j]?3:2,x,y,...board.at(j));
      }
    });
    board.each((i,x,y,s)=>{
      if(selected.includes(i))dot(c,x,y,s*.43,'#ffdf9023','#fff1c2c9',1.7);
      const amount=changed.includes(i)?Math.sin(flash*Math.PI):0;
      lamp(c,x,y,s*(1+amount*.15),on[i],locked.includes(i),amount*.22);
    });
    board.cursor.draw(c);
  }
  return {
    moves:true,goal:'点亮全部 '+on.length+' 盏星灯',
    tip:'点一盏灯，它和上下左右的灯都会翻转。'+(level===0?'先试试正中间。':locked.length?'带锁的灯只能间接翻转。':'同一盏点两次会抵消。'),
    keys:'方向键选择 · 空格翻转 · Z 撤销',draw,
    stats:()=>['点亮 '+count()+' / '+on.length,'剩 '+(limit-history.length)+' 步'],
    down(x,y){board.cursor.show=false;hover=-1;tap(board.hit(x,y));},
    hover(x,y){hover=board.hit(x,y);board.cursor.show=false;},
    update(dt){flash=Math.max(0,flash-dt*4.4);},
    key(k,down){if(down)board.cursor.key(k,tap);},
    undo(){if(history.length)flip(history.pop());}
  };
}
