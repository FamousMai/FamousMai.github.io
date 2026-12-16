// Drawing in logical pixels. Game boards are 480 x 480, lobby illustrations 640 x 360.
export const TAU = Math.PI * 2;
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const mix = (a, b, k) => a + (b - a) * k;
export const dist = (x, y, X, Y) => Math.hypot(X - x, Y - y);
export const mod = (n, d) => (n % d + d) % d;
export function rng(seed) {
  return () => (seed = Math.imul(1664525, seed) + 1013904223 >>> 0) / 4294967296;
}
export function shuffle(a, random) {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function paint(c, fill, edge, width) {
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (edge) { c.strokeStyle = edge; c.lineWidth = width; c.stroke(); }
}
export function box(c, x, y, w, h, r, fill, edge, width = 1) {
  c.beginPath();
  if (r) c.roundRect(x, y, w, h, r);
  else c.rect(x, y, w, h);
  paint(c, fill, edge, width);
}
export function oval(c, x, y, rx, ry, fill, edge, width = 1, angle = 0) {
  c.beginPath();
  c.ellipse(x, y, rx, ry, angle, 0, TAU);
  paint(c, fill, edge, width);
}
export function dot(c, x, y, r, fill, edge, width) {
  oval(c, x, y, r, r, fill, edge, width);
}
export function line(c, color, width, ...p) {
  c.beginPath(); c.moveTo(p[0], p[1]);
  for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i+1]);
  paint(c, null, color, width);
}
export function poly(c, fill, p, edge, width = 1) {
  c.beginPath(); c.moveTo(p[0], p[1]);
  for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i+1]);
  c.closePath();
  paint(c, fill, edge, width);
}
export function path(c, d, fill, edge, width = 1) {
  const shape = new Path2D(d);
  if (fill) { c.fillStyle = fill; c.fill(shape); }
  if (edge) { c.strokeStyle = edge; c.lineWidth = width; c.stroke(shape); }
}
export function arc(c, x, y, r, start, end, color, width) {
  c.beginPath(); c.arc(x, y, r, start, end); paint(c, null, color, width);
}
export function label(c, str, x, y, size, color, weight = 800, align = 'center', edge, width = 4) {
  c.font = weight + ' ' + size + 'px "Avenir Next", "PingFang SC", "Microsoft YaHei", sans-serif';
  c.textAlign = align; c.textBaseline = 'middle';
  if (edge) { c.strokeStyle = edge; c.lineWidth = width; c.strokeText(str, x, y); }
  c.fillStyle = color; c.fillText(str, x, y);
}
export function local(c, x, y, scale = 1, angle = 0, scaleY = scale) {
  c.save(); c.translate(x, y); c.rotate(angle); c.scale(scale, scaleY);
}
export function grad(c, y1, y2, ...colors) {
  const g = c.createLinearGradient(0, y1, 0, y2);
  colors.forEach((k, i) => g.addColorStop(i / (colors.length - 1), k));
  return g;
}
export function radial(c, x, y, r, ...colors) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  colors.forEach((k, i) => g.addColorStop(i / (colors.length - 1), k));
  return g;
}
export function glow(c, x, y, r, color) {
  dot(c, x, y, r, radial(c, x, y, r, color, color.slice(0, 7) + '00'));
}
export function sky(c, ...colors) {
  box(c, 0, 0, 640, 480, 0, grad(c, 0, 480, ...colors));
}
export function star(c, x, y, r, color, n = 4, rot = 0, ratio = .34) {
  const points = [];
  for (let i = 0; i < n * 2; i++) {
    const angle = rot + Math.PI * i / n, len = i % 2 ? r * ratio : r;
    points.push(x + Math.sin(angle) * len, y - Math.cos(angle) * len);
  }
  poly(c, color, points);
}
export function sparks(c, seed, n, color, w = 640, h = 480, radius = 1.6) {
  const r = rng(seed);
  for (let i = 0; i < n; ++i) {
    const x = r() * w, y = r() * h, s = (.25 + r()) * radius;
    if (i % 7 === 0) star(c, x, y, s * 3, color);
    else dot(c, x, y, s, color);
  }
}
export function arrow(c, x, y, angle, color, s = 1) {
  local(c, x, y, s, angle);
  line(c, color, 4, -12, 0, 11, 0, 3, -8);
  line(c, color, 4, 11, 0, 3, 8);
  c.restore();
}
export function trail(c, color, w, gap, ...pts) {
  c.save(); c.setLineDash([.1, gap]); line(c, color, w, ...pts); c.restore();
}
export function table(c, color, color2, ink) {
  sky(c, color, color2);
  const r = rng(36);
  for (let i = 0; i < 180; ++i) {
    const x = r() * 640, y = r() * 480;
    line(c, ink, .7 + r() * 2, x, y, x + r() * 65, y);
  }
  for (let y = 0; y <= 480; y += 80) line(c, ink, 2, 0, y, 640, y);
}
