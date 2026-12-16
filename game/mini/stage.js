import { games, levels, loadScores, saveKey } from './catalog.js';
import { dot, clamp, TAU } from './art.js';

const icons = {
  back: 'M20 12H4m7-7-7 7 7 7',
  pause: 'M8 5v14M16 5v14',
  reset: 'M4 10a8.2 8.2 0 1 1 .8 6M4 4v6h6',
  sound: 'M11 4 5 9H2v6h3l6 5zM15 9q3 3 0 6m3-9q6 6 0 12',
  mute: 'M11 4 5 9H2v6h3l6 5zM16 10l5 5m0-5-5 5',
  play: 'M7 4 20 12 7 20Z',
  lock: 'M5 10h14v10H5zM8 10V7a4 4 0 1 1 8 0v3',
  keys: 'M2 5h20v14H2zM6 9h.1M10 9h.1M14 9h.1M18 9h.1M6 12h.1M10 12h.1M14 12h.1M18 12h.1M9 15h6',
  hand: 'M7 13V5a2 2 0 0 1 4 0v6-3a2 2 0 0 1 4 0v3-1a2 2 0 0 1 4 0v6c0 7-8 8-12 4l-5-6q0-4 5-1z',
  undo: 'M5 9h10a6 6 0 0 1 0 12h-4M9 4 4 9l5 5'
};
const icon = name => '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + icons[name] + '"/></svg>';
const $ = q => document.querySelector(q);
const set = (s, v) => {const e = $(s); if (e.textContent !== v) e.textContent = v;};
const button = (id, title) => '<button id="' + id + '" title="' + title + '" aria-label="' + title + '">' + icon(id) + '</button>';
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const soundKey = 'mai:mini:sound';
const namedKeys = {ArrowLeft:'left', ArrowUp:'up', ArrowRight:'right', ArrowDown:'down', KeyA:'left', KeyW:'up',
  KeyD:'right', KeyS:'down', Enter:'ok', Space:'ok', KeyZ:'undo', Backspace:'undo', KeyQ:'q', KeyE:'e', KeyX:'x'};
function keyName(code) {
  return namedKeys[code] || (/^(Digit|Numpad)\d$/.test(code) ? code.slice(-1) : '');
}

export function mount(id, create) {
  const meta = games.find(g => g.id === id);
  const next = games[(games.indexOf(meta) + 1) % games.length];
  document.body.style.setProperty('--a', meta.accent);
  document.body.style.setProperty('--t', meta.tone);
  $('main').innerHTML = `
    <header>
      <a href="../#mini" aria-label="返回游戏大厅">${icon('back')}<span>大厅</span></a>
      <h1>${meta.name}</h1><span lang="en">${meta.en}</span>
      <div class="tools">${button('sound','音效')}${button('reset','重玩本关 (R)')}${button('pause','暂停 (P)')}</div>
    </header>
    <div class="levels">
      <div class="progress"><b id="level"></b><span id="record"></span></div>
      <nav aria-label="选择关卡"></nav>
    </div>
    <div class="stats"><strong></strong><b></b></div>
    <div class="board">
      <canvas width="960" height="960" tabindex="0" aria-label="${meta.name}游戏区" aria-describedby="goal tip keyboard"></canvas>
      <div class="toast" role="status" hidden></div>
    </div>
    <div class="info"><h2 id="goal"></h2><p id="tip"></p></div>
    <div class="note">
      <p>${icon('keys')}<span id="keyboard"></span></p>
      <p>${icon('reset')}<span>R 重玩本关 · P 暂停</span></p>
    </div>
    <div class="inputs">
      <button class="primary" id="start"></button>
      <div class="buttons"></div>
      <div id="prompt" hidden>${icon('hand')}<span></span></div>
    </div>
    <dialog aria-labelledby="headline" aria-describedby="message">
      <b id="eyebrow"></b><h2 id="headline"></h2><p id="message"></p>
      <p id="nextTip" hidden></p>
      <button class="primary" id="primary" autofocus></button>
      <div class="extra"><button id="secondary"></button><a id="exit" href="../#mini">返回大厅</a></div>
    </dialog>`;

  const canvas = $('canvas'), c = canvas.getContext('2d', {alpha:false});
  const panel = $('dialog'), controls = $('.buttons');
  const particles = [], held = new Map();
  let game, phase, level, elapsed, accumulator, last, toastUntil, pointer, pending;
  let sound = true, audio;
  try { sound = localStorage.getItem(soundKey) !== 'off'; } catch {}
  let scores = loadScores(id);
  const newest = () => scores.findIndex(n => n === 0) < 0 ? levels - 1 : scores.findIndex(n => n === 0);

  function unlockAudio() {
    if (!sound) return;
    try {
      audio ??= new (window.AudioContext || window.webkitAudioContext)();
      if (audio.state === 'suspended') audio.resume().catch(() => {});
    } catch { /* Audio is optional. */ }
  }
  function note(freq = 660, type = 'sine', length = .1, delay = 0, volume = .05) {
    if (!sound || !audio || audio.state !== 'running') return;
    const voice = audio.createOscillator(), gain = audio.createGain(), t = audio.currentTime + delay;
    voice.type = type; voice.frequency.value = freq;
    gain.gain.setValueAtTime(.0001, t);
    gain.gain.exponentialRampToValueAtTime(volume, t + .007);
    gain.gain.exponentialRampToValueAtTime(.0001, t + length);
    voice.connect(gain); gain.connect(audio.destination);
    voice.start(t); voice.stop(t + length + .02);
  }
  function updateSound() {
    $('#sound').innerHTML = icon(sound ? 'sound' : 'mute');
    $('#sound').setAttribute('aria-pressed', sound);
    $('#sound').title = sound ? '关闭音效' : '打开音效';
  }
  $('#sound').onclick = () => {
    sound = !sound; updateSound();
    try {localStorage.setItem(soundKey, sound ? 'on' : 'off');} catch {}
    unlockAudio(); note(); focusBoard();
  };
  updateSound();

  function fx(x, y, color = '#fff7bd', count = 12) {
    if (reduced) return;
    for (let i = 0; i < count && particles.length < 100; ++i) {
      const a = Math.random() * TAU, speed = 40 + Math.random() * 125;
      particles.push({x,y,dx:Math.cos(a)*speed,dy:Math.sin(a)*speed-55,color,life:.44,r:2+Math.random()*3});
    }
  }
  function hint(text, seconds = 1.25) {
    set('.toast', text); $('.toast').hidden = false; toastUntil = elapsed + seconds;
  }
  const api = {
    note, fx, hint, reduced,
    win(message, points) { end(true, message, points); },
    lose(message) { end(false, message); }
  };
  function focusBoard() { canvas.focus({preventScroll:true}); }
  function releaseInputs() {
    held.clear(); pointer = undefined;
    controls.querySelectorAll('.held').forEach(b => b.classList.remove('held'));
    game?.cancel?.();
  }
  function displayScore(value) {
    if (game.moves) return value + ' 步';
    return game.points ? value + ' 分' : value.toFixed(2) + ' 秒';
  }
  function levelsBar() {
    set('#level', '第 ' + (level + 1) + ' / ' + levels + ' 关');
    set('#record', scores[level] ? '最佳 ' + displayScore(scores[level]) :
      (level ? '已通关 ' + scores.filter(Boolean).length + ' 关' : '新手热身'));
    $('nav').replaceChildren(...scores.map((v, i) => {
      const b = document.createElement('button');
      const locked = i > newest();
      b.disabled = locked;
      b.innerHTML = locked ? icon('lock') : String(i+1);
      b.title = '第 ' + (i+1) + ' 关' + (locked ? '，通过上一关解锁' : v ? '，最佳 ' + displayScore(v) : '');
      b.setAttribute('aria-label', b.title);
      if (i === level) b.setAttribute('aria-current','step');
      if (v) b.className = 'done';
      b.onclick = () => { if (i !== level) prepare(i); focusBoard(); };
      return b;
    }));
  }
  function prepare(i, launch = false) {
    if (panel.open) panel.close();
    releaseInputs();
    level = i; phase = 'ready'; elapsed = accumulator = 0; pending = null;
    particles.length = 0; $('.toast').hidden = true;
    api.seed = Math.floor(Math.random() * 4294967296);
    game = create(api, level);
    // A clean level start clears any short-lived status from the previous round.
    toastUntil = 0;
    levelsBar();
    set('#goal', game.goal);
    set('#tip', game.tip);
    set('#keyboard', game.keys || '方向键移动 · 空格确认');
    set('#prompt span', game.prompt || '点按画面操作');
    $('#start').innerHTML = icon('play') + '<span>' + (scores[level] ? '再战' : '开始') + '第 ' + (i+1) + ' 关</span>';
    const bindings = [...(game.buttons || [])];
    if (game.undo) bindings.push(['undo', '撤销']);
    controls.replaceChildren(...bindings.map(([key,text]) => {
      const b = document.createElement('button');
      b.dataset.key = key;
      if (key === 'undo') b.innerHTML = icon('undo') + text;
      else b.textContent = text;
      if (/^[←↑↓→]$/.test(text)) {
        b.className = 'dir';
        b.setAttribute('aria-label', {left:'向左',right:'向右',up:'向上',down:'向下'}[key]);
      }
      b.onpointerdown = e => {
        if (e.button !== 0) return;
        e.preventDefault(); b.setPointerCapture(e.pointerId);
        b.classList.add('held'); beginKey('p' + e.pointerId, key);
      };
      b.onpointerup = b.onpointercancel = b.onlostpointercapture = e => {
        b.classList.remove('held'); endKey('p' + e.pointerId);
      };
      b.onclick = e => {
        if (e.detail === 0) {beginKey('a11y', key); endKey('a11y');}
      };
      return b;
    }));
    $('#start').hidden = false; controls.hidden = $('#prompt').hidden = true;
    $('#pause').disabled = true;
    last = performance.now();
    paint();
    if (launch) start();
  }
  function start() {
    if (phase !== 'ready') return;
    unlockAudio(); phase = 'playing'; last = performance.now();
    $('#start').hidden = true; $('#pause').disabled = false;
    controls.hidden = !controls.childElementCount;
    $('#prompt').hidden = !controls.hidden;
    game.start?.(); focusBoard();
  }
  function restart() { prepare(level, true); }
  $('#start').onclick = start;
  $('#reset').onclick = restart;
  $('#pause').onclick = pause;
  function modal(title, message, primary, action, secondary, alt) {
    set('#eyebrow', meta.name + '  ·  第 ' + (level + 1) + ' 关');
    set('#headline', title); set('#message', message);
    $('#nextTip').hidden = phase !== 'won' || level !== 0;
    if (!$('#nextTip').hidden) set('#nextTip', '下一关 · ' + meta.nextTip);
    set('#primary', primary); $('#primary').onclick = action;
    set('#secondary', secondary); $('#secondary').onclick = alt;
    const cleared = phase === 'won' && level === levels - 1;
    set('#exit', cleared ? '换一款' : '返回大厅');
    $('#exit').href = cleared ? '../' + next.id + '/' : '../#mini';
    panel.showModal();
  }
  function pause() {
    if (phase !== 'playing') return;
    phase = 'paused'; releaseInputs();
    modal('已暂停', game.goal + '\n' + game.tip, '继续游戏', resume, '重新开始', restart);
  }
  function resume() {
    if (phase !== 'paused') return;
    panel.close(); phase = 'playing'; last = performance.now(); unlockAudio(); focusBoard();
  }
  panel.oncancel = e => {
    e.preventDefault();
    if (phase === 'paused') resume();
    else prepare(level);
  };
  function end(win, message, points) {
    if (phase !== 'playing') return;
    phase = win ? 'won' : 'lost';
    if (win) {
      const value = (game.points || game.moves) ? Math.max(1,Math.round(points)) : Math.max(.01,Math.round(elapsed*100)/100);
      const saved = loadScores(id);
      const best = (a, b) => !a ? b : !b ? a : (game.points ? Math.max : Math.min)(a, b);
      scores = scores.map((old, i) => best(old, saved[i]));
      const before = scores[level];
      scores[level] = best(before, value);
      try { localStorage.setItem(saveKey(id), JSON.stringify(scores)); } catch {}
      levelsBar();
      message += '\n' + (before && before !== scores[level] ? '新纪录 ' : '本关 ') + displayScore(value);
      if (before && before === scores[level]) message += ' · 最佳 ' + displayScore(before);
      [523,659,784,1047].forEach((f,i) => note(f,'triangle',.32,i*.075,.075));
      fx(240,195,meta.accent,35);
    } else {
      note(250,'triangle',.18); note(165,'triangle',.32,.1);
    }
    // Let the hit, the last move or the landing stay visible before showing the result.
    pending = {at:performance.now() + (reduced ? 0 : win ? 480 : 350), message};
  }
  function showResult() {
    const {message} = pending; pending = null; releaseInputs();
    if (phase === 'lost') modal('再试一次', message, '重试本关', restart, '查看关卡', () => prepare(level));
    else if (level < levels-1) modal('第 ' + (level+1) + ' 关通过', message, '挑战第 ' + (level+2) + ' 关',
      () => {prepare(level+1); focusBoard();}, '再玩一次', restart);
    else modal('六关全通！', message, '返回轻挑战', () => { location.href = '../#mini'; }, '再玩一次', restart);
  }

  function beginKey(token, key) {
    if (phase === 'ready') {
      start();
      if (key === 'ok' && game.startOnly) return;
    }
    if (phase !== 'playing' || held.has(token)) return;
    if (key === 'undo') { game.undo?.(); return; }
    const duplicate = [...held.values()].includes(key);
    held.set(token, key);
    if (!duplicate) game.key?.(key, true);
  }
  function endKey(token) {
    const key = held.get(token);
    held.delete(token);
    if (key && phase === 'playing' && ![...held.values()].includes(key)) game.key?.(key, false);
  }
  window.addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return;
    if (e.code === 'KeyR' && !e.repeat) { e.preventDefault(); restart(); return; }
    if (e.code === 'KeyP' && !e.repeat) { e.preventDefault(); phase === 'paused' ? resume() : pause(); return; }
    if (panel.open) {
      if (e.repeat && ['Enter','Space'].includes(e.code)) e.preventDefault();
      return;
    }
    if (e.code === 'Escape') { e.preventDefault(); pause(); return; }
    const key = keyName(e.code);
    if (!key || (key === 'ok' && e.target.closest('button,a'))) return;
    e.preventDefault();
    if (!e.repeat) beginKey(e.code, key);
  });
  window.addEventListener('keyup', e => endKey(e.code));
  window.addEventListener('blur', pause);
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
  window.addEventListener('pagehide', pause);

  function point(e) {
    const b = canvas.getBoundingClientRect();
    return [(e.clientX - b.left) * 480 / b.width, (e.clientY - b.top) * 480 / b.height];
  }
  canvas.oncontextmenu = e => e.preventDefault();
  canvas.onpointerdown = e => {
    if (e.button !== 0 || pointer !== undefined) return;
    e.preventDefault();
    if (phase === 'ready') { start(); if (game.startOnly) return; }
    if (phase !== 'playing') return;
    pointer = e.pointerId; canvas.setPointerCapture(pointer); focusBoard();
    game.down?.(...point(e));
  };
  canvas.onpointermove = e => {
    if (phase !== 'playing') return;
    if (e.pointerId === pointer) game.move?.(...point(e));
    else if (!e.buttons && e.pointerType === 'mouse') game.hover?.(...point(e));
  };
  canvas.onpointerup = e => {
    if (e.pointerId !== pointer) return;
    pointer = undefined;
    if (phase === 'playing') game.up?.(...point(e));
  };
  canvas.onpointercancel = canvas.onlostpointercapture = e => {
    if (e.pointerId === pointer) {pointer = undefined; game.cancel?.();}
  };

  function paint() {
    c.setTransform(2,0,0,2,0,0); c.lineJoin = c.lineCap = 'round';
    c.save();
    game.draw(c, elapsed, phase);
    c.restore();
    for (const p of particles) {
      c.globalAlpha = clamp(p.life * 3.5);
      dot(c,p.x,p.y,p.r,p.color);
    }
    c.globalAlpha = 1;
    const [a,b] = game.stats();
    set('.stats strong', a); set('.stats b', b);
    if (elapsed >= toastUntil) $('.toast').hidden = true;
  }
  const step = 1/120;
  function frame(now) {
    const delta = clamp((now-last)/1000,0,.1); last = now;
    if (phase === 'playing') {
      accumulator += delta;
      while (accumulator + 1e-9 >= step && phase === 'playing') {
        accumulator -= step; elapsed += step;
        game.update?.(step,elapsed);
      }
    }
    if (phase === 'playing' || pending) {
      for (let i = particles.length-1; i >= 0; --i) {
        const p = particles[i]; p.life -= delta; p.dy += 290 * delta;
        p.x += p.dx * delta; p.y += p.dy * delta;
        if (p.life <= 0) particles.splice(i,1);
      }
      paint();
      if (pending && now >= pending.at) showResult();
    }
    requestAnimationFrame(frame);
  }
  prepare(newest());
  requestAnimationFrame(frame);
}
