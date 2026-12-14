const SUKUNA_FRAME_PADDING = 12;
const SUKUNA_POSE_TIMINGS = {
  sukunaJab: { hit: 5, duration: 13 },
  sukunaHook: { hit: 6, duration: 15 },
  sukunaHeavy: { hit: 8, duration: 18 },
  sukunaWorldSlash: { hit: 9, duration: 22 },
  sukunaFuga: { hit: 13, duration: 25 },
  sukunaShrine: { hit: 12, duration: 27 }
};

const SUKUNA_VIEWS = {
  down: {
    neck: 49, waist: 65,
    torso: [22,47,43,47,46,54,42,59,41,66,23,66,22,60,19,54],
    trim: [[0,65,22,8],[42,65,22,8]],
    shoulder: [[43,53],[21,53]], rest: [[48,65],[15,65]],
    strike: [[43,76],[19,72]], hook: [36,75], heavy: [40,79],
    cutReady: [22,57], cut: [48,67], aim: [42,69], draw: [23,59], seal: [[35,57],[28,57]]
  },
  left: {
    neck: 48, waist: 62,
    torso: [30,46,39,46,46,49,47,56,45,62,41,65,31,65,28,61,28,55],
    trim: [[0,62,31,12]],
    trousers: [32,62,41,63,41,68,36,75,31,77,23,75,24,70,28,66],
    shoulder: [[37,53],[29,53]], rest: [[28,66],[25,59]],
    strike: [[8,57],[10,62]], hook: [9,52], heavy: [5,60],
    cutReady: [41,49], cut: [7,53], aim: [9,54], draw: [33,54], seal: [[20,54],[22,56]]
  },
  up: {
    neck: 49, waist: 63,
    torso: [23,47,43,47,46,53,42,60,41,65,22,65,21,59,18,54],
    trim: [[0,63,21,10],[43,63,21,10]],
    shoulder: [[44,53],[20,53]], rest: [[49,64],[15,64]],
    strike: [[54,44],[9,46]], hook: [13,42], heavy: [56,45],
    cutReady: [24,53], cut: [55,48], aim: [56,42], draw: [38,53], seal: [[48,47],[43,47]]
  },
  right: {
    neck: 48, waist: 62,
    torso: [26,46,37,46,41,50,42,55,39,61,37,65,24,65,20,59,20,53],
    trim: [[41,62,23,7]],
    shoulder: [[31,54],[36,52]], rest: [[37,65],[42,60]],
    strike: [[56,57],[54,62]], hook: [55,52], heavy: [59,60],
    cutReady: [24,49], cut: [57,53], aim: [55,54], draw: [31,54], seal: [[44,54],[42,56]]
  }
};

const SUKUNA_BODIES = new WeakMap();
const SUKUNA_FRAMES = new WeakMap();

function getSukunaCombatFrame(base, direction, state, age) {
  if (!base) return null;
  let frames = SUKUNA_FRAMES.get(base);
  if (!frames) SUKUNA_FRAMES.set(base, frames = new Map());
  const key = `${state}:${age}`;
  if (frames.has(key)) return frames.get(key);
  const { arms, shift, lift, tilt } = getSukunaGesture(direction, state, age);
  const frame = makePixelCanvas(64 + SUKUNA_FRAME_PADDING * 2, 96);
  const ctx = frame.getContext('2d');
  ctx.translate(SUKUNA_FRAME_PADDING + 32 + shift, 70 + lift);
  ctx.rotate(tilt);
  ctx.translate(-32, -70);
  for (const arm of arms) if (arm.behind) drawSukunaArm(ctx, arm);
  ctx.drawImage(getSukunaCombatBody(base, direction), 0, 0);
  for (const arm of arms) if (!arm.behind) drawSukunaArm(ctx, arm);
  frames.set(key, frame);
  return frame;
}

function getSukunaCombatBody(base, direction) {
  if (SUKUNA_BODIES.has(base)) return SUKUNA_BODIES.get(base);
  const { neck, waist, torso, trim, trousers } = SUKUNA_VIEWS[direction];
  const body = makePixelCanvas(64, 96);
  const ctx = body.getContext('2d');
  ctx.drawImage(base, 0, waist, 64, 96 - waist, 0, waist, 64, 96 - waist);
  for (const area of trim) ctx.clearRect(...area);
  if (trousers) {
    pixelShape(ctx, '#171725', trousers);
    pixelShape(ctx, '#27283f', [32,65,37,65,36,71,31,75,25,74,26,70]);
  }
  pixelShape(ctx, '#241b26', torso);
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(torso[0], torso[1]);
  for (let i = 2; i < torso.length; i += 2) ctx.lineTo(torso[i], torso[i + 1]);
  ctx.closePath();
  ctx.clip();
  ctx.drawImage(base, 0, 0);
  ctx.restore();
  ctx.drawImage(base, 0, 0, 64, neck, 0, 0, 64, neck);
  SUKUNA_BODIES.set(base, body);
  return body;
}

function getSukunaGesture(direction, state, age) {
  const view = SUKUNA_VIEWS[direction];
  const axis = getFacingAxis(direction);
  const { hit, duration } = SUKUNA_POSE_TIMINGS[state];
  const hook = state === 'sukunaHook';
  const heavy = state === 'sukunaHeavy';
  const cutting = state === 'sukunaWorldSlash';
  const casting = state === 'sukunaFuga';
  const shrine = state === 'sukunaShrine';
  const lead = hook ? 1 : 0;
  const snap = casting || shrine ? 4 : 3;
  const charge = Math.min(1, age / (hit - snap));
  const swing = Math.max(0, Math.min(1, (age - hit + snap) / snap));
  const recover = Math.max(0, Math.min(1, (age - hit - 1) / (duration - hit - 1)));
  const weight = 1 - recover * recover * (3 - 2 * recover);
  const pull = charge * charge * (3 - 2 * charge) * weight;
  const push = swing * swing * weight;
  const brace = casting || cutting ? 2 : heavy ? 5 : 3;
  const shift = axis.x * (-1.9 * pull + brace * push);
  const lift = axis.y * (1.6 * push - 0.7 * pull);
  const twist = axis.x || (hook ? -axis.y : axis.y);
  const tilt = shrine ? 0 : twist * (-0.09 * pull + (heavy || cutting ? 0.24 : 0.14) * push);

  const arms = view.shoulder.map(([sx, sy], i) => {
    const active = i === lead;
    const bend = axis.x ? -axis.x : i === 0 ? 1 : -1;
    const [rx, ry] = view.rest[i];
    let readyX = sx - axis.x * (active && heavy ? 11 : 6);
    let readyY = sy + (active && hook ? -5 : 5);
    let endX = readyX, endY = readyY;
    if (shrine) {
      [readyX, readyY] = view.seal[i];
      endX = readyX;
      endY = readyY - 2;
    } else if (casting) {
      [readyX, readyY] = active ? view.aim : view.draw;
      endX = readyX + (active ? axis.x * 2 : -axis.x * 3);
      endY = readyY + (active ? axis.y * 2 : 3);
    } else if (active) {
      if (cutting) [readyX, readyY] = view.cutReady;
      [endX, endY] = cutting ? view.cut : hook ? view.hook : heavy ? view.heavy : view.strike[i];
    }
    const x = rx + (readyX - rx) * pull + (endX - readyX) * push;
    const y = ry + (readyY - ry) * pull + (endY - readyY) * push;
    const shoulder = { x: sx + (active ? axis.x * (2 * push - pull) : -axis.x * push), y: sy - pull };
    const elbow = {
      x: (shoulder.x + x) * 0.5 + bend * (5 - 3 * push),
      y: (shoulder.y + y) * 0.5 + (hook && active ? -5 : 4 - 3 * push)
    };
    return { shoulder, elbow, x, y, open: shrine || (active && (cutting || casting)),
      behind: axis.y < 0 ? (active || shrine) : axis.x !== 0 && i === 1 };
  });
  return { arms, hand: arms[lead], shift, lift, tilt };
}

function getSukunaHandOffset(direction, state, age) {
  const { hand, shift, lift, tilt } = getSukunaGesture(direction, state, age);
  const axis = getFacingAxis(direction);
  const x = hand.x - 32 + axis.x * 4;
  const y = hand.y - 70 + axis.y * 4;
  return {
    x: (x * Math.cos(tilt) - y * Math.sin(tilt) + shift) * 24 / 64,
    y: (x * Math.sin(tilt) + y * Math.cos(tilt) + 70 + lift) * 36 / 96 - 34
  };
}

function drawSukunaArm(ctx, { shoulder, elbow, x, y, open, behind }) {
  const angle = Math.atan2(y - elbow.y, x - elbow.x);
  const wrist = { x: x - Math.cos(angle) * 4, y: y - Math.sin(angle) * 4 };
  const ink = '#231923', shade = behind ? '#9d5c51' : '#be795f';
  const skin = behind ? '#d69881' : '#f0b89a';
  const segment = (a, b, wide, narrow, color) => {
    const n = Math.hypot(a.x - b.x, a.y - b.y) || 1;
    const nx = (a.y - b.y) / n, ny = (b.x - a.x) / n;
    pixelShape(ctx, color, [
      a.x + nx * wide, a.y + ny * wide, b.x + nx * narrow, b.y + ny * narrow,
      b.x - nx * narrow, b.y - ny * narrow, a.x - nx * wide, a.y - ny * wide
    ].map(Math.round));
  };
  segment(shoulder, elbow, 6.2, 5, ink);
  segment(elbow, wrist, 5, 4.5, ink);
  pixelRect(ctx, ink, Math.round(elbow.x) - 4, Math.round(elbow.y) - 4, 8, 8);
  segment(shoulder, elbow, 4.8, 3.6, shade);
  segment(elbow, wrist, 3.7, 3.2, shade);
  segment({ x: shoulder.x, y: shoulder.y - 1 }, elbow, 2.5, 2.4, skin);
  segment({ x: elbow.x, y: elbow.y - 1 }, wrist, 2.3, 1.8, skin);
  const cuff = { x: wrist.x - Math.cos(angle) * 3, y: wrist.y - Math.sin(angle) * 3 };
  segment(cuff, wrist, 3.7, 3.3, ink);
  const tattoo = { x: shoulder.x * 0.7 + elbow.x * 0.3, y: shoulder.y * 0.7 + elbow.y * 0.3 };
  pixelShape(ctx, ink, [tattoo.x-3,tattoo.y,tattoo.x,tattoo.y-3,tattoo.x+3,tattoo.y,tattoo.x,tattoo.y+2]);
  pixelRect(ctx, shade, Math.round(tattoo.x), Math.round(tattoo.y) - 1, 1, 1);

  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  ctx.rotate(angle);
  if (open) {
    pixelShape(ctx, ink, [-5,-3,-1,-5,4,-4,8,-2,8,1,4,3,0,5,-5,3]);
    pixelShape(ctx, skin, [-4,-2,0,-4,4,-3,7,-1,7,1,3,2,0,4,-4,2]);
    pixelRect(ctx, '#e89f80', 2, -1, 4, 1);
    pixelRect(ctx, '#ffd9bb', 1, -3, 4, 1);
  } else {
    pixelShape(ctx, ink, [-5,-4,1,-6,5,-5,7,-2,7,3,4,5,-3,5,-5,3]);
    pixelShape(ctx, skin, [-4,-3,1,-5,4,-4,6,-2,5,3,3,4,-3,3,-4,0]);
    pixelRect(ctx, '#ffd9bb', 0, -4, 4, 2);
    pixelRect(ctx, shade, 3, 1, 2, 1);
  }
  ctx.restore();
}
