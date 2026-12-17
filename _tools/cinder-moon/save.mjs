// 从仓库根目录运行 python3 -m http.server 8000 --bind 127.0.0.1
// 安装 Playwright 和 Chrome 后运行 node _tools/cinder-moon/save.mjs
import assert from 'node:assert/strict';
import {chromium} from 'playwright';

const url=(process.env.MINI_URL||'http://127.0.0.1:8000')+'/game/cinder-moon/index.html';
const browser=await chromium.launch({channel:'chrome',headless:true});
const errors=[];
async function open(blocked=false){
  const page=await browser.newPage({viewport:{width:844,height:390},hasTouch:true,isMobile:true});
  page.setDefaultTimeout(8000);
  page.on('pageerror',err=>errors.push(err.message));
  if(blocked)await page.addInitScript(()=>{
    Object.defineProperty(window,'localStorage',{get(){throw new DOMException('Disabled','SecurityError')}});
  });
  await page.goto(url);
  await page.waitForSelector('#loading',{state:'hidden'});
  return page;
}

try{
  const p=await open();
  const click=sel=>p.locator(sel).tap();
  const slot=(i=0)=>p.evaluate(j=>JSON.parse(localStorage.getItem('cinderMoon.run.v1.'+j)),i);
  const reload=async()=>{
    await p.reload();
    await p.waitForSelector('#loading',{state:'hidden'});
  };

  // 实际输入打完第一波，再检查刷新和继续冒险。
  await click('#start');await click('#enter');
  await p.keyboard.down('x');
  await p.keyboard.press('v');
  await p.waitForFunction(()=>document.querySelector('#marchStage')?.textContent==='2/3 波',null,{timeout:30000});
  await p.keyboard.up('x');await click('#pause');
  const saved=await slot();
  assert(saved.round===1&&saved.score>0&&saved.kills>=3);
  assert.match(await p.locator('.save-state').textContent(),/已保存/);
  await reload();
  assert.equal(await p.locator('#start').textContent(),'继续冒险');
  await click('#start');
  const resumed=await slot();
  for(const k of ['score','kills','round','path','hp','energy','cd','enemies'])
    assert.deepEqual(resumed[k],saved[k],k);
  await click('#pause');await click('#saveExit');
  const stable=await slot();
  await click('#practice');await click('#enter');await click('#pause');await click('#quit');await click('#back');
  assert.deepEqual(await slot(),stable,'训练场影响了冒险');
  await click('#newAdventure');await click('#enter');await click('#dismiss');
  assert.deepEqual(await slot(),stable,'取消覆盖影响了存档');
  await click('.job:nth-child(2)');await click('#difficulty');await click('[data-mode="1"]');
  await click('#enter');await click('#pause');await click('#saveExit');
  assert.equal((await slot(1)).abyss,true);
  assert.deepEqual(await slot(),stable);
  await click('#start');await click('[data-save="0"]');
  assert.equal((await slot()).score,stable.score);
  await click('#pause');await click('#saveExit');

  // 损坏的存档不能让其他职业失效。
  await p.evaluate(()=>localStorage.setItem('cinderMoon.run.v1.0','{'));
  await reload();await click('#start');
  await p.waitForSelector('#arena');
  assert.match(await p.locator('#wave').textContent(),/深渊/);
  await p.close();

  const blocked=await open(true);
  for(const id of ['start','enter','pause'])await blocked.locator('#'+id).tap();
  assert.match(await blocked.locator('.save-state').textContent(),/无法保存/);
  await blocked.locator('#saveExit').tap();
  await blocked.locator('#start').tap();
  await blocked.waitForSelector('#arena');
  await blocked.reload();
  await blocked.waitForSelector('#loading',{state:'hidden'});
  assert.equal(await blocked.locator('#start').textContent(),'开始冒险');
  assert.deepEqual(errors,[]);
  console.log('冒险存档通过刷新续玩、训练场隔离、覆盖确认、职业切换、异常存档和禁用存储检查。');
}finally{await browser.close()}
