const tau = Math.PI * 2;
const decay = (time, length) => Math.exp(-time / length);

// A restrained body resonance. The crack and air release in makeBank carry most of the impact.
function thud(t, hz, length) {
  const phase = tau * (hz * t + 1.2 * (1 - decay(t, 0.006)));
  return (Math.sin(phase) + 0.14 * Math.sin(phase * 2)) * decay(t, length);
}

function metal(t, hz) {
  return Math.sin(tau * hz * t) + 0.45 * Math.sin(tau * hz * 1.57 * t)
    + 0.21 * Math.sin(tau * hz * 2.81 * t);
}

// Render once per session. Even at 45 ms per balloon each impact needs only a source node.
function makeBank(context) {
  const rate = context.sampleRate;
  const smoothing = 1 - Math.exp(-tau * 3200 / rate);
  // Keep generated noise independent of the game's random sequence and the sound toggle.
  let seed = 72819;
  function render(seconds, sample) {
    const buffer = context.createBuffer(1, Math.ceil(rate * seconds), rate);
    const data = buffer.getChannelData(0);
    let air = 0;
    for (let i = 0; i < data.length; i++) {
      const t = i / rate;
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      const noise = seed / 2147483648 - 1;
      air += smoothing * (noise - air);
      data[i] = sample(t, air, noise) * Math.min(1, t / 0.0005, (seconds - t) / 0.006);
    }
    return buffer;
  }

  // Real latex reads as a bright crack, then a brief rough air release. Keep the
  // low resonance quiet so the 45 ms late-game rhythm stays comfortable.
  const pop = [168, 182, 155, 176].map((hz, i) => render(0.105, (t, air, noise) => {
    const bright = noise - air;
    const crack = (0.2 * bright + 0.025 * noise) * decay(t, 0.0021);
    const crackRing = 0.063 * Math.sin(tau * (1280 * t + 4500 * (1 - decay(t, 0.0009))))
      * decay(t, 0.0038);
    const hissEnvelope = t < 0.00055 ? t / 0.00055 : decay(t - 0.00055, 0.014);
    const hiss = (0.105 * bright + 0.022 * air) * hissEnvelope;
    const resonance = 0.052 * Math.sin(tau * (hz * t + 0.8 * (1 - decay(t, 0.006))))
      * decay(t, 0.027);
    return crack + crackRing + hiss + resonance + (i === 0 ? 0.052 : 0.043) * thud(t, hz, 0.029);
  }));

  return {
    pop,
    shot: render(0.17, (t, air) =>
      0.24 * air * Math.min(1, t / 0.028) * decay(t, 0.048)
      + 0.058 * metal(t, 1340) * decay(t, 0.021)),
    miss: render(0.32, (t, air) =>
      0.26 * thud(t, 66, 0.06) + 0.23 * air * decay(t, 0.024)
      + 0.048 * metal(t, 391) * decay(t, 0.075)),
    rank: render(0.26, (t, air) =>
      0.12 * air * decay(t, 0.04) + 0.055 * metal(t, 1148) * decay(t, 0.065)),
    win: render(0.65, (t, air) =>
      0.19 * thud(t, 85, 0.1) + 0.13 * air * decay(t, 0.09)
      + 0.075 * metal(t, 816) * decay(t, 0.17))
  };
}

export function createSound() {
  let enabled = true;
  let context, output, bank;

  function unlock() {
    if (!enabled || !window.AudioContext) return;
    try {
      if (!context) {
        context = new AudioContext();
        output = context.createGain();
        output.connect(context.destination);
        bank = makeBank(context);
      }
      if (context.state !== 'running') context.resume().catch(() => {});
    } catch {
      context = null;
    }
  }

  function setEnabled(value) {
    enabled = value;
    if (context) output.gain.setTargetAtTime(enabled ? 1 : 0, context.currentTime, 0.008);
  }

  function play(name, count = 1, delay = 0) {
    if (!enabled || !context || context.state === 'closed') return;
    // The launch gesture may still be resuming audio. Never queue a stream of impacts in a suspended tab.
    if (context.state !== 'running' && name !== 'shot') return;
    const buffer = name === 'pop' ? bank.pop[Math.max(0, count - 1) % bank.pop.length] : bank[name];
    if (!buffer) return;
    const source = context.createBufferSource();
    source.buffer = buffer;
    source.connect(output);
    source.start(context.currentTime + Math.max(0, delay));
  }

  return { unlock, setEnabled, play };
}
