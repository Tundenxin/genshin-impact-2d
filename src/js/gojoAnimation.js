const GOJO_FRAME_PADDING = 12;
const GOJO_SPRITE_SIZE = { w: 24, h: 36 };
const GOJO_MOVES = {
  jab: { hit: 5, duration: 13 },
  cross: { hit: 6, duration: 15 },
  palms: { hit: 8, duration: 18 },
  blackFlash: { hit: 9, duration: 21 },
  castRed: { hit: 8, duration: 16 },
  castBlue: { hit: 8, duration: 16 },
  castPurple: { hit: 12, duration: 21 }
};

// The shoulder and hip seam sit in a different place in each original sprite.
const GOJO_VIEWS = {
  down: {
    torso: [22,55,42,55,41,62,41,74,20,74,21,62],
    openTorso: [23,55,43,55,41,62,42,75,23,75,22,64],
    shoulders: [[41,60],[22,60]], rest: [[45,72],[17,72]],
    fists: [[41,81],[21,81]], palms: [[43,78],[19,78]], cast: [46,72],
    waist: [21,40], openWaist: [23,40]
  },
  up: {
    torso: [22,54,43,54,41,63,42,73,22,73,23,62],
    openTorso: [24,55,43,55,42,63,43,73,24,73,24,62],
    shoulders: [[41,59],[22,59]], rest: [[44,72],[18,72]],
    fists: [[53,46],[9,48]], palms: [[52,49],[11,49]], cast: [56,44],
    waist: [21,40], openWaist: [23,41]
  },
  left: {
    torso: [23,52,39,53,37,61,38,73,23,73,22,67],
    openTorso: [26,54,41,54,39,63,41,75,25,75,24,68],
    shoulders: [[36,58],[25,59]], rest: [[40,70],[22,69]],
    fists: [[6,59],[6,64]], palms: [[5,58],[8,64]], cast: [7,56],
    waist: [22,39], openWaist: [25,42]
  },
  right: {
    torso: [25,52,43,52,43,64,42,74,25,74,25,64],
    openTorso: [24,53,42,53,42,62,42,73,24,73,25,63],
    shoulders: [[28,58],[40,59]], rest: [[22,70],[43,71]],
    fists: [[58,59],[58,64]], palms: [[59,58],[56,64]], cast: [57,56],
    waist: [25,42], openWaist: [24,41]
  }
};
const GOJO_BODIES = new WeakMap();
const GOJO_COMBAT_FRAMES = new WeakMap();

function getGojoCombatFrame(base, direction, state, age, unmasked) {
  if (!base) return null;
  let frames = GOJO_COMBAT_FRAMES.get(base);
  if (!frames) GOJO_COMBAT_FRAMES.set(base, frames = new Map());
  const key = `${state}:${age}`;
  if (frames.has(key)) return frames.get(key);

  const gesture = getGojoGesture(direction, state, age);
  const frame = makePixelCanvas(64 + GOJO_FRAME_PADDING * 2, 96);
  const ctx = frame.getContext('2d');
  ctx.translate(GOJO_FRAME_PADDING + 32 + gesture.shift, 77 + gesture.lift);
  ctx.rotate(gesture.tilt);
  ctx.translate(-32, -77);
  for (const arm of gesture.arms) {
    if (arm.behind) drawGojoArm(ctx, arm);
  }
  ctx.drawImage(getGojoCombatBody(base, direction, unmasked), 0, 0);
  for (const arm of gesture.arms) {
    if (!arm.behind) drawGojoArm(ctx, arm);
  }
  frames.set(key, frame);
  return frame;
}

function getGojoCombatBody(base, direction, unmasked) {
  if (GOJO_BODIES.has(base)) return GOJO_BODIES.get(base);
  const view = GOJO_VIEWS[direction];
  const torso = unmasked ? view.openTorso : view.torso;
  const body = makePixelCanvas(64, 96);
  const ctx = body.getContext('2d');
  const hip = Math.max(torso[7], torso[9]);

  // Keep the original head and legs. Rebuild the jacket underneath the sleeve cut.
  pixelShape(ctx, '#0e1020', torso);
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(torso[0], torso[1]);
  for (let i = 2; i < torso.length; i += 2) ctx.lineTo(torso[i], torso[i + 1]);
  ctx.closePath();
  ctx.clip();
  ctx.drawImage(base, 0, 0);
  ctx.restore();
  const neck = direction === 'left' || direction === 'right' ? 57 : 58;
  ctx.drawImage(base, 0, 0, 64, neck, 0, 0, 64, neck);
  ctx.drawImage(base, 0, hip, 64, 96 - hip, 0, hip, 64, 96 - hip);

  // The original resting hands can extend below the jacket seam.
  const [waistLeft, waistRight] = unmasked ? view.openWaist : view.waist;
  ctx.clearRect(0, hip, waistLeft, 5);
  ctx.clearRect(waistRight, hip, 64 - waistRight, 5);
  GOJO_BODIES.set(base, body);
  return body;
}

function getGojoGesture(direction, state, age) {
  const view = GOJO_VIEWS[direction];
  const { hit, duration } = GOJO_MOVES[state];
  const { x: side, y: vertical } = getFacingAxis(direction);
  const casting = state.startsWith('cast');
  const heavy = state === 'blackFlash';
  const both = state === 'palms';
  const lead = state === 'cross' ? 1 : 0;
  const approach = heavy || both || state === 'castPurple' ? 4 : 3;
  const windup = Math.min(1, age / (hit - approach));
  const extension = Math.max(0, Math.min(1, (age - hit + approach) / approach));
  const recovery = Math.max(0, Math.min(1, (age - hit - 1) / (duration - hit - 1)));
  const weight = 1 - recovery * recovery * (3 - 2 * recovery);
  const pull = windup * weight;
  const reach = extension * extension * weight;
  const recoil = casting && age > hit ? Math.max(0, 1 - Math.abs(age - hit - 2) / 3) : 0;
  const shift = side * (-2 * pull + (heavy ? 7 : 3) * reach - 2 * recoil);
  const lift = vertical * (-0.7 * pull + 1.8 * reach) - (heavy ? 2 : 0) * reach;
  const twist = lead === 0 ? 1 : -1;
  const tilt = (side || twist * vertical) * (-0.07 * pull + (heavy ? 0.22 : 0.12) * reach - 0.05 * recoil);

  const arms = view.shoulders.map(([sx, sy], i) => {
    const active = i === lead || both;
    const bend = side ? -side : i === 0 ? 1 : -1;
    const [restX, restY] = view.rest[i];
    const [endX, endY] = casting ? view.cast : both ? view.palms[i] : view.fists[i];
    const readyX = side ? sx - side * (heavy ? 11 : 6) : sx + bend * (vertical < 0 && active ? 8 : 3);
    const readyY = sy + (active ? (side ? 7 : vertical < 0 ? -2 : 5) : casting ? 11 : 5);
    const x = restX + (readyX - restX) * pull + (active ? (endX - readyX) * reach - side * 4 * recoil : 0);
    const y = restY + (readyY - restY) * pull + (active ? (endY - readyY) * reach - 2 * recoil : 0);
    const shoulder = { x: sx + (active ? side * (2 * reach - pull) : -side * reach), y: sy + (active ? vertical * reach - pull : 0) };
    const elbow = { x: (shoulder.x + x) / 2 + bend * (4 - 3 * reach), y: (shoulder.y + y) / 2 + (side ? 5 - 4 * reach : 2) };
    return { shoulder, elbow, x, y, palm: active && (casting || both) && age >= hit - 2,
      behind: vertical < 0 ? active : side !== 0 && i === 1 };
  });
  return { arms, hand: arms[lead], shift, lift, tilt };
}

function getGojoHandOffset(direction, state, age) {
  const { hand, shift, lift, tilt } = getGojoGesture(direction, state, age);
  const axis = getFacingAxis(direction);
  const x = hand.x - 32 + axis.x * 4;
  const y = hand.y - 77 + axis.y * 4;
  const { w, h } = GOJO_SPRITE_SIZE;
  return {
    x: (x * Math.cos(tilt) - y * Math.sin(tilt) + shift) * w / 64,
    y: (x * Math.sin(tilt) + y * Math.cos(tilt) + 77 + lift) * h / 96 - h + 2
  };
}

function drawGojoArm(ctx, { shoulder, elbow, x, y, palm, behind }) {
  const angle = Math.atan2(y - elbow.y, x - elbow.x);
  const dx = Math.cos(angle), dy = Math.sin(angle);
  const ink = '#10101b';
  const jacket = behind ? '#252537' : '#292942';
  const light = behind ? '#34344e' : '#41425f';
  const cuff = { x: x - dx * 3, y: y - dy * 3 };
  const limb = (from, to, start, end, color) => {
    const length = Math.hypot(to.x - from.x, to.y - from.y) || 1;
    const nx = (from.y - to.y) / length, ny = (to.x - from.x) / length;
    pixelShape(ctx, color, [
      from.x + nx * start, from.y + ny * start, to.x + nx * end, to.y + ny * end,
      to.x - nx * end, to.y - ny * end, from.x - nx * start, from.y - ny * start
    ].map(Math.round));
  };
  pixelRect(ctx, ink, Math.round(elbow.x) - 4, Math.round(elbow.y) - 4, 8, 8);
  limb(shoulder, elbow, 5.4, 4.6, ink);
  limb(elbow, cuff, 4.6, 4.3, ink);
  pixelRect(ctx, jacket, Math.round(elbow.x) - 3, Math.round(elbow.y) - 3, 6, 6);
  limb(shoulder, elbow, 4.1, 3.4, jacket);
  limb(elbow, cuff, 3.4, 2.9, jacket);
  limb({ x: shoulder.x, y: shoulder.y - 2 }, { x: elbow.x, y: elbow.y - 2 }, 1.2, 0.6, light);

  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  ctx.rotate(angle);
  if (palm) {
    pixelShape(ctx, ink, [-4,-4,1,-5,3,-4,5,-3,5,3,3,4,-2,5,-4,3]);
    pixelShape(ctx, '#c18b7e', [-3,-3,1,-4,4,-2,4,2,2,3,-2,4,-3,2]);
    pixelRect(ctx, '#ffe0cf', -2, -3, 5, 6);
    pixelRect(ctx, '#ffe0cf', 3, -3, 1, 1);
    pixelRect(ctx, '#f0ab94', 2, -1, 2, 1);
    pixelRect(ctx, '#f0ab94', 2, 1, 2, 1);
  } else {
    pixelShape(ctx, ink, [-4,-4,3,-4,5,-2,5,2,3,4,-3,4,-4,2]);
    pixelShape(ctx, '#c18b7e', [-3,-3,3,-3,4,-1,4,2,2,3,-3,2]);
    pixelRect(ctx, '#f6c9af', -2, -3, 5, 4);
  }
  ctx.restore();
}
