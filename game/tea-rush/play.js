import { box, oval, dot, local, sky, path, line, grad, rng, star, mod, clamp, label } from '../mini/art.js';
const names=['红茶','牛奶','珍珠','抹茶','草莓','冰块'];
const color=['#c26731','#fff5d6','#562d38','#92ca51','#ff6777','#87dcfb'];
function food(c,x,y,s,k) {
  local(c,x,y,s);
  const ink='#67323c';
  if(k===0){
    box(c,-18,-15,36,36,8,'#bc692f',ink,2.5);
    box(c,-19,-24,38,10,3,'#f4af45',ink,2.4);
    box(c,-14,-9,28,22,2,'#ffe69c');label(c,'茶',0,3,17,ink);
  } else if(k===1){
    path(c,'M-18 -5L-10 -15V-23H10V-15L18 -5V18H-18Z','#fffae9',ink,2.4);
    box(c,-17,0,34,14,0,'#70d3ea');box(c,-12,-24,24,7,2,'#55afdb',ink,2);
    path(c,'M0 1 Q-11 12 0 13 Q11 12 0 1Z','#fff');
  } else if(k===2){
    for(const [a,b] of [[-10,8],[9,9],[1,-9]]) {
      dot(c,a,b,11,grad(c,b-10,b+10,'#934c48','#361b2a'),ink,2);
      dot(c,a-3,b-4,2.8,'#ffd8b6');
    }
  } else if(k===3){
    path(c,'M-18 16Q-25 -17 17 -22Q28 17 -18 16Z','#8cca54','#3e6f34',2.5);
    line(c,'#468237',2.8,-21,22,9,-12);
    line(c,'#518a32',2,-6,3,-8,-7);line(c,'#518a32',2,-6,3,8,4);
  } else if(k===4){
    path(c,'M-19 -4Q-20 -20 0 -16Q24 -20 20 -3Q16 15 0 23Q-15 17 -19 -4Z','#ff6178','#aa254d',2.5);
    star(c,0,-15,15,'#449746',5,.8,.55);
    for(const [x,y] of [[-11,0],[10,1],[1,-3],[-5,9],[6,10]])dot(c,x,y,1.6,'#ffeca0');
  } else {
    local(c,0,0,1,.28);box(c,-18,-18,36,36,7,'#9ceafe','#2182af',2.5);
    line(c,'#ffffffca',4,-12,4,2,-11);line(c,'#fff9',3,-8,10,7,-6);c.restore();
  }
  c.restore();
}
function cup(c,x,y,s,angle,fill=1) {
  local(c,x,y,s,angle);
  const ink='#6f3634';
  line(c,ink,11,2,-36,16,-83);line(c,'#f6666e',7,2,-36,16,-83);
  path(c,'M-39 -41L-29 48Q-28 56 -19 57H19Q29 56 30 48L39 -41Z','#fffbf1',ink,3.5);
  c.save();c.clip();
  box(c,-36,51-82*fill,72,90,0,grad(c,-31,48,'#ffbe68','#ec8c48','#b65c3e'));
  oval(c,0,51-82*fill,36,7,'#ffe3ad');
  if(fill) for(let i=0;i<11;i++)dot(c,-23+i*29%48,48-(i*13%16),5.7,'#522438');
  line(c,'#ffffff89',5,-31,-21,-24,33);
  c.restore();
  box(c,-43,-50,86,13,5,'#fff4d4',ink,3.8);
  box(c,-35,-58,70,9,5,'#fff9ed',ink,2);
  dot(c,0,-3,21,'#ffeab4','#aa5736',2);
  for(const d of [-1,1]){dot(c,d*8,-6,2.8,ink);oval(c,d*13,1,4,2.4,'#ff9f8a');}
  path(c,'M-6 1 Q0 10 6 1',null,ink,2.3);
  c.restore();
}
function shop(c,w) {
  sky(c,'#ffc57d','#ffdea6','#ffc281');
  for(let i=0;i<w;i+=66)box(c,i,-22,66,69,[0,0,21,21],i%132?'#fff2da':'#f96d50');
  for(let x=0;x<w;x+=23)line(c,'#ee9e522b',4,x,58,x,471);
  box(c,0,282,w,210,0,'#d27745');
  for(let j=0;j<4;j++)line(c,'#7138316b',2,0,295+j*53,w,295+j*53);
}
export function cover(c) {
  shop(c,640);
  oval(c,338,305,246,29,'#59284a55');
  for(const [x,y,s,k] of [[78,231,2.28,4],[490,126,1.8,1],[143,108,1.6,3],[541,261,2.85,2],[422,300,1.97,4]])food(c,x,y,s,k);
  cup(c,298,187,2.53,.14);
  for(let i=0;i<8;i++)star(c,(i*143+62)%614,(i*37+108)%319,7+i%3*5,'#fffbde');
}

export function orders(level,seed=0) {
  const r=rng(seed+369),total=[3,6,7,8,9,10][level],types=[3,4,5,5,6,6][level];
  const tickets=Array.from({length:total},(_,i)=>{
    const recipe=[r()>.52&&level?3:0];
    const len=[2,3,4,4,4+i%2,5][level];
    for(let j=1;j<len;j++){
      let v=Math.floor(r()*types);
      if(level<3 && v===recipe[j-1])v=mod(v+1,types);
      recipe.push(v);
    }
    return {id:i+1,recipe,done:0,age:0};
  });
  return {tickets,types,patience:[28,13,12,11,10.5,9.5][level],limit:[28,29,31,33,35,36][level]};
}
export default function create(api,level) {
  const {tickets,types,patience,limit}=orders(level,api.seed);
  const total=tickets.length, slots=level?2:1, queue=tickets.splice(0,slots);
  let active=0,served=0,t=0,penalty=0,flash=-1,blip=-1,errors=0;
  const time=()=>Math.max(0,limit-t-penalty);
  function pour(k) {
    const order=queue[active];
    if(!order||k<0||k>=types||!Number.isInteger(k))return;
    flash=k;blip=t;
    if(order.recipe[order.done]!==k) {
      order.done=0;
      errors++; penalty+=level?1.5:0;
      if(!time()){api.lose('打烊了，下一杯开工前记得看清顺序。');return;}
      api.note(185,'triangle',.26);
      api.hint(level?'配方不对，倒掉这杯 · 扣 1.5 秒':'从左到右，跟着配方点',.92);
      return;
    }
    order.done++;
    api.note(405+order.done*86,'sine',.17);
    if(order.done!==order.recipe.length)return;
    served++;
    api.fx(slots===1?240:130+active*220,174,'#fff7bd',18);
    api.note(968,'triangle',.21,.06);
    if(served===total){
      api.win('送出 '+total+' 杯，做错 '+errors+' 次。',total*100+Math.ceil(time()*10));
      return;
    }
    queue[active]=tickets.shift()||null;
    if(queue[1-active])active=1-active;
  }
  function update(dt,timeNow) {
    t=timeNow;
    queue.forEach(o=>{if(o)o.age+=dt;});
    if(!time())api.lose('打烊了，还差 '+(total-served)+' 杯。\n按配方从左向右点，做错会重做。');
    else if(queue.some(o=>o?.age>patience))api.lose('有位客人等太久了。\n看订单下方的进度条，先做快见底的那杯。');
  }
  function draw(c) {
    shop(c,480);
    const ink='#672d37';
    queue.forEach((o,i)=>{
      if(!o)return;
      const x=slots===1?240:128+224*i,s=slots===1?1.22:1;
      local(c,x,123,s);
      const selected=active===i;
      box(c,-105,-62,210,132,14,selected?'#fff9e2':'#ffead1',selected?'#a14132':'#bc7548',selected?4:1.5);
      label(c,'#'+String(o.id).padStart(2,'0')+(selected?'  制作中':'  待制作'),0,-41,16,ink);
      const gap=Math.min(50,192/o.recipe.length);
      o.recipe.forEach((k,j)=>{
        const X=(j-(o.recipe.length-1)/2)*gap;
        if(j===o.done&&selected)box(c,X-gap*.5,-22,gap,62,8,'#ffe2a1','#f79543',2);
        food(c,X,-2,gap/58,k);
        label(c,names[k],X,28,13,ink);
        if(j<o.done){
          dot(c,X,0,16,'#368551e8');line(c,'#fff',3,X-8,0,X-2,6,X+9,-6);
        }
      });
      const life=clamp(1-o.age/patience);
      box(c,-91,51,182,8,4,'#ecc9a8');
      if(life>0)box(c,-91,51,182*life,8,4,life>.33?'#68b95f':'#e44d36');
      c.restore();
    });
    const current=queue[active];
    cup(c,240,253,.72,(t-blip<.12 ? .09 : 0),current.done/current.recipe.length);
    const cols=3,rows=Math.ceil(types/cols);
    for(let j=0;j<types;j++){
      const x=90+j%3*150,y=(rows===1?381:342)+Math.floor(j/3)*86;
      const down=j===flash&&t-blip<.12?4:0;
      local(c,x,y+down);
      box(c,-68,-33,136,73,13,'#7c3b37');
      box(c,-68,-36,136,70,13,down?'#ffdd9e':'#fff4d6',ink,2.5);
      food(c,-28,1,.97,j);
      label(c,names[j],26,3,17,ink);
      dot(c,55,-24,10,'#955040');label(c,String(j+1),55,-24,13,'#fff9e1');
      c.restore();
    }
  }
  return {
    goal:'打烊前做好 '+total+' 杯饮品',startOnly:true,points:true,
    tip:level?'按高亮配方从左到右加料。点订单能换杯，耐心条见底就失败。做错扣 1.5 秒。':
      '照订单从左到右点下方原料，做完自动出杯。打勾表示已经加好。',
    prompt:'按配方顺序点原料',keys:level?'数字键加料 · Q / E 选订单':'数字键 1、2、3 加料',
    down(x,y){
      if(y<200&&level){const i=+(x>=240);if(queue[i])active=i;return;}
      const a=Math.floor((x-15)/150),j=types<=3?0:Math.floor((y-300)/86);
      if(a>=0&&a<3&&y>=(types<=3?340:300)&&y<(types<=3?426:470))pour(j*3+a);
    },
    key(k,on){if(!on)return;if((k==='q'||k==='e')&&queue[+(k==='e')])active=+(k==='e');else pour(Number(k)-1);},
    stats:()=>['出杯 '+served+' / '+total,'剩 '+time().toFixed(1)+' 秒'],draw,update
  };
}
