// Run against a local static server. Play in an isolated Chrome profile via DOM,
// mouse, touch and keyboard. No game state, level locks or saved records are patched.
import {createRequire} from 'node:module';
import {mkdirSync} from 'node:fs';
import assert from 'node:assert/strict';
import {games,levels} from '../../game/mini/catalog.js';
import {inputs,seed,simulate,fps} from './replays.mjs';
import {spots} from '../../game/firefly/play.js';
import {stacks} from '../../game/macarons/play.js';
const {chromium}=createRequire(import.meta.url)('playwright');
const origin=process.env.MINI_URL || 'http://127.0.0.1:8000';
const out=process.env.MINI_SCREENSHOTS;
const touch=process.env.MINI_TOUCH==='1';
if(out) mkdirSync(out,{recursive:true});
const browser=await chromium.launch({channel:'chrome',headless:true});
const all=games.filter(g=>process.argv.length===2||process.argv.slice(2).includes(g.id));
const errors=[];
const check=(pass,msg)=>{if(!pass){console.error(msg);errors.push(msg);}};
const start=Date.now();
const frames=[ [390,844], [1280,800], [844,390], [375,667], [320,568], [768,1024] ];
const code={left:'ArrowLeft',right:'ArrowRight',up:'ArrowUp',down:'ArrowDown',ok:'Space',q:'q',undo:'z'};
const page=await browser.newPage({locale:'zh-CN',viewport:{width:390,height:844},hasTouch:true,isMobile:true});
const cdp=touch?await page.context().newCDPSession(page):null;
page.on('pageerror',e=>check(false,'Page error '+page.url()+' '+e.stack));
page.on('response',r=>check(r.ok()||r.status()===304,'HTTP '+r.status()+' '+r.url()));
page.on('requestfailed',r=>{if(r.failure().errorText!=='net::ERR_ABORTED')check(false,'Request '+r.url()+' '+r.failure().errorText);});
page.setDefaultTimeout(5000);
await page.addInitScript(({seed,fps})=>{
  if (!document.location.pathname.includes('/game/') || document.location.pathname==='/game/')return;
  // Fix only the input clock and randomness, without exporting internals from a game.
  let ticks=0,queue=[];
  Math.random=()=>seed/4294967296;
  Object.defineProperty(performance,'now',{value:()=>ticks*1000/fps});
  const realFrame=window.requestAnimationFrame.bind(window);
  // Chrome can coalesce finger motion until the next display frame.
  window.flushTouch=()=>new Promise(resolve=>realFrame(()=>realFrame(()=>resolve(true))));
  window.requestAnimationFrame=fn=>queue.push(fn);
  window.tick=(n)=>{
    while(n>0) {
      const step=Math.min(n,7);n-=step;ticks+=step;
      const callbacks=queue;queue=[];
      callbacks.forEach(f=>f(performance.now()));
    }
  };
},{seed,fps});
async function advance(ticks) {
  await page.evaluate(n=>window.tick(n),ticks);
}
async function click(sel,viaTouch=true){
  const r=await page.locator(sel).boundingBox();
  assert(r,'Hidden element '+sel);
  await (viaTouch?page.touchscreen.tap(r.x+r.width/2,r.y+r.height/2):page.mouse.click(r.x+r.width/2,r.y+r.height/2));
}
async function shoot(file) {
  if(out)await page.screenshot({path:out+'/'+file+'.png',timeout:6000});
}
async function reportLayout(id,lvl,mode) {
  const report=await page.evaluate(()=>{
    const rect=s=>document.querySelector(s).getBoundingClientRect();
    const outside=[...document.querySelectorAll('header, .progress, nav, .stats, .board, #tip, .inputs, .buttons button, #start')]
      .filter(e=>e.offsetWidth).filter(e=>{
        const r=e.getBoundingClientRect();
        return r.left< -1||r.right>window.innerWidth+1||r.bottom>innerHeight+1||r.top< -1;
      }).map(e=>[e.tagName,e.className||e.id,Math.round(e.getBoundingClientRect().bottom)]);
    return {outside,size:[innerWidth,innerHeight],area:rect('canvas').width,scroll:[document.body.scrollWidth,document.body.scrollHeight]};
  });
  check(!report.outside.length&&report.area>=238&&report.scroll[0]<=report.size[0]+1, 'Layout '+id+' '+lvl+' '+mode+' '+JSON.stringify(report));
}
async function touchReplay(id,L,rect,events,time) {
  const buttons=await page.evaluate(()=>Object.fromEntries([...document.querySelectorAll('.buttons button')].map(b=>{
    const r=b.getBoundingClientRect();return [b.dataset.key,[r.x+r.width/2,r.y+r.height/2]];
  })));
  const pointer=(x,y)=>[rect.x+x*rect.width/480,rect.y+y*rect.height/480];
  function button(k) {
    if(buttons[k])return buttons[k];
    const i=Number(k)-1;
    if(id==='macarons'){
      const n=stacks[L].length,cols=n===9?5:n===3?3:Math.ceil(n/2),w=Math.min(140,452/cols);
      const y=Math.floor(i/cols),count=Math.min(n-y*cols,cols);
      return pointer(240+(i%cols-(count-1)/2)*w,240+(y-(Math.ceil(n/cols)-1)/2)*223);
    }
    if(id==='firefly')return pointer(...spots[i]);
    if(id==='tea-rush')return pointer(90+i%3*150,(L===0?381:342)+Math.floor(i/3)*86);
    throw Error('Missing touch binding '+id+' '+k);
  }
  const held=new Map();
  let contactId=0;
  async function finger(action,key,x,y) {
    if(action==='touchEnd') {
      // For a partial release Chrome takes the contact that ended.
      const point=held.get(key);held.delete(key);
      await cdp.send('Input.dispatchTouchEvent',{type:action,touchPoints:held.size?[point]:[]});
    }else{
      held.set(key,{x,y,id:held.get(key)?.id??++contactId});
      await cdp.send('Input.dispatchTouchEvent',{type:action,touchPoints:[...held.values()]});
      if(action==='touchMove')await page.evaluate(()=>window.flushTouch());
    }
  }
  let last=0;
  for(const [tick,type,k,on] of events) {
    if(tick>last)await advance(tick-last);
    last=tick;
    if(type==='key'){
      await finger(on?'touchStart':'touchEnd',k,...button(k));
    }else{
      if(type==='down')await finger('touchStart','board',...pointer(k,on));
      else {
        const [x,y]=pointer(k,on);
        const old=held.get('board');
        if(old&&(old.x!==x||old.y!==y))await finger('touchMove','board',x,y);
        if(type==='up')await finger('touchEnd','board');
      }
    }
  }
  await advance(Math.max(0,Math.round(time*fps)-last)+fps);
  for(const k of held.keys())await finger('touchEnd',k);
}
async function desktopReplay(rect,events,time) {
  let last=0;
  const held=new Set();
  for(const [tick,type,k,on] of events) {
    if(tick>last)await advance(tick-last);
    last=tick;
    if(type==='key'){
      if(on){held.add(k);await page.keyboard.down(code[k]||k);}
      else {held.delete(k);await page.keyboard.up(code[k]||k);}
    } else {
      const x=rect.x+k*rect.width/480,y=rect.y+on*rect.height/480;
      await page.mouse.move(x,y);
      if(type==='down')await page.mouse.down();
      if(type==='up')await page.mouse.up();
    }
  }
  await advance(Math.max(0,Math.round(time*fps)-last)+fps);
  for(const k of held)await page.keyboard.up(code[k]||k);
}
async function play(g) {
  const {id,name}=g;
  await page.setViewportSize({width:390,height:844});
  await page.goto(origin+'/game/#mini');
  await page.locator('[data-id="'+id+'"]').click();
  await page.waitForSelector('#goal',{state:'attached'});
  assert.equal(await page.locator('h1').textContent(),name);
  if(await page.locator('#sound').getAttribute('aria-pressed')==='true') await click('#sound');
  assert.equal(await page.locator('nav button:enabled').count(),1);
  const {default:create}=await import('../../game/'+id+'/play.js');
  for(let L=0;L<levels;L++){
    const [width,height]=touch?[[375,812],[390,844],[360,640],[667,375],[393,852],[412,915]][L]:frames[L];
    await page.setViewportSize({width,height});
    check(await page.locator('#level').textContent()==='第 '+(L+1)+' / 6 关','Level mismatch '+id+' '+(L+1));
    await reportLayout(id,L+1,'ready');
    if(L<2 || L===5)await shoot(id+'-'+(L+1));
    await click('#start',touch||L%2===0);
    if(L===0){
      await advance(14);
      await click('#pause');
      assert.equal(await page.locator('#headline').textContent(),'已暂停');
      await advance(600);
      await click('#primary');
      if(touch)await click('#reset');else await page.keyboard.press('r');
    }
    await reportLayout(id,L+1,'active');
    const rect=await page.locator('canvas').boundingBox();
    const events=inputs(id,L);
    const {time}=simulate(create,L,events);
    if(touch)await touchReplay(id,L,rect,events,time);
    else await desktopReplay(rect,events,time);
    const result=await page.evaluate(()=>({
      open:document.querySelector('dialog').open,title:document.querySelector('#headline').textContent,
      message:document.querySelector('#message').textContent,stats:document.querySelector('.stats').innerText,
      hint:document.querySelector('.toast').innerText,
      count:document.querySelectorAll('nav .done').length,
    }));
    if(!result.open||result.count!==L+1){
      await shoot(id+'-fail-'+(L+1));
      throw Error(id+' L'+(L+1)+' '+JSON.stringify(result));
    }
    if(L===0) {
      await shoot(id+'-result');
      assert((await page.locator('#nextTip').innerText()).includes('下一关'));
      await page.reload();
      await page.waitForSelector('#start',{state:'attached'});
      assert.equal(await page.locator('nav .done').count(),1);
    }else if (L<levels-1)await click('#primary');
  }
  await click('#primary');
  await page.waitForURL('**/game/#mini');
  const label=await page.locator('[data-id="'+id+'"] .cleared').textContent();
  check(label==='已通关','Progress badge '+id+' '+label);
}
try {
  await page.goto(origin+'/game/');
  await page.locator('[data-action=reject]').click();
  for(const [tab,n] of [['all',31],['arcade',11],['mini',20]]) {
    await page.locator('[data-view='+tab+']').click();
    assert.equal(await page.locator('section>a:visible').count(),n);
    assert.equal(await page.locator('section>a[href="./cinder-moon/index.html"]:visible').count(),tab==='mini'?0:1);
    assert.equal(await page.locator('section>a[href="./pour/"]:visible').count(),tab==='mini'?0:1);
    assert.equal(await page.locator('section>a[href="./beer-slide/"]:visible').count(),tab==='mini'?0:1);
    assert.equal(await page.locator('section>a[href="./balloon-1000/"]:visible').count(),tab==='mini'?0:1);
    assert.equal(await page.locator('[data-view='+tab+']').getAttribute('aria-pressed'),'true');
  }
  for(const game of all) {
    try {await play(game);console.log('OK',game.id,((Date.now()-start)/1000).toFixed(1)+'s');}
    catch(e){check(false,e.stack);}
  }
  console.log('Completed',all.length,'game tests,',errors.length,'problems');
} finally { await browser.close(); }
assert(all.length>0);
assert.equal(errors.length,0);
