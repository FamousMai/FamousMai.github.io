const rate = 24000;
const tau = Math.PI * 2;
let context, output, water, stream;
let muted = false;

// One reusable loop of splashing noise and short, rising bubble resonances.
function makeWater() {
  const buffer = context.createBuffer(1, rate * 2, rate);
  const samples = buffer.getChannelData(0);
  let low = 0, high = 0;
  for (let i = 0; i < samples.length; i++) {
    high += (Math.random() * 2 - 1 - high) * .52;
    low += (high - low) * .18;
    samples[i] = (high - low) * (.11 + .035 * Math.sin(7 * tau * i / rate));
  }
  for (let i = 0; i < 260; i++) {
    const start = Math.floor(Math.random() * samples.length);
    const deep = i % 10 === 0;
    const hz = deep ? 230 + Math.random() * 260 : 750 + Math.random() ** 2 * 2200;
    const volume = (deep ? .21 : .1) * (.4 + Math.random() * .6);
    const length = deep ? 2200 : 720;
    for (let j = 0; j < length; j++) {
      const t = j / length;
      const wave = Math.sin(tau * hz * j / rate * (1 + .32 * t));
      samples[(start + j) % samples.length] += wave * volume * Math.exp(-6 * t) * Math.min(1, j / 40);
    }
  }
  return buffer;
}

export function unlock() {
  if (muted) return;
  try {
    if (!context) {
      const Audio = window.AudioContext || window.webkitAudioContext;
      if (!Audio) return;
      context = new Audio();
      output = context.createGain();
      output.connect(context.destination);
      water = makeWater();
    }
    if (context.state !== 'running') context.resume().catch(() => {});
  } catch {
    context = null;
  }
}

export function mute(value) {
  muted = value;
  if (context) output.gain.setTargetAtTime(muted ? 0 : 1, context.currentTime, .005);
}

function play(buffer, loop = false) {
  const source = context.createBufferSource();
  const gain = context.createGain();
  source.buffer = buffer;
  source.loop = loop;
  gain.gain.value = loop ? 0 : 1;
  source.connect(gain);
  gain.connect(output);
  source.onended = () => {
    source.disconnect();
    gain.disconnect();
  };
  source.start();
  return { source, gain };
}

export function startPour() {
  if (!context || muted) return;
  stopPour();
  stream = play(water, true);
  updatePour(0);
}

export function updatePour(speed) {
  if (!stream) return;
  stream.source.playbackRate.setTargetAtTime(.8 + .42 * speed, context.currentTime, .045);
  stream.gain.gain.setTargetAtTime(.42 + .58 * speed, context.currentTime, .035);
}

export function stopPour() {
  if (!stream) return;
  stream.gain.gain.setTargetAtTime(0, context.currentTime, .036);
  stream.source.stop(context.currentTime + .2);
  stream = null;
}

export function chime(quality) {
  if (!context || muted) return;
  const notes = [[392, 294], [587, 880], [587, 740, 880, 1175]][quality];
  const buffer = context.createBuffer(1, 14400 + 2400 * (notes.length - 1), rate);
  const samples = buffer.getChannelData(0);
  notes.forEach((hz, n) => {
    for (let i = 0; i < 14400; i++) {
      const t = i / rate, phase = tau * hz * t;
      const ring = Math.sin(phase) + .34 * Math.sin(phase * 2.71) * Math.exp(-16 * t);
      samples[n * 2400 + i] += .13 * ring * Math.exp(-10 * t) * Math.min(1, i / 42);
    }
  });
  play(buffer);
}
