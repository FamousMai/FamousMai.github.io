import { box, dot, oval, path, poly, line, sky, sparks, local, grad, glow, star, clamp, label, arc } from '../mini/art.js';

const tones=['#ff6d48','#4befdb'];
function lantern(c,x,y,s) {
  local(c,x,y,s);
  glow(c,0,0,72,'#ff732895');
  box(c,-15,-36,30,72,4,'#41203a');
  oval(c,0,0,26,32,grad(c,-32,32,'#ff5b2f','#ffb73a','#fb4228'),'#ffb740',2);
  for(let j=-3;j<=3;j++) {
    const l=23-j*j*.7;
    line(c,'#b7352e87',1.7,-l,7*j,l,7*j);
  }
  star(c,0,0,13,'#fff5bc',5,0,.56);
  for(let i=-1;i<=1;i++) line(c,'#fa6d31',3,i*4,36,i*5,49);
  c.restore();
}
function festival(c,w) {
  sky(c,'#311939','#50224c','#160f30');
  sparks(c,77,80,'#ffc05f90',w,325,1.9);
  for(let i=-1;i<9;i++){
    const x=i*96;
    poly(c,'#21152e',[x,197,x,126,x-17,128,x+49,78,x+110,128,x+90,126,x+90,199]);
    for(let j=0;j<4;j++) box(c,x+9+18*j,135,12,21,1,'#9b4151');
  }
  for(let i=0;i<=8;i++) lantern(c,i*w/8,15+Math.sin(i*.85)*18,.7);
  for(let j=0;j<4;j++) {
    const x=[82,372,245,553][j],y=[75,130,77,84][j];
    for(let i=0;i<17;i++){
      const a=i*6.28/17,r=32+(i%3)*4;
      line(c,j%2?'#47ece7aa':'#ffb948aa',2,x+Math.cos(a)*18,y+Math.sin(a)*18,x+Math.cos(a)*r,y+Math.sin(a)*r);
    }
  }
}
function drum(c,x,y,s,which,a=0) {
  local(c,x,y,s,a);
  const rim = which?'#137d88':'#c1333b';
  box(c,-49,-7,98,49,12,rim,'#26162d',4);
  for(let i=-2;i<=2;i++) line(c,'#220f3677',4,i*18,1,i*18,41);
  oval(c,0,39,47,13,rim,'#2b1331',4);
  oval(c,0,-2,52,35,tones[which],'#2b1438',4);
  oval(c,0,-2,43,26,'#ffebba','#fffadd',3);
  for(let j=0;j<15;j++) dot(c,Math.cos(j*.419)*47,-2+Math.sin(j*.419)*31,1.8,'#471e35');
  c.restore();
}
function raccoon(c,x,y,s,hands=[0,0]) {
  local(c,x,y,s);
  const ink='#371d38';
  oval(c,0,41,41,40,'#f05445',ink,4);
  path(c,'M-25 28L6 66 28 29','#fff4cc',ink,3);
  for(const d of [-1,1]){
    const beat=hands[d>0?1:0];
    dot(c,d*54,39,14,'#975347',ink,3);
    line(c,ink,10,d*52,45,d*78,beat*68-15);
    line(c,'#ffce85',6,d*52,45,d*78,beat*68-15);
    dot(c,d*33,-29,16,'#925044',ink,3); dot(c,d*33,-29,9,'#f5ac7b');
  }
  oval(c,0,0,49,43,grad(c,-42,43,'#f1aa5c','#c76939'),ink,3);
  oval(c,0,12,44,30,'#ffe7b7');
  for(const d of [-1,1]){
    oval(c,d*21,1,19,14,'#5a3037',null,0,-d*.2);
    oval(c,d*18,-1,4,7,ink); dot(c,d*19,-4,2,'white');
    oval(c,d*32,13,8,4,'#f58356');
  }
  path(c,'M-11 21Q1 42 12 21Z','#ed5c56',ink,2.3);
  oval(c,0,12,7,5,ink);
  path(c,'M-45 -22Q-12 -34 45 -23L46 -10Q1 -21 -46 -9Z','#fff8de',ink,2);
  dot(c,0,-21,7,'#ff4d49');
  path(c,'M35 -23Q49 -50 62 -34L45 -16Q71 -28 72 -10L41 -13Z','#ff6659',ink,2.5);
  c.restore();
}

export function cover(c) {
  festival(c,640);
  lantern(c,52,82,1.75); lantern(c,576,72,1.5);
  raccoon(c,318,156,2.1,[.64,.03]);
  for(let i=0;i<2;i++) {
    const x=i?468:167;
    drum(c,x,285,2.25,i,i?.12:-.12);
    glow(c,x,235,96,tones[i]+'a0');
    for(let j=-3;j<=3;j++) {
      const a=j*.43;
      line(c,'#ffe3a1',6,x+Math.sin(a)*43,244-Math.cos(a)*43,x+Math.sin(a)*66,244-Math.cos(a)*66);
    }
  }
  for(let i=0;i<30;i++) {
    const x=i*97%640,y=i*143%350;
    if (x>191&&x<430&&y<246) continue;
    local(c,x,y,1,i);box(c,-5,-10,10,21,1,['#ffc856','#a3ffdb','#ff827d'][i%3]);c.restore();
  }
}

const patterns=[
  'L.R.L.R.L.L.R.R.',
  'L.R.LR..RL.R.LR.L.RL..RL',
  'R.L.LR.R.L.RL.R.L.RLL.RR.LR.',
  'L.RL.RL.R.RL.RL.LRLR..LL.RR.LR.L',
  'R.LRRL..LLR.RR.LR.LL.RL.RLRL.RLR..RL',
  'LR.LRL.RLR.LL.RR.LRLR..R.LRL.R.L.RLRLLR.R.LRL'
];
export function chart(level) {
  const beat=60/[89,106,111,116,123,131][level];
  const notes=Array.from(patterns[level], (ch,i)=>ch==='.'?null:{side:+(ch==='R'),at:1.8+i*beat/2}).filter(Boolean);
  return {beat,notes,window:[.2,.134,.125,.115,.11,.101][level],allowed:[3,3,3,3,3,2][level]};
}
export default function create(api,level) {
  const {beat,notes,window,allowed}=chart(level);
  let t=0,nextBeat=1.8-beat*2,miss=0,hits=0,combo=0,best=0,total=0,word='',lastWord=-2,flash=[-1,-1];
  const pps=level>2?295:234;
  function mark(text){word=text;lastWord=t;}
  function wrong(reason) {
    miss++;combo=0;mark(reason);
    api.note(108,'triangle',.15);
    if(miss>allowed) api.lose('失误 '+miss+' 次，击中 '+hits+' 拍。\n'+reason+'，等音符中心落到鼓面再敲。');
  }
  function strike(side) {
    if (t-flash[side]<.07) return;
    flash[side]=t;
    const note=notes.find(n=>!n.judged && n.side===side);
    if(!note||Math.abs(t-note.at)>window) {
      if(t<1.8-window) {mark('准备'); return;}
      wrong('没对上拍');return;
    }
    const perfect=Math.abs(note.at-t)<window*.53;
    note.judged=true; hits++; combo++; best=Math.max(best,combo);
    total+=(perfect?100:60)+Math.min(combo,18)*3;
    mark(perfect?'正好！':t<note.at?'稍早':'稍晚');
    api.fx(side?328:152,378,tones[side],perfect?17:8);
    api.note(side?232:155,'triangle',.25,0,.12);
    api.note(side?890:620,'sine',.12);
  }
  function update(dt,time) {
    t=time;
    if(t>=nextBeat) {
      api.note(Math.round((nextBeat-1.8)/beat)%4===0?140:228,'sine',.12,0,.036); nextBeat+=beat;
    }
    for(const n of notes) {
      if(!n.judged && t-n.at>window) {
        n.judged=true;wrong('漏了一拍');if(miss>allowed)return;
      }
    }
    if(t>notes.at(-1).at+.34) api.win('击中 '+hits+' / '+notes.length+' 拍，最长连击 '+best+'。',total);
  }
  function draw(c) {
    festival(c,480);
    const hands=flash.map(v=>clamp(1-(t-v)/.19));
    raccoon(c,240,68,.83,hands);
    for(let i=0;i<2;i++) {
      const x=152+i*176;
      box(c,x-78,102,156,324,30,'#1c1236e8',tones[i]+'88',2);
      for(let b=1.8-2*beat;b<=notes.at(-1).at+.1;b+=beat) {
        const y=378+(t-b)*pps;
        if(y>115&&y<378) line(c,'#fff2',2,x-64,y,x+64,y);
      }
      drum(c,x,381,1.33-hands[i]*.09,i);
      dot(c,x,378,29,'#32204442',tones[i],4);
      if(hands[i]) glow(c,x,378,72*hands[i],tones[i]);
      label(c,i?'右':'左',x,448,19,'#fffad7');
    }
    for (const n of notes) {
      const y=378-(n.at-t)*pps,x=152+n.side*176;
      if(n.judged||y<96||y>420)continue;
      dot(c,x,y,23,tones[n.side],'#fff8dc',3);
      arc(c,x,y,16,-2.8,-1.9,'#ffffffbb',4);
      const d=n.side?1:-1;
      line(c,'#39203d',5,x-d*5,y-7,x+d*4,y,x-d*5,y+7);
    }
    if(t+.8<1.8) label(c,'准备',240,207,25,'#fff1a0',900,'center','#391b41');
    if(t-lastWord<.48) label(c,word,240,301,22,'#fff1a0',900,'center','#391b41',6);
    if(combo>=2) label(c,'×'+combo,240,350,20,'#fff',900,'center','#391b41',5);
  }
  return {
    goal:'跟完 '+notes.length+' 拍，最多失误 '+allowed+' 次',points:true,startOnly:true,
    tip:level?'音符到鼓心时敲对应边。留意连着来的短拍，空敲也算失误。':'等圆点落到鼓心，点画面左半边或右半边。先看两条鼓道，跟着拍子敲。',
    keys:'A / D 或 ← / → 敲鼓',buttons:[['left','左鼓'],['right','右鼓']],
    down(x){strike(+(x>240));}, key(k,on){if(on&&(k==='left'||k==='right'))strike(+(k==='right'));},
    update,draw,stats:()=>['击中 '+hits+' / '+notes.length, '失误 '+miss+' / '+allowed]
  };
}
