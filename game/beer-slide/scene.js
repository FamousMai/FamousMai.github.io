// Positions are in metres. A tracking shot keeps the glass in frame while the
// wood and the more distant back bar pass the camera at different speeds.
const scene = document.querySelector('#scene');
const room = document.querySelector('#room');
const wood = document.querySelector('#wood');
const guest = document.querySelector('#guest');
const guestHand = document.querySelector('#guest-hand');
const hand = document.querySelector('#hand');
const coaster = document.querySelector('#coaster');
const mug = document.querySelector('#mug');

let width, height, metre, origin, lead, offset, backgroundStart, tile;
let mugX, guestX, handX, baseY, handOffset = 0, handWithdrawTimer;
const place = (el, x) => { el.style.transform = 'translate3d(' + x + 'px,0,0)'; };
const clamp = value => Math.max(0, Math.min(1, value));
const smooth = value => { const t = clamp(value); return t * t * (3 - 2 * t); };
const easeOut = value => { const t = clamp(value); return 1 - (1 - t) ** 3; };

function placeGuestHand(x, y, rotation = 0) {
  guestHand.style.transform = 'translate3d(' + x + 'px,0,0) rotate(' + rotation + 'deg)';
  guestHand.style.top = y + 'px';
}

export function frameShot(radius, maxDistance) {
  width = scene.clientWidth;
  height = scene.clientHeight;
  metre = Math.max(width * .23, Math.min(height * .46, width * .55));
  const portrait = height > width;
  origin = width * (portrait ? .375 : .28);
  lead = width * (portrait ? .11 : .17);
  offset = Math.min(width * .185, height * .205);
  baseY = height * (portrait ? .69 : .71);
  // The photo's counter edge is at 62.6% of its height. Start both planes at
  // the same crop, and leave enough room for a full-power slide.
  tile = Math.ceil(Math.max(2.5 * height, width + maxDistance * metre * .31));
  backgroundStart = (tile - width) * (portrait ? .28 : .08);
  scene.style.setProperty('--tile', tile + 'px');
  coaster.style.width = 2 * radius * metre + 'px';
}

export function showPosition(distance, target) {
  const travelled = distance * metre;
  const advance = lead * (1 - Math.exp(-travelled / lead));
  const camera = travelled - advance;
  const landing = origin + target * metre - camera;
  mugX = origin + advance;
  guestX = landing + offset;
  handX = mugX - Math.min(width * .11, 140);
  place(mug, mugX);
  place(coaster, landing);
  place(guest, guestX);
  place(hand, handX + handOffset);
  placeGuestHand(guestX + Math.min(width * .19, 205), baseY);
  place(room, -backgroundStart - camera * .265);
  place(wood, -(backgroundStart + camera) % (2 * tile));
}

export function pushHand() {
  if (handX === undefined) return;
  clearTimeout(handWithdrawTimer);
  handOffset = Math.min(width * .045, 42);
  hand.classList.add('is-pushing');
  hand.style.opacity = '1';
  handWithdrawTimer = setTimeout(() => {
    hand.classList.remove('is-pushing');
    hand.style.opacity = '0';
  }, 240);
}

export function drink(progress) {
  const p = clamp(progress);
  const reachEnd = Math.min(width * .19, 205);
  const reachDistance = Math.min(width * .27, 260);
  const mouthX = guestX - mugX + width * .018;
  const rise = height * .045;
  let shiftX = 0;
  let shiftY = 0;
  let rotation = 0;

  // The hand reaches first. The mug stays on the coaster until the fingers
  // have arrived at the handle, which removes the old jump-cut at the start.
  if (p < .17) {
    const q = smooth(p / .17);
    shiftX = 0;
    shiftY = 0;
    rotation = 0;
    const handReach = easeOut(q);
    placeGuestHand(guestX + reachEnd + reachDistance * (1 - handReach), baseY + height * .05 - height * .18 * handReach, -4 * handReach);
    guestHand.style.opacity = String(clamp(q * 2.8));
  } else if (p < .38) {
    const q = easeOut((p - .17) / .21);
    shiftX = mouthX * q;
    shiftY = -rise * q;
    rotation = -4 * q;
    placeGuestHand(guestX + reachEnd, baseY - height * .085 * q, -4 * q);
    guestHand.style.opacity = '1';
  } else if (p < .52) {
    const q = smooth((p - .38) / .14);
    shiftX = mouthX;
    shiftY = -rise;
    rotation = -4 - 12 * q;
    placeGuestHand(guestX + reachEnd, baseY - height * .085, -4 - 5 * q);
    guestHand.style.opacity = '1';
  } else if (p < .69) {
    const bob = Math.sin((p - .52) / .17 * Math.PI * 2) * height * .006;
    shiftX = mouthX;
    shiftY = -rise + bob;
    rotation = -16;
    placeGuestHand(guestX + reachEnd, baseY - height * .085, -9);
    guestHand.style.opacity = '1';
  } else if (p < .88) {
    const q = smooth((p - .69) / .19);
    shiftX = mouthX * (1 - .38 * q);
    shiftY = -rise * (1 - .48 * q);
    rotation = -16 + 12 * q;
    placeGuestHand(guestX + reachEnd + reachDistance * .08 * q, baseY - height * (.085 - .04 * q), -9 + 5 * q);
    guestHand.style.opacity = '1';
  } else {
    const q = smooth((p - .88) / .12);
    shiftX = mouthX * .62 * (1 - q);
    shiftY = -rise * .52 * (1 - q);
    rotation = -4 * (1 - q);
    placeGuestHand(guestX + reachEnd + reachDistance * .08 + reachDistance * q, baseY - height * .05 * (1 - q), -4 * (1 - q));
    guestHand.style.opacity = String(1 - q);
  }

  mug.classList.add('is-drinking');
  mug.style.transform = 'translate3d(' + (mugX + shiftX) + 'px,' + shiftY + 'px,0) rotate(' + rotation + 'deg)';
  mug.style.zIndex = '5';
}

export function finishDrink(distance, target) {
  mug.style.zIndex = '';
  mug.classList.remove('is-drinking');
  guestHand.style.opacity = '0';
  guestHand.style.top = 'var(--base)';
  hand.style.opacity = '0';
  handOffset = 0;
  showPosition(distance, target);
  hand.style.opacity = '0';
}

export function resetHands() {
  clearTimeout(handWithdrawTimer);
  handOffset = 0;
  hand.classList.remove('is-pushing');
  hand.style.opacity = '1';
  guestHand.style.opacity = '0';
  guestHand.style.top = 'var(--base)';
  mug.classList.remove('is-drinking');
}
