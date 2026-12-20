// Run against a local static server with Node and Playwright: node _tools/beer-slide/browser.mjs
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';

const { chromium } = createRequire(import.meta.url)('playwright');
const origin = process.env.BEER_URL || 'http://127.0.0.1:8000';
const browser = await chromium.launch({channel: 'chrome', headless: true});

async function play(touch) {
  const viewport = touch ? {width: 390, height: 844} : {width: 1280, height: 800};
  const page = await browser.newPage({viewport, hasTouch: touch, isMobile: touch});
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('response', r => { if (r.status() >= 400) errors.push(r.url()); });
  page.setDefaultTimeout(5000);
  const click = sel => touch ? page.locator(sel).tap() : page.locator(sel).click();
  const state = async expected => {
    const actual = await page.getAttribute('main', 'data-state');
    if (expected !== undefined) assert.equal(actual, expected, page.url());
    return actual;
  };
  const score = async () => Number(await page.textContent('#score'));
  const tick = ms => page.clock.runFor(ms);
  const box = sel => page.locator(sel).boundingBox();
  const center = rect => rect.x + rect.width / 2;

  await page.clock.install({time: new Date('2026-01-01T00:00:00Z')});
  await page.goto(origin + '/game/#arcade');
  await click('[data-action=reject]');
  await page.clock.pauseAt(new Date('2026-01-01T00:01:00Z'));
  await click('section > a[href="./beer-slide/"]');
  await state('ready');
  const cdp = touch && await page.context().newCDPSession(page);
  async function push(input, duration, checkMotion = false) {
    const start = await box('#mug');
    assert(center(start) > 0 && center(start) < viewport.width / 2);
    if (checkMotion) {
      for (const sel of ['#guest', '#coaster']) assert((await box(sel)).x >= viewport.width - 1, sel);
    }
    const r = await box('#push');
    const x = r.x + r.width / 2, y = r.y + r.height / 2;
    if (input === 'touch') await cdp.send('Input.dispatchTouchEvent', {type: 'touchStart', touchPoints: [{x, y}]});
    else if (input === 'keyboard') await page.keyboard.down('Space');
    else { await page.mouse.move(x, y); await page.mouse.down(); }
    await state('charging');
    await tick(duration);
    assert(parseFloat(await page.textContent('#power')) > 0);
    assert.equal(await page.isVisible('#actual'), false);
    assert.equal(await page.isVisible('#feedback'), false);
    if (input === 'touch') await cdp.send('Input.dispatchTouchEvent', {type: 'touchEnd', touchPoints: []});
    else if (input === 'keyboard') await page.keyboard.up('Space');
    else await page.mouse.up();
    await state('sliding');
    if (checkMotion) {
      await tick(200);
      const mid = await box('#mug');
      assert(mid.x > start.x && Math.abs(mid.y - start.y) < 1 && Math.abs(mid.width - start.width) < 1);
      const coaster = await box('#coaster');
      await tick(1000);
      await state('sliding');
      assert((await box('#coaster')).x < coaster.x, 'Camera should track the mug');
      assert.equal(await page.isVisible('#actual'), false);
      assert.equal(await page.isVisible('#feedback'), false);
      assert.equal(await score(), 0);
    }
    await tick(6200);
    // Chromium's animation clock is deliberately kept real by Playwright.
    // Give the take-and-drink animation its short wall-clock duration.
    assert.equal(await page.isVisible('#feedback'), true);
    assert.equal(await page.isVisible('#actual'), true);
    const actual = await page.textContent('#actual');
    assert.match(actual, /^\d+\.\d{2}$/);
    assert(Math.abs(Number(actual) - 10 * (duration / 1400) ** 2) < .01, actual);
  }
  const pointer = touch ? 'touch' : 'mouse';
  await push(pointer, 500);
  await state('result');
  assert.equal(await score(), 0);
  assert.match(await page.textContent('#verdict'), /力度不足/);
  await click('#restart');
  await state('ready');
  await push(pointer, 1400, true);
  await state('result');
  assert.equal(await score(), 0);
  assert.match(await page.textContent('#verdict'), /推过头了/);
  await click('#restart');

  // Releasing after losing focus must not fire a shot or spend a cup.
  await page.keyboard.down('Space');
  await tick(800);
  await page.evaluate(() => window.dispatchEvent(new Event('blur')));
  await page.keyboard.up('Space');
  await state('ready');
  assert.equal(await page.textContent('#power'), '0');
  for (let i = 0; i < 5; i++) {
    assert.equal(await page.textContent('#round'), String(i + 1));
    const meters = Number(await page.textContent('#target'));
    assert(meters >= 4.5 && meters <= 8.5);
    // Stopping distance is proportional to the square of launch speed.
    await push(touch ? 'touch' : 'keyboard', Math.round(1400 * Math.sqrt(meters / 10)));
    await state(i === 4 ? 'over' : 'result');
    assert.equal(await score(), 100 * (i + 1));
    const mug = await box('#mug');
    assert(center(mug) > 0 && center(mug) < viewport.width);
    assert(Math.abs(center(mug) - center(await box('#coaster'))) < mug.width / 4);
    if (i < 4) await click('#next');
  }
  assert.match(await page.textContent('#detail'), /总分 500/);
  await click('#again');
  await state('ready');
  assert.equal(await score(), 0);
  await click('a[href="../#arcade"]');
  await page.waitForURL('**/game/#arcade');

  assert.deepEqual(errors, []);
  console.log('OK beer-slide', touch ? 'touch' : 'desktop');
  await page.close();
}

try {
  await play(false);
  await play(true);
} finally {
  await browser.close();
}
