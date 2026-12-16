import { sky, box, oval, dot, poly, line, local, grad, path, star, arc, rng, clamp, dist, TAU, trail } from '../mini/art.js';

export const courses=[
  {tee:[240,366],hole:[240,108],limit:3,walls:[],ponds:[],sand:[]},
  {tee:[143,366],hole:[164,94],limit:3,walls:[[23,213,259,33]],ponds:[],sand:[[66,277,80,42]]},
  {tee:[84,397],hole:[388,399],limit:3,walls:[[211,197,44,262]],ponds:[[273,147,113,66]],sand:[[104,209,90,46]]},
  {tee:[87,90],hole:[384,391],limit:4,walls:[[174,20,32,220],[295,235,33,225]],ponds:[[78,314,96,84]],sand:[[219,280,61,112]]},
  {tee:[89,385],hole:[381,93],limit:4,walls:[[20,255,170,36],[272,178,188,35],[182,81,39,100]],ponds:[[261,323,147,71],[68,98,74,100]],sand:[[245,239,98,45]]},
  {tee:[236,404],hole:[233,223],limit:5,walls:[[127,127,225,31],[128,152,31,144],[321,149,31,147],[136,280,133,30]],
    ponds:[[306,326,73,63],[48,210,59,79]],sand:[[168,331,68,33],[213,51,110,55]]}
];
const bounds=[[0,0,23,480],[457,0,23,480],[0,0,480,23],[0,457,480,23]];
const R=9;
function inside(x,y,rect) {
  const [a,b,w,h]=rect;
  return x>=a&&x<=a+w&&y>=b&&y<=b+h;
}
function reflect(ball,rect) {
  const [a,b,w,h]=rect;
  const dx=ball.x-clamp(ball.x,a,a+w),dy=ball.y-clamp(ball.y,b,b+h);
  const d=Math.hypot(dx,dy);
  if (d>=R || !d) return false;
  const nx=dx/d,ny=dy/d,v=ball.vx*nx+ball.vy*ny;
  ball.x+=nx*(R-d);ball.y+=ny*(R-d);
  if (v>=0)return false;
  ball.vx-=1.88*v*nx;ball.vy-=1.88*v*ny;
  return true;
}
export function shot(x,y,angle,power) {
  const speed=Math.sqrt(2*145*power);
  return {x,y,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed};
}
export function step(ball,course,dt) {
  ball.x+=ball.vx*dt;ball.y+=ball.vy*dt;
  let hit=false;
  for(const rect of bounds) if(reflect(ball,rect)) hit=true;
  for(const rect of course.walls) if(reflect(ball,rect)) hit=true;
  if(course.ponds.some(r=>inside(ball.x,ball.y,r)))return 'water';
  const v=Math.hypot(ball.vx,ball.vy),d=dist(ball.x,ball.y,...course.hole);
  if (d<15 && v<300) return 'hole';
  const sand=course.sand.some(r=>inside(ball.x,ball.y,r));
  const friction=(sand?552:145)*dt;
  if(v<=friction)return 'stop';
  ball.vx*=1-friction/v;ball.vy*=1-friction/v;
  return hit?'bounce':'';
}
function fairway(c,w) {
  sky(c,'#49c97b','#1b9d6f');
  for(let i=-6;i<9;i++){
    const x=i*96;
    poly(c,'#d1ffd219',[x,0,x+46,0,x+526,480,x+480,480]);
  }
  const r=rng(813);
  for(let i=0;i<225;i++) {
    const x=r()*w,y=r()*480;
    line(c,i%2?'#f4ffb945':'#16633745',1.3,x,y,x+3,y-3);
  }
}
function wall(c,x,y,w,h) {
  box(c,x,y+6,w,h,6,'#175f59a6');
  box(c,x,y,w,h,5,'#85583c','#453b36',2);
  box(c,x,y,w,h-5,5,grad(c,y,y+h,'#ffdc84','#e89e51'),'#ffe5af',1.8);
  for(let i=32;i<Math.max(w,h);i+=45) {
    if(w>h)line(c,'#a069398a',2,x+i,y+1,x+i,y+h-6);
    else line(c,'#a069398a',2,x+1,y+i,x+w,y+i);
  }
}
function cup(c,x,y,s=1) {
  local(c,x,y,s);
  oval(c,0,2,17,16,'#174839','#a0f697',2);
  oval(c,0,-1,15,13,'#073a36');
  line(c,'#13684e7d',4,0,0,42,9);
  line(c,'#622e33',5,0,0,0,-53);
  line(c,'white',3,0,0,0,-53);
  path(c,'M2 -54Q18 -59 37 -47L2 -33Z','#ff5448','#bb2c33',1.3);
  path(c,'M4 -53L10 -53L16 -40L10 -38Z','#fff9cd');
  dot(c,0,-54,3,'#ffdf85');
  c.restore();
}
function ballArt(c,x,y,s,a=0) {
  local(c,x,y,s,a);
  dot(c,1,3,10,'#1264438a');
  dot(c,0,0,9,grad(c,-9,9,'#fff','#f2feff','#97b6cb'),'#224759',.9);
  for(let i=0;i<5;i++) dot(c,4*Math.sin(i*1.26),1+4*Math.cos(i*1.26),.85,'#4c6d9366');
  c.restore();
}
function hazard(c,x,y,w,h,pond) {
  const color=pond?'#1e93c0':'#e8c779';
  box(c,x,y,w,h,8,color,'#14775980',3);
  box(c,x+2,y+3,w-4,h-6,6,pond?'#44d4eb':'#ffea9e');
  const r=rng(9);
  for(let i=0;i<w*h/177;i++){
    const u=x+6+r()*(w-21),v=y+6+r()*(h-12);
    if(pond)line(c,'#e0fcfc9c',2,u,v,u+11,v);
    else dot(c,u,v,1.3,'#ca9e66a8');
  }
}
export function cover(c) {
  fairway(c,640);hazard(c,29,12,164,113,true);
  hazard(c,414,249,210,92,false);
  wall(c,0,251,129,36);wall(c,302,13,41,175);
  cup(c,494,167,2.68);
  trail(c,'#fffecf',10,24,116,215,294,307,500,162);
  line(c,'#fcffda',6,122,211,290,300);
  for(let i=0;i<6;i++) {
    const x=118+i*14;
    line(c,'#fff9',5,x,213+i*6,x+52,238+i*6);
  }
  ballArt(c,271,279,5.34,.44);
  star(c,320,222,20,'#fff');star(c,542,192,13,'#ffffc1');
}

export default function create(api,level) {
  const course=courses[level],keys=new Set();
  let ball=shot(...course.tee,0,0), start=course.tee,aim=-Math.PI/2,power=level?320:247,pull,rolling=false,strokes=0,spin=0,sunk=false;
  function hit() {
    if(rolling||power<12)return;
    start=[ball.x,ball.y]; ball=shot(...start,aim,power);rolling=true; strokes++;
    api.note(754,'triangle',.13);api.note(280,'sine',.08);
  }
  function update(dt) {
    if(!rolling) {
      aim+=(keys.has('right')-keys.has('left'))*dt*1.5;
      power=clamp(power+(keys.has('up')-keys.has('down'))*dt*339,18,956);
      return;
    }
    const result=step(ball,course,dt);
    spin+=Math.hypot(ball.vx,ball.vy)*dt/9;
    if(!result)return;
    if(result==='bounce'){api.note(451,'triangle',.08);return;}
    rolling=false;
    if(result==='hole'){
      sunk=true;api.fx(...course.hole,'#feff94',27);
      api.win('第 '+strokes+' 杆进洞！',1000-100*(strokes-1));return;
    }
    if(result==='water'){
      api.fx(ball.x,ball.y,'#85faff',22);api.hint('落水，返回本杆起点');
      ball=shot(...start,0,0);
    }
    if(strokes>=course.limit) {
      api.lose('距球洞还差约 '+Math.ceil(dist(ball.x,ball.y,...course.hole)/18)+' 个球身。\n'+
        (result==='water'?'避开蓝色水塘再试。':'拉短一点方便停球，也可以借木板反弹。'));
    }
    aim=Math.atan2(course.hole[1]-ball.y,course.hole[0]-ball.x);
    power=clamp(dist(ball.x,ball.y,...course.hole),35,390);
  }
  function drag(x,y) {
    if(!pull)return;
    const dx=pull[0]-x,dy=pull[1]-y;
    aim=Math.atan2(dy,dx);
    power=clamp(Math.hypot(dx,dy)*3.55,0,956);
  }
  function draw(c) {
    fairway(c,480);
    for(const rect of course.ponds)hazard(c,...rect,true);
    for(const rect of course.sand)hazard(c,...rect,false);
    cup(c,...course.hole);
    for(const rect of [...bounds,...course.walls])wall(c,...rect);
    if(!rolling&&!sunk){
      const ghost=shot(ball.x,ball.y,aim,power);
      let x=ball.x,y=ball.y;
      for(let j=0;j<440;j++){
        const status=step(ghost,course,1/120);
        if(dist(x,y,ghost.x,ghost.y)>12){
          x=ghost.x;y=ghost.y;
          dot(c,x,y,2.7,'#fffecfbf');
        }
        if(status && status!=='bounce')break;
        if(level&&j>64)break;
      }
      dot(c,ghost.x,ghost.y,9,null,'#ffffd8',2);
      if(pull){
        const [u,v]=pull,endX=u-Math.cos(aim)*power/3.55,endY=v-Math.sin(aim)*power/3.55;
        line(c,'#143a5d80',6,u,v,endX,endY);
        dot(c,endX,endY,11,'#fff8','#fcfffb',2);
      }
      dot(c,ball.x,ball.y,15,null,'#fcffcd9a',3);
      arc(c,ball.x,ball.y,15,-Math.PI/2,TAU*power/956-Math.PI/2,'#ffde65',3);
    }
    if(!sunk)ballArt(c,ball.x,ball.y,1,spin);
  }
  return {
    goal:course.limit+' 杆内进洞', points:true,
    tip:'在画面任意处向后拉，松手击球。拉得越远力越大。'+
      (level<2?'白点预览球路，能借木板反弹。':'黄沙减速，落水退回本杆起点。'),
    keys:'← → 瞄准 · ↑ ↓ 力度 · 空格击球',prompt:'向后拖动蓄力，松手击球',
    stats:()=>['用杆 '+strokes+' / '+course.limit, '力度 '+Math.round(power/9.56)+'%'],
    draw,update,down(x,y){if(!rolling){pull=[x,y];power=0;}},
    move:drag,up(x,y){if(pull){drag(x,y);pull=null;hit();}},
    cancel(){keys.clear();pull=null;},
    key(k,on){if(k==='ok'&&on)hit();else on?keys.add(k):keys.delete(k);}
  };
}
