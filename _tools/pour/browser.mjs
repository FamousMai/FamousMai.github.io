// Start a static server at the repository root, then run with Node and Playwright.
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';

const { chromium } = createRequire(import.meta.url)('playwright');
const origin = process.env.POUR_URL || 'http://127.0.0.1:8000';
const browser = await chromium.launch({channel: 'chrome'});
const errors = [];

try {
  const page = await browser.newPage({hasTouch: true, viewport: {width: 390, height: 844}});
  page.setDefaultTimeout(5000);
  page.on('pageerror', e => errors.push(e.message));
  page.on('response', r => { if (r.status() >= 400) errors.push(r.url()); });
  const text = selector => page.textContent(selector);
  const state = () => page.getAttribute('main', 'data-state');
  const tick = ms => page.clock.runFor(ms);

  // Control only time and the random draw. Exercise the real inputs and scoring.
  await page.addInitScript(() => {
    const random = Math.random;
    let first = true;
    Math.random = () => {
      if (!first) return random();
      first = false;
      return window.name === 'target11' ? .015 : .13;
    };
  });
  await page.clock.install({time: new Date('2026-01-01T00:00:00Z')});
  await page.goto(origin + '/game/pour/');
  await page.clock.pauseAt(new Date('2026-01-01T00:01:00Z'));
  assert.equal(await text('#target'), '21%');
  async function precisionPour(fast, slow) {
    await page.keyboard.down('Space');
    await tick(fast);
    await page.keyboard.down('Shift');
    await tick(slow);
    await page.keyboard.up('Space');
    await page.keyboard.up('Shift');
  }
  await precisionPour(1506, 197);
  assert.equal(await state(), 'tail');
  assert.equal(await text('#amount'), '20.90%');
  await tick(180);
  assert.equal(await text('#amount'), '20.90%');
  assert.equal(await text('#difference'), '少倒了 0.10%');
  assert.equal(await text('#rank'), '酒桌神算');
  assert.equal(await text('#best'), '0.10%');
  console.log('OK 21% → 20.9%, 酒桌神算');

  await page.keyboard.press('Space');
  assert.equal(await text('#amount'), '0.00%');
  assert.notEqual(await text('#target'), '21%');
  await page.keyboard.down('Space');
  await tick(5000);
  await page.keyboard.up('Space');
  assert.equal(await state(), 'result');
  assert.equal(await text('#amount'), '100.00%');
  assert.equal(await text('#best'), '0.10%');
  await page.reload();
  assert.equal(await text('#best'), '0.10%');
  console.log('OK new target, full glass, saved best');

  const rect = await page.locator('#pour').boundingBox();
  const x = rect.x + rect.width / 2, y = rect.y + rect.height / 2;
  const session = await page.context().newCDPSession(page);
  const finger = (type, dx = 0) => session.send('Input.dispatchTouchEvent', {
    type, touchPoints: type === 'touchEnd' ? [] : [{x: x + dx, y}]
  });
  await finger('touchStart');
  await tick(1000);
  // The readout can trail the input clock by one animation frame.
  const current = parseFloat(await text('#amount'));
  assert(current >= 10.7 && current <= 11);
  await finger('touchMove', 110);
  await tick(1000);
  assert.equal(await text('#pour span'), '慢倒中');
  await finger('touchEnd');
  await tick(180);
  assert.equal(await state(), 'result');
  assert.equal(await text('#amount'), '13.52%');
  console.log('OK touch hold, slide, release');

  await page.touchscreen.tap(x, y);
  assert.equal(await state(), 'ready');
  await page.keyboard.down('Space');
  await tick(1000);
  await page.keyboard.down('Shift');
  await tick(1000);
  await page.keyboard.up('Space');
  await page.keyboard.up('Shift');
  await tick(180);
  assert.equal(await text('#amount'), '13.52%');
  await page.keyboard.press('Space');
  await page.mouse.move(x, y);
  await page.mouse.down();
  await tick(400);
  await page.evaluate(() => window.dispatchEvent(new Event('blur')));
  await page.mouse.up();
  assert.equal(await state(), 'result');
  assert.equal(await text('#amount'), '3.20%');
  await page.reload();
  await precisionPour(1506, 193);
  await tick(180);
  assert.equal(await text('#amount'), '20.89%');
  assert.equal(await text('#rank'), '金牌酒保');
  await page.reload();
  await precisionPour(1511, 194);
  await tick(180);
  assert.equal(await text('#amount'), '21.00%');
  assert.equal(await text('#difference'), '分毫不差！');
  assert.equal(await text('#best'), '0.00%');
  console.log('OK award boundary and exact match');

  await page.evaluate(() => window.name = 'target11');
  await page.reload();
  assert.equal(await text('#target'), '11%');
  await precisionPour(4396, 196);
  assert.equal(await text('#amount'), '99.55%');
  await tick(180);
  assert.equal(await text('#amount'), '99.55%');
  assert.equal(await text('#difference'), '多倒了 88.55%');
  assert.equal(await text('#rank'), '斟酒学徒');
  console.log('OK 11% → 99.55%, frozen on release');
  assert.deepEqual(errors, []);
  console.log('OK keyboard fine control, pointer interrupted');
} finally {
  await browser.close();
}
