import { sky, box, oval, dot, line, local, path, star, sparks, rng, mod, dist, label, glow } from '../mini/art.js';
import { dirs } from '../mini/grid.js';

const colors=['#fada51','#a1ff88','#64deff','#ff9eca','#c9a3ff','#ff9755'];
const tones=[392,440,523,587,659,784];
function forest(c,w=480) {
  sky(c,'#111a3a','#15575c','#0c2639');
  glow(c,w/2,170,204,'#89fa9166');
  const r=rng(126);
  for(let j=0;j<24;j++){
    const x=r()*w;
    local(c,x,0,.4+r(),r()*.3-.15);
    const bark=j%2?'#06152b5c':'#040c233d';
    line(c,bark,16,0,0,0,458);
    line(c,bark,8,0,164,37,131,49,90);c.restore();
  }
  for(let i=0;i<80;i++) {
    const x=r()*w,y=r()<.55?r()*73:451-r()*62;
    oval(c,x,y,15+r()*51,6+r()*15,i%2?'#092237b9':'#0f4351ce',null,1,r()*3.14);
  }
  sparks(c,83,145,'#c8fb80c7',w,480,1.35);
}
function bug(c,x,y,s,i,on,t,angle=0) {
  const a=colors[i],ink='#15273c';
  local(c,x,y,s,angle);
  glow(c,0,11,on?101:48,a+(on?'ec':'61'));
  if(on) {
    glow(c,0,12,74,a+'b2');
    for(let k=0;k<4;k++){
      const angle=k*1.57+.47;
      star(c,Math.cos(angle)*49,Math.sin(angle)*45,5,'#ffffc7');
    }
  }
  for(const d of [-1,1]){
    line(c,ink,3,d*6,-21,d*14,-34,d*20,-35);
    dot(c,d*20,-35,3.4,a);
    oval(c,d*22,-4,13,25,on?'#f4ffff':'#83b5c9','#e6ffffa8',1.5,d*(.86+.14*Math.sin(t*21)));
    oval(c,d*23,-4,4,14,'#ffffff55',null,1,d*.87);
  }
  oval(c,0,9,18,24,on?'#ffffbd':a,ink,3);
  dot(c,-7,12,4,'#ffffefb6');
  oval(c,0,-12,23,17,'#263f53',ink,2.6);
  for(const d of [-1,1]){
    dot(c,d*9,-13,4.2,'#fff');dot(c,d*8,-13,2.6,ink);
    oval(c,d*14,-6,3,1.8,'#ff9c8c');
  }
  path(c,'M-4 -7Q0 -2 4 -7',null,'#fff0bc',1.8);
  c.restore();
}
export function cover(c) {
  forest(c,640);
  for(let i=0;i<5;i++) {
    const x=[94,492,113,527,301][i],y=[99,80,283,244,174][i];
    bug(c,x,y,[1.12,1.36,1.25,1.73,3.42][i],[3,1,4,2,0][i],true,i,i%2?-.29:.22);
  }
}
export const spots=[[122,150],[358,150],[122,337],[358,337],[240,145],[240,339]];
export function phrases(level,seed=0) {
  const length=[2,4,5,5,6,7][level],count=[4,4,6,6,6,6][level];
  const r=rng(seed+598+level);
  return Array.from({length:level>2?3:2},(_,i)=>{
    const seq=[];
    for(let j=0;j<length+i;j++) {
      let v=Math.floor(r()*count);
      if(v===seq.at(-1))v=(v+1+Math.floor(r()*(count-1)))%count;
      seq.push(v);
    }
    return seq;
  });
}
export default function create(api,level) {
  const count=level<2?4:6, rows=phrases(level,api.seed),beat=[.78,.61,.56,.58,.52,.47][level];
  let stage=0,show=0,t=0,mark=.59,waiting=false,lit=-1,until=0,pos=0,errors=0,cursor=-1;
  const reverse=()=>level>=3 && (level===5||stage%2===1);
  function flash(i) {
    lit=i;until=t+beat*.59;
    api.note(tones[i],'sine',beat*.65,0,.09);
    api.note(tones[i]*2,'triangle',.14,.034,.018);
  }
  function tap(i) {
    if (!waiting||i<0||i>=count)return;
    const seq=rows[stage], expect=seq[reverse()?seq.length-1-pos:pos];
    if(i!==expect){
      errors++;api.note(185,'triangle',.22);
      if(errors>(level?1:2)) {
        api.lose('第 '+(pos+1)+' 只应该是 '+(expect+1)+' 号。\n'+(reverse()?'这一轮要倒着回放。':'试着把数字分成两三个一组来记。'));return;
      }
      api.hint('这一只不对，再看一遍',.85);waiting=false;
      pos=show=0;mark=t+1.12;lit=-1;return;
    }
    flash(i);api.fx(...spots[i],colors[i],6);pos++;
    if(pos===seq.length) {
      if(stage===rows.length-1){api.win('记住了全部 '+rows.length+' 轮，失误 '+errors+' 次。');return;}
      pos=0;stage++;show=0;waiting=false;mark=t+1.16;api.hint('下一轮'+(reverse()?'倒序':'顺序')+'回放',1);
    }
  }
  function update(dt,time) {
    t=time;
    if(t>=until)lit=-1;
    if(!waiting&&t>=mark) {
      if(show===rows[stage].length){waiting=true;api.note(930,'triangle',.12);}
      else {flash(rows[stage][show++]);mark+=beat;}
    }
  }
  function draw(c) {
    forest(c);
    const n=rows[stage].length;
    box(c,72,18,336,47,23,'#082034de','#e3ffc640',1.4);
    label(c,(waiting?'轮到你了':'看闪光')+'  ·  '+(reverse()?'倒序':'顺序')+'回放',240,41,20,waiting?'#e5ff8c':'#fffbd7');
    for(let i=0;i<count;i++){
      const [x,y]=spots[i],on=i===lit;
      dot(c,x,y,52,on?colors[i]+'66':'#0c223778',cursor===i?'#fff':on?'#ffffa2':'#bdffe33d',cursor===i?4:2);
      bug(c,x,y+(on?-3:Math.sin(t*2.35+i*2.7)*2),on?1.27:1.05,i,on,t);
      dot(c,x,y+52,15,'#132b3b',colors[i],1.6);
      label(c,String(i+1),x,y+52,17,'#fffde5');
    }
    for(let j=0;j<n;j++)dot(c,240+(j-(n-1)/2)*27,448,7,j<(waiting?pos:show)?'#d4ff94':'#224b56','#b9e99f',1.5);
  }
  return {
    goal:'记住闪光，完成 '+rows.length+' 轮',startOnly:true,
    tip:level>=3?'看清每轮提示。顺序从头点，倒序从最后一只点。第二次失误会重来。':'先看萤火虫依次发亮，出现「轮到你了」后照顺序点。出错会重放。',
    prompt:level>=3?'等闪光结束，留意顺序或倒序':'等闪光结束，再按顺序点',keys:'数字键 1 至 '+count+' · 方向键与空格也能操作',
    stats:()=>['第 '+(stage+1)+' / '+rows.length+' 轮','失误 '+errors+' / '+(level?1:2)],
    down(x,y){cursor=-1;tap(spots.slice(0,count).findIndex(([u,v])=>dist(x,y,u,v)<59||dist(x,y-51,u,v)<24));},
    key(k,on){
      if(!on)return;
      if(Number(k))tap(Number(k)-1);
      if(k==='ok')tap(Math.max(0,cursor));
      if(dirs[k]){
        const rows=count===4?[0,1,2,3]:[0,4,1,2,5,3];
        cursor=rows[mod(rows.indexOf(Math.max(0,cursor))+dirs[k][0]+dirs[k][1]*(count/2),count)];
      }
    },draw,update
  };
}
