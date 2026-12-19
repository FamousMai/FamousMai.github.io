import * as sound from './sound.js';

const $ = selector => document.querySelector(selector);
const main = $('main');
const pour = $('#pour');
const again = $('#again');
const marker = $('.marker');
const help = $('dialog');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const state = () => main.dataset.state;
const percent = hundredths => (hundredths / 100).toFixed(2) + '%';
const levelY = value => 594 - value * 2.77;
const tailTime = .14;

function read(key) {
  try { return localStorage.getItem('mai:pour:' + key); } catch { return null; }
}
function save(key, value) {
  try { localStorage.setItem('mai:pour:' + key, value); } catch { /* Session only. */ }
}

let muted = read('mute') === 'true';
let best = Number.parseInt(read('best'), 10);
if (Number.isInteger(best) && best >= 0 && best <= 10000) $('#best').textContent = percent(best);
else best = Infinity;

function setSound() {
  sound.mute(muted);
  $('#sound').setAttribute('aria-pressed', String(!muted));
  $('#sound').title = muted ? '打开音效' : '关闭音效';
}
setSound();
$('#sound').addEventListener('click', () => {
  muted = !muted;
  setSound();
  save('mute', muted);
  if (!muted) {
    sound.unlock();
    sound.chime(1);
  }
});

const ranks = [
  [10, '酒桌神算', '这一手，连最后一滴都算准了！'],
  [50, '金牌酒保', '好眼力！这桌酒就交给你了。'],
  [150, '斟酒高手', '好身手，离封神就差几滴了。'],
  [350, '酒桌老手', '稳当！一看就是酒桌老熟人。'],
  [700, '跑堂小二', '多练两杯，手就稳了。'],
  [Infinity, '斟酒学徒', '别急，快到线时放慢点。']
];

let target, amount, input, startX, factor, started, elapsed, tailSpeed;
let frame;

// Draw the glass and stream in a shared coordinate system.
$('#ticks').setAttribute('d', Array.from({length: 19}, (_, i) => {
  const value = (i + 1) * 5;
  return 'M' + (245 + value * .26) + ' ' + levelY(value) + 'h-' + (value % 10 ? 9 : 19);
}).join(''));

function particles(group, count) {
  return Array.from({length: count}, (_, i) => {
    const dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    dot.setAttribute('r', String(1.6 + i % 4));
    $(group).append(dot);
    return dot;
  });
}
const bubbles = particles('#bubbles', 12);
const drops = particles('#drops', 8);

function draw(time, speed, tail = 0) {
  const y = levelY(amount);
  const radius = 98 + amount * .27;
  const left = 160 - radius, right = 160 + radius;
  const wave = reducedMotion ? 0 : 8 * Math.sin(time * 17) * Math.min(1, speed / 12, amount / 5);
  const body = 'M' + left + ' ' + y + 'H' + right + 'L258 594C256 621 64 621 62 594Z';
  $('#liquid').style.visibility = amount > 0 ? 'visible' : 'hidden';
  $('#amount').textContent = percent(Math.round(amount * 100));
  $('#fill').setAttribute('d', body);
  $('#refraction').setAttribute('d', body);
  $('#surface').setAttribute('d',
    `M${left} ${y} C${left} ${y-24+wave} ${right} ${y-24-wave} ${right} ${y}
     C${right} ${y+24+wave} ${left} ${y+24-wave} ${left} ${y}`);
  bubbles.forEach((dot, i) => {
    const progress = (time * .62 + i * .37) % 1;
    const x = 74 + (i * 41) % 174 + 6 * Math.sin(i + progress * 5);
    dot.setAttribute('cx', x);
    dot.setAttribute('cy', 598 - progress * (594 - y));
    dot.setAttribute('opacity', Math.min(1, amount / 12) * (1 - progress) * .88);
  });

  const pouring = speed > 0 && tail < 1;
  $('#flow').style.visibility = pouring ? 'visible' : 'hidden';
  if (!pouring) return;
  const width = 5 + speed * .54;
  const from = 215 + tail * tail * (y - 215);
  const end = Math.min(y, 215 + 410 * time / .13);
  const wobble = reducedMotion ? 0 : Math.sin(time * 22) * 2;
  const curve = `M165 ${from} Q${145 + wobble + tail * 16} ${from + (end-from)*.17} 160 ${end}`;
  $('#stream').setAttribute('d', curve);
  $('#stream').setAttribute('stroke-width', width);
  $('#glint').setAttribute('d', curve);
  $('#glint').setAttribute('stroke-width', width * .28);
  $('#glint').setAttribute('transform', 'translate(' + (-width * .22) + ' 0)');
  $('#ripple').setAttribute('cy', y);
  $('#ripple').setAttribute('rx', 30 + 12 * Math.sin(time * 16));
  $('#ripple').style.opacity = end < y || amount < 1 ? 0 : .8;
  drops.forEach((dot, i) => {
    const t = (time * 3.8 + i * .39) % 1;
    dot.setAttribute('cx', 160 + (i % 2 ? 1 : -1) * (13 + t * (36 + i * 3)));
    dot.setAttribute('cy', y - 4 * t * (1 - t) * (14 + (i % 3) * 9));
    dot.setAttribute('opacity', reducedMotion || end < y ? 0 : 1 - t);
  });
}

function newCup() {
  main.dataset.state = 'ready';
  amount = 0;
  draw(0, 0);
  // Draw uniformly from 10–95, skipping the last target.
  let next = 10 + Math.floor(Math.random() * (target ? 85 : 86));
  if (next >= target) next++;
  target = next;
  $('#label').textContent = '当前';
  $('#target').textContent = target + '%';
  marker.style.top = levelY(target) / 660 * 100 + '%';
  $('#result').hidden = $('#remark').hidden = again.hidden = true;
  $('#hint').hidden = pour.hidden = false;
  $('#pour span').textContent = '按住倒酒';
}

function finish() {
  main.dataset.state = 'result';
  input = null;
  sound.stopPour();
  $('.bottle').style.removeProperty('--angle');
  // Rank the displayed percentage in integer hundredths, including the 0.10 boundary.
  const final = Math.round(amount * 100);
  const delta = final - target * 100;
  const error = Math.abs(delta);
  amount = final / 100;
  draw(0, 0);
  $('#label').textContent = '实倒';
  const [, rank, remark] = ranks.find(([limit]) => error <= limit);
  $('#rank').textContent = rank;
  $('#difference').textContent = delta === 0 ? '分毫不差！' : (delta > 0 ? '多倒了 ' : '少倒了 ') + percent(error);
  $('#remark').textContent = final === 10000 ? '满到杯口啦！下回早点收壶。' : remark;
  $('#result').hidden = $('#remark').hidden = again.hidden = false;
  $('#keyboard').hidden = $('#hint').hidden = pour.hidden = true;
  if (error < best) {
    best = error;
    $('#best').textContent = percent(best);
    save('best', best);
  }
  sound.chime(error <= 50 ? 2 : error <= 350 ? 1 : 0);
}

// Integrate the accelerating flow exactly between input events, regardless of FPS.
// The rate starts at 6 points/s and reaches 28 points/s after 2.2 seconds.
function volume(t) {
  const ramp = Math.min(t, 2.2);
  return 6 * ramp + 5 * ramp * ramp + 28 * (t - ramp);
}
function advance(now) {
  const t = Math.max(elapsed, (now - started) / 1000);
  if (state() === 'held') {
    amount += (volume(t) - volume(elapsed)) * factor;
  }
  elapsed = t;
  amount = Math.min(100, amount);
}
function speed() {
  return Math.min(28, 6 + 10 * elapsed) * factor;
}
function animate() {
  advance(performance.now());
  if (amount >= 100 || (state() === 'tail' && elapsed >= tailTime)) {
    finish();
    return;
  }
  if (state() === 'held') {
    const flow = speed();
    $('.bottle').style.setProperty('--angle', (2 - flow * .2) + 'deg');
    sound.updatePour(flow / 28);
    draw(elapsed, flow);
  } else {
    const tail = elapsed / tailTime;
    draw(tailTime + elapsed, (1 - tail) * tailSpeed, tail);
  }
  frame = requestAnimationFrame(animate);
}
function start(source, slow = false) {
  if (state() !== 'ready' || help.open) return;
  main.dataset.state = 'held';
  input = source;
  $('#keyboard').hidden = source !== 'key';
  $('#hint').hidden = source === 'key';
  elapsed = 0;
  factor = slow ? .12 : 1;
  started = performance.now();
  $('#pour span').textContent = slow ? '慢倒中' : '松手收壶';
  sound.unlock();
  sound.startPour();
  animate();
}
function adjust(multiplier) {
  advance(performance.now());
  if ((factor < .45) !== (multiplier < .45)) {
    $('#pour span').textContent = multiplier < .45 ? '慢倒中' : '松手收壶';
  }
  factor = multiplier;
}
function release(source) {
  if (state() !== 'held' || input !== source) return;
  const now = performance.now();
  advance(now);
  tailSpeed = speed();
  // Lock the reading on release. The last falling drops are purely visual.
  main.dataset.state = 'tail';
  draw(elapsed, tailSpeed);
  input = null;
  started = now;
  elapsed = 0;
  $('.bottle').style.removeProperty('--angle');
  sound.stopPour();
}

pour.addEventListener('contextmenu', e => e.preventDefault());
pour.addEventListener('pointerdown', e => {
  if (e.button !== 0 || !e.isPrimary || state() !== 'ready') return;
  pour.setPointerCapture(e.pointerId);
  startX = e.clientX;
  start(e.pointerId);
});
pour.addEventListener('pointermove', e => {
  if (e.pointerId !== input) return;
  const distance = Math.max(0, Math.abs(e.clientX - startX) - 6);
  adjust(Math.max(.12, 1 - distance / Math.min(130, innerWidth * .23)));
});
for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) {
  pour.addEventListener(event, e => release(e.pointerId));
}
again.addEventListener('click', newCup);
$('#help').addEventListener('click', () => {
  if (state() !== 'held' && state() !== 'tail') help.showModal();
});
window.addEventListener('keydown', e => {
  if (help.open || e.altKey || e.metaKey || e.ctrlKey) return;
  if (e.key === 'Shift' && input === 'key' && !e.repeat) adjust(.12);
  if (e.code !== 'Space' && e.key !== 'Enter') return;
  if (e.key === 'Enter' && e.target.closest('header')) return;
  e.preventDefault();
  if (e.repeat) return;
  if (state() === 'result') newCup();
  else start('key', e.shiftKey);
});
window.addEventListener('keyup', e => {
  if (e.key === 'Shift' && input === 'key') adjust(1);
  if (e.code === 'Space' || e.key === 'Enter') release('key');
});
function interrupt() {
  if (state() === 'held' || state() === 'tail') {
    release(input);
    cancelAnimationFrame(frame);
    finish();
  }
}
window.addEventListener('blur', interrupt);
document.addEventListener('visibilitychange', () => { if (document.hidden) interrupt(); });
newCup();
