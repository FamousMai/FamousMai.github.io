export const GOAL = 1000;
export const RANKS = [
  [0, '青铜', '#d49a74'], [10, '白银', '#c7d1d5'], [30, '黄金', '#edba63'],
  [70, '铂金', '#a5dbde'], [150, '翡翠', '#69cc9f'], [260, '钻石', '#82c5f4'],
  [420, '大师', '#cfa6f0'], [650, '宗师', '#ed918a'], [GOAL, '王者', '#ffcd70']
];
export const rankOf = score => RANKS.findLastIndex(([min]) => score >= min);

export const RX = 63, RY = 76, GAP = 187, FIRST_Y = 464;
export const PIVOT = 855, LENGTH = 209, SWEEP = 14 * Math.PI / 180;
const FREQUENCY = Math.PI / 1.6;

export function balloonScale(score) {
  return 1 - 0.42 * Math.sqrt(Math.min(GOAL, Math.max(0, score)) / GOAL);
}

export function newRound(random = Math.random) {
  const phase = (random() - 0.5) * 1.6;
  return {
    phase, aim: Math.cos(phase), fired: false, ended: false, score: 0,
    distance: 0, x: 0, elapsed: 0, lastContact: 0, target: null
  };
}

function nextContact(r) {
  const center = r.launchY - FIRST_Y + r.score * GAP;
  const size = balloonScale(r.score);
  const rx = RX * size, ry = RY * size;
  const dx = r.origin + center * r.slope;
  const a = rx * rx + (ry * r.slope) ** 2;
  const hit = dx * dx <= a;
  const lead = hit ? (dx * r.slope * ry * ry + rx * ry * Math.sqrt(a - dx * dx)) / a : 0;
  return {hit, distance:center - lead, rx, ry};
}

export function fire(r) {
  if (r.fired) return false;
  r.fired = true;
  r.angle = SWEEP * r.aim;
  r.launchY = PIVOT - LENGTH * Math.cos(r.angle);
  r.x = r.origin = LENGTH * Math.sin(r.angle);
  // Every unit of forward travel adds the same signed lateral error.
  r.slope = r.aim * (0.01 + 0.08 * r.aim ** 2);
  r.target = nextContact(r);
  return true;
}

function interval(score) {
  return 0.045 + 0.131 * Math.exp(-score / 23) + 0.045 * Math.exp(-score / 180);
}

export function advance(r, seconds) {
  const events = [];
  if (r.ended) return events;
  if (!r.fired) {
    r.phase += seconds * FREQUENCY;
    r.aim = Math.cos(r.phase);
    return events;
  }

  r.elapsed += seconds;
  while (!r.ended) {
    const duration = interval(r.score);
    const fraction = Math.min(1, r.elapsed / duration);
    r.distance = r.lastContact + (r.target.distance - r.lastContact) * fraction;
    r.x = r.origin + r.distance * r.slope;
    if (fraction < 1) break;
    const {hit, rx, ry} = r.target;
    r.elapsed -= duration;
    r.lastContact = r.distance;
    if (hit) r.score++;
    r.ended = !hit || r.score === GOAL;
    events.push({hit, score:r.score, x:r.x, distance:r.distance, age:r.elapsed, rx, ry});
    if (!r.ended) r.target = nextContact(r);
  }
  return events;
}
