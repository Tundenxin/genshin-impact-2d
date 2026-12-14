let kakashiWarpBuffer;

function drawKakashiEffect(ctx, effect, tick) {
  const { type, x, y, armored, direction, charged } = effect;
  const age = tick - effect.start;
  const fade = Math.max(0, 1 - age / effect.duration);
  if (type === 'vortex') {
    drawKakashiVortex(ctx, x, y - 7, age, fade);
    return;
  }
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y - (type === 'transform' || type === 'dashTrail' ? 3 : 0)));
  if (direction) {
    const axis = getFacingAxis(direction);
    ctx.rotate(Math.atan2(axis.y, axis.x));
  }
  if (type === 'kunai' || type === 'shuriken') {
    ctx.rotate(Math.atan2(effect.vy, effect.vx));
    if (type === 'kunai') {
      ctx.globalAlpha = 0.48;
      pixelShape(ctx, '#bce2f7', [-20,0,3,-2,8,0,1,2]);
      ctx.globalAlpha = 1;
      drawKakashiKunai(ctx, 0.62);
    } else {
      pixelShape(ctx, 'rgba(78,176,255,0.29)', [-34,0,-15,-5,4,-7,9,0,4,7,-15,5]);
      pixelShape(ctx, '#9fe9ff', [-29,-1,-11,-3,2,-4,5,-3,-10,-1]);
      pixelShape(ctx, '#5bb8fa', [-25,3,-14,1,6,3,3,5,-12,3]);
      ctx.rotate(age * effect.spin * 0.59);
      drawKakashiShuriken(ctx, 1);
    }
  } else if (type === 'slash') {
    const size = armored ? charged ? 34 : 26 : 14;
    ctx.scale(1, effect.reverse ? -1 : 1);
    ctx.globalAlpha = fade;
    pixelShape(ctx, armored ? '#326dc5' : '#67859e',
      [-size*0.5,-size,3,-size*0.75,size*0.64,-size*0.4,size*0.76,0,size*0.58,size*0.55,0,size*0.7,
        size*0.34,size*0.33,size*0.48,0,size*0.34,-size*0.37,0,-size*0.66]);
    pixelShape(ctx, armored ? '#d5f5ff' : '#e4eff8',
      [-size*0.16,-size*0.78,size*0.24,-size*0.56,size*0.71,-size*0.1,size*0.59,size*0.36,
        size*0.47,size*0.55,size*0.55,0,size*0.36,-size*0.39]);
    if (charged) drawKakashiLightning(ctx, age, 17, 0.78);
  } else if (type === 'lightning') {
    drawKakashiLightning(ctx, age, 19 + age * 0.56, fade);
  } else if (type === 'dashTrail') {
    ctx.globalAlpha = fade * 0.68;
    const length = armored ? 24 : 17;
    for (const side of [-1, 1]) {
      pixelShape(ctx, side > 0 ? KAKASHI_BLUE : KAKASHI_LIGHT, [-length,side*5,0,side*5,5,side*3,-7,side*4]);
    }
  } else if (type === 'transform') {
    ctx.globalAlpha = fade;
    for (let i = 0; i < 8; i++) {
      const phi = i * Math.PI / 4 + age * 0.13;
      const dx = Math.round(Math.cos(phi) * (12 + age));
      const dy = Math.round(Math.sin(phi) * (5 + age * 0.42));
      pixelShape(ctx, i % 2 ? '#60a4f0' : KAKASHI_LIGHT, [dx-3,dy,dx,dy-3,dx+3,dy,dx,dy+2]);
    }
    ctx.strokeStyle = KAKASHI_BLUE;
    ctx.beginPath();
    ctx.ellipse(0, 0, 11 + age, 5 + age * 0.42, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else if (type === 'impact') {
    ctx.globalAlpha = fade * 0.9;
    const radius = (armored ? 9 : 4) + age * 0.7;
    ctx.rotate(age * 0.32);
    pixelShape(ctx, armored ? '#a38af4' : '#e5f6ff', [-radius,0,-3,-2,0,-radius,2,-2,radius,0,2,2,0,radius,-3,2]);
    if (armored) {
      ctx.strokeStyle = '#4ed2fa';
      ctx.beginPath();
      ctx.arc(0,0,radius,0,Math.PI*1.55);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawKakashiShuriken(ctx, scale) {
  ctx.save();
  ctx.scale(scale,scale);
  for (let i = 0; i < 3; i++) {
    ctx.rotate(Math.PI * 2 / 3);
    pixelShape(ctx, '#14234a', [-3,-4,2,-8,10,-10,13,-7,11,-5,7,-5,5,0,1,4,-4,3]);
    pixelShape(ctx, '#61b5ec', [0,-5,4,-7,10,-8,11,-6,6,-6,3,-1,0,0]);
    pixelShape(ctx, '#cceeff', [2,-4,6,-7,11,-7,9,-6,5,-6]);
  }
  pixelShape(ctx, '#6e86cb', [-3,-2,2,-3,4,0,2,3,-2,3,-4,0]);
  pixelRect(ctx, '#161335', -1,-1,2,2);
  ctx.restore();
}

function drawKakashiLightning(ctx, age, radius, alpha) {
  ctx.globalAlpha *= alpha;
  const core = Math.min(6, radius * 0.36);
  pixelShape(ctx, 'rgba(53,133,248,0.52)', [-core*2,0,-core,-core,0,-core*2,core,-core,core*2,0,core,core,0,core*1.8,-core,core]);
  pixelShape(ctx, '#e5fbff', [-core,0,-2,-core,2,-core,core,0,2,core,-2,core]);
  for (let i = 0; i < 6; i++) {
    const angle = i * Math.PI / 3 + Math.sin(i * 2 + age * 0.62) * 0.3;
    const dx = Math.cos(angle), dy = Math.sin(angle);
    const reach = radius * (0.7 + 0.25 * Math.sin(i * 3.1 + age));
    ctx.beginPath();
    ctx.moveTo(dx * core, dy * core);
    ctx.lineTo(Math.round(dx * reach * 0.42 - dy * 4), Math.round(dy * reach * 0.42 + dx * 4));
    ctx.lineTo(Math.round(dx * reach * 0.65 + dy * 2), Math.round(dy * reach * 0.65 - dx * 2));
    ctx.lineTo(Math.round(dx * reach), Math.round(dy * reach));
    ctx.strokeStyle = '#58b7ff';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.strokeStyle = '#d2fdff';
    ctx.lineWidth = 0.7;
    ctx.stroke();
  }
}

function drawKakashiCast(ctx, actor, pose, tick) {
  if (!pose) return;
  const age = tick - pose.start, timing = KAKASHI_POSES[pose.state];
  if (!timing || age < 2 || age >= timing.hit) return;
  const { state, direction, armored } = pose;
  if (state === 'kamui') {
    const axis = getFacingAxis(direction);
    ctx.save();
    ctx.globalAlpha = 0.35 + 0.58 * age / timing.hit;
    const x = Math.round(actor.x + axis.x * 3), y = Math.round(actor.y - 19 + axis.y * 2);
    pixelShape(ctx, '#e66097', [x-4,y,x,y-2,x+4,y,x,y+2]);
    pixelRect(ctx, '#fff0fa', x-1,y-1,2,2);
    ctx.restore();
    return;
  }
  if (state !== 'chidori' && state !== 'kamuiShuriken') return;
  for (let i = 0; i < (armored ? 2 : 1); i++) {
    const hand = getKakashiHandOffset(direction, state, age, armored, i);
    ctx.save();
    ctx.translate(Math.round(actor.x + hand.x), Math.round(actor.y + hand.y));
    if (armored) {
      ctx.rotate(age * (i === 0 ? 0.18 : -0.18));
      ctx.globalAlpha = Math.min(1, age / 4);
      drawKakashiShuriken(ctx, 0.4 + 0.45 * age / timing.hit);
    } else {
      drawKakashiLightning(ctx, age, 5 + age * 0.9, 0.8);
    }
    ctx.restore();
  }
}

function drawKakashiAura(ctx, x, y, tick) {
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  ctx.strokeStyle = 'rgba(110,192,255,0.64)';
  ctx.fillStyle = 'rgba(58,117,231,0.13)';
  ctx.beginPath();
  ctx.ellipse(0, 0, 17, 5.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  for (let i = 0; i < 5; i++) {
    const age = (tick + i * 13) % 37;
    const side = i % 2 ? -1 : 1;
    const dx = Math.round(side * (16 + Math.sin(age * 0.23) * 3));
    const dy = -Math.round(age * 1.3);
    ctx.globalAlpha = (1 - age / 37) * 0.65;
    pixelShape(ctx, i % 2 ? '#71c6ff' : '#4c8bee', [dx-1,dy+2,dx-2,dy-2,dx+1,dy-6,dx+2,dy-2,dx+1,dy+2]);
  }
  ctx.restore();
}

function drawKakashiVortex(ctx, x, y, age, fade) {
  const opening = Math.min(1, age / 19);
  const collapse = Math.max(0, 1 - Math.max(0, age - 22) / 20);
  const radius = Math.round((8 + 28 * opening) * Math.max(0.28, collapse));
  const transform = ctx.getTransform();
  const ox = Math.round(x + transform.e), oy = Math.round(y + transform.f);
  const size = radius * 2;
  if (ox + radius < 0 || oy + radius < 0 || ox - radius > ctx.canvas.width || oy - radius > ctx.canvas.height) return;
  if (!kakashiWarpBuffer) kakashiWarpBuffer = makePixelCanvas(74, 74);
  const buffer = kakashiWarpBuffer.getContext('2d');
  buffer.clearRect(0, 0, 74, 74);
  buffer.drawImage(ctx.canvas, ox-radius, oy-radius, size, size, 0,0,size,size);
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  // Rotate concentric samples of the scene at different speeds to bend the map into the portal.
  for (let i = 0; i < 4; i++) {
    const aperture = Math.round(radius * (1 - i * 0.21));
    ctx.save();
    ctx.beginPath();
    ctx.arc(0,0,aperture,0,Math.PI*2);
    ctx.clip();
    ctx.globalAlpha = 0.78 * Math.min(1, fade * 2.5);
    ctx.rotate((0.07 + i * 0.21) * Math.sin(age * 0.11) + i * age * 0.027);
    ctx.drawImage(kakashiWarpBuffer,0,0,size,size,-radius,-radius,size,size);
    ctx.restore();
  }
  ctx.globalAlpha = Math.min(1, fade * 2);
  const glow = ctx.createRadialGradient(0,0,1,0,0,radius);
  glow.addColorStop(0,'#140925');
  glow.addColorStop(0.4,'rgba(32,14,63,0.68)');
  glow.addColorStop(1,'rgba(159,99,239,0.16)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0,0,radius,0,Math.PI*2);
  ctx.fill();
  for (let spiral = 0; spiral < 3; spiral++) {
    ctx.beginPath();
    for (let i = 0; i <= 22; i++) {
      const pct = i / 22, phase = age * 0.21 + spiral * Math.PI * 2 / 3 + pct * 3.7;
      const r = radius * (0.97 - 0.84 * pct);
      const px = Math.round(Math.cos(phase) * r), py = Math.round(Math.sin(phase) * r * 0.85);
      if (i === 0) ctx.moveTo(px,py); else ctx.lineTo(px,py);
    }
    ctx.strokeStyle = spiral % 2 ? '#74bbff' : '#c68efb';
    ctx.lineWidth = 1.3;
    ctx.stroke();
  }
  if (age >= 21 && age < 29) {
    ctx.globalAlpha = (29 - age) / 8;
    pixelShape(ctx, '#dbccff', [-radius*0.57,0,-3,-4,0,-8,4,-2,radius*0.57,0,4,3,0,8,-4,3]);
  }
  ctx.restore();
}
