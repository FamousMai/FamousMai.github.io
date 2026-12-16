// Input recordings and simple deterministic controllers for the published game logic.
// They use the same key and pointer handlers as a player. No level or win state is set.
import {grid} from '../../game/mini/grid.js';
import {schedule} from '../../game/night-ferry/play.js';
import {piste} from '../../game/snow-turn/play.js';
import {boards} from '../../game/star-quilt/play.js';
import {race,flipTime} from '../../game/twin-rail/play.js';
import {orders} from '../../game/tea-rush/play.js';
import {mechanism} from '../../game/dial/play.js';
import {tables} from '../../game/sum-trail/play.js';
import {holds} from '../../game/tile-dock/play.js';
import {clamp,dist} from '../../game/mini/art.js';
import {target} from '../../game/lotus-hop/play.js';
import {course,center} from '../../game/cloud-dive/play.js';
import {chart} from '../../game/drum-fest/play.js';
import {layout} from '../../game/canal/play.js';
import {flight} from '../../game/moon-lander/play.js';
import {transfer,angularSpeed,radius,velocity} from '../../game/orbit-link/play.js';
import {courses,shot,step} from '../../game/bay-putt/play.js';
import {phrases} from '../../game/firefly/play.js';

export const fps=120,dt=1/fps;
export const seed=77751;
export function inputs(id,L,roundSeed=seed) {
  const events=[];
  const at=(t,type,...args)=>events.push([Math.round(t*fps),type,...args]);
  const key=(t,k,on)=>at(t,'key',k,on);
  const tap=(t,k)=>{key(t,k,true); key(t+.031,k,false);};
  const press=(t,x,y)=>{at(t,'down',x,y);at(t+.03,'up',x,y);};
  const direction=k=>({u:'up',d:'down',l:'left',r:'right'})[k];
  if(id==='lotus-hop') {
    const n=[3,5,6,7,8,9][L],speed=[225,273,296,316,337,352][L];
    let t=.16;
    for(let j=0;j<n;j++){
      key(t,'ok',true);
      let power=45;
      while(power < target(L,j,t+.49).d) {power+=speed*dt;t+=dt;}
      key(t,'ok',false); t+=1;
    }
  }
  if(id==='ice-mail') {
    const moves=['rdl','uruldlu','urudlurdu','rdluruldurd','ulurldrdrulur','dlurulrurldrldru'];
    Array.from(moves[L]).forEach((d,i)=>tap(i*.63,direction(d)));
  }
  if(id==='cloud-dive') {
    const {speed,gates}=course(L);
    let y=237,vy=0,up=false,started=false;
    for(let i=0;i<3600;i++) {
      const t=i*dt;
      const j=gates.findIndex(g=>g.x-107-t*speed>=-33);
      if(j<0)break;
      const g=gates[j],time=(g.x-107)/speed;
      const next=center(g,time),a=(gates[j-1]?.x-107)/speed||0,prev=j?center(gates[j-1],a):237;
      const target=prev+(next-prev)*clamp((t+.22-a)/(time-a));
      const want=y+vy*.16>target+2;
      if(i%7===0 && up!==want){started=true;up=want;key(t,'ok',up);}
      if(started||t+dt>.76){
        vy+=((up?-197:174)-vy)*dt*4.35;y+=vy*dt;
      }
    }
  }
  if(id==='drum-fest') {
    chart(L).notes.forEach(n=>tap(n.at,n.side?'right':'left'));
  }
  if(id==='canal') {
    const {turns,n}=layout(L);
    let t=0;
    turns.forEach((count,i)=>{
      for(let j=0;j<count;j++) {press(t,20+(i%n+.5)*440/n,20+((i/n|0)+.5)*440/n);t+=.13;}
    });
  }
  if(id==='moon-lander') {
    const {padAt,x0,wind}=flight(L);
    let x=x0,y=97,vx=0,vy=8,burn=false,steer=0;
    for(let i=0;i<1300;i++) {
      const t=i*dt,p=padAt(t),height=378-y;
      if(i%8===0){
        const error=(p.x-x)*1.46+p.vx-vx;
        const side=error>6?1:error< -6?-1:0;
        if(side!==steer) {
          if(steer)key(t,steer===1?'right':'left',false);
          if(side)key(t,side===1?'right':'left',true);
          steer=side;
        }
        const up=vy>Math.min(97,Math.sqrt(22**2+130*height));
        if(up!==burn) {key(t,'up',up);burn=up;}
      }
      vx+=(wind+steer*123-vx*.55)*dt;
      vy+=(64-(burn?163:0))*dt;
      x+=vx*dt;y+=vy*dt;
      if(y>=378) break;
    }
  }
  if(id==='macarons') {
    const moves=['021021','1425240201041015013523','0516150105313623024541423436','0607304347242026121401303237575056',
      '061721263723424746040630131712525045','0718312347576846482402501518143134035057616026'];
    Array.from(moves[L]).forEach((k,i)=>tap(i*.18,String(1+Number(k))));
  }
  if(id==='orbit-link') {
    let t=0,x=116,y=335,a=-3.51,sign=1;
    for(let i=0;i<[3,4,5,6,7,8][L];i++) {
      let done=false;
      for(let j=0;j<1250;j++) {
        a+=angularSpeed[L]*dt*sign;t+=dt;
        if(j<23)continue;
        const px=x+Math.cos(a)*radius,py=y+Math.sin(a)*radius;
        const dx=Math.cos(a+sign*Math.PI/2),dy=Math.sin(a+sign*Math.PI/2);
        const g=transfer(L,i,t),d=dist(px,py,g.x,g.y);
        const future=transfer(L,i,t+d/velocity); const range=dist(px,py,future.x,future.y);
        if(dist(px+dx*range,py+dy*range,future.x,future.y)>g.radius*.28)continue;
        tap(t,'ok');
        for(let k=1;k<240;k++) {
          t+=dt;
          const p=transfer(L,i,t),X=px+dx*k*velocity*dt,Y=py+dy*k*velocity*dt;
          if(dist(p.x,p.y,X,Y)<=p.radius) {
            x=p.x;y=p.y;a=Math.atan2(Y-y,X-x);sign=L&&i%2===0?-1:1;done=true;break;
          }
        }
        break;
      }
      if(!done)throw new Error('Transfer '+i+' could not be planned');
    }
  }
  if(id==='bay-putt') {
    const points=[[],[[330,298],[345,151]],[[81,95],[422,79]],[[154,299],[345,173]],[[222,281],[235,137]],[[400,416],[388,305],[305,316],[301,227]]];
    const course=courses[L];let [x,y]=course.tee,t=0;
    for(const [a,b] of [...points[L],course.hole]){
      const angle=Math.atan2(b-y,a-x),power=dist(x,y,a,b)+4;
      const ball=shot(x,y,angle,power);
      at(t,'down',240,240);
      at(t+.23,'up',240-Math.cos(angle)*power/3.55,240-Math.sin(angle)*power/3.55);
      t+=.32;
      for(let j=0;j<600;j++){
        const status=step(ball,course,dt);t+=dt;
        if(status&&status!=='bounce')break;
      }
      x=ball.x;y=ball.y;
    }
  }
  if(id==='firefly') {
    const rows=phrases(L,roundSeed),beat=[.78,.61,.56,.58,.52,.47][L];
    let t=.6;
    rows.forEach((row,i)=>{
      t+=row.length*beat+.2;
      const seq=L>=3&&(L===5||i%2===1)?row.reverse():row;
      seq.forEach(v=>{tap(t,String(v+1));t+=.17;});
      t+=1;
    });
  }
  if(id==='night-ferry') {
    const {ships,speed}=schedule(L,roundSeed),signs=[0,0,0];
    for(const b of ships) {
      const split=L?Math.floor(b.dest/2):b.dest;
      if(split!==signs[0]){tap(b.start+((L?137:206)+24)/speed-.44,'1');signs[0]=split;}
      if(L&&b.dest%2!==signs[1+split]) {
        tap(b.start+299/speed-.44,String(2+split));signs[1+split]=b.dest%2;
      }
    }
  }
  if(id==='rice-run'){
    const walk=['rr','uuulDrddllluuRRDrdL','rddrRRuulDDldRdrUUdrU','urrddlLdddrUUddlllluRRdrUUUUluR',
      'dllulDrdLLLddRurDDrdrruLLdLUUUUluR','uuulldldRlLruulldDDuuuuRRRdddRdrUdddlLLL'][L];
    Array.from(walk.toLowerCase()).forEach((d,i)=>tap(i*.193,direction(d)));
  }
  if(id==='snow-turn') {
    const {gates}=piste(L);
    at(0,'down',240,297);
    gates.forEach(g=>at(g.when-.62,'move',g.center,297));
    at(gates.at(-1).when,'up',gates.at(-1).center,297);
  }
  if(id==='star-quilt'){
    const paths=[
      [[0,1,2],[3,6,7],[4,5,8]],
      [[12,13,14,15,11,7],[3,2,6,5],[1,0,4,8,9,10]],
      [[16,21,20],[15,10,11,12,17,22,23],[24,19,18,13,8,7,6,5,0],[1,2,3,4,9,14]],
      [[1,7,13,19,25],[26,20,21,22,16],[10,9,15,14],[8,2,3,4,5,11,17,23,29,35,34],[28,27,33,32,31,30,24,18,12,6,0]],
      [[7,8,14,13,19,25,26,27,28],[22,23,29,35,34,33,32,31],[30,24,18,12,6,0,1,2,3,9,10],[4,5,11,17,16,15,21,20]],
      [[12,11,10,9,8,7,0],[1,2,3,4,5,6,13,20],[27,34,41,48,47,46,45,44,43,42,35,28,29],[36,37,30,23,24,25,32],[31,38,39,40,33,26,19,18,17,16,15],[22,21,14]]
    ][L];
    const n=boards[L][0],b=grid(n,n,444);
    let t=0;
    for(const p of paths) {
      p.forEach((i,j)=>{at(t,j===0?'down':j===p.length-1?'up':'move',...b.at(i));t+=.13;});
    }
  }
  if(id==='twin-rail') {
    let top=false;
    for(const {when,kind} of race(L).gates) {
      if(kind==='M' || (kind==='B')!==top){
        tap(when-(kind==='M'?flipTime/2:flipTime+.07),'ok');
        top=!top;
      }
    }
  }
  if(id==='tea-rush') {
    let t=.65;
    const {tickets}=orders(L,roundSeed);
    tickets.forEach(o=>{o.recipe.forEach(k=>{tap(t,String(k+1));t+=.32;}); t+=.48;});
  }
  if(id==='light-shift'){
    const moves=[[4],[14,7,11,10],[7,14,10,13,6,8],[16,4,13,20,6,3,23],[13,15,2,17,1,0,5,11,20],[32,2,12,30,11,24,5,0,34,17,31,21]];
    const n=[3,4,4,5,5,6][L],b=grid(n,n,435);
    moves[L].forEach((i,j)=>press(.3+j*.31,...b.at(i)));
  }
  if(id==='dial') {
    const clock=mechanism(L);
    let t=0,base=-Math.PI/2;
    for(let i=0;i<clock.n;i++){
      const s=clock.section(i,base);let ticks=0;
      while(Math.abs(s.at(ticks*dt).error)>.05&&ticks<6*fps)ticks++;
      t+=ticks*dt;tap(t,'ok');base=s.at(ticks*dt).angle;
    }
  }
  if(id==='sum-trail') {
    const solutions=[
      [[0,1,2],[3,4,5],[6,7,8]],[[0,1,5],[2,6,10],[3,7,11],[4,8,9]],
      [[0,1,6],[3,2,7],[4,9,8],[5,10,11],[12,13,14]],
      [[0,1,5,4],[3,2,6,10],[7,11,15,14],[8,12,13,9]],
      [[1,0,5,10],[2,7,8,3],[4,9,14,13],[6,11,16,15],[12,17,18,19]],
      [[1,0,6,7],[2,8,9,15],[3,4,10,16],[5,11,17,23],[14,13,12,18],[19,20,21,22]]
    ];
    const [n,,,layout]=tables[L],b=grid(n,layout.length/n,433,353,240,275);
    solutions[L].flat().forEach((i,j)=>press(.2+j*.13,...b.at(i)));
  }
  if(id==='tile-dock'){
    const moves=[
      [[0,0],[0,2]],
      [[3,0],[3,3],[1,4],[3,9]],
      [[1,1],[3,5],[3,8],[2,11],[0,16]],
      [[3,0],[1,3],[0,6],[3,9],[2,15]],
      [[3,1],[2,3],[1,10],[1,12],[2,19],[3,27]],
      [[3,0],[2,3],[3,7],[2,11],[1,14],[1,18]]
    ][L];
    const [w,h]=holds[L],b=grid(w,h,372,284,240,168);
    let t=.2;
    for (const [n,i] of moves){
      for(let j=0;j<n;j++){tap(t,'q');t+=.14;}
      press(t,...b.at(i));t+=.28;
    }
  }
  return events.sort((a,b)=>a[0]-b[0]);
}

export function simulate(create,L,events,roundSeed=seed) {
  let done,reason,lastHint,idx=0,time=0;
  function finish(win,text,points) {
    if(done!==undefined)throw Error('Two results on same tick');
    done=win;reason=text;
    if(win && (game.points || game.moves) && !(points>0))throw Error('Invalid score');
  }
  const api={seed:roundSeed,note(){},fx(){},hint(m){lastHint=m;},lose:m=>finish(false,m),win:(m,p)=>finish(true,m,p)};
  const game=create(api,L);
  game.start?.();
  const stop=(events.at(-1)?.[0]||0)+25*fps;
  for(let i=0;i<stop && done===undefined;i++){
    while(events[idx]?.[0]===i){
      const [,name,...args]=events[idx++];
      game[name]?.(...args);
    }
    if(done===undefined){time+=dt;game.update?.(dt,time);}
  }
  return {done,reason,lastHint,time:Math.round(time*100)/100,stats:game.stats()};
}
