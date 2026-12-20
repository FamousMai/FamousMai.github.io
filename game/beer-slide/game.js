import { frameShot, showPosition, pushHand, drink, finishDrink, resetHands } from './scene.js';

const $ = selector => document.querySelector(selector);
const main = $('main');
const push = $('#push');
const sound = $('#sound');
const rounds = 5;
const maxDistance = 10;
const radius = .36;
const bestKey = 'mai:beer-slide:best';
const soundKey = 'mai:beer-slide:sound';
let round, score, hits, target, power, position, input, since, frame, drinkTimer, drinkAudioTimer;
let enabled = true, best = 0;
try {
  best = Number(localStorage.getItem(bestKey)) || 0;
  enabled = localStorage.getItem(soundKey) !== 'off';
} catch { /* Storage is optional. */ }

const beerAudio = (() => {
  let context, input, master, slide;
  const rate = 32000, ms = 32, rad = 2 * Math.PI / rate;
  const cache = new Map();
  const random = () => Math.random() * 2 - 1;
  const lengths = { contact: 180, lift: 150, setdown: 230, scrape: 4200 };

  function make(name) {
    const samples = new Float32Array(lengths[name] * ms);
    const tone = (at, duration, from, to, level, fall = 9, rise = 1) => {
      const start = at * ms | 0;
      const count = Math.min(samples.length - start, duration * ms | 0);
      if (count <= 0) return;
      let phase = 0;
      let step = (from - to) * rad;
      let value = level;
      const decay = Math.exp(-1 / Math.max(1, fall * ms));
      const loss = Math.exp(-5.2 / Math.max(1, count));
      for (let i = 0; i < count; i++) {
        phase += to * rad + step;
        step *= decay;
        const envelope = Math.min(1, i / Math.max(1, ms * rise), (count - i) / (ms * 4));
        samples[start + i] += Math.sin(phase) * value * envelope;
        value *= loss;
      }
    };
    const noise = (at, duration, from, to, q, level, attack = 1, tail = 4.4) => {
      const start = at * ms | 0;
      const count = Math.min(samples.length - start, duration * ms | 0);
      if (count <= 0) return;
      let phase = from * rad;
      const step = Math.pow(to / from, 1 / Math.max(1, count));
      const peak = Math.max(1, attack * ms);
      const decay = Math.exp(-tail / Math.max(1, count - peak));
      let value = level, z1 = 0, z2 = 0, b = 0, c = 0, h = 0, norm = 0;
      for (let i = 0; i < count; i++) {
        if (!(i & 15)) {
          const alpha = Math.sin(phase) * .5 / q;
          b = alpha / (1 + alpha);
          c = -2 * Math.cos(phase) / (1 + alpha);
          h = 1 - 2 * b;
          norm = .82 / Math.sqrt(Math.max(.001, b));
        }
        const x = random() * b, y = x + z1;
        z1 = z2 - c * y;
        z2 = -x - h * y;
        const envelope = Math.min(1, (count - i) / 120, i / peak);
        samples[start + i] += y * norm * value * envelope;
        if (i >= peak) value *= decay;
        phase *= step;
      }
    };

    const wood = (at, level, pitch = 1) => {
      tone(at, 110, 401 * pitch, 361 * pitch, .54 * level, 3.2, .27);
      tone(at + .5, 75, 1251 * pitch, 1124 * pitch, .33 * level, 1.4, .31);
      tone(at + .5, 61, 1920 * pitch, 1910 * pitch, .27 * level, 1, .34);
      noise(at, 51, 1750 * pitch, 560 * pitch, 1.42, .54 * level, .23);
    };
    const glass = (at, level, pitch = 1) => {
      noise(at, 22, 4100 * pitch, 2380 * pitch, .93, .42 * level, .32);
      noise(at + 1, 41, 1620 * pitch, 545 * pitch, 1.73, .36 * level, .51);
      noise(at + 4, 113, 3090 * pitch, 2237 * pitch, 4.7, .58 * level, 3.4, 4.8);
      noise(at + 8, 128, 2480 * pitch, 2780 * pitch, 6.7, .4 * level, 17, 3.7);
      tone(at + 11, 80, 680 * pitch, 420 * pitch, .12 * level, 12, 1.7);
    };
    if (name === 'contact') {
      glass(0, .47, .96);
      wood(0, .14, .82);
    } else if (name === 'lift') {
      noise(0, 28, 1540, 470, 1.25, .12, .65);
      noise(8, 76, 720, 220, 2.3, .13, 3.5);
      tone(1, 68, 188, 112, .08, 12, 1.6);
    } else if (name === 'setdown') {
      glass(0, .55, .9);
      wood(0, .18, .76);
      noise(18, 48, 2640, 790, 1.1, .12, 2);
    } else if (name === 'scrape') {
      let low = 0, high = 0;
      for (let i = 0; i < samples.length; i++) {
        const t = i / samples.length;
        high += (random() - high) * .46;
        low += (high - low) * .13;
        const fade = Math.min(1, i / (rate * .05), (samples.length - i) / (rate * .14));
        const rough = (high - low) * (.34 + .12 * Math.sin(t * Math.PI * 8)) + low * .16;
        samples[i] += rough * fade;
      }
      noise(0, 4000, 740, 180, 1.3, .16, 55, 2.8);
      noise(0, 4000, 2450, 680, .75, .075, 42, 3.2);
      tone(0, 4000, 132, 76, .045, 120, 60, 1.7);
      for (let i = 0; i < 76; i++) {
        const at = 35 + Math.random() * 4050;
        noise(at, 8 + Math.random() * 18, 3200, 900, 1.1, .018, .4, 3.4);
      }
    }

    const buffer = context.createBuffer(2, samples.length, rate);
    for (let channel = 0; channel < 2; channel++) {
      const data = buffer.getChannelData(channel);
      const delay = (channel ? 13 : 19) * ms;
      for (let i = 0; i < samples.length; i++) {
        const value = Math.tanh(samples[i] * 1.12);
        data[i] = value;
        if (i + delay < data.length) data[i + delay] += value * (name === 'scrape' ? .025 : .075);
      }
    }
    return buffer;
  }

  function unlock() {
    try {
      if (!context || context.state === 'closed') {
        const Audio = window.AudioContext || window.webkitAudioContext;
        if (!Audio) return;
        context = new Audio({latencyHint: 'interactive'});
        input = context.createDynamicsCompressor();
        input.threshold.value = -8;
        input.knee.value = 7;
        input.ratio.value = 4;
        input.attack.value = .002;
        input.release.value = .08;
        master = context.createGain();
        master.gain.value = .78;
        const soft = context.createWaveShaper();
        soft.curve = Float32Array.from({length: 2049}, (_, i) => .98 * Math.tanh(1.32 * (i / 1024 - 1)));
        input.connect(soft);
        soft.connect(master);
        master.connect(context.destination);
        cache.clear();
      }
      if (context.state !== 'running') context.resume().catch(() => {});
    } catch { context = null; }
  }

  function play(name, level = 1, speed = 1, delay = 0) {
    if (!context || context.state === 'closed' || level <= 0) return;
    if (!cache.has(name)) cache.set(name, make(name));
    const source = context.createBufferSource();
    const gain = context.createGain();
    source.buffer = cache.get(name);
    source.playbackRate.value = speed;
    gain.gain.value = level;
    source.connect(gain);
    gain.connect(input);
    source.start(Math.max(context.currentTime + delay, context.currentTime));
  }

  function stopScrape() {
    if (!slide) return;
    slide.gain.gain.setTargetAtTime(.0001, context.currentTime, .035);
    slide.source.stop(context.currentTime + .18);
    slide = null;
  }

  function startScrape(seconds, power) {
    if (!context || power < .04) return;
    stopScrape();
    if (!cache.has('scrape')) cache.set('scrape', make('scrape'));
    const source = context.createBufferSource();
    const gain = context.createGain();
    const now = context.currentTime;
    source.buffer = cache.get('scrape');
    source.loop = false;
    source.playbackRate.value = .68 + power * .26;
    gain.gain.setValueAtTime(.0001, now);
    gain.gain.exponentialRampToValueAtTime(.018 + .026 * power, now + .07);
    gain.gain.exponentialRampToValueAtTime(.0001, now + seconds);
    source.connect(gain);
    gain.connect(input);
    source.start(now);
    source.stop(now + seconds + .03);
    slide = {source, gain};
  }

  return { unlock, play, startScrape, stopScrape, mute(value) {
    if (master && context) master.gain.setTargetAtTime(value ? 0 : .78, context.currentTime, .008);
  } };
})();

function unlock() {
  if (!enabled) return;
  beerAudio.unlock();
}

function stopSlide() {
  beerAudio.stopScrape();
}

function scrape(seconds) {
  if (!enabled || power < .04) return;
  beerAudio.startScrape(seconds, power);
}

function updateSound() {
  sound.setAttribute('aria-pressed', enabled);
  sound.title = enabled ? '关闭音效' : '开启音效';
}
sound.onclick = e => {
  enabled = !enabled;
  updateSound();
  try { localStorage.setItem(soundKey, enabled ? 'on' : 'off'); } catch {}
  if (!enabled) {
    stopSlide();
    beerAudio.mute(true);
  }
  unlock();
  if (enabled) beerAudio.mute(false);
  if (e.detail) document.querySelector('.primary:not([hidden])').focus({preventScroll:true});
};

function layout() {
  frameShot(radius, maxDistance);
  showPosition(position, target);
}
function meter(value) {
  power = value;
  $('#power').textContent = Math.round(value * 100);
  $('#fill').style.width = value * 100 + '%';
}
function prepare() {
  cancelAnimationFrame(frame);
  clearTimeout(drinkTimer);
  clearTimeout(drinkAudioTimer);
  stopSlide();
  input = null;
  position = 0;
  main.dataset.state = 'ready';
  delete main.dataset.hit;
  $('#round').textContent = round + 1;
  $('#score').textContent = score;
  $('#feedback').hidden = $('#next').hidden = $('#again').hidden = true;
  push.hidden = false;
  $('#push span').textContent = '按住蓄力，松手推杯';
  const previous = target;
  target = (45 + Math.floor(Math.random() * 41)) / 10;
  if (Math.abs(target - previous) < .6) target += target <= 6.5 ? 1.5 : -1.5;
  $('#target').textContent = target.toFixed(1);
  meter(0);
  showPosition(position, target);
  resetHands();
}
function restart() {
  score = hits = round = 0;
  prepare();
}
function finish() {
  stopSlide();
  const error = position - target;
  const gap = Math.abs(error);
  const hit = gap <= radius;
  const points = hit ? 100 - Math.round(Math.max(0, gap - .05) * 200) : 0;
  const last = round === rounds - 1;
  score += points;
  main.dataset.state = last ? 'over' : 'result';
  main.dataset.hit = hit ? 'yes' : 'no';
  if (hit) {
    hits++;
    beerAudio.play('contact', .62);
  }
  const verdict = hit ? (points === 100 ? '正中杯垫' : '成功送达') : (error > 0 ? '推过头了' : '力度不足');
  $('#score').textContent = score;
  $('#verdict').textContent = verdict + (hit ? '  +' + points : '');
  $('#goal').textContent = target.toFixed(1);
  $('#actual').textContent = position.toFixed(2);
  $('#detail').textContent = '';
  if (last) {
    best = Math.max(score, best);
    try { localStorage.setItem(bestKey, best); } catch {}
    $('#detail').textContent = '送达 ' + hits + ' / ' + rounds + ' 杯　总分 ' + score + '　最佳 ' + best;
  }
  push.hidden = true;
  if (hit) {
    main.dataset.state = 'drinking';
    $('#feedback').hidden = true;
    $('#next').hidden = $('#again').hidden = true;
    const started = performance.now();
    const drinkDuration = 2600;
    let finished = false;
    drinkAudioTimer = setTimeout(() => {
      if (!finished && enabled) beerAudio.play('lift', .42);
    }, 240);
    const completeDrink = () => {
      if (finished) return;
      finished = true;
      clearTimeout(drinkTimer);
      clearTimeout(drinkAudioTimer);
      cancelAnimationFrame(frame);
      drink(1);
      if (enabled) beerAudio.play('setdown', .67);
      finishDrink(position, target);
      showResult(last);
    };
    drinkTimer = setTimeout(completeDrink, drinkDuration);
    const drinkFrame = now => {
      if (finished) return;
      drink(Math.min(1, (now - started) / drinkDuration));
      frame = requestAnimationFrame(drinkFrame);
    };
    frame = requestAnimationFrame(drinkFrame);
    return;
  }
  showResult(last);
}
function showResult(last) {
  main.dataset.state = last ? 'over' : 'result';
  $('#feedback').hidden = false;
  const action = last ? $('#again') : $('#next');
  action.hidden = false;
  action.focus({preventScroll:true});
}

function chargeAt(now) {
  const cycle = (now - since) / 1400;
  meter(1 - Math.abs(cycle % 2 - 1));
}
function slideTime() {
  return Math.max(350, 3900 * power);
}
function animate() {
  const now = performance.now();
  if (main.dataset.state === 'charging') {
    chargeAt(now);
  } else if (main.dataset.state === 'sliding') {
    // Constant drag: stopping distance is proportional to launch speed squared.
    const t = Math.min(1, (now - since) / slideTime());
    position = maxDistance * power ** 2 * t * (2 - t);
    showPosition(position, target);
    if (t >= 1) return finish();
  } else return;
  frame = requestAnimationFrame(animate);
}
function hold(source) {
  if (main.dataset.state !== 'ready') return;
  unlock();
  input = source;
  since = performance.now();
  main.dataset.state = 'charging';
  $('#push span').textContent = '松手推杯';
  frame = requestAnimationFrame(animate);
}
function release(source) {
  if (input !== source || main.dataset.state !== 'charging') return;
  input = null;
  const now = performance.now();
  chargeAt(now);
  since = now;
  main.dataset.state = 'sliding';
  pushHand();
  scrape(slideTime() / 1000);
}
function interrupt() {
  if (main.dataset.state !== 'charging') return;
  cancelAnimationFrame(frame);
  input = null;
  main.dataset.state = 'ready';
  $('#push span').textContent = '按住蓄力，松手推杯';
  meter(0);
}
for (const el of [push, $('#scene')]) {
  el.onpointerdown = e => {
    if (e.button !== 0 || !e.isPrimary || main.dataset.state !== 'ready') return;
    e.preventDefault();
    el.setPointerCapture(e.pointerId);
    hold(e.pointerId);
  };
  el.onpointerup = e => release(e.pointerId);
  el.onpointercancel = el.onlostpointercapture = e => { if (e.pointerId === input) interrupt(); };
  el.oncontextmenu = e => e.preventDefault();
}
window.addEventListener('keydown', e => {
  if (!['Space','Enter'].includes(e.code) || e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.target.closest('.tool') || main.dataset.state === 'over' || main.dataset.state === 'result') return;
  e.preventDefault();
  if (!e.repeat) hold(e.code);
});
window.addEventListener('keyup', e => release(e.code));
window.addEventListener('blur', interrupt);
document.addEventListener('visibilitychange', () => { if (document.hidden) interrupt(); });
window.addEventListener('resize', layout);
$('#next').onclick = () => { round++; prepare(); push.focus({preventScroll:true}); };
$('#again').onclick = $('#restart').onclick = () => { restart(); push.focus({preventScroll:true}); };
updateSound();
frameShot(radius, maxDistance);
restart();
