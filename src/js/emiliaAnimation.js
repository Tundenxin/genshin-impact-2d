const EMILIA_FRAME_MARGIN = { x: 22, y: 20 };
const EMILIA_COMBAT_FRAMES = new Map();
const EMILIA_BODIES = new WeakMap();

const EMILIA_VIEWS = {
  down: {
    sleeves: [[4,60,19,54,24,57,22,65,17,70,13,75,3,73], [44,54,57,57,62,65,61,74,49,75,43,66,41,58]],
    bodice: [23,54,42,54,43,62,45,70,21,70,22,63],
    lining: [24,55,41,55,40,61,41,67,23,68,24,63],
    shoulders: [[43,56],[22,56]], rest: [[54,66],[10,66]],
    cast: [[45,71],[20,70]], open: [[53,56],[10,55]],
    guide: [47,65]
  },
  left: {
    sleeves: [[29,55,40,54,49,59,58,63,60,73,49,75,39,70,34,66,29,62],
      [15,60,21,58,23,65,20,71,14,70], [45,70,63,68,64,82,40,82,41,78,44,76]],
    bodice: [23,53,36,54,38,61,42,72,24,74,18,69,20,59],
    lining: [24,54,34,55,35,62,38,70,28,72,20,68,22,59],
    shoulders: [[31,56],[23,55]], rest: [[47,65],[18,65]],
    cast: [[10,57],[13,60]], open: [[20,43],[27,55]],
    guide: [15,56]
  },
  up: {
    sleeves: [[6,59,13,55,18,59,17,66,16,73,5,72,3,65], [48,55,57,58,61,64,60,73,49,73,46,66]],
    bodice: [22,57,43,57,46,71,20,73],
    lining: [23,60,42,60,43,69,23,71],
    shoulders: [[46,59],[18,59]], rest: [[55,65],[10,66]],
    cast: [[56,43],[8,46]], open: [[53,42],[11,42]],
    guide: [54,47]
  },
  right: {
    sleeves: [[27,55,37,54,43,57,46,63,45,68,40,73,31,72,24,65], [44,60,50,57,54,63,52,70,47,71]],
    bodice: [32,53,46,54,49,63,49,72,31,74,29,69,31,60],
    lining: [33,54,45,55,46,61,47,69,33,72,31,67,32,60],
    shoulders: [[33,55],[45,56]], rest: [[36,67],[48,65]],
    cast: [[56,57],[54,59]], open: [[44,43],[36,55]],
    guide: [51,56]
  }
};

function getEmiliaCombatFrame(sheet, direction, state, tick) {
  const age = Math.max(0, Math.min(EMILIA_POSE_TIMINGS[state].duration, Math.floor(tick)));
  const key = `${direction}:${state}:${age}`;
  if (EMILIA_COMBAT_FRAMES.has(key)) return EMILIA_COMBAT_FRAMES.get(key);
  const base = sheet(direction, 0);
  if (!base) return null;
  const view = EMILIA_VIEWS[direction] ?? EMILIA_VIEWS.down;
  let body = EMILIA_BODIES.get(base);
  if (!body) {
    const cut = makePixelCanvas(64, 96);
    const ctx = cut.getContext('2d');
    ctx.drawImage(base, 0, 0);
    ctx.globalCompositeOperation = 'destination-out';
    for (const sleeve of view.sleeves) pixelShape(ctx, '#fff', sleeve);
    body = makePixelCanvas(64, 96);
    const torso = body.getContext('2d');
    pixelShape(torso, '#605083', view.bodice);
    pixelShape(torso, '#b0a1d3', view.lining);
    torso.drawImage(cut, 0, 0);
    removeEmiliaSleeveFragments(torso);
    EMILIA_BODIES.set(base, body);
  }

  const pose = getEmiliaGesture(direction, state, age);
  const { x: paddingX, y: paddingY } = EMILIA_FRAME_MARGIN;
  const frame = makePixelCanvas(64 + paddingX * 2, 96 + paddingY * 2);
  const ctx = frame.getContext('2d');
  ctx.translate(paddingX + 32 + pose.shift, paddingY + 75 + pose.lift);
  ctx.rotate(pose.tilt);
  ctx.translate(-32, -75);
  for (const arm of pose.arms) {
    if (arm.behind) drawEmiliaSleeve(ctx, arm);
  }
  ctx.drawImage(body, 0, 0);
  for (const arm of pose.arms) {
    if (!arm.behind) drawEmiliaSleeve(ctx, arm);
  }
  EMILIA_COMBAT_FRAMES.set(key, frame);
  return frame;
}

function removeEmiliaSleeveFragments(ctx) {
  const { width, height } = ctx.canvas;
  const image = ctx.getImageData(0, 0, width, height);
  const seen = new Uint8Array(width * height);
  // The hair, dress and boots are connected to the head in all four source views.
  const pixels = [30 + 24 * width];
  seen[pixels[0]] = 1;
  for (let i = 0; i < pixels.length; i++) {
    const x = pixels[i] % width, y = Math.floor(pixels[i] / width);
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        const nx = x + dx, ny = y + dy;
        if (nx < 0 || nx >= width || ny < 0 || ny >= height) continue;
        const position = ny * width + nx;
        if (seen[position] || image.data[position * 4 + 3] < 96) continue;
        seen[position] = 1;
        pixels.push(position);
      }
    }
  }
  for (let i = 0; i < seen.length; i++) {
    if (!seen[i]) image.data[i * 4 + 3] = 0;
  }
  ctx.putImageData(image, 0, 0);
}

function getEmiliaGesture(direction, state, age) {
  const view = EMILIA_VIEWS[direction] ?? EMILIA_VIEWS.down;
  const { release, duration } = EMILIA_POSE_TIMINGS[state];
  const axis = getFacingAxis(direction);
  const rear = direction === 'up';
  const horizontal = axis.x !== 0;
  const isHammer = state === 'emiliaHammer';
  const twoHands = state === 'emiliaLance' || state === 'emiliaCircle';
  const isWard = state === 'emiliaWard';
  const lead = state === 'emiliaSweep' ? 1 : 0;
  const windup = Math.max(0, Math.min(1, age / (release - 3)));
  const snap = Math.max(0, Math.min(1, (age - release + 3) / 3));
  const settle = Math.max(0, Math.min(1, (age - release - 2) / (duration - release - 2)));
  const weight = 1 - settle * settle * (3 - 2 * settle);
  const pull = windup * windup * (3 - 2 * windup) * weight;
  const push = snap * weight;
  const tilt = horizontal ? axis.x * (-0.035 * pull + (isHammer ? 0.07 : 0.09) * push)
    : (lead === 0 ? 1 : -1) * (rear ? -1 : 1) * (-0.045 * pull + 0.06 * push);
  const shift = horizontal ? axis.x * (-0.9 * pull + 1.8 * push) : 0;
  const lift = -1.6 * pull + 1.1 * push;
  const arms = view.shoulders.map(([sx, sy], i) => {
    const [rx, ry] = view.rest[i];
    const active = twoHands || i === lead;
    const bend = horizontal ? -axis.x : i === 0 ? 1 : -1;
    let x = rx, y = ry;
    if (active) {
      const [castX, castY] = isHammer ? view.guide : isWard || state === 'emiliaCircle' ? view.open[i] : view.cast[i];
      const readyX = isHammer ? view.open[i][0] : horizontal ? sx - axis.x * 5 : sx + bend * (state === 'emiliaCircle' ? 2 : 5);
      const readyY = isHammer ? view.open[i][1] - 5 : sy - (isWard || twoHands ? 5 : 1);
      x += (readyX - rx) * pull + (castX - readyX) * push;
      y += (readyY - ry) * pull + (castY - readyY) * push;
    } else {
      x += (sx - rx) * push * 0.38;
      y -= 3 * push;
    }
    const shoulder = { x: sx + (active ? axis.x * push : 0), y: sy - (active ? pull : 0) };
    const elbow = {
      x: (shoulder.x + x) * 0.5 + (horizontal ? -axis.x * 2 : bend * 3),
      y: (shoulder.y + y) * 0.5 + 3.8
    };
    return { shoulder, elbow, x, y, behind: rear ? i !== lead : horizontal && i === 1 };
  });
  const hand = twoHands && state === 'emiliaLance'
    ? { x: (arms[0].x + arms[1].x) / 2 + axis.x * 3, y: (arms[0].y + arms[1].y) / 2 + axis.y * 3 }
    : arms[lead];
  return { arms, hand, shift, lift, tilt };
}

function getEmiliaCastOffset(direction, state, age) {
  const pose = getEmiliaGesture(direction, state, age);
  return emiliaSpriteOffset(pose, pose.hand.x, pose.hand.y);
}

function emiliaSpriteOffset({ tilt, shift, lift }, px, py) {
  const x = px - 32, y = py - 75;
  const dx = x * Math.cos(tilt) - y * Math.sin(tilt) + shift;
  const dy = x * Math.sin(tilt) + y * Math.cos(tilt) + 75 + lift;
  const { w, h } = EMILIA_SPRITE_SIZE;
  return { x: dx * w / 64, y: dy * h / 96 - h + 2 };
}

function drawEmiliaSleeve(ctx, { shoulder, elbow, x, y, behind }) {
  const angle = Math.atan2(y - elbow.y, x - elbow.x);
  const cuff = { x: x - Math.cos(angle) * 1.5, y: y - Math.sin(angle) * 1.5 };
  const ink = '#453267';
  const silk = behind ? '#b4a5d3' : '#e4d9ef';
  const strip = (a, b, start, end, color) => {
    const length = Math.max(1, Math.hypot(b.x - a.x, b.y - a.y));
    const nx = -(b.y - a.y) / length, ny = (b.x - a.x) / length;
    pixelShape(ctx, color, [
      a.x + nx * start, a.y + ny * start, b.x + nx * end, b.y + ny * end,
      b.x - nx * end, b.y - ny * end, a.x - nx * start, a.y - ny * start
    ].map(Math.round));
  };
  strip(shoulder, elbow, 3.8, 4.2, ink);
  strip(elbow, cuff, 4.2, 6, ink);
  pixelShape(ctx, ink, [elbow.x-3,elbow.y,elbow.x,elbow.y-3,elbow.x+3,elbow.y,elbow.x,elbow.y+3]);
  strip(shoulder, elbow, 2.6, 3.1, silk);
  strip(elbow, cuff, 3.1, 4.9, silk);
  strip({ x: elbow.x, y: elbow.y - 0.8 }, { x: cuff.x, y: cuff.y - 1 }, 1.1, 2.2, '#f4eff9');
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  ctx.rotate(angle);
  pixelShape(ctx, '#6b53a0', [-6,-4,-2,-5,-1,5,-6,4]);
  pixelShape(ctx, '#d3c5ef', [-6,-3,-3,-4,-3,1,-6,0]);
  pixelShape(ctx, '#504063', [-2,-2,1,-3,4,-2,4,1,2,3,-2,2]);
  pixelShape(ctx, behind ? '#d4b6ca' : '#ffe2df', [-1,-1,1,-2,3,-1,3,1,1,2,-1,1]);
  ctx.restore();
}

