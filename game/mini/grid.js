import { clamp, box, arrow } from './art.js';

export const dirs = {up: [0,-1], right: [1,0], down: [0,1], left: [-1,0]};
export const dpad = [['left','←'],['up','↑'],['down','↓'],['right','→']];
export const directions = Object.keys(dirs);
export function neighbor(i, d, cols, rows = cols) {
  if (!dirs[d] || i < 0) return -1;
  const [dx, dy] = dirs[d], x = i % cols + dx, y = Math.floor(i / cols) + dy;
  return x >= 0 && y >= 0 && x < cols && y < rows ? y * cols + x : -1;
}
export const around = (i, cols, rows) => directions.map(d => neighbor(i, d, cols, rows)).filter(j => j >= 0);

export function grid(cols, rows = cols, width = 432, height = width, cx = 240, cy = 240) {
  const size = Math.min(width / cols, height / rows);
  const x = cx - cols * size / 2, y = cy - rows * size / 2;
  const at = i => [x + (i % cols + .5) * size, y + (Math.floor(i / cols) + .5) * size];
  function hit(X, Y) {
    const u = Math.floor((X - x) / size), v = Math.floor((Y - y) / size);
    return u < 0 || v < 0 || u >= cols || v >= rows ? -1 : v * cols + u;
  }
  const cursor = {
    i: 0, show: false,
    key(k, run) {
      this.show = true;
      if (k === 'ok') run(this.i);
      else if (dirs[k]) {
        const next = neighbor(this.i, k, cols, rows);
        if (next >= 0) this.i = next;
      }
    },
    draw(c, color = '#fff') {
      if (!this.show) return;
      const [u,v] = at(this.i), a = size * .47;
      box(c, u-a, v-a, a*2, a*2, a*.3, null, '#0a102caa', 6);
      box(c, u-a, v-a, a*2, a*2, a*.3, null, color, 3);
    }
  };
  return {cols, rows, size, x, y, at, hit, cursor,
    each: fn => {for (let i = 0; i < cols * rows; i++) fn(i, ...at(i), size);}
  };
}
export function swipe(x, y, min = 12) {
  return Math.max(Math.abs(x), Math.abs(y)) < min ? null :
    Math.abs(x) > Math.abs(y) ? (x > 0 ? 'right' : 'left') : (y > 0 ? 'down' : 'up');
}
export function options(c, board, index, valid, color) {
  directions.forEach((k, i) => {
    if (!valid(k)) return;
    const [x, y] = board.at(index), [dx,dy] = dirs[k];
    arrow(c, x + dx * board.size * .58, y + dy * board.size * .58,
      (i - 1) * Math.PI / 2, color, clamp(board.size / 90,.55,1.1));
  });
}
