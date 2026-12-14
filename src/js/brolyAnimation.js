const BROLY_FRAME_PADDING = 12;
const BROLY_BODY_LAYERS = new WeakMap();
const BROLY_ATTACK_FRAMES = new Map();

// The supplied sheets have a different silhouette for every view and form.
// Trace the head and chest, and the belt and legs, between the original arms.
const BROLY_ATTACK_BODIES = {
  base: {
    down: {
      upper: [0,0,64,0,64,44,47,44,42,47,42,55,43,62,21,62,22,55,22,49,17,44,0,44],
      lower: [22,60,43,60,44,68,49,71,64,74,64,96,0,96,0,73,15,71,19,68],
      hips: [32,62], shoulders: [[41,51],[23,51]], wrists: [[47,64],[17,64]]
    },
    left: {
      upper: [0,0,64,0,64,43,49,43,44,48,37,52,35,59,37,62,24,62,26,53,24,49,20,47,16,43,0,43],
      lower: [25,60,37,60,36,64,32,70,48,70,57,71,64,74,64,96,0,96,0,75,20,71,25,67],
      sash: [25,59,36,58,40,60,42,66,46,69,50,71,45,74,31,74,24,69,24,64],
      sashLight: [26,61,36,60,39,62,40,67,46,71,39,70,34,67,26,68],
      midriff: [27,51,36,50,39,53,38,57,39,61,26,64,25,61,26,56],
      hips: [32,62], shoulders: [[36,52],[28,53]], wrists: [[39,67],[22,64]]
    },
    up: {
      upper: [0,0,64,0,64,44,49,44,43,47,41,54,43,59,21,59,23,53,21,47,15,44,0,44],
      lower: [22,57,42,57,44,63,45,69,57,72,64,75,64,96,0,96,0,72,14,68,18,64],
      hips: [32,59], shoulders: [[41,50],[22,49]], wrists: [[46,64],[15,62]]
    },
    right: {
      upper: [0,0,64,0,64,44,48,44,45,48,42,50,41,56,42,62,23,62,25,56,24,51,21,49,16,44,0,44],
      lower: [24,60,41,60,43,68,46,69,56,72,64,75,64,96,0,96,0,75,18,71,22,66],
      hips: [32,62], shoulders: [[27,51],[40,54]], wrists: [[17,61],[45,63]]
    }
  },
  super: {
    down: {
      upper: [0,0,64,0,64,42,48,42,42,46,43,54,42,60,21,60,21,54,22,46,17,42,0,42],
      lower: [21,58,42,58,43,65,47,70,61,73,64,75,64,96,0,96,0,73,12,70,17,68],
      hips: [32,60], shoulders: [[42,48],[21,49]], wrists: [[49,62],[14,63]]
    },
    left: {
      upper: [0,0,64,0,64,42,51,42,47,47,39,49,38,52,36,56,35,60,23,60,24,55,24,49,18,45,0,42],
      lower: [24,58,35,58,35,62,38,64,52,68,60,72,64,75,64,96,0,96,0,72,18,69,24,64],
      sash: [24,57,34,56,40,58,42,64,48,67,51,70,46,73,33,72,24,68,23,63],
      sashLight: [25,59,34,58,39,60,40,65,46,69,39,68,34,65,25,66],
      midriff: [25,49,35,48,39,50,38,55,40,59,26,63,24,59],
      hips: [31,60], shoulders: [[37,51],[26,53]], wrists: [[32,65],[21,62]]
    },
    up: {
      upper: [0,0,64,0,64,41,50,41,45,45,43,51,43,56,21,56,22,50,19,44,13,41,0,41],
      lower: [21,54,42,54,44,61,46,67,55,70,64,72,64,96,0,96,0,72,14,69,18,63],
      hips: [32,56], shoulders: [[43,47],[21,47]], wrists: [[49,62],[14,64]]
    },
    right: {
      upper: [0,0,64,0,64,43,48,43,45,47,43,51,42,57,41,61,22,61,24,54,25,48,18,45,0,43],
      lower: [23,59,41,59,42,65,44,69,54,72,64,74,64,96,0,96,0,76,10,74,18,70,22,65],
      hips: [32,61], shoulders: [[26,49],[39,53]], wrists: [[17,63],[46,62]]
    }
  }
};

// Hand positions are relative to the shoulder in the side, front and rear projections.
const BROLY_ARM_MOTIONS = {
  side: {
    straight: [[-12,9],[25,1]],
    hook: [[-9,-7],[20,0]],
    hammer: [[-7,-18],[23,13]],
    bodyBlow: [[-11,9],[25,4]],
    shoulder: [[-7,8],[10,-3]],
    palm: [[-9,6],[26,1]]
  },
  down: {
    straight: [[8,-3],[-3,14]],
    hook: [[12,-5],[-12,14]],
    hammer: [[7,-18],[2,19]],
    bodyBlow: [[7,7],[-4,17]],
    shoulder: [[7,6],[-8,9]],
    palm: [[9,5],[2,15]]
  },
  up: {
    straight: [[5,10],[12,-14]],
    hook: [[12,0],[9,-15]],
    hammer: [[11,-17],[10,-6]],
    bodyBlow: [[7,11],[11,-13]],
    shoulder: [[5,7],[10,-6]],
    palm: [[8,6],[12,-14]]
  }
};

function getBrolyAttackFrame(sheet, direction, state, tick, superMode) {
  if (!Object.hasOwn(FACING_AXES, direction)) direction = 'down';
  const age = Math.max(0, Math.min(BROLY_MOVES[state].duration, Math.floor(tick)));
  const key = `${direction}:${state}:${age}:${superMode}`;
  if (BROLY_ATTACK_FRAMES.has(key)) return BROLY_ATTACK_FRAMES.get(key);
  const base = sheet(direction, 0);
  if (!base) return null;
  const body = BROLY_ATTACK_BODIES[superMode ? 'super' : 'base'][direction];
  let layers = BROLY_BODY_LAYERS.get(base);
  if (!layers) {
    const cut = mask => {
      const layer = makePixelCanvas(64, 96);
      const ctx = layer.getContext('2d');
      const stencil = makePixelCanvas(64, 96);
      pixelShape(stencil.getContext('2d'), '#fff', mask);
      ctx.drawImage(base, 0, 0);
      ctx.globalCompositeOperation = 'destination-in';
      ctx.drawImage(stencil, 0, 0);
      return layer;
    };
    layers = { upper: cut(body.upper), lower: cut(body.lower) };
    BROLY_BODY_LAYERS.set(base, layers);
  }

  const { arms, tilt, shiftX, shiftY, crouch } = brolyAttackGeometry(body, direction, state, age, superMode);
  const frame = makePixelCanvas(64 + BROLY_FRAME_PADDING * 2, 96);
  const ctx = frame.getContext('2d');
  ctx.translate(BROLY_FRAME_PADDING, 0);
  const [hipX, hipY] = body.hips;
  if (body.sash) {
    ctx.save();
    ctx.translate(0, crouch / 3);
    pixelShape(ctx, '#331822', body.sash);
    pixelShape(ctx, '#87263b', body.sashLight);
    ctx.restore();
  } else {
    pixelShape(ctx, '#592129', [hipX-5,hipY-5,hipX+5,hipY-5,hipX+6,hipY+6,hipX-6,hipY+6]);
  }
  ctx.drawImage(layers.lower, 0, crouch, 64, 96 - crouch);
  for (const arm of arms) {
    if (arm.behind) drawBrolyArm(ctx, arm, superMode);
  }
  ctx.save();
  ctx.translate(hipX + shiftX, hipY + shiftY);
  ctx.rotate(tilt);
  // The original left glove occluded the waist, so restore that area under the chest crop.
  if (body.midriff) {
    ctx.save();
    ctx.translate(-hipX, -hipY);
    pixelShape(ctx, '#56302c', body.midriff);
    pixelShape(ctx, '#af6a58', body.midriff.map((point, index) =>
      index % 2 ? hipY + (point - hipY) * 0.88 : hipX + (point - hipX) * 0.78));
    ctx.restore();
  }
  ctx.drawImage(layers.upper, -hipX, -hipY);
  ctx.restore();
  for (const arm of arms) {
    if (!arm.behind) drawBrolyArm(ctx, arm, superMode);
  }
  BROLY_ATTACK_FRAMES.set(key, frame);
  return frame;
}

function brolyAttackGeometry(body, direction, state, age, superMode) {
  const move = BROLY_MOVES[state];
  const axis = getFacingAxis(direction);
  const horizontal = axis.x !== 0;
  const reversed = direction === 'up';
  const rush = !!move.travel;
  const shoulderRush = state === 'brolyKiRush';
  const cast = state === 'brolyOrb' || state === 'brolyBeam';
  const hook = state === 'brolyHook';
  const attack = rush ? (shoulderRush ? 'shoulder' : 'bodyBlow')
    : cast ? 'palm' : hook ? 'hook' : state === 'brolyHammer' ? 'hammer' : 'straight';
  const moves = BROLY_ARM_MOTIONS[horizontal ? 'side' : direction];
  const active = hook ? 1 : 0;
  const windup = Math.min(1, age / (move.windup ?? move.impact - 3));
  const driveStart = shoulderRush ? move.windup : move.impact - 3;
  const forward = Math.max(0, Math.min(1, (age - driveStart) / (move.impact - driveStart)));
  const hold = move.holdUntil ?? move.impact + (rush ? 3 : 2);
  const recover = Math.max(0, Math.min(1, (age - hold) / (move.duration - hold)));
  const braced = 1 - recover * recover * (3 - 2 * recover);
  const pull = windup * windup * (3 - 2 * windup) * braced;
  const drive = forward * braced;
  const recoil = cast && age >= move.impact ? Math.max(0, 1 - (age - move.impact) / 5) : 0;
  const effort = superMode ? 1.13 : 1;
  const tilt = effort * (horizontal ? axis.x * (-0.075 * pull + (rush ? 0.27 : 0.17) * drive - 0.045 * recoil)
    : (hook ? -1 : 1) * (reversed ? -1 : 1) * (-0.08 * pull + (shoulderRush ? 0.24 : 0.15) * drive));
  const shiftX = horizontal ? axis.x * (-pull + (rush ? 3 : 2) * drive - recoil) : (hook ? -1 : 1) * drive;
  const shiftY = effort * (rush ? 2.8 * pull + (shoulderRush ? 2.8 : -2.5) * drive
    : 1.4 * pull - 1.6 * drive + 0.7 * recoil);
  const crouch = rush ? Math.round(3 * pull + 2 * drive) : 0;
  const [hipX, hipY] = body.hips;
  const sin = Math.sin(tilt), cos = Math.cos(tilt);
  const turn = (x, y) => ({
    x: hipX + shiftX + (x - hipX) * cos - (y - hipY) * sin,
    y: hipY + shiftY + (x - hipX) * sin + (y - hipY) * cos
  });
  const arms = body.shoulders.map(([sx, sy], index) => {
    const [idleX, idleY] = body.wrists[index];
    const out = horizontal ? axis.x : index === 0 ? 1 : -1;
    const swinging = index === active;
    const [[windX, windY], [hitX, hitY]] = swinging ? moves[attack]
      : [[(idleX - sx) * out, idleY - sy - 2],[(idleX - sx) * out * 0.78, idleY - sy - 3]];
    const lead = horizontal ? (shoulderRush ? 3.5 : 1.7) : 0.8;
    const shoulder = turn(sx + (swinging ? out * drive * lead : -0.8 * out * drive),
      sy + (swinging ? drive * (shoulderRush ? 2.5 : 1) - pull : 0));
    const target = turn(idleX + (sx + out * windX - idleX) * pull + out * (hitX - windX) * drive * effort,
      idleY + (sy + windY - idleY) * pull + (hitY - windY) * drive * effort);
    const distance = Math.max(1, Math.hypot(target.x - shoulder.x, target.y - shoulder.y));
    const limit = (horizontal ? 24 : 21) * effort;
    const fraction = Math.min(1, limit / distance);
    const dx = (target.x - shoulder.x) * fraction, dy = (target.y - shoulder.y) * fraction;
    const hand = { x: shoulder.x + dx, y: shoulder.y + dy };
    const reach = distance * fraction;
    const bendSide = horizontal ? out : reversed ? out : -out;
    const bend = bendSide * Math.max(2, 8.8 - reach * 0.23) * (index === 1 && horizontal ? 0.76 : 1);
    const elbow = { x: shoulder.x + dx * 0.5 - dy / reach * bend, y: shoulder.y + dy * 0.5 + dx / reach * bend };
    const forearm = Math.atan2(hand.y - elbow.y, hand.x - elbow.x);
    const palm = cast && swinging ? Math.min(1, 0.5 * pull + 0.8 * drive) : 0;
    const aim = Math.atan2(axis.y, axis.x);
    const bendFromAim = Math.atan2(Math.sin(forearm - aim), Math.cos(forearm - aim));
    const rotation = cast && swinging
      ? aim + Math.max(-Math.PI / 2, Math.min(Math.PI / 2, bendFromAim)) * (1 - palm)
      : forearm;
    return { shoulder, elbow, hand, rotation, palm, behind: reversed || (horizontal && index === 1) };
  });
  return { arms, active, tilt, shiftX, shiftY, crouch };
}

function getBrolyHandOffset(direction, state, age, superMode) {
  const body = BROLY_ATTACK_BODIES[superMode ? 'super' : 'base'][direction];
  const { arms, active } = brolyAttackGeometry(body, direction, state, age, superMode);
  const { hand, rotation, palm } = arms[active];
  const reach = palm >= 0.35 ? 6 : 5;
  const x = Math.round(hand.x) + Math.cos(rotation) * reach;
  const y = Math.round(hand.y) + Math.sin(rotation) * reach;
  const { w, h } = superMode ? BROLY_SPRITE_SIZE.super : BROLY_SPRITE_SIZE.base;
  return { x: (x - 32) * w / 64, y: y * h / 96 - h + 2 };
}

function drawBrolyArm(ctx, { shoulder, elbow, hand, rotation, palm, behind }, superMode) {
  const muscle = superMode ? 1.14 : 1;
  const ink = '#302024';
  const skin = behind ? '#c7826c' : '#dfa084';
  const light = behind ? '#eda88a' : '#ffc5a5';
  const strip = (a, b, startWidth, endWidth, color) => {
    const length = Math.max(1, Math.hypot(b.x - a.x, b.y - a.y));
    const nx = -(b.y - a.y) / length * muscle, ny = (b.x - a.x) / length * muscle;
    pixelShape(ctx, color, [
      a.x + nx * startWidth, a.y + ny * startWidth, b.x + nx * endWidth, b.y + ny * endWidth,
      b.x - nx * endWidth, b.y - ny * endWidth, a.x - nx * startWidth, a.y - ny * startWidth
    ].map(Math.round));
  };
  const drawJoint = (x, y, radius, color) => {
    const r = radius * muscle;
    pixelShape(ctx, color, [x-r,y,x-r*.6,y-r*.72,x+r*.52,y-r*.78,x+r,y,x+r*.61,y+r*.73,x-r*.56,y+r*.72].map(Math.round));
  };
  strip(shoulder, elbow, 5.1, 4.6, ink);
  strip(elbow, hand, 4.6, 3.8, ink);
  drawJoint(elbow.x, elbow.y, 4.6, ink);
  drawJoint(shoulder.x, shoulder.y, 5.3, ink);
  strip(shoulder, elbow, 4.1, 3.5, skin);
  strip(elbow, hand, 3.6, 2.9, skin);
  drawJoint(elbow.x, elbow.y, 3.6, skin);
  drawJoint(shoulder.x, shoulder.y, 4.3, skin);
  strip({ x: shoulder.x, y: shoulder.y - 1 }, { x: elbow.x, y: elbow.y - 0.8 }, 2.5, 1.9, light);
  strip({ x: elbow.x, y: elbow.y - 0.7 }, hand, 1.7, 1.4, light);
  ctx.save();
  ctx.translate(Math.round(hand.x), Math.round(hand.y));
  ctx.rotate(rotation);
  pixelShape(ctx, ink, [-8,-4,-3,-4,-2,4,-8,4]);
  pixelShape(ctx, '#cc9b37', [-7,-3,-4,-3,-3,3,-7,3]);
  pixelRect(ctx, '#ffdc73', -7, -2, 3, 1);
  pixelRect(ctx, '#6a9987', -6, 0, 2, 2);
  if (palm >= 0.35) {
    pixelShape(ctx, ink, [-3,-3,0,-3,2,-5,5,-5,6,-4,4,-1,7,0,6,4,2,5,-3,3]);
    pixelShape(ctx, skin, [-2,-2,1,-2,3,-4,5,-4,3,0,6,1,5,3,2,4,-2,2]);
  } else {
    pixelShape(ctx, ink, [-3,-3,2,-4,5,-3,6,0,5,3,1,4,-3,3]);
    pixelShape(ctx, skin, [-2,-2,2,-3,4,-2,5,1,3,3,-2,2]);
  }
  pixelRect(ctx, light, 1, -2, 3, 1);
  ctx.restore();
}
