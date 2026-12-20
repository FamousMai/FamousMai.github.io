import { GOAL, FIRST_Y, GAP, PIVOT, LENGTH, SWEEP, balloonScale } from './round.js';

const tau = 2 * Math.PI;

function sprite(src) {
  const img = new Image();
  img.src = src;
  return img;
}

export function makeField(canvas) {
  const ctx = canvas.getContext('2d');
  const balloon = sprite('./balloon.webp'), dart = sprite('./dart.webp');
  const reduced = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let scale, bursts = [];

  function resize() {
    const density = Math.min(2.5, devicePixelRatio);
    canvas.width = Math.round(canvas.clientWidth * density);
    canvas.height = Math.round(canvas.clientHeight * density);
    scale = Math.min(canvas.height / 1000, canvas.width / 365);
    ctx.setTransform(scale, 0, 0, scale, canvas.width / 2, (canvas.height - scale * 1000) / 2);
  }

  function burst(event, y) {
    const pieces = [];
    for (let i = 0; i < (reduced ? 6 : 24); i++) {
      const a = Math.random() * tau;
      const speed = 160 + 580 * Math.random();
      pieces.push({
        dx:Math.sin(a) * speed, dy:Math.cos(a) * speed,
        angle:a, size:i < 8 ? 7 + Math.random() * 12 : 2 + Math.random() * 3,
        color:['#ba1249', '#fa6993', '#f62f76', '#ffa1ba'][i % 4]
      });
    }
    bursts.push({pieces, x:event.x, y, age:event.age});
  }

  function drawBurst(fx) {
    ctx.save();
    ctx.translate(fx.x, fx.y);
    const age = fx.age;
    ctx.globalAlpha = Math.max(0, 1 - age / 0.29);
    for (const p of fx.pieces) {
      const s = p.size;
      ctx.save();
      ctx.translate(p.dx * age, p.dy * age + 490 * age * age);
      ctx.rotate(p.angle + age * 17);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.moveTo(-s, 0);
      ctx.quadraticCurveTo(0, s * Math.sin(p.angle + age * 29), s, 0);
      ctx.lineTo(0, -s * 0.48);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  function tipY(round, distance) {
    // Follow the dart with a little lag and travel bob. The dart keeps moving
    // through the frame instead of being pinned to one screen coordinate.
    const camera = cameraY(round);
    return round.launchY - distance + camera;
  }

  function cameraY(round) {
    if (!round.fired) return 0;
    const travel = round.distance;
    const follow = Math.max(0, travel - 360);
    return follow + Math.sin(travel / 260) * Math.min(68, travel / 16);
  }

  function backgroundShift(round) {
    if (!round.fired) return 0;
    return Math.min(104, round.distance * 0.028) + Math.sin(round.distance / 520) * 10;
  }

  function draw(r, dt = 0, events = []) {
    ctx.clearRect(-canvas.width / scale, -canvas.height / scale, 2 * canvas.width / scale, 2 * canvas.height / scale);
    const y = r.fired ? tipY(r, r.distance) : PIVOT - LENGTH * Math.cos(r.aim * SWEEP);
    const scroll = r.fired ? cameraY(r) : 0;
    for (let i = r.score; i < Math.min(GOAL, r.score + 5); i++) {
      const cy = FIRST_Y - i * GAP + scroll;
      if (cy < -110) break;
      const size = balloonScale(i);
      ctx.globalAlpha = 0.95 + 0.05 * Math.cos(i * 7);
      ctx.drawImage(balloon, -70 * size, cy - 76 * size, 141 * size, 169 * size);
    }
    ctx.globalAlpha = 1;
    bursts = bursts.filter(fx => (fx.age += dt) < 0.29);
    for (const event of events) {
      if (event.hit) burst(event, tipY(r, event.distance));
    }
    for (const fx of bursts) drawBurst(fx);

    const x = r.fired ? r.x : LENGTH * Math.sin(r.aim * SWEEP);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(r.fired ? Math.atan(r.slope) + (r.angle - Math.atan(r.slope)) * Math.exp(-r.distance / 68) : r.aim * SWEEP);
    ctx.shadowOffsetX = 4 * scale;
    ctx.shadowOffsetY = 8 * scale;
    ctx.shadowColor = '#000b';
    ctx.shadowBlur = 9 * scale;
    ctx.drawImage(dart, -LENGTH / 4, 0, LENGTH / 2, LENGTH);
    ctx.restore();
  }
  return {resize, draw, cameraY, backgroundShift, reset:() => { bursts = []; }};
}
