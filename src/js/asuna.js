const ASUNA_SPRITE_SIZE = { w: 40, h: 40 };
const ASUNA_COMBAT_SIZE = { w: 46, h: 40 };
const asunaSheet = loadDirectionalSheet('assets/sheets/asuna.png?v=20261216a', false, {
  width: 96, height: 96
});
const asunaCombatSheet = loadDirectionalSheet('assets/sheets/asuna-combat.png?v=20261216a', false, {
  width: 112, height: 96
});
const ASUNA_MOVES = {
  linear: { duration: 12, impact: 4, windup: 0, hit: 1, range: 52, mult: 1.0 },
  parallel: { duration: 13, impact: 4, windup: 2, hit: 3, range: 56, mult: 1.15 },
  quadruple: { duration: 16, impact: 5, windup: 2, hit: 3, range: 60, mult: 1.35 },
  penetrator: { duration: 18, impact: 6, windup: 4, hit: 5, range: 86, mult: 2.1 },
  starSplash: { duration: 28, impact: 5, windup: 6, hit: 7, range: 72, mult: 0.72 },
  mothersRosario: { duration: 42, impact: 7, windup: 6, hit: 7, range: 96, mult: 0.85 }
};
const ASUNA_FLASH_DURATION = 8 * 60;

class AsunaCombat {
  constructor(world) {
    this.world = world;
    this.reset();
  }

  get attackRange() {
    return 56;
  }

  get locksMovement() {
    if (!this.pose) return false;
    const elapsed = this.world.tick - this.pose.start;
    return elapsed < this.pose.duration && (this.pose.state === 'starSplash' || this.pose.state === 'mothersRosario');
  }

  get flashActive() {
    return this.flashTimer > 0;
  }

  get speedMult() {
    return this.flashTimer > 0 ? 1.22 : 1;
  }

  reset() {
    this.pose = null;
    this.combo = 0;
    this.comboUntil = -1;
    this.flashTimer = 0;
    this.pendingHits = [];
  }

  clearPose() {
    this.pose = null;
    this.pendingHits = [];
  }

  aim() {
    const axis = this.world.getAimAxis();
    this.world.faceVector(axis.x, axis.y);
    return { direction: this.world.player.facingDir, axis };
  }

  getRapierOrigin(direction, axisOverride = null) {
    const p = this.world.player;
    const axis = axisOverride || getFacingAxis(direction);
    return { x: p.x + axis.x * 12, y: p.y - 15 + axis.y * 8 };
  }

  startAttack(charged = false) {
    const w = this.world;
    const p = w.player;
    if (this.locksMovement) return false;
    const { direction, axis } = this.aim();
    let state;
    if (charged) {
      if (p.stamina < 25) return false;
      p.stamina = Math.max(0, p.stamina - 25);
      state = 'penetrator';
    } else {
      if (w.tick > this.comboUntil) this.combo = 0;
      const seq = ['linear', 'parallel', 'quadruple'];
      state = seq[this.combo % seq.length];
      this.combo = (this.combo + 1) % seq.length;
      this.comboUntil = w.tick + 44;
    }
    const move = ASUNA_MOVES[state];
    this.pose = { state, direction, start: w.tick, duration: move.duration };
    p.attackTimer = move.duration;

    if (state === 'penetrator') {
      const startX = p.x, startY = p.y;
      this.dashStep(axis, 34);
      const tip = this.getRapierOrigin(direction, axis);
      // Afterimage ghost trail along dash path ("The Flash")
      for (let i = 0; i < 3; i++) {
        const t = i / 3;
        this.spawnEffect('asuna_afterimage', startX + (p.x - startX) * t, startY + (p.y - startY) * t, {
          direction, life: 12 - i * 2, maxLife: 12 - i * 2
        });
      }
      // Expanding sonic boom rings breaking the sound barrier
      for (let r = 0; r < 2; r++) {
        this.spawnEffect('asuna_sonic_ring', startX + axis.x * (10 + r * 16), startY - 15 + axis.y * (10 + r * 16), {
          direction, axis, life: 14 + r * 3, maxLife: 14 + r * 3, scale: 0.9 + r * 0.22
        });
      }
      this.spawnEffect('asuna_lance', tip.x, tip.y, {
        direction, axis, life: 18, maxLife: 18, length: 78, color: '#bdf8ff'
      });
      this.queueHit(w.tick + move.impact, state, direction, p.x, p.y, 1, axis);
      pixelAudio.playTone(980, 0.09, 'triangle', 0.06, 0);
      pixelAudio.playTone(1520, 0.1, 'sine', 0.06, 0.03);
    } else {
      this.dashStep(axis, state === 'quadruple' ? 7 : 4);
      const hits = state === 'quadruple' ? [4, 7, 10, 12] : state === 'parallel' ? [4, 7] : [4];
      hits.forEach((delay, idx) => {
        this.queueHit(w.tick + delay, state, direction, p.x, p.y, idx, axis);
      });
      pixelAudio.playTone(state === 'quadruple' ? 1160 : 900 + this.combo * 90, 0.06, 'triangle', 0.05, 0);
    }
    this.send(charged ? 'charged' : 'attack', { state, direction });
    return true;
  }

  castSkill() {
    const w = this.world;
    const p = w.player;
    if (this.locksMovement) return false;
    const { direction, axis } = this.aim();
    const move = ASUNA_MOVES.starSplash;
    this.pose = { state: 'starSplash', direction, axis, start: w.tick, duration: move.duration };
    p.attackTimer = move.duration;
    const tip = this.getRapierOrigin(direction, axis);
    // Star Splash activation wave aligned to rapier tip
    this.spawnEffect('asuna_splash_wave', tip.x + axis.x * 6, tip.y + axis.y * 6, {
      direction, axis, life: 26, maxLife: 26
    });
    // Star Splash: 8 rapid piercing thrusts
    const delays = [5, 8, 11, 14, 17, 20, 23, 25];
    delays.forEach((delay, idx) => {
      this.queueHit(w.tick + delay, 'starSplash', direction, p.x, p.y, idx, axis);
    });
    w.addFloatingText(p.x, p.y - 34, w.engine.state.lang === 'vi' ? 'Mưa Sao Băng!' : 'Star Splash!', '#8ceeff');
    pixelAudio.playTone(1040, 0.08, 'sine', 0.06, 0);
    pixelAudio.playTone(1480, 0.1, 'triangle', 0.05, 0.06);
    this.send('skillE', { state: 'starSplash', direction });
    return true;
  }

  castBurst() {
    const w = this.world;
    const p = w.player;
    const { direction, axis } = this.aim();
    const move = ASUNA_MOVES.mothersRosario;
    this.pose = { state: 'mothersRosario', direction, axis, start: w.tick, duration: move.duration };
    p.attackTimer = move.duration;
    this.flashTimer = ASUNA_FLASH_DURATION;

    // Mother's Rosario: 11-Hit Original Sword Skill cleanly in front of rapier along exact 360° aim!
    const center = { x: p.x + axis.x * 42, y: p.y - 14 + axis.y * 42 };
    for (let i = 0; i < 11; i++) {
      const delay = 6 + i * 3;
      this.queueHit(w.tick + delay, 'mothersRosario', direction, center.x, center.y, i, axis);
    }
    this.spawnEffect('asuna_rosario_aura', center.x, center.y, {
      direction, life: 48, maxLife: 48
    });
    w.addFloatingText(p.x, p.y - 38, w.engine.state.lang === 'vi' ? 'THÁNH MẪU MÂN CÔI!' : "MOTHER'S ROSARIO!", '#ffe27a');
    pixelAudio.playTone(780, 0.14, 'triangle', 0.07, 0);
    pixelAudio.playTone(1175, 0.16, 'sine', 0.07, 0.08);
    pixelAudio.playTone(1568, 0.2, 'sine', 0.06, 0.18);
    this.send('burstQ', { state: 'mothersRosario', direction, targetX: center.x, targetY: center.y });
    return true;
  }

  dashStep(axis, dist) {
    const w = this.world;
    const p = w.player;
    const steps = Math.max(1, Math.ceil(dist / 6));
    for (let i = 0; i < steps; i++) {
      const nx = p.x + (axis.x * dist) / steps;
      const ny = p.y + (axis.y * dist) / steps;
      if (w.canStandAt(nx, ny)) {
        p.x = nx;
        p.y = ny;
      } else {
        break;
      }
    }
  }

  queueHit(tick, state, direction, originX, originY, hitIndex, axis = null) {
    this.pendingHits.push({ tick, state, direction, originX, originY, hitIndex, axis });
  }

  update() {
    const w = this.world;
    if (this.flashTimer > 0) {
      this.flashTimer--;
      // Subtle "The Flash" cyan-gold speed stardust while Mother's Rosario buff is active
      if (w.player.moving && w.tick % 4 === 0 && w.getActiveChar()?.id === 'asuna') {
        w.particles.push({
          x: w.player.x + (Math.random() * 14 - 7),
          y: w.player.y - 4 - Math.random() * 16,
          vx: (Math.random() - 0.5) * 0.4,
          vy: -0.25 - Math.random() * 0.3,
          color: Math.random() < 0.5 ? '#ffe78a' : '#8ef7ff',
          size: 1.8,
          life: 16
        });
      }
    }
    if (this.pose && w.tick - this.pose.start >= this.pose.duration) {
      this.pose = null;
    }
    if (!this.pendingHits.length) return;
    const remaining = [];
    for (const hit of this.pendingHits) {
      if (w.tick >= hit.tick) {
        this.resolveHit(hit);
      } else {
        remaining.push(hit);
      }
    }
    this.pendingHits = remaining;
  }

  resolveHit(hit) {
    const w = this.world;
    const p = w.player;
    const ch = ITEMS.asuna;
    const move = ASUNA_MOVES[hit.state] || ASUNA_MOVES.linear;
    const axis = hit.axis || getFacingAxis(hit.direction);
    const isRosario = hit.state === 'mothersRosario';
    const isSplash = hit.state === 'starSplash';
    const isFinisher = (isRosario && hit.hitIndex === 10) || (isSplash && hit.hitIndex === 7);

    // Visual thrust / starlight streak
    if (isRosario) {
      const palette = ['#ffe27a', '#ff82e8', '#98f5ff'];
      const angle = (hit.hitIndex * Math.PI * 0.37) + (hit.hitIndex % 2 ? 0.35 : -0.35);
      const jitterX = isFinisher ? 0 : (Math.cos(hit.hitIndex * 2.1) * 10);
      const jitterY = isFinisher ? 0 : (Math.sin(hit.hitIndex * 2.7) * 8);
      this.spawnEffect(isFinisher ? 'asuna_starburst' : 'asuna_rosario_slash', hit.originX + jitterX, hit.originY + jitterY, {
        angle, life: isFinisher ? 28 : 18, maxLife: isFinisher ? 28 : 18,
        color: palette[hit.hitIndex % palette.length]
      });
      if (isFinisher) {
        pixelAudio.playTone(1760, 0.18, 'triangle', 0.08, 0);
        for (let s = 0; s < 16; s++) {
          const sa = (s / 16) * Math.PI * 2;
          const sp = 1.4 + Math.random() * 1.8;
          w.particles.push({
            x: hit.originX, y: hit.originY,
            vx: Math.cos(sa) * sp, vy: Math.sin(sa) * sp,
            color: s % 3 === 0 ? '#ffe78a' : s % 3 === 1 ? '#ff9ee8' : '#a8f8ff',
            size: 2.2, life: 22
          });
        }
      }
    } else if (isSplash) {
      const tip = this.getRapierOrigin(hit.direction);
      const spread = ((hit.hitIndex % 5) - 2) * 0.11;
      const baseAngle = Math.atan2(axis.y, axis.x) + spread;
      const ox = tip.x + (axis.y ? (hit.hitIndex % 3 - 1) * 3 : 0);
      const oy = tip.y + (axis.x ? (hit.hitIndex % 3 - 1) * 2.5 : 0);
      const len = isFinisher ? 68 : 48 + (hit.hitIndex % 3) * 5;
      this.spawnEffect('asuna_thrust', ox, oy, {
        angle: baseAngle, length: len, life: 13, maxLife: 13,
        color: hit.hitIndex % 3 === 0 ? '#68d8ff' : hit.hitIndex % 3 === 1 ? '#b8fbff' : '#ffd1f3',
        starTip: true
      });
      // Liquid-light stardust splash particles
      for (let s = 0; s < 3; s++) {
        const tipX = ox + Math.cos(baseAngle) * len * 0.85;
        const tipY = oy + Math.sin(baseAngle) * len * 0.85;
        w.particles.push({
          x: tipX, y: tipY,
          vx: Math.cos(baseAngle + (Math.random() - 0.5) * 0.7) * (1.2 + Math.random()),
          vy: Math.sin(baseAngle + (Math.random() - 0.5) * 0.7) * (1.2 + Math.random()) + 0.15,
          color: s === 0 ? '#ffffff' : '#7ae8ff', size: 1.8, life: 16
        });
      }
      pixelAudio.playTone(980 + hit.hitIndex * 75, 0.05, 'sine', 0.04, 0);
    } else {
      const tip = this.getRapierOrigin(hit.direction);
      const spread = hit.state === 'parallel' ? (hit.hitIndex === 0 ? -0.09 : 0.09)
        : hit.state === 'quadruple' ? ((hit.hitIndex - 1.5) * 0.1) : 0;
      const baseAngle = Math.atan2(axis.y, axis.x) + spread;
      const len = hit.state === 'penetrator' ? 76 : hit.state === 'quadruple' ? 52 : 46;
      this.spawnEffect('asuna_thrust', tip.x, tip.y, {
        angle: baseAngle, length: len, life: 12, maxLife: 12,
        color: hit.state === 'quadruple' && hit.hitIndex % 2 ? '#ffe599' : '#9cf6ff',
        starTip: true
      });
    }

    // Damage enemies in hitbox
    const st = w.engine.getCharacterStats(ch);
    const fanfareMult = w.getFanfareMult();
    const hitCenterX = isRosario ? hit.originX : p.x + axis.x * (move.range * 0.45);
    const hitCenterY = isRosario ? hit.originY : p.y + axis.y * (move.range * 0.45);
    const hitRadius = isRosario ? (isFinisher ? 64 : 52) : isSplash ? 42 : move.range * 0.58;

    for (const e of w.enemies) {
      if (e.respawnTimer > 0) continue;
      if (Math.hypot(e.x - hitCenterX, e.y - hitCenterY) > hitRadius) continue;
      const isCrit = Math.random() * 100 < st.critRate;
      const baseDmg = (14500 + Math.floor(Math.random() * 3500)) * move.mult * (isFinisher ? 2.4 : 1) * fanfareMult;
      const dmg = Math.round(isCrit ? baseDmg * (1 + st.critDmg / 100) : baseDmg);
      w.damageEnemy(e, dmg, isCrit, isRosario ? '#ff82e8' : '#9cf6ff', 'cryo', ch);
    }
  }

  spawnEffect(type, x, y, extra = {}) {
    this.world.effects.push({ type, x, y, ...extra });
  }

  send(action, fields) {
    if (typeof multiplayer !== 'undefined' && multiplayer.isConnected()) {
      multiplayer.sendCombatAction({
        charId: 'asuna',
        action,
        x: this.world.player.x,
        y: this.world.player.y,
        mapId: currentMapId,
        ...fields
      });
    }
  }

  receive(msg) {
    const w = this.world;
    const remote = w.remotePlayers.get(msg.senderId);
    const direction = msg.direction || msg.facingDir || 'down';
    const state = msg.state || (msg.action === 'burstQ' ? 'mothersRosario' : msg.action === 'skillE' ? 'starSplash' : msg.action === 'charged' ? 'penetrator' : 'linear');
    const move = ASUNA_MOVES[state] || ASUNA_MOVES.linear;
    if (remote) {
      remote.asunaPose = { state, direction, start: w.tick, duration: move.duration };
    }
    const axis = getFacingAxis(direction);
    const x = Number.isFinite(msg.x) ? msg.x : remote?.x ?? 0;
    const y = Number.isFinite(msg.y) ? msg.y : remote?.y ?? 0;
    if (state === 'mothersRosario') {
      const tx = Number.isFinite(msg.targetX) ? msg.targetX : x + axis.x * 36;
      const ty = Number.isFinite(msg.targetY) ? msg.targetY : y - 8 + axis.y * 36;
      this.spawnEffect('asuna_rosario_aura', tx, ty, { direction, life: 42, maxLife: 42 });
      this.spawnEffect('asuna_starburst', tx, ty, { angle: 0, life: 22, maxLife: 22, color: '#ff7ce8' });
    } else if (state === 'penetrator') {
      this.spawnEffect('asuna_lance', x + axis.x * 16, y - 10 + axis.y * 16, { direction, life: 16, maxLife: 16, length: 72, color: '#9cf6ff' });
    } else {
      this.spawnEffect('asuna_thrust', x + axis.x * 14, y - 10 + axis.y * 14, {
        angle: Math.atan2(axis.y, axis.x), length: 50, life: 10, maxLife: 10, color: '#9cf6ff'
      });
    }
  }
}

function getAsunaFrame(direction = 'down', state = 'idle', tick = 0) {
  const move = ASUNA_MOVES[state];
  if (move) {
    const step = Math.max(0, Math.floor(tick));
    let col;
    if (state === 'starSplash') {
      // Raise Lambent Light (col 6), then rapidly cycle visible rapier thrusts (1, 3, 5)
      if (step < 4) col = 6;
      else if (step >= move.duration - 3) col = 0;
      else col = [1, 3, 5, 1, 3, 5][Math.floor((step - 4) / 3) % 6];
    } else if (state === 'mothersRosario') {
      // Iconic Sword Skill stance (col 6) -> rapid gleaming rapier thrusts (1, 3, 5) -> final starburst (col 7)
      if (step < 5) col = 6;
      else if (step >= move.duration - 8) col = 7;
      else col = [1, 3, 5, 3, 1, 5][Math.floor((step - 5) / 4) % 6];
    } else {
      const inImpact = step >= move.impact - 1 && step < move.duration - 2;
      col = inImpact ? move.hit : move.windup;
    }
    return asunaCombatSheet(direction, col) || asunaSheet(direction, 0);
  }
  if (state === 'walk' || state === 'run') {
    const phase = Math.floor(tick / (state === 'run' ? 4 : 6)) % 8;
    return asunaSheet(direction, phase);
  }
  return asunaSheet(direction, 0);
}

function drawAsunaStar4(ctx, x, y, r, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, -r);
  ctx.lineTo(r * 0.24, -r * 0.24);
  ctx.lineTo(r, 0);
  ctx.lineTo(r * 0.24, r * 0.24);
  ctx.lineTo(0, r);
  ctx.lineTo(-r * 0.24, r * 0.24);
  ctx.lineTo(-r, 0);
  ctx.lineTo(-r * 0.24, -r * 0.24);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(0, 0, Math.max(1, r * 0.26), 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawAsunaEffect(ctx, ef) {
  const progress = (ef.maxLife - ef.life) / Math.max(1, ef.maxLife);
  const alpha = Math.max(0, 1 - progress);
  ctx.save();
  ctx.translate(ef.x, ef.y);

  if (ef.type === 'asuna_afterimage') {
    const spr = asunaCombatSheet(ef.direction || 'right', 5) || asunaSheet(ef.direction || 'right', 0);
    if (spr) {
      ctx.globalAlpha = alpha * 0.42;
      ctx.globalCompositeOperation = 'lighter';
      ctx.drawImage(spr, -ASUNA_COMBAT_SIZE.w / 2, -ASUNA_COMBAT_SIZE.h + 2, ASUNA_COMBAT_SIZE.w, ASUNA_COMBAT_SIZE.h);
    }
  } else if (ef.type === 'asuna_sonic_ring') {
    const axis = ef.axis || getFacingAxis(ef.direction || 'right');
    ctx.rotate(Math.atan2(axis.y, axis.x));
    ctx.globalCompositeOperation = 'lighter';
    const r = (6 + 18 * progress) * (ef.scale || 1);
    ctx.globalAlpha = alpha * 0.85;
    ctx.strokeStyle = '#bdf8ff';
    ctx.lineWidth = 2.4 * (1 - progress * 0.5);
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 0.34, r, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 0.26, r * 0.82, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else if (ef.type === 'asuna_splash_wave') {
    const axis = ef.axis || getFacingAxis(ef.direction || 'right');
    ctx.rotate(Math.atan2(axis.y, axis.x));
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = alpha * 0.55;
    const r = 16 + 26 * Math.sin(progress * Math.PI);
    ctx.strokeStyle = '#68d8ff';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(0, 0, r, -0.52, 0.52);
    ctx.stroke();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.78, -0.45, 0.45);
    ctx.stroke();
  } else if (ef.type === 'asuna_thrust') {
    ctx.rotate(ef.angle || 0);
    ctx.globalCompositeOperation = 'lighter';
    const len = (ef.length || 52) * (0.68 + 0.45 * Math.sin(progress * Math.PI));
    const col = ef.color || '#9cf6ff';
    // Outer soft aura
    ctx.globalAlpha = alpha * 0.42;
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(-8, 0);
    ctx.lineTo(len * 0.4, -6.5);
    ctx.lineTo(len * 1.04, 0);
    ctx.lineTo(len * 0.4, 6.5);
    ctx.closePath();
    ctx.fill();
    // Sharp inner needle
    ctx.globalAlpha = alpha * 0.95;
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(-4, 0);
    ctx.lineTo(len * 0.45, -3);
    ctx.lineTo(len, 0);
    ctx.lineTo(len * 0.45, 3);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(len * 0.55, -1.3);
    ctx.lineTo(len * 0.98, 0);
    ctx.lineTo(len * 0.55, 1.3);
    ctx.closePath();
    ctx.fill();
    // Hilt guard ring & anime 4-point star flare at impact tip
    ctx.globalAlpha = alpha * 0.75;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.ellipse(2, 0, 2, 5.5 * (0.7 + progress * 0.5), 0, 0, Math.PI * 2);
    ctx.stroke();
    if (ef.starTip) {
      drawAsunaStar4(ctx, len * 0.94, 0, 7.5 * (1 - progress * 0.4), col);
    }
  } else if (ef.type === 'asuna_lance') {
    const axis = ef.axis || getFacingAxis(ef.direction || 'right');
    ctx.rotate(Math.atan2(axis.y, axis.x));
    ctx.globalCompositeOperation = 'lighter';
    const len = (ef.length || 82) * (0.82 + 0.3 * progress);
    // Mach shockwave cone (Flashing Penetrator)
    ctx.globalAlpha = alpha * 0.45;
    ctx.fillStyle = '#8ef7ff';
    ctx.beginPath();
    ctx.moveTo(-26, 0);
    ctx.lineTo(len * 0.35, -13);
    ctx.lineTo(len * 1.08, 0);
    ctx.lineTo(len * 0.35, 13);
    ctx.closePath();
    ctx.fill();
    // Silver-gold high-velocity core
    ctx.globalAlpha = alpha * 0.92;
    ctx.fillStyle = '#fff3b8';
    ctx.beginPath();
    ctx.moveTo(-20, 0);
    ctx.lineTo(len * 0.42, -5.5);
    ctx.lineTo(len, 0);
    ctx.lineTo(len * 0.42, 5.5);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(-14, 0);
    ctx.lineTo(len * 0.52, -2.4);
    ctx.lineTo(len * 0.99, 0);
    ctx.lineTo(len * 0.52, 2.4);
    ctx.closePath();
    ctx.fill();
    drawAsunaStar4(ctx, len * 0.96, 0, 12 * (1 - progress * 0.35), '#ffe78a');
  } else if (ef.type === 'asuna_rosario_aura') {
    ctx.globalCompositeOperation = 'lighter';
    const pulse = Math.sin(progress * Math.PI);
    const r = 22 + 34 * pulse;
    // Soft prismatic bloom
    const grad = ctx.createRadialGradient(0, 0, 2, 0, 0, r * 1.15);
    grad.addColorStop(0, `rgba(255, 240, 185, ${alpha * 0.38})`);
    grad.addColorStop(0.55, `rgba(255, 130, 232, ${alpha * 0.24})`);
    grad.addColorStop(1, 'rgba(130, 235, 255, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.15, 0, Math.PI * 2);
    ctx.fill();
    // Rotating sacred Rosary rings & 4-point cross
    ctx.rotate(progress * 1.6);
    ctx.globalAlpha = alpha * 0.72;
    ctx.strokeStyle = '#ffe27a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#ff8ee8';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.72, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      drawAsunaStar4(ctx, Math.cos(a) * r, Math.sin(a) * r, 5.5, '#ffe78a');
    }
  } else if (ef.type === 'asuna_rosario_slash') {
    ctx.rotate(ef.angle || 0);
    ctx.globalCompositeOperation = 'lighter';
    const len = 48 * (0.72 + 0.42 * progress);
    const col = ef.color || '#ffe27a';
    // Glowing anime light-web trajectory
    ctx.globalAlpha = alpha * 0.45;
    ctx.strokeStyle = col;
    ctx.lineWidth = 8 * (1 - progress * 0.3);
    ctx.beginPath();
    ctx.moveTo(-len, 0);
    ctx.lineTo(len, 0);
    ctx.stroke();
    ctx.globalAlpha = alpha * 0.95;
    ctx.strokeStyle = col;
    ctx.lineWidth = 3.6;
    ctx.beginPath();
    ctx.moveTo(-len, 0);
    ctx.lineTo(len, 0);
    ctx.stroke();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-len * 0.94, 0);
    ctx.lineTo(len * 0.94, 0);
    ctx.stroke();
    drawAsunaStar4(ctx, len * 0.85, 0, 7 * (1 - progress * 0.3), col);
  } else if (ef.type === 'asuna_starburst') {
    ctx.globalCompositeOperation = 'lighter';
    const r = 18 + 54 * progress;
    // Expanding double Rosary shockwave rings
    ctx.globalAlpha = alpha * 0.8;
    ctx.strokeStyle = '#ffe27a';
    ctx.lineWidth = 3 * (1 - progress * 0.5);
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.85, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#9cf6ff';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.06, 0, Math.PI * 2);
    ctx.stroke();
    // 8 prismatic golden-white / magenta / cyan cross rays
    ctx.globalAlpha = alpha;
    for (let i = 0; i < 8; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI) / 4 + progress * 0.35);
      const rayLen = i % 2 === 0 ? r * 1.15 : r * 0.78;
      ctx.fillStyle = i % 2 === 0 ? '#ffe78a' : i % 4 === 1 ? '#ff82e8' : '#8ef7ff';
      ctx.beginPath();
      ctx.moveTo(0, -4.5);
      ctx.lineTo(rayLen, 0);
      ctx.lineTo(0, 4.5);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(0, -1.8);
      ctx.lineTo(rayLen * 0.82, 0);
      ctx.lineTo(0, 1.8);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    drawAsunaStar4(ctx, 0, 0, Math.max(4, 18 * (1 - progress * 0.45)), '#ffffff');
  }
  ctx.restore();
}
