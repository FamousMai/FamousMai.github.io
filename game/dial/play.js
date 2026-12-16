import { sky, grad, radial, local, poly, box, dot, oval, line, path, arc, label, glow, star, TAU, mod } from '../mini/art.js';

function gear(c,x,y,r,teeth,a) {
  local(c,x,y,r/80,a);
  const gold=grad(c,-80,74,'#ffd891','#a45e38','#e8a761','#895033');
  for(let i=0;i<teeth;i++) {
    local(c,0,0,1,i*TAU/teeth);
    box(c,-8,-80,16,21,2,'#be8045','#552c2a',2);c.restore();
  }
  dot(c,0,0,68,gold,'#572731',3);
  dot(c,0,0,54,'#351b2c','#ffe3a9',2);
  for(let i=0;i<6;i++) {
    local(c,0,0,1,i*TAU/6);
    box(c,-6,-59,12,60,3,'#c98146');c.restore();
  }
  dot(c,0,0,20,gold,'#542733',2);dot(c,0,0,9,'#562e2f','#ffe598',2);
  c.restore();
}
function works(c,t,w=480) {
  sky(c,'#402032','#1f1729','#58283b');
  for(const [x,y,r,n,s] of [[-4,78,122,18,1],[145,-5,68,13,-2],[w-86,-3,102,18,-1],
    [w-14,160,92,18,1],[78,417,137,23,-.8],[w-19,413,101,17,1],[w-156,472,64,12,-1.55]]){
    gear(c,x,y,r,n,t*s*.11);
  }
  box(c,0,0,w,480,0,'#260f2891');
}
function face(c,x,y,s,angle,goal,width,dir,pips,done,flash=0,cover=false) {
  local(c,x,y,s);
  const rim=grad(c,-197,191,'#fff6bb','#e69c43','#9d5439','#eaa555','#ffeeaa');
  dot(c,0,3,209,'#1e1227','#24131e',5);
  dot(c,0,0,205,rim,'#fff0b6',2.5);
  dot(c,0,0,193,'#864125','#722e2a',3);
  dot(c,0,0,188,grad(c,-193,189,'#4b324a','#221832','#3c2942'),'#ffebaa',2);
  for(let j=0;j<60;j++) {
    local(c,0,0,1,TAU*j/60);
    const major=j%5===0;
    line(c,major?'#ffdf91':'#f4d9bba1',major?3.7:1.6,0,-178,0,major?-164:-171);
    if(major)dot(c,0,-199,3.7,'#80503e','#fffdc4',1.4);
    c.restore();
  }
  dot(c,0,0,142,null,'#cb916877',2);
  dot(c,0,0,116,radial(c,0,-48,167,'#513348','#251732'),'#815267',2);
  dot(c,0,0,109,null,'#ba845a',1.4);
  for(let j=0;j<pips;j++) {
    const a=(j+.5)*TAU/pips;
    const X=Math.cos(a)*96,Y=Math.sin(a)*96;
    dot(c,X,Y,6,j<done?'#7cffe4':'#261b2d','#f1ba71',1.7);
    if(j<done)glow(c,X,Y,16,'#8bffb678');
  }
  arc(c,0,0,141,goal-width,goal+width,'#307372',37);
  arc(c,0,0,141,goal-width,goal+width,'#69ffe2',28);
  arc(c,0,0,139,goal-width,goal+width,'#defff4',3);
  local(c,0,0,1,goal);
  poly(c,'#136354',[126,0,142,-10,158,0,142,10]);
  poly(c,'#e2fff9',[135,0,142,-4,149,0,142,4]);
  c.restore();
  if(cover) {
    path(c,'M-33 -3V-21C-33 -69 33 -69 33 -21V-3',null,rim,14);
    box(c,-45,-7,90,62,10,rim,'#ffe3b3',3);
    dot(c,0,17,11,'#582c39');poly(c,'#582c39',[0,18,8,40,-8,40]);
  } else {
    label(c,String(done),-6,-10,55,'#fff3c5');
    label(c,'/ '+pips,10,30,20,'#f3cd99');
    label(c,dir===1?'↻':'↺',50,-20,28,'#ffc574');
  }
  local(c,0,0,1,angle);
  glow(c,149,0,35,'#ff7665d6');
  poly(c,'#ff7149',[112,0,155,-10,185,0,155,10],'#fff2d8',2.5);
  oval(c,155,0,6,5,'#fff8ba');
  c.restore();
  if(flash>0) {
    c.globalAlpha=flash;dot(c,0,0,190,null,'#fff9ca',5);c.globalAlpha=1;
  }
  c.restore();
}
export function cover(c) {
  works(c,8,640);
  gear(c,51,266,139,18,.15);gear(c,573,50,125,17,.05);
  face(c,313,188,1.06,-.49,-.72,.46,1,8,4,0,true);
  star(c,151,110,23,'#ffeabe');star(c,496,246,17,'#fff5ba');
}
export function mechanism(level) {
  const n=[3,6,7,8,9,10][level];
  const speed=[1.45,2.44,2.66,2.89,3.04,3.31][level];
  const range=[.55,.31,.285,.266,.25,.235][level];
  const offsets=[1.98,3.61,2.31,4.22,1.79,3.85,2.85,4.56,2.32,3.1];
  return {
    n,limit:level<2?2:1,
    section(i,base) {
      const dir=level && i%2===1?-1:1;
      const drift=level>=3?(.24+.035*level):0;
      const target=base+dir*offsets[i];
      const rate=speed*(level?[1,.91,1.09,.96,1.16][i%5]:1);
      const w=range*(level?1-i*.012:1);
      return {dir,w,at(t){
        const pulse=level>=2 ? .185*Math.sin(t*4.9):0;
        const angle=base+dir*(t*rate+pulse);
        const goal=target+drift*Math.sin(t*1.75+i);
        const error=mod((angle-goal)*dir+Math.PI,TAU)-Math.PI;
        return {angle,goal,error};
      }};
    }
  };
}
export default function create(api,level) {
  const lock=mechanism(level);
  let hits=0,miss=0,perfect=0,elapsed=0,flash=0,section=lock.section(0,-Math.PI/2);
  function strike() {
    if(flash>.56)return;
    const {angle,error}=section.at(elapsed);
    if(Math.abs(error)>section.w) {
      miss++;api.note(144,'triangle',.19);
      const why=error>0?'过了，下一次早点点':'早了，下一次再等一下';
      if(miss>lock.limit) api.lose('打开了 '+hits+' / '+lock.n+' 层。\n'+why+'。');
      else api.hint(why,.62);
      return;
    }
    if(Math.abs(error)<section.w*.36) {perfect++;api.note(1046,'sine',.18,.04);}
    hits++;flash=1;
    api.note(630+hits*23,'triangle',.23);
    api.fx(240+Math.cos(angle)*142,240+Math.sin(angle)*142,'#8bffef',19);
    if(hits===lock.n){api.win('全部解开，正中菱形 '+perfect+' 次。',hits*100+perfect*55-miss*30);return;}
    section=lock.section(hits,angle);elapsed=0;
  }
  return {
    goal:'解开 '+lock.n+' 层齿轮',points:true,startOnly:true,
    tip:'红针进入绿色弧段就点，正中菱形加分。'+(level>2?'弧段会漂移，每次命中后反转。':level?'命中后会反转和变速。':'可以等它多转一圈。'),
    keys:'按空格锁定',buttons:[['ok','锁定']],down:strike,key(k,on){if(on && k==='ok')strike();},
    stats:()=>['已解 '+hits+' / '+lock.n,'失误 '+miss+' / '+lock.limit],
    update(dt){elapsed+=dt;flash=Math.max(0,flash-dt*4);},
    draw(c,t){
      works(c,t);
      const {angle,goal}=section.at(elapsed);
      face(c,240,240,1.055,angle,goal,section.w,section.dir,lock.n,hits,flash);
    }
  };
}
