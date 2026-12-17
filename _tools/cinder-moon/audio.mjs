// 从仓库根目录启动 python -m http.server 8000 --bind 127.0.0.1
// 安装 Playwright 和 Chromium 后运行 node _tools/cinder-moon/audio.mjs
import assert from 'node:assert/strict';
import {chromium} from 'playwright';

const url=(process.env.MINI_URL||'http://127.0.0.1:8000')+'/game/cinder-moon/index.html';
const browser=await chromium.launch({headless:true});
try{
  const page=await browser.newPage({viewport:{width:844,height:390},hasTouch:true,isMobile:true});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.setDefaultTimeout(8000);
  // 只记录实际播放的音效。用缓冲区引用比对试听与训练场，排除循环配乐。
  await page.addInitScript(()=>{
    const start=AudioBufferSourceNode.prototype.start;
    window.clips=[];
    AudioBufferSourceNode.prototype.start=function(...args){
      start.apply(this,args);
      if(!this.loop)window.clips.push(this.buffer);
    };
  });
  const tap=s=>page.locator(s).tap();
  await page.goto(url);
  await page.waitForSelector('#loading',{state:'hidden'});
  await tap('#soundLab');
  assert.equal(await page.locator('#modernFx').getAttribute('aria-pressed'),'true');
  await tap('#classicFx');
  await tap('#labApply');
  await page.reload();
  await tap('#soundLab');
  assert.equal(await page.locator('#classicFx').getAttribute('aria-pressed'),'true');
  await tap('#modernFx');
  const attacks=new Set();
  for(let j=0;j<4;j++){
    if(j)await tap('#soundLab');
    await tap('[data-role-id="'+j+'"]');
    for(const k of [1,2,3,0]){
      await page.evaluate(()=>window.clips=[]);
      await tap('[data-track="'+k+'"]');
      assert(await page.evaluate(()=>window.clips.some(b=>b.sampleRate===32000&&b.getChannelData(0).some(x=>Math.abs(x)>.01))));
    }
    attacks.add(await page.evaluate(()=>{
      window.pair=window.clips.slice(0,2);
      return window.pair.map(b=>b.length).join('/');
    }));
    await tap('#labApply');
    await tap('#practice');
    await page.locator('#roster .job').nth(j).tap();
    await tap('#enter');
    await page.waitForSelector('#assist');
    await page.evaluate(()=>window.clips=[]);
    await page.keyboard.down('x');
    await page.waitForFunction(()=>window.pair.length===2&&window.pair.every(b=>window.clips.includes(b)));
    await page.keyboard.up('x');
    await tap('#pause');
    await tap('#pauseAudio');
    await tap('#labApply');
    await tap('#quit');
    await tap('#back');
  }
  assert.equal(attacks.size,4,'四个职业应各有独立的挥击和命中音效');
  assert.deepEqual(errors,[]);
  console.log('音效切换、偏好保存、四职业试听与训练场实战一致性检查通过。');
}finally{await browser.close()}
