// Run against a local static server with Node and Playwright.
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
const { chromium } = createRequire(import.meta.url)('playwright');
const origin = process.env.MINI_URL || 'http://127.0.0.1:8000';
const browser = await chromium.launch({channel:'chrome', headless:true});

async function play(touch) {
  const viewport = touch ? {width:390,height:844} : {width:1280,height:800};
  const page = await browser.newPage({viewport, hasTouch:touch, isMobile:touch});
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('response', r => { if (r.status() >= 400) errors.push(r.url()); });
  page.setDefaultTimeout(6000);
  const click = async selector => touch ? page.locator(selector).tap() : page.locator(selector).click();
  const tick = ms => page.clock.runFor(ms);
  const shot = async name => {
    if (process.env.MINI_SCREENSHOTS) await page.screenshot({
      path: process.env.MINI_SCREENSHOTS + '/' + viewport.width + '-' + name + '.png',
      animations:'disabled'
    });
  };
  const text = async (selector, value) => assert.equal(await page.textContent(selector), value);
  const state = async value => assert.equal(await page.getAttribute('main','data-state'), value);
  await page.addInitScript(() => { Math.random = () => .5; });
  await page.clock.install({time:new Date('2026-01-01T00:00:00Z')});
  await page.goto(origin + '/game/#arcade');
  if (await page.locator('[data-action=reject]').count()) await click('[data-action=reject]');
  await page.clock.pauseAt(new Date('2026-01-01T00:01:00Z'));
  await click('section > a[href="./balloon-1000/"]');
  await state('aiming');
  await shot('aiming');
  await click('#ranks');
  assert.equal(await page.locator('li').count(), 9);
  await text('li:last-child small','1000 个');
  await click('#primary');
  await state('aiming');

  // A single release. Repeated input after release must have no effect.
  await tick(815);
  await click('canvas');
  await state('flight');
  await click('canvas');
  await click('canvas');
  await tick(240);
  await text('#score','1');
  await shot('first-pop');
  await tick(500);
  assert(Number(await page.textContent('#score')) > 1);
  await tick(70000);
  await state('over');
  const result = Number(await page.textContent('#count'));
  assert(result > 0 && result <= 1000);
  assert.match(await page.textContent('#stats'), /一针到底/);
  await shot('result');
  assert.deepEqual(errors, []);
  await page.close();
}

async function miss(touch) {
  const viewport = touch ? {width:390,height:844} : {width:1280,height:800};
  const page = await browser.newPage({viewport,hasTouch:touch,isMobile:touch});
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.setDefaultTimeout(6000);
  const click = selector => touch ? page.locator(selector).tap() : page.locator(selector).click();
  const tick = ms => page.clock.runFor(ms);
  await page.addInitScript(() => { Math.random = () => .5; });
  await page.clock.install({time:new Date('2026-01-01T00:00:00Z')});
  await page.goto(origin + '/game/balloon-1000/');
  await tick(10);
  await click('canvas');
  await tick(1200);
  assert.equal(await page.getAttribute('main','data-state'),'over');
  assert.equal(await page.textContent('#count'),'0');
  assert.equal(await page.textContent('h3'),'青铜');
  assert.deepEqual(errors, []);
  await page.close();
}
try {
  await play(false);
  await play(true);
  await miss(false);
  await miss(true);
  console.log('OK balloon-1000 one-throw desktop/touch');
} finally {
  await browser.close();
}
