const KAKASHI_PORTRAIT = 'assets/sheets/kakashi-sharingan-portrait.png?v=20261215a';
const KAKASHI_WALK_FRAMES = 7;
const kakashiSheet = loadDirectionalSheet('assets/sheets/kakashi-sharingan.png?v=20261215a', false, { columns: KAKASHI_WALK_FRAMES });
const kakashiSusanooSheet = loadDirectionalSheet('assets/sheets/kakashi-susanoo.png');
const KAKASHI_FRAME_MARGIN = { x: 50, y: 43 };
const KAKASHI_SUSANOO_SIZE = { w: 44, h: 54 };
const KAKASHI_POSES = {
  kunaiCut: { hit: 5, duration: 13 },
  kunaiBackhand: { hit: 6, duration: 15 },
  kunaiThrow: { hit: 7, duration: 16 },
  chidori: { hit: 14, duration: 23 },
  kamui: { hit: 11, duration: 22 },
  susanooCut: { hit: 7, duration: 17 },
  susanooBackhand: { hit: 8, duration: 18 },
  susanooHeavy: { hit: 10, duration: 20 },
  susanooLunge: { hit: 14, duration: 25 },
  kamuiShuriken: { hit: 10, duration: 22 },
  susanooRise: { hit: 4, duration: 15 }
};

const KAKASHI_ANATOMY = {
  down: { torso: [19,50,45,50,45,59,43,69,41,74,23,74,20,66,19,58], shoulders: [[44,56],[20,56]],
    rest: [[49,67],[15,67]], forward: [[44,77],[20,73]], aim: [40,49], neck: 53, waist: 71,
    clean: [[0,71,21,6],[45,71,19,6]] },
  left: { torso: [23,52,40,48,46,53,46,60,50,63,56,67,59,72,57,75,53,75,46,72,25,74,23,68], shoulders: [[35,57],[26,57]],
    rest: [[22,65],[43,65]], forward: [[7,58],[11,63]], aim: [24,47], neck: 53, waist: 74,
    clean: [[0,74,17,4],[55,74,9,5]] },
  up: { torso: [20,51,45,51,44,58,43,68,41,74,21,74,20,65], shoulders: [[44,56],[20,56]],
    rest: [[50,68],[14,68]], forward: [[54,45],[11,47]], aim: [45,46], neck: 53, waist: 71,
    clean: [[0,71,20,8],[45,71,19,8]] },
  right: { torso: [26,48,41,50,44,55,42,68,39,73,21,74,16,72,7,71,6,68,13,63,24,60], shoulders: [[31,55],[39,56]],
    rest: [[44,65],[21,59]], forward: [[58,57],[55,63]], aim: [42,46], neck: 52, waist: 73,
    clean: [[0,73,11,5],[50,73,14,5]] }
};
const KAKASHI_ARMOR = {
  down: { torso: [17,44,48,44,48,57,44,63,46,76,19,76,18,62], shoulders: [[46,51],[18,51]],
    rest: [[51,69],[13,69]], forward: [[47,78],[18,77]], aim: [45,57], neck: 45, waist: 75,
    clean: [[0,75,19,6],[47,75,17,6]] },
  left: { torso: [23,45,45,43,50,51,47,59,48,72,42,78,24,78,22,67], shoulders: [[36,52],[25,54]],
    rest: [[40,69],[23,67]], forward: [[5,57],[9,64]], aim: [24,47], neck: 45, waist: 75,
    clean: [[0,75,20,12]], blade: [[0,81,4,75,17,68,21,67,23,70,19,75,12,82,3,86,0,86]] },
  up: { torso: [17,43,47,43,48,55,44,63,45,76,20,76,18,62], shoulders: [[46,51],[18,51]],
    rest: [[51,69],[13,69]], forward: [[55,45],[9,45]], aim: [48,45], neck: 46, waist: 75,
    clean: [[0,75,19,6],[47,75,17,6]] },
  right: { torso: [19,45,42,45,45,53,42,65,41,78,21,78,19,69], shoulders: [[28,51],[41,55]],
    rest: [[22,69],[43,66]], forward: [[60,57],[56,64]], aim: [41,51], neck: 46, waist: 75,
    clean: [[0,75,16,10],[45,75,19,9]], blade: [[0,83,7,75,18,67,24,64,22,71,18,77,6,82],
      [42,64,48,66,64,74,64,84,54,81,46,76,42,72]] }
};
const KAKASHI_COMBAT_FRAMES = new WeakMap();
const KAKASHI_BODIES = new WeakMap();
const KAKASHI_REST_FRAMES = new WeakMap();

function getKakashiFrame(direction = 'down', state = 'idle', tick = 0, armored = false) {
  if (!Object.hasOwn(FACING_AXES, direction)) direction = 'down';
  const sheet = armored ? kakashiSusanooSheet : kakashiSheet;
  const frameCount = armored ? 8 : KAKASHI_WALK_FRAMES;
  if (state === 'walk' || state === 'run') return sheet(direction, Math.floor(tick / (state === 'run' ? 4 : 7)) % frameCount);
  if (state === 'hit') return sheet(direction, frameCount - 1);
  const view = (armored ? KAKASHI_ARMOR : KAKASHI_ANATOMY)[direction];
  const reference = sheet(direction, 0);
  if (!reference) return null;
  const base = !armored && getFacingAxis(direction).y ? getKakashiStandingFrame(reference, direction) : reference;
  if (!Object.hasOwn(KAKASHI_POSES, state)) return base;
  const age = Math.min(KAKASHI_POSES[state].duration, Math.max(0, Math.floor(tick)));
  let frames = KAKASHI_COMBAT_FRAMES.get(base);
  if (!frames) KAKASHI_COMBAT_FRAMES.set(base, frames = new Map());
  const key = state + ':' + age;
  if (frames.has(key)) return frames.get(key);

  const pose = getKakashiGesture(direction, state, age, armored);
  const margin = KAKASHI_FRAME_MARGIN;
  const frame = makePixelCanvas(64 + margin.x * 2, 96 + margin.y * 2);
  const ctx = frame.getContext('2d');
  ctx.translate(margin.x + 32 + pose.shift, margin.y + 74 + pose.lift);
  ctx.rotate(pose.tilt);
  ctx.translate(-32, -74);
  for (const arm of pose.arms) if (arm.behind) drawKakashiArm(ctx, arm, armored);
  const body = getKakashiBody(base, view);
  const dashFrame = age - (KAKASHI_POSES.chidori.hit - 8);
  if (state === 'chidori' && dashFrame >= 0 && dashFrame < 8) {
    const stride = sheet(direction, Math.floor(dashFrame / 2) * 2);
    ctx.drawImage(body, 0, 0, 64, view.waist, 0, 0, 64, view.waist);
    const legs = getKakashiBody(stride, view);
    ctx.drawImage(legs, 0, view.waist, 64, 96 - view.waist, 0, view.waist, 64, 96 - view.waist);
  } else {
    ctx.drawImage(body, 0, 0);
  }
  for (const arm of pose.arms) if (!arm.behind) drawKakashiArm(ctx, arm, armored);
  frames.set(key, frame);
  return frame;
}

function getKakashiStandingFrame(base, direction) {
  if (KAKASHI_REST_FRAMES.has(base)) return KAKASHI_REST_FRAMES.get(base);
  const frame = makePixelCanvas(64, 96);
  const ctx = frame.getContext('2d');
  ctx.drawImage(base, 0, 0, 64, 74, 0, 0, 64, 74);
  for (const x of [23, 34]) {
    pixelShape(ctx, '#0c1227', [x,72,x+10,72,x+11,77,x+9,84,x+8,87,x+10,89,x+10,93,x-1,93,x-2,89,x,86,x+1,82,x-1,77]);
    pixelShape(ctx, '#263757', [x,74,x+9,74,x+9,79,x+7,85,x+2,85,x+2,82,x,79]);
    pixelShape(ctx, '#354866', [x+1,75,x+8,75,x+7,80,x+3,82,x+1,79]);
    if ((direction === 'down') === (x === 23)) {
      pixelRect(ctx, '#9aabc8', x + 1, 77, 7, 2);
      pixelRect(ctx, '#d9def3', x + 2, 77, 5, 1);
    }
    pixelRect(ctx, '#1e3557', x + 1, 85, 7, 2);
    pixelRect(ctx, '#cf9f91', x + 2, 87, 5, 1);
    pixelShape(ctx, '#385379', [x,90,x+2,88,x+7,88,x+9,90,x+8,92,x,92]);
    if (direction === 'down') pixelRect(ctx, '#ebc3b0', x + 1, 91, 6, 1);
  }
  KAKASHI_REST_FRAMES.set(base, frame);
  return frame;
}

function getKakashiBody(base, view) {
  if (KAKASHI_BODIES.has(base)) return KAKASHI_BODIES.get(base);
  const { neck, waist, clean, torso, blade } = view;
  const frame = makePixelCanvas(64, 96);
  const ctx = frame.getContext('2d');
  ctx.drawImage(base, 0, waist, 64, 96-waist, 0, waist, 64, 96-waist);
  for (const area of clean) ctx.clearRect(...area);
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(torso[0], torso[1]);
  for (let i = 2; i < torso.length; i += 2) ctx.lineTo(torso[i], torso[i+1]);
  ctx.closePath();
  ctx.clip();
  ctx.drawImage(base, 0, 0);
  ctx.restore();
  ctx.drawImage(base, 0, 0, 64, neck, 0, 0, 64, neck);
  if (blade) {
    ctx.globalCompositeOperation = 'destination-out';
    for (const bladeOutline of blade) pixelShape(ctx, '#fff', bladeOutline);
    ctx.globalCompositeOperation = 'source-over';
  }
  KAKASHI_BODIES.set(base, frame);
  return frame;
}

function getKakashiGesture(direction, state, age, armored) {
  const axis = getFacingAxis(direction);
  const view = (armored ? KAKASHI_ARMOR : KAKASHI_ANATOMY)[direction];
  const { hit, duration } = KAKASHI_POSES[state];
  const reverse = state.endsWith('Backhand');
  const throwing = state === 'kunaiThrow' || state === 'kamuiShuriken';
  const lunge = state === 'chidori' || state === 'susanooLunge';
  const gaze = state === 'kamui';
  const rising = state === 'susanooRise';
  const reachTick = throwing ? 4 : 3;
  const prep = Math.min(1, age / (hit - reachTick));
  const swing = Math.min(1, Math.max(0, (age - hit + reachTick) / reachTick));
  const settle = Math.max(0, (age - hit - 1) / (duration - hit - 1));
  const weight = 1 - settle * settle * (3 - 2 * settle);
  const recoil = prep * weight, reach = swing * swing * weight;
  const sign = reverse ? -1 : 1;
  const tilt = (axis.x || axis.y * sign) * (-0.08 * recoil + (lunge ? 0.21 : 0.13) * reach);
  const shift = axis.x * (-1.2 * recoil + (lunge ? 5 : 2.2) * reach);
  const lift = axis.y * (1.6 * reach - 0.9 * recoil) - (rising ? 2 * reach : 0);
  const angle = Math.atan2(axis.y, axis.x);
  const arms = view.shoulders.map(([sx, sy], i) => {
    const active = i === 0 || state === 'kamuiShuriken';
    const [rx, ry] = view.rest[i];
    const knuckle = i === 0 ? 1 : -1;
    const backX = sx - axis.x * (lunge ? 10 : 6) + (axis.x ? 0 : knuckle * 2);
    const backY = sy + (throwing ? -5 : lunge ? 7 : 2) + (reverse ? 5 : 0);
    const [tx, ty] = gaze ? view.aim : rising ? [rx + knuckle * 3, ry - 9] : view.forward[i];
    const x = rx + ((gaze && active ? tx : backX) - rx) * recoil + (active && !gaze ? (tx - backX) * reach : 0);
    const y = ry + ((gaze && active ? ty : backY) - ry) * recoil + (active && !gaze ? (ty - backY) * reach : 0);
    const shoulder = { x: sx + (active ? axis.x * (2 * reach - recoil) : -axis.x * reach), y: sy - recoil };
    const elbow = { x: (shoulder.x + x) / 2 + (axis.x ? -axis.x : knuckle) * (5 - 2 * reach),
      y: (shoulder.y + y) / 2 + (throwing ? 1 : 5 - 3 * reach) };
    const weapon = i !== 0 ? '' : armored
      ? (throwing || rising ? '' : 'sword')
      : state.startsWith('kunai') && (!throwing || age < hit) ? 'kunai' : '';
    const edge = throwing ? angle - 0.55 * recoil
      : angle + sign * (-(lunge && armored ? 2.05 : 1.6) * recoil + (lunge && armored ? 2.78 : 2.55) * swing * weight);
    return { shoulder, elbow, x, y, weapon, angle: edge, behind: axis.y < 0 ? active : axis.x !== 0 && i === 1 };
  });
  return { arms, shift, lift, tilt };
}

function getKakashiHandOffset(direction, state, age, armored, hand = 0) {
  const { arms, shift, lift, tilt } = getKakashiGesture(direction, state, age, armored);
  const axis = getFacingAxis(direction);
  const size = armored ? KAKASHI_SUSANOO_SIZE : { w: 24, h: 36 };
  const x = arms[hand].x - 32 + axis.x * 3;
  const y = arms[hand].y - 74 + axis.y * 3;
  return {
    x: (x * Math.cos(tilt) - y * Math.sin(tilt) + shift) * size.w / 64,
    y: (x * Math.sin(tilt) + y * Math.cos(tilt) + 74 + lift) * size.h / 96 - size.h + 2
  };
}

function drawKakashiArm(ctx, arm, armored) {
  const { shoulder, elbow, x, y, weapon, angle, behind } = arm;
  const ink = armored ? '#102555' : '#111629';
  const fabric = armored ? '#3f80d2' : behind ? '#1d2d51' : '#233858';
  const light = armored ? '#9ae3ff' : '#556c8c';
  const part = (a, b, start, end, color) => {
    const distance = Math.hypot(a.x - b.x, a.y - b.y) || 1;
    const nx = (a.y - b.y) / distance, ny = (b.x - a.x) / distance;
    pixelShape(ctx, color, [a.x+nx*start,a.y+ny*start,b.x+nx*end,b.y+ny*end,
      b.x-nx*end,b.y-ny*end,a.x-nx*start,a.y-ny*start].map(Math.round));
  };
  const hand = { x, y };
  part(shoulder, elbow, armored ? 7 : 5.8, 4.6, ink);
  part(elbow, hand, 4.8, 4, ink);
  pixelRect(ctx, ink, Math.round(elbow.x)-4, Math.round(elbow.y)-4, 8, 8);
  part(shoulder, elbow, armored ? 6 : 4.6, 3.5, fabric);
  part(elbow, hand, 3.5, 2.9, fabric);
  if (armored) {
    pixelShape(ctx, light, [shoulder.x-6,shoulder.y-2,shoulder.x-3,shoulder.y-7,shoulder.x+6,shoulder.y-6,shoulder.x+8,shoulder.y,shoulder.x+1,shoulder.y+4]);
    pixelShape(ctx, '#427ac9', [shoulder.x-5,shoulder.y-2,shoulder.x-2,shoulder.y-5,shoulder.x+5,shoulder.y-4,shoulder.x+6,shoulder.y,shoulder.x+1,shoulder.y+2]);
  } else {
    pixelRect(ctx, light, Math.round(elbow.x)-2, Math.round(elbow.y)-2, 4, 2);
    pixelRect(ctx, '#973947', Math.round(shoulder.x)-2, Math.round(shoulder.y)-2, 3, 3);
  }
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  ctx.rotate(angle);
  if (weapon === 'sword') {
    pixelShape(ctx, '#071a45', [-6,-3,2,-4,7,-5,24,-4,43,-2,49,0,39,3,8,5,2,4,-6,3]);
    pixelShape(ctx, '#5aacf4', [5,-3,23,-3,43,-1,46,0,38,2,7,3]);
    pixelShape(ctx, '#d2f7ff', [6,-2,23,-2,45,0,20,0,6,1]);
    pixelRect(ctx, '#70c4f3', 3,-5,3,10);
  } else if (weapon === 'kunai') {
    drawKakashiKunai(ctx, 1);
  }
  pixelShape(ctx, ink, [-4,-4,2,-4,5,-2,5,2,2,4,-4,4]);
  pixelShape(ctx, armored ? '#519ce6' : '#2a3a57', [-3,-3,2,-3,4,-1,3,2,-3,3]);
  pixelRect(ctx, armored ? light : '#eec2a8', 0,-3,3,2);
  ctx.restore();
}

function drawKakashiKunai(ctx, scale) {
  ctx.save();
  ctx.scale(scale, scale);
  pixelShape(ctx, '#17233b', [-6,-3,-2,-3,1,-1,4,-2,8,-4,15,0,8,4,4,2,0,1,-2,3,-6,2]);
  pixelShape(ctx, '#afcee5', [5,-2,8,-3,14,0,8,3,5,2]);
  pixelShape(ctx, '#eefaff', [7,-1,14,0,6,1]);
  pixelRect(ctx, '#8292af', -5,-1,2,2);
  ctx.restore();
}
