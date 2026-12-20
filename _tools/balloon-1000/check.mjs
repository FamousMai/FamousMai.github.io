// Run with Node 22.12+. No browser or external dependencies required.
import assert from 'node:assert/strict';
import { newRound, advance, fire, rankOf, RANKS, GOAL } from '../../game/balloon-1000/round.js';

let seed = 71239;
function random() {
  seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
  return seed / 4294967296;
}

assert.equal(GOAL, 1000);
assert.deepEqual(RANKS.map(([min]) => min), [0, 10, 30, 70, 150, 260, 420, 650, 1000]);
RANKS.forEach(([min], i) => {
  assert.equal(rankOf(min), i);
  if (i) assert.equal(rankOf(min - 1), i - 1);
});

function launch(aim) {
  const r = newRound(() => 0.31);
  r.aim = aim;
  assert.equal(fire(r), true);
  assert.equal(fire(r), false);
  return r;
}

// The shot runs on its own. The first miss is the final event. A perfect
// launch stops with the 1000th hit even when a frame spans several targets.
function finish(r, dt = 1) {
  let hits = 0, misses = 0, previousX = 0;
  for (let frame = 0; !r.ended && frame * dt < 600; frame++) {
    for (const event of advance(r, dt)) {
      assert.equal(misses, 0);
      if (r.aim !== 0) assert(Math.sign(r.aim) * event.x > previousX);
      previousX = Math.abs(event.x);
      if (event.hit) hits++;
      else misses++;
      assert.equal(event.score, hits);
    }
    assert.equal(r.score, hits);
    assert.equal(r.ended, misses === 1 || hits === GOAL);
  }
  assert(r.ended);
  assert(hits <= GOAL);
  assert.equal(misses, hits === GOAL ? 0 : 1);
  assert.equal(fire(r), false);
  assert.deepEqual(advance(r, 10), []);
  assert.equal(r.score, hits);
  return hits;
}

// Compare identical launches on the same timeline, including in-flight
// positions. Spamming cannot change the angle, speed or the final result.
for (const aim of [0, 0.12, -0.4, 1]) {
  const a = launch(aim), b = launch(aim);
  for (let frame = 0; frame < 30 * 600 && !a.ended; frame++) {
    advance(a, 1 / 30);
    for (let i = 0; i < 4; i++) {
      assert.equal(fire(b), false);
      advance(b, 1 / 120);
    }
    assert(Math.abs(a.distance - b.distance) < 1e-6);
    assert(Math.abs(a.x - b.x) < 1e-6);
    assert.equal(a.score, b.score);
  }
  assert(a.ended && b.ended);
  assert.equal(a.score, finish(launch(aim), 1 / 60));
}

// Sampling both sides of the dial should give symmetric, non-increasing scores.
let last = GOAL;
const scores = new Set();
for (let i = 0; i <= 200; i++) {
  const aim = i / 200;
  const score = finish(launch(aim));
  assert.equal(score, finish(launch(-aim)));
  assert(score <= last);
  if (!i) assert.equal(score, GOAL);
  scores.add(score);
  last = score;
}
assert(scores.size > 10 && last < 10);
console.log('Distinct scores on 201 aim offsets', scores.size);

// Play from the actual moving sight, without setting the launch angle.
for (const delay of [0.8]) {
  const centered = newRound(() => 0.5);
  assert.deepEqual(advance(centered, delay), []);
  if (delay === 0.8) assert(Math.abs(centered.aim) < 1e-8);
  assert(fire(centered));
  assert.equal(finish(centered), GOAL);
}

function timed() {
  const r = newRound(random);
  for (let frame = 0; frame < 1200; frame++) {
    const prev = r.aim;
    assert.deepEqual(advance(r, 1 / 120), []);
    assert(Math.abs(r.aim) <= 1);
    assert(!r.ended && r.score === 0);
    if (prev * r.aim <= 0) {
      assert(fire(r));
      return finish(r);
    }
  }
  assert.fail('Sight never crossed center');
}

const results = Array.from({length: 2000}, () => {
  const r = newRound(random);
  advance(r, random() * 5);
  assert(fire(r));
  return finish(r);
}).sort((a, b) => a - b);
const aimed = Array.from({length: 100}, timed).sort((a, b) => a - b);
console.log('Blind taps, median / p90 / wins', results[1000], results[1800], results.filter(n => n === GOAL).length);
console.log('Center crossing at 120 fps, median / wins', aimed[50], aimed.filter(n => n === GOAL).length);
assert(results[1000] < 10 && results.filter(n => n === GOAL).length <= results.length * 0.03);
assert(results[1800] < aimed[50]);
assert.equal(aimed.at(-1), GOAL);
