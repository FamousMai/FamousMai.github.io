import { sky, box, oval, dot, line, local, grad, path, star, poly, sparks, rng, label, glow, clamp, arrow, trail } from '../mini/art.js';

function space(c,w=480) {
  sky(c,'#0c0f34','#322366','#9054a3');
  sparks(c,81,175,'#fffbfaac',w,455,1.4);
  glow(c,350,96,150,'#a962fb88');
  local(c,355,102,1,-.29);
  oval(c,0,0,99,24,null,'#e6b9ffc4',4);
  dot(c,0,0,56,grad(c,-56,56,'#ffe596','#fd997c','#cd5293','#603393'));
  c.save(); c.clip();
  for (let i=0;i<6;i++) line(c,'#ffe4bf4a',5+i,-60,i*18-47,60,i*18-47);
  c.restore();
  path(c,'M-99 0 C-99 34 99 34 99 0',null,'#ffdeffcf',5);
  path(c,'M-88 9 Q0 53 86 10',null,'#ae87ffbb',2);
  c.restore();
  for(let j=0;j<2;j++) {
    const r=rng(j*113+23);
    for(let i=0;i<12;i++){
      const x=i*63,y=259+r()*87+j*60;
      poly(c,['#493a84','#2a245e'][j],[x-84,470,x-50,y+30,x,y,x+18,y+2,x+73,y+47,x+123,470]);
      poly(c,['#9762b2','#55438c'][j],[x-45,y+31,x,y,x+18,y+2,x-10,y+37,x-45,y+60]);
    }
  }
}
function earth(c,y,w=480) {
  box(c,0,y,w,480-y,0,grad(c,y,480,'#54477e','#171936'));
  const r=rng(749);
  for(let i=0;i<36;i++){
    const x=r()*w,s=r()*16,Y=y+6+r()*65;
    oval(c,x,Y,s,s*.32,'#9584ca');
    oval(c,x,Y-1,s,s*.31,'#332950');
  }
  line(c,'#b2a2df',4,0,y,w,y);
}
function pad(c,x,y,w,on=true) {
  local(c,x,y);
  const a=on?'#8affd9':'#ff9572';
  glow(c,0,0,w*.75,on?'#5affdf59':'#ff957259');
  box(c,-w*.48,0,w*.96,31,4,'#31294e');
  box(c,-w/2,0,w,14,3,'#493760','#c4b4ff',1);
  line(c,a,4,-w/2,0,w/2,0);
  for(let i=-w/2+8;i<w/2;i+=15) line(c,'#ffd677',5,i,4,i-4,11);
  for(const d of [-1,1]){
    line(c,'#9090db',3,d*w/2,0,d*w/2,-23);
    dot(c,d*w/2,-24,4,a);glow(c,d*w/2,-24,14,a);
  }
  line(c,a,3,-11,-24,0,-16,11,-24);
  c.restore();
}
function ship(c,x,y,s,bank,thrust,t,steer) {
  local(c,x,y,s,bank);
  const ink='#201946';
  if(thrust) {
    const h=43+Math.sin(t*46)*7;
    glow(c,0,37,45,'#ff9450cb');
    poly(c,'#ff8a48',[-10,16,-13,31,0,h+15,12,29,10,16]);
    poly(c,'#fff5ab',[-7,18,0,h,8,18]);
    poly(c,'#fffffa',[-4,18,0,32,4,18]);
  }
  for(const d of [-1,1]) {
    local(c,0,0,d,0,1);
    if(steer===-d) poly(c,'#f8fbaa',[21,-6,39,0,21,6]);
    line(c,ink,5,10,5,19,16,22,25);
    line(c,'#d8dcff',2,10,5,19,16,22,25);
    box(c,15,22,14,4,2,'#ffa64d',ink,1.5);
    box(c,13,-7,10,17,3,grad(c,-7,10,'#ffcd58','#f48453'),ink,1.6);
    box(c,19,-4,7,8,1,'#916daa',ink,1.2);
    c.restore();
  }
  line(c,'#ffebdd',2,-7,-16,-11,-29);dot(c,-11,-29,3,'#ff6b64',ink,1);
  poly(c,'#8b75be',[-8,8,9,8,13,19,-13,19],ink,2);
  path(c,'M-17 8 Q-18 -22 0 -23 Q17 -23 18 8 L12 14H-12Z',grad(c,-20,12,'#fff','#e2e7ff','#9096c9'),ink,2.2);
  box(c,-13,-12,26,17,8,grad(c,-12,5,'#1b244d','#268dc1'),'#1e2352',1.6);
  line(c,'#90f7ff',2,-9,-6,-6,-9,2,-9);
  dot(c,7,-3,2,'#7fffff');
  box(c,-9,8,18,4,2,'#554886');dot(c,-4,10,1.3,'#ff8d69');
  c.restore();
}
export function cover(c) {
  space(c,640);
  local(c,176,12,1.2);
  glow(c,350,96,162,'#8a68f955');c.restore();
  earth(c,328,640);
  pad(c,458,304,260);
  for(let i=0;i<9;i++) {
    const x=58+i*47; oval(c,x,322-Math.sin(i)*6,39,9+i%4*8,'#b6a1f065');
  }
  ship(c,235,146,3.83,.26,true,1,-1);
  star(c,498,93,15,'#fff'); star(c,90,171,8,'#ffe6a8');
}

export function flight(level) {
  const w=[192,124,112,106,98,90][level],wind=[0,7,-11,13,-14,16][level];
  const x0=[240,137,329,125,343,117][level],x1=[240,305,143,280,174,320][level];
  const sway=[0,0,0,38,48,56][level], omega=.59+level*.055;
  const vertical=[72,53,49,47,44,41][level], side=[55,38,35,33,31,29][level];
  const padAt=t=>({x:x1+sway*Math.sin(t*omega),vx:sway*omega*Math.cos(t*omega)});
  return {w,wind,x0,vertical,side,padAt,fuel:[5,4.6,4.3,4.1,4,3.9][level]};
}
export default function create(api,level) {
  const {w,wind,x0,vertical,side,padAt,fuel:capacity}=flight(level);
  let t=0, x=x0, y=97, vx=0, vy=8, fuel=capacity, steer=0, burn=false, touch=null, landed=false;
  const keys=new Set(), deck=403;
  function update(dt,time) {
    t=time;
    steer=fuel>0 ? clamp(+keys.has('right')-keys.has('left')+(touch||0),-1,1) : 0;
    burn=fuel>0 && (touch!==null || keys.has('up') || keys.has('ok'));
    // The training pad has automatic throttle reduction near the ground.
    // In later stages holding the thruster can send the lander back up.
    let power=burn?163:0;
    if(!level && burn && y>=188)power=clamp(64+(vy-38)/dt,0,163);
    fuel=Math.max(0,fuel-(power/163+Math.abs(steer)*.12)*dt);
    if(burn && Math.floor(time*13)!==Math.floor((time-dt)*13))api.note(74,'triangle',.1,0,.03);
    vx+=(wind+steer*123-vx*.55)*dt;
    vy+=(64-power)*dt;
    x+=vx*dt; y+=vy*dt;
    if(x<10||x>470||y<15) {api.lose('飞出了着陆区。\n短按修正方向，别一直按住。');return;}
    if(y+25<deck)return;
    const pad=padAt(t);
    burn=false;steer=0; y=deck-25;
    const why=Math.abs(x-pad.x)>w/2-20?'没对准平台，两条支腿都要落在黄线内。':
      vy>vertical?'下降太快了，再早一点点火减速。':
      Math.abs(vx-pad.vx)>side?'横向滑得太快，落地前向反方向轻推。':'';
    if(why) {
      api.fx(x,y+18,'#ff9964',21);api.lose(why+'\n着陆前，让两项速度都变绿。');return;
    }
    landed=true; api.fx(x,y+24,'#c1ffe8');
    api.win('平稳着陆，燃料还剩 '+Math.round(fuel/capacity*100)+'%。',
      Math.round(fuel*125+(vertical-vy)*4+(side-Math.abs(vx-pad.vx))*3));
  }
  function draw(c) {
    space(c); earth(c,428);
    const p=padAt(t);
    pad(c,p.x,deck,w,Math.abs(x-p.x)<=w/2-20);
    trail(c,'#e1fafa89',2,9,p.x,deck-48,p.x,209);
    if(!level && !landed && (y<213 || !burn && vy>72)) {
      trail(c,'#ffe287',3,9,35,224,365,224);
      box(c,366,206,92,35,10,'#ffe28c');
      label(c,y<198?'点火线':'按住点火',412,224,16,'#4c2b44');
    }
    if(wind) {
      const angle=wind>0?0:Math.PI;
      for(let i=0;i<4;i++) arrow(c,44+i*15,92,angle,'#f7dbff',.55);
    }
    if(!landed) oval(c,x,deck+1,17+16*(y/403),4,'#13143480');
    ship(c,x,y,1,steer*.16,burn,t,steer);
    const relative=Math.abs(vx-p.vx);
    for(const [i,v,lim,text] of [[0,relative,side,'横移'],[1,Math.max(0,vy),vertical,'下降']]) {
      const X=16+i*230;
      box(c,X,15,218,41,12,'#181633de','#b7baf950',1);
      const color=v<=lim?'#83ffce':'#ff8e73';
      dot(c,X+21,35,5,color);
      label(c,text+'  '+Math.ceil(v)+' / '+lim,X+117,36,17,color,750);
    }
    box(c,21,448,438,13,6,'#131932','#c1b0f5',1.5);
    box(c,24,451,432*fuel/capacity,7,4,fuel<1?'#ff9681':'#ffc765');
  }
  function touchAt(x){touch=x<158?-1:x>322?1:0;}
  return {
    goal:level>=3?'跟住移动平台，减速着陆':'两项速度都在绿区时着陆',points:true,startOnly:true,
    tip:level?'短按点火控速，按住会向上飞。左右侧推对准平台，落地时两项速度都要变绿。':
      '等飞船的脚碰到黄线，按住点火直到着陆。第一关会自动限制推力。',
    keys:'← → 侧推 · ↑ 或空格点火',buttons:[['left','←'],['up','点火'],['right','→']],
    down:touchAt,move:touchAt,up(){touch=null;},cancel(){touch=null;keys.clear();},
    key(k,on){on?keys.add(k):keys.delete(k);},update,draw,
    stats:()=>['燃料 '+Math.ceil(fuel/capacity*100)+'%',wind?'侧风 '+(wind>0?'→ ':'← ')+Math.abs(wind):'无风']
  };
}
