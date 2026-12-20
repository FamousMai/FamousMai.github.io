import { advance, newRound, fire, RANKS, rankOf, GOAL } from './round.js';
import { makeField } from './field.js';
import { createSound } from './sound.js';

const $ = selector => document.querySelector(selector);
const main = $('main'), dialog = $('dialog'), canvas = $('canvas');
const sound = createSound(), field = makeField(canvas);
const bestKey = 'mai.balloon1000.best', soundKey = 'mai.balloon1000.sound';
let round = newRound(), lastTime = performance.now(), frame, noticeTimer, endTimer, best = 0;
let soundEnabled = true, pausedFrom = '';

try {
  best = Math.min(GOAL, Math.max(0, parseInt(localStorage.getItem(bestKey), 10) || 0));
  soundEnabled = localStorage.getItem(soundKey) !== 'off';
} catch {}

function save(key, value) {
  try { localStorage.setItem(key, value); } catch {}
}
function updateSound() {
  sound.setEnabled(soundEnabled);
  $('#sound').setAttribute('aria-pressed', String(soundEnabled));
  $('#sound').title = soundEnabled ? '关闭音效' : '开启音效';
}
$('#sound').onclick = () => {
  soundEnabled = !soundEnabled;
  save(soundKey, soundEnabled ? 'on' : 'off');
  updateSound();
  sound.unlock();
};
updateSound();

function updateHud() {
  $('#score').textContent = round.score;
  $('#best').textContent = best;
  if (round.score > best) {
    best = round.score;
    save(bestKey, best);
    $('#best').textContent = best;
  }
}
function notice(text) {
  $('#notice').textContent = text;
  $('#notice').hidden = false;
  noticeTimer = 1.4;
}
function impact(event) {
  if (event.hit) {
    updateHud();
    sound.play('pop', event.score);
    if (event.score === GOAL) notice('1000 个，全部扎破');
  } else {
    sound.play('miss');
    notice('偏出 · 这一针结束');
  }
  if (round.ended) {
    main.dataset.state = 'finishing';
    $('#pause').hidden = true;
    endTimer = event.hit ? 1.1 : .75;
  }
}
function settle() {
  main.dataset.state = 'over';
  const index = rankOf(round.score);
  const [, name] = RANKS[index];
  $('h3').textContent = name;
  $('#count').textContent = round.score;
  $('#stats').textContent = round.score === GOAL
    ? '一针到底 · 1000 次连续命中'
    : '一针到底 · 在第 ' + (round.score + 1) + ' 个气球偏出';
  $('#next').textContent = round.score === GOAL
    ? '这一针，正中。'
    : '再靠近中线一点，就能扎得更远。';
  $('#heading').textContent = round.score === GOAL ? '挑战完成' : '这一针的结果';
  $('#ladder').hidden = true;
  $('#summary').hidden = false;
  $('#exit').hidden = false;
  $('#primary').textContent = '再投一针';
  $('#primary').onclick = start;
  $('#close').hidden = true;
  if (!dialog.open) dialog.showModal();
  sound.play(round.score === GOAL ? 'win' : 'miss');
}
function tick(now) {
  const dt = Math.min(.1, Math.max(0, (now - lastTime) / 1000));
  lastTime = now;
  let events = [];
  if (main.dataset.state === 'aiming') {
    advance(round, dt);
  } else if (main.dataset.state === 'flight' || main.dataset.state === 'finishing') {
    events = advance(round, dt);
    for (const event of events) impact(event);
    if (main.dataset.state === 'finishing') {
      endTimer -= dt;
      if (endTimer <= 0) return settle();
    }
  }
  if (!$('#notice').hidden) {
    noticeTimer -= dt;
    if (noticeTimer <= 0) $('#notice').hidden = true;
  }
  field.draw(round, dt, events);
  main.style.setProperty('--bg-shift', field.backgroundShift(round).toFixed(1) + 'px');
  frame = requestAnimationFrame(tick);
}
function resetCanvas() {
  cancelAnimationFrame(frame);
  round = newRound();
  field.reset();
  field.resize();
  updateHud();
  main.style.setProperty('--bg-shift', '0px');
  $('#hint').hidden = false;
  $('#notice').hidden = true;
  $('#pause').hidden = true;
  main.dataset.state = 'aiming';
  lastTime = performance.now();
  frame = requestAnimationFrame(tick);
}
function start() {
  dialog.close();
  resetCanvas();
}
function throwDart() {
  if (main.dataset.state !== 'aiming') return;
  sound.unlock();
  if (!fire(round)) return;
  sound.play('shot');
  main.dataset.state = 'flight';
  $('#hint').hidden = true;
  $('#pause').hidden = false;
  updateHud();
}
function panel(title, content, action, label = '知道了') {
  $('#heading').textContent = title;
  $('#ladder').hidden = content !== 'ladder';
  $('#summary').hidden = content !== 'summary';
  $('#primary').textContent = label;
  $('#primary').onclick = action;
  $('#exit').hidden = true;
  $('#close').hidden = false;
  if (!dialog.open) dialog.showModal();
}
function pause() {
  if (main.dataset.state !== 'flight') return;
  pausedFrom = main.dataset.state;
  main.dataset.state = 'paused';
  cancelAnimationFrame(frame);
  panel('已暂停', null, resume, '继续');
  $('#exit').hidden = false;
  $('#exit').textContent = '放弃这一针';
  $('#exit').onclick = () => { dialog.close(); settle(); };
}
function resume() {
  dialog.close();
  main.dataset.state = pausedFrom || 'flight';
  lastTime = performance.now();
  frame = requestAnimationFrame(tick);
}
function showRanks() {
  const list = $('ol');
  list.replaceChildren();
  RANKS.forEach(([min, name], index) => {
    const row = document.createElement('li');
    row.textContent = name;
    const small = document.createElement('small');
    small.textContent = min + ' 个';
    row.append(small);
    row.style.color = RANKS[index][2];
    list.append(row);
  });
  panel('段位一览', 'ladder', () => { dialog.close(); });
}
$('#ranks').onclick = showRanks;
$('#close').onclick = () => dialog.close();
$('#pause').onclick = pause;
canvas.onpointerdown = event => { if (event.isPrimary && event.button === 0) throwDart(); };
window.addEventListener('keydown', event => {
  if (event.repeat || event.altKey || event.ctrlKey || event.metaKey) return;
  if (dialog.open) return;
  if (event.code === 'Escape' || event.code === 'KeyP') return pause();
  if (event.code === 'Space') { event.preventDefault(); throwDart(); }
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) pause();
});
window.addEventListener('blur', pause);
window.addEventListener('resize', () => {
  field.resize();
  field.draw(round, 0);
});
resetCanvas();
