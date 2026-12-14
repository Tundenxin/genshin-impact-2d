let sukunaShrineSprite;

function getSukunaShrineSprite() {
  if (sukunaShrineSprite) return sukunaShrineSprite;
  const sprite = makePixelCanvas(106, 99);
  const ctx = sprite.getContext('2d');
  ctx.translate(53, 88);
  const shape = (color, points) => pixelShape(ctx, color, points);
  const rect = (color, x, y, w, h) => pixelRect(ctx, color, x, y, w, h);
  const ink = '#1d0d1d', darkStone = '#3a2633', stone = '#72525b', paleStone = '#9b7774';
  const wood = '#7f2b3e', lacquer = '#b74c55', copper = '#d48a77', bone = '#e0c4a2';

  shape('#24151f', [-49,-1,-39,-14,37,-14,51,-1,49,7,-48,7]);
  shape(darkStone, [-45,-2,-37,-14,35,-14,46,-2,46,4,-45,4]);
  rect(stone, -43, 0, 86, 2);
  shape(paleStone, [-39,-6,-34,-12,32,-12,40,-6,35,-3,-35,-3]);
  shape(stone, [-35,-8,-31,-16,30,-16,35,-8,35,-5,-35,-5]);
  for (let i = 0; i < 4; i++) {
    rect(i % 2 ? darkStone : stone, -23 + i * 3, -12 + i * 4, 46 - i * 6, 3);
    rect(paleStone, -23 + i * 3, -12 + i * 4, 46 - i * 6, 1);
  }

  rect(ink, -33, -51, 66, 38);
  rect(darkStone, -31, -45, 62, 32);
  rect('#1e1423', -26, -41, 52, 25);
  for (const x of [-29, -23, 22, 28]) {
    rect('#412233', x - 2, -49, 6, 34);
    rect(wood, x, -48, 3, 31);
    rect(lacquer, x, -45, 1, 23);
    rect(stone, x - 3, -20, 7, 3);
    rect(ink, x - 4, -17, 9, 3);
  }

  // The main gate is cut into a fanged arch, with the furnace visible in its chamber.
  shape('#b37a6d', [-22,-29,-18,-40,-9,-45,9,-45,18,-40,22,-29,19,-16,-19,-16]);
  shape('#110b17', [-17,-29,-13,-37,-7,-41,7,-41,13,-37,17,-29,15,-17,-15,-17]);
  shape('#381522', [-14,-21,-9,-30,-5,-26,0,-36,5,-28,11,-32,14,-21,12,-17,-12,-17]);
  shape('#783144', [-7,-19,-4,-25,0,-23,4,-29,7,-20,8,-18,-7,-18]);
  for (const x of [-13, -6, 1, 8]) {
    shape(bone, [x,-39,x+5,-40,x+4,-34,x+2,-31,x,-35]);
    shape('#ad7a68', [x,-18,x+2,-24,x+5,-19,x+4,-17,x,-17]);
  }

  for (const [x, y] of [[-37,-12],[-28,-12],[27,-12],[35,-12],[-41,-5],[39,-5]]) {
    shape(ink, [x-4,y-3,x-2,y-6,x+3,y-6,x+5,y-2,x+3,y+2,x-3,y+2]);
    shape(bone, [x-3,y-3,x-1,y-5,x+2,y-5,x+4,y-2,x+2,y+1,x-2,y+1]);
    rect('#6f504e', x - 2, y - 2, 2, 1);
    rect('#6f504e', x + 1, y - 2, 2, 1);
  }

  // Two ridged roof tiers with upturned beams, inset tiles, and worn lacquer.
  for (const [y, width] of [[-46,46],[-66,32]]) {
    shape(ink, [-width,y-13,-width+9,y-6,-width+18,y-9,-13,y-20,13,y-20,width-18,y-9,width-9,y-6,width,y-13,
      width,y-6,width-5,y+1,width-13,y+4,-width+13,y+4,-width+5,y+1,-width,y-6]);
    shape('#503447', [-width+3,y-10,-width+10,y-5,-width+18,y-8,-12,y-18,12,y-18,width-18,y-8,
      width-10,y-5,width-3,y-10,width-8,y,width-17,y+2,-width+17,y+2,-width+8,y]);
    shape('#72475b', [-width+8,y-5,-width+18,y-9,-12,y-16,12,y-16,width-18,y-9,width-8,y-5,width-13,y-2,-width+13,y-2]);
    for (let x = -width + 15; x <= width - 15; x += 6) {
      const edge = Math.floor(Math.abs(x) * 0.22);
      shape('#39253b', [x-2,y-12+edge,x,y-12+edge,x+3,y-2,x+1,y-2]);
      rect('#886073', x - 2, y - 5, 3, 1);
    }
    shape(lacquer, [-width+2,y-9,-width+8,y-2,-width+16,y+1,width-16,y+1,width-8,y-2,width-2,y-9,
      width-5,y-2,width-15,y+4,-width+15,y+4,-width+5,y-2]);
    rect(copper, -width + 16, y + 1, (width - 16) * 2, 1);
    rect(wood, -14, y - 20, 28, 3);
    rect(copper, -10, y - 21, 20, 1);
  }

  shape(ink, [-12,-66,-20,-79,-17,-85,-12,-76,-6,-81,6,-81,12,-76,17,-85,20,-79,12,-66]);
  shape(bone, [-14,-72,-18,-80,-17,-82,-11,-75,-7,-77,7,-77,11,-75,17,-82,18,-80,14,-72,8,-64,-8,-64]);
  shape('#ad7166', [-8,-73,0,-77,8,-73,5,-65,0,-62,-5,-65]);
  rect(ink, -7, -71, 4, 2);
  rect(ink, 3, -71, 4, 2);
  rect('#ff716c', -6, -71, 2, 1);
  rect('#ff716c', 4, -71, 2, 1);
  sukunaShrineSprite = sprite;
  return sprite;
}

function drawSukunaDomain(ctx, effect) {
  const { age, duration, x, y } = effect;
  const radius = SUKUNA_DOMAIN_RADIUS * Math.min(1, (age + 1) / 20);
  const alpha = Math.min(1, (duration - age) / 20);
  const glow = ctx.createRadialGradient(x, y, radius * 0.22, x, y, radius);
  glow.addColorStop(0, 'rgba(43, 13, 24, 0.40)');
  glow.addColorStop(0.81, 'rgba(61, 13, 27, 0.31)');
  glow.addColorStop(1, 'rgba(112, 21, 34, 0.18)');
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = glow;
  ctx.strokeStyle = 'rgba(239, 95, 106, 0.58)';
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  for (let i = 0; i < 16; i++) {
    const angle = i * Math.PI / 8;
    const fade = 0.23 + 0.24 * Math.sin(i * 0.9 + age * 0.12) ** 2;
    ctx.globalAlpha = alpha * fade;
    const mx = Math.round(x + Math.cos(angle) * (radius - 3));
    const my = Math.round(y + Math.sin(angle) * (radius - 3));
    pixelShape(ctx, '#ff7d80', [mx,my-3,mx+3,my,mx,my+3,mx-3,my]);
  }
  ctx.restore();
}

function drawSukunaShrine(ctx, effect) {
  const progress = Math.max(0, Math.min(1, (effect.age - 3) / 17));
  if (!progress) return;
  const opacity = Math.min(progress, (effect.duration - effect.age) / 20);
  const x = Math.round(effect.x), y = Math.round(effect.y - 12);
  const sprite = getSukunaShrineSprite();
  ctx.save();
  ctx.globalAlpha = opacity * 0.48;
  ctx.fillStyle = '#1c0f1f';
  ctx.beginPath();
  ctx.ellipse(x, y, 54, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = opacity;
  ctx.drawImage(sprite, x - 53, y - 88 + Math.round((1 - progress) ** 2 * 16));
  for (let i = 0; i < 7; i++) {
    const distance = (effect.age + i * 19) % 44;
    const side = i % 2 === 0 ? -1 : 1;
    const ex = x + side * (21 + i * 3) + Math.round(Math.sin(distance * 0.15 + i) * 3);
    ctx.globalAlpha = opacity * (1 - distance / 44) * 0.66;
    pixelRect(ctx, i % 3 === 0 ? '#f7b685' : '#d05160', ex, y - 4 - distance, 2, 2);
  }
  ctx.restore();
}

function drawSukunaEffect(ctx, effect) {
  const { action, age, hitTick, axis, released } = effect;
  if (action === 'burstQ') {
    for (const cut of effect.slashes) {
      ctx.save();
      ctx.translate(Math.round(effect.x + cut.x), Math.round(effect.y + cut.y));
      ctx.rotate(cut.angle);
      ctx.globalAlpha = Math.min(1, cut.life / 7) * Math.min(1, (effect.duration - age) / 10);
      pixelShape(ctx, '#92243c', [-cut.width,-2,-1,-3,cut.width,1,0,3]);
      pixelShape(ctx, '#ffdeda', [-cut.width,-2,3,-1,cut.width,1,0,1]);
      ctx.restore();
    }
    return;
  }
  if (!released && action !== 'fugaExplosion') return;
  const elapsed = age - hitTick;
  ctx.save();
  ctx.translate(Math.round(effect.drawX ?? effect.x), Math.round(effect.drawY ?? effect.y));
  if (action === 'fugaExplosion') {
    drawSukunaFugaExplosion(ctx, age / effect.duration);
  } else {
    ctx.rotate(Math.atan2(axis.y, axis.x));
    if (action === 'charged') {
      drawSukunaWorldCut(ctx, effect, elapsed);
    } else if (action === 'skillE') {
      ctx.globalAlpha = 0.27;
      drawSukunaFireArrow(ctx, -14, 0.76);
      ctx.globalAlpha = 1;
      drawSukunaFireArrow(ctx, 0, Math.min(1, 0.8 + elapsed * 0.07));
    } else if (elapsed < 9) {
      ctx.globalAlpha = 1 - elapsed / 9;
      const extent = 4 + elapsed * 1.2;
      pixelShape(ctx, '#f3ae91', [-3,-6,3,-3,extent,0,3,4,-3,6,1,0]);
      pixelShape(ctx, '#fff1cd', [-1,-2,extent,0,-1,2,1,0]);
    }
  }
  ctx.restore();
}

function drawSukunaWorldCut(ctx, effect, elapsed) {
  const length = Math.min(SUKUNA_SLASH_RANGE, (elapsed + 1) * 18);
  const separation = Math.min(9, 1 + elapsed * 0.62);
  const alpha = Math.max(0, 1 - Math.max(0, elapsed - 6) / 22);
  ctx.globalAlpha = alpha;
  const edge = [0, 0];
  for (let x = 9; x < length; x += 8) edge.push(x, x % 3 ? -1 : 1);
  edge.push(length, 0);
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.scale(1, side);
    ctx.translate(0, separation);
    const bank = [...edge, length * 0.83, 3, length * 0.58, 5, length * 0.31, 4, length * 0.12, 5];
    pixelShape(ctx, '#210e20', bank);
    pixelShape(ctx, side > 0 ? '#f33d55' : '#9d233f', [...edge, length * 0.75, 1, length * 0.4, 2, length * 0.16, 2]);
    ctx.restore();
  }
  if (elapsed < 15) {
    ctx.globalAlpha *= Math.min(1, (16 - elapsed) / 11);
    pixelShape(ctx, '#f32947', [0,-1,length*0.62,-3,length,0,length*0.64,3]);
    pixelShape(ctx, '#fff0dd', [0,0,length*0.58,-1,length,0,length*0.6,1]);
  }
  ctx.globalAlpha = alpha;
  for (const shard of effect.shards) {
    const localAge = elapsed - Math.floor(shard.at / 18);
    if (localAge < 0 || shard.at >= length) continue;
    ctx.save();
    ctx.translate(shard.at + localAge * 0.28, shard.side * (separation + localAge * shard.speed));
    ctx.rotate(shard.angle + localAge * 0.13 * shard.side);
    const d = shard.size;
    pixelShape(ctx, '#261123', [-d,-1,-1,-3,d,1,0,3]);
    pixelShape(ctx, '#ff5b70', [-d,-1,-1,-2,d,1,0,1]);
    ctx.restore();
  }
}

function drawSukunaAim(ctx, x, y, pose, tick) {
  if (pose?.state !== 'sukunaFuga') return;
  const age = tick - pose.start;
  const { hit } = SUKUNA_POSE_TIMINGS.sukunaFuga;
  if (age < 2 || age >= hit) return;
  const offset = getSukunaHandOffset(pose.direction, pose.state, age);
  const axis = getFacingAxis(pose.direction);
  const pull = age / hit;
  ctx.save();
  ctx.translate(Math.round(x + offset.x), Math.round(y + offset.y));
  ctx.rotate(Math.atan2(axis.y, axis.x));
  ctx.globalAlpha = Math.min(1, pull * 2);
  pixelShape(ctx, '#843234', [-3,-10,1,-8,5,-4,6,0,5,4,1,8,-3,10,2,4,3,0,2,-4]);
  pixelShape(ctx, '#ff914c', [-3,-9,1,-7,5,-3,6,0,5,3,1,7,-3,9,3,3,4,0,3,-3]);
  ctx.strokeStyle = '#ffe1a5';
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  ctx.moveTo(-3, -8);
  ctx.lineTo(-3 - pull * 8, 0);
  ctx.lineTo(-3, 8);
  ctx.stroke();
  drawSukunaFireArrow(ctx, (1 - pull) * 2 - 3, 0.36 + pull * 0.28);
  ctx.restore();
}

function drawSukunaFireArrow(ctx, offset, scale) {
  ctx.save();
  ctx.translate(offset, 0);
  ctx.scale(scale, scale);
  pixelShape(ctx, '#b13535', [-24,-8,-13,-4,9,-4,7,-8,23,0,7,8,9,4,-13,4,-25,6,-18,0]);
  pixelShape(ctx, '#ff6f32', [-24,-5,-10,-3,12,-3,10,-6,22,0,10,6,12,3,-12,3,-22,5,-17,0]);
  pixelShape(ctx, '#ffce64', [-15,0,13,-2,12,-5,20,0,12,4,13,2]);
  pixelShape(ctx, '#fff2c8', [-6,0,13,-1,18,0,13,1]);
  ctx.restore();
}

function drawSukunaFugaExplosion(ctx, progress) {
  const radius = 6 + progress * 34;
  ctx.globalAlpha = 1 - progress;
  ctx.strokeStyle = '#ffb767';
  ctx.lineWidth = Math.max(1, (1 - progress) * 3);
  ctx.beginPath();
  ctx.ellipse(0, 4, radius, radius * 0.45, 0, 0, Math.PI * 2);
  ctx.stroke();
  const rise = Math.min(1, progress * 5 + 0.21) * (1 - progress * 0.6);
  for (const [x, height, width] of [[-10,27,9],[9,31,11],[0,46,12]]) {
    const top = -height * rise;
    const w = width * Math.min(1, progress * 4 + 0.24);
    pixelShape(ctx, '#c28', [x-w,5,x-w*0.8,top*0.45,x-3,top*0.7,x+1,top,x+3,top*0.52,x+w,top*0.25,x+w*0.7,5]);
    pixelShape(ctx, '#ff9039', [x-w*0.6,5,x-w*0.5,top*0.38,x+1,top*0.87,x+3,top*0.34,x+w*0.55,5]);
    pixelShape(ctx, '#fff0a0', [x-w*0.3,5,x+1,top*0.58,x+w*0.3,5]);
  }
}
