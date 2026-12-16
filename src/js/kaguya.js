// === KAGUYA OTSUTSUKI (NARUTO SHIPPUDEN) ===
// 4-direction walk + 4-direction combat sprites (zero destructive pixel masking),
// 360° Eighty Gods Vacuum Attack, All-Killing Ash Bones, Yomotsu Hirasaka Rift, and Expansive Truth-Seeking Ball.

const KAGUYA_SPRITE_SIZE = { w: 36, h: 42 };
const KAGUYA_COMBAT_SIZE = { w: 42, h: 42 };
const KAGUYA_CELL = 96;

const KAGUYA_MOVES = {
  vacuum1: { duration: 14, impact: 4, colWindup: 0, colExec: 1 },
  vacuum2: { duration: 14, impact: 4, colWindup: 0, colExec: 1 },
  vacuumBarrage: { duration: 20, impact: 4, colWindup: 0, colExec: 1 },
  ashBone: { duration: 18, impact: 5, colWindup: 0, colExec: 2 },
  hairNeedle: { duration: 22, impact: 6, colWindup: 0, colExec: 1 },
  truthBall: { duration: 48, impact: 14, colWindup: 0, colExec: 3 }
};

const KAGUYA_SHIFT_DURATION = 7 * 60;
const KAGUYA_SHEETS = { walk: null, combat: null, walkReady: false, combatReady: false };
const KAGUYA_FRAME_CACHE = new Map();

function ensureKaguyaSheets() {
  if (!KAGUYA_SHEETS.walk) {
    const img = new Image();
    img.onload = () => { KAGUYA_SHEETS.walkReady = true; KAGUYA_FRAME_CACHE.clear(); };
    img.src = 'assets/sheets/kaguya-walk.png?v=20261216o';
    KAGUYA_SHEETS.walk = img;
  }
  if (!KAGUYA_SHEETS.combat) {
    const img = new Image();
    img.onload = () => { KAGUYA_SHEETS.combatReady = true; KAGUYA_FRAME_CACHE.clear(); };
    img.src = 'assets/sheets/kaguya-combat.png?v=20261216o';
    KAGUYA_SHEETS.combat = img;
  }
}

function getKaguyaCell(kind, row, col) {
  ensureKaguyaSheets();
  const ready = kind === 'walk' ? KAGUYA_SHEETS.walkReady : KAGUYA_SHEETS.combatReady;
  const img = kind === 'walk' ? KAGUYA_SHEETS.walk : KAGUYA_SHEETS.combat;
  if (!ready || !img) return null;
  const key = `${kind}:${row}:${col}`;
  if (KAGUYA_FRAME_CACHE.has(key)) return KAGUYA_FRAME_CACHE.get(key);
  const c = makePixelCanvas(KAGUYA_CELL, KAGUYA_CELL);
  const ctx = c.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(img, col * KAGUYA_CELL, row * KAGUYA_CELL, KAGUYA_CELL, KAGUYA_CELL, 0, 0, KAGUYA_CELL, KAGUYA_CELL);
  KAGUYA_FRAME_CACHE.set(key, c);
  return c;
}

function getKaguyaFrame(direction = 'down', state = 'idle', tick = 0) {
  ensureKaguyaSheets();
  const row = direction === 'down' ? 0 : direction === 'left' ? 1 : direction === 'up' ? 2 : 3;
  const move = KAGUYA_MOVES[state];
  if (move) {
    const step = Math.max(0, Math.floor(tick));
    const col = step < move.impact - 1 ? move.colWindup : move.colExec;
    return getKaguyaCell('combat', row, col) || getKaguyaCell('walk', row, 0);
  }
  if (state === 'walk' || state === 'run') {
    const col = Math.floor(tick / (state === 'run' ? 4 : 6)) % 8;
    return getKaguyaCell('walk', row, col);
  }
  const idleCol = Math.floor(tick / 28) % 2 === 0 ? 0 : 4;
  return getKaguyaCell('walk', row, idleCol);
}

class KaguyaCombat {
  constructor(world) {
    this.world = world;
    this.reset();
  }

  get attackRange() {
    return 145;
  }

  get locksMovement() {
    if (!this.pose) return false;
    const elapsed = this.world.tick - this.pose.start;
    return elapsed < this.pose.duration && this.pose.state === 'truthBall';
  }

  get shiftActive() {
    return this.shiftTimer > 0;
  }

  reset() {
    this.pose = null;
    this.combo = 0;
    this.comboUntil = -1;
    this.shiftTimer = 0;
    this.pending = [];
    this.ashMarks = [];
  }

  clearPose() {
    this.pose = null;
    this.pending = [];
  }

  aim() {
    const axis = this.world.getAimAxis();
    this.world.faceVector(axis.x, axis.y);
    return { axis, angle: Math.atan2(axis.y, axis.x), direction: this.world.player.facingDir };
  }

  // Normal Attack: Eighty Gods Vacuum Attack (3-hit combo ending in 3-fist barrage)
  castVacuum() {
    const w = this.world;
    const p = w.player;
    if (this.locksMovement) return false;
    const { axis, angle, direction } = this.aim();
    if (w.tick > this.comboUntil) this.combo = 0;
    const states = ['vacuum1', 'vacuum2', 'vacuumBarrage'];
    const state = states[this.combo % 3];
    const isBarrage = state === 'vacuumBarrage';
    this.combo = (this.combo + 1) % 3;
    this.comboUntil = w.tick + 46;

    const move = KAGUYA_MOVES[state];
    this.pose = { state, direction, angle, start: w.tick, duration: move.duration };
    p.attackTimer = move.duration;

    const ox = p.x + axis.x * 16;
    const oy = p.y - 16 + axis.y * 12;
    const angles = isBarrage ? [angle - 0.18, angle, angle + 0.18] : [angle];
    angles.forEach((a, idx) => {
      this.pending.push({
        tick: w.tick + move.impact + idx * 2,
        type: 'vacuum_fist',
        ox, oy, angle: a,
        range: this.attackRange,
        mult: isBarrage ? 0.88 : 1.12
      });
    });

    pixelAudio.playTone(isBarrage ? 620 : 480, 0.08, 'triangle', 0.06, 0);
    if (isBarrage) pixelAudio.playTone(840, 0.1, 'sine', 0.055, 0.05);
    this.send('attack', { state, direction, angle });
    return true;
  }

  // Charged Attack (K): All-Killing Ash Bones (piercing bone spear + Ash Disintegration DoT)
  castAshBone() {
    const w = this.world;
    const p = w.player;
    if (this.locksMovement || p.stamina < 20) return false;
    p.stamina = Math.max(0, p.stamina - 20);
    const { axis, angle, direction } = this.aim();
    const move = KAGUYA_MOVES.ashBone;
    this.pose = { state: 'ashBone', direction, angle, start: w.tick, duration: move.duration };
    p.attackTimer = move.duration;

    const ox = p.x + axis.x * 18;
    const oy = p.y - 16 + axis.y * 14;
    this.pending.push({
      tick: w.tick + move.impact,
      type: 'ash_bone',
      ox, oy, angle,
      range: 165,
      mult: 1.85
    });
    w.addFloatingText(p.x, p.y - 38, w.engine.state.lang === 'vi' ? 'Cộng Sát Hôi Cốt!' : 'All-Killing Ash Bones!', '#e2e8f0');
    pixelAudio.playTone(310, 0.12, 'sawtooth', 0.055, 0);
    pixelAudio.playTone(960, 0.09, 'sine', 0.05, 0.04);
    this.send('charged', { state: 'ashBone', direction, angle });
    return true;
  }

  // Skill E: Rabbit Hair Needle (Thố Mao Châm — 7-Needle 360° Fan Barrage + Tenketsu Paralysis)
  castYomotsu() {
    const w = this.world;
    const p = w.player;
    if (this.locksMovement) return false;
    const { axis, angle, direction } = this.aim();
    const move = KAGUYA_MOVES.hairNeedle;
    this.pose = { state: 'hairNeedle', direction, angle, start: w.tick, duration: move.duration };
    p.attackTimer = move.duration;
    this.shiftTimer = KAGUYA_SHIFT_DURATION;

    const ox = p.x + axis.x * 12;
    const oy = p.y - 18 + axis.y * 10;
    this.spawnEffect('kaguya_byakugan_pulse', p.x, p.y - 14, { life: 18, maxLife: 18, maxRadius: 42 });
    const count = 7;
    for (let i = 0; i < count; i++) {
      const spread = ((i / (count - 1)) - 0.5) * 0.80; // -0.40 .. +0.40 rad
      const a = angle + spread;
      this.pending.push({
        tick: w.tick + move.impact + (i % 2) * 2,
        type: 'hair_needle',
        ox, oy, angle: a,
        range: 150,
        mult: 0.72
      });
    }

    w.addFloatingText(p.x, p.y - 38, w.engine.state.lang === 'vi' ? 'Thố Mao Châm!' : 'Rabbit Hair Needle!', '#e9d5ff');
    pixelAudio.playTone(740, 0.08, 'sine', 0.06, 0);
    pixelAudio.playTone(1180, 0.12, 'triangle', 0.055, 0.04);
    this.send('skillE', { state: 'hairNeedle', direction, angle });
    return true;
  }

  // Ultimate Q: Expansive Truth-Seeking Ball (Colossal World-Erasing Black Sphere)
  castTruthBall() {
    const w = this.world;
    const p = w.player;
    const { axis, angle, direction } = this.aim();
    const move = KAGUYA_MOVES.truthBall;
    this.pose = { state: 'truthBall', direction, angle, start: w.tick, duration: move.duration };
    p.attackTimer = move.duration;
    this.shiftTimer = KAGUYA_SHIFT_DURATION;

    const tx = p.x + axis.x * 86;
    const ty = p.y - 10 + axis.y * 82;
    this.spawnEffect('kaguya_truth_ball', tx, ty, { life: 74, maxLife: 74, maxRadius: 74 });

    [16, 28, 40, 56].forEach((delay, idx) => {
      this.pending.push({
        tick: w.tick + delay,
        type: 'truth_pulse',
        tx, ty,
        wave: idx,
        radius: idx === 3 ? 78 : 56 + idx * 6,
        mult: idx === 3 ? 3.2 : 1.45
      });
    });

    w.addFloatingText(p.x, p.y - 42, w.engine.state.lang === 'vi' ? '✦ BÀNH TRƯỚNG CẦU ĐẠO NGỌC! ✦' : '✦ EXPANSIVE TRUTH-SEEKING BALL! ✦', '#ff6b9d');
    pixelAudio.playTone(135, 0.34, 'sawtooth', 0.075, 0);
    pixelAudio.playTone(270, 0.28, 'sine', 0.065, 0.1);
    this.send('burstQ', { state: 'truthBall', direction, angle, tx, ty });
    return true;
  }

  update() {
    const w = this.world;
    if (this.shiftTimer > 0) {
      this.shiftTimer--;
      if (w.tick % 5 === 0 && w.getActiveChar()?.id === 'kaguya') {
        w.particles.push({
          x: w.player.x + (Math.random() * 18 - 9),
          y: w.player.y - 6 - Math.random() * 20,
          vx: (Math.random() - 0.5) * 0.25,
          vy: -0.45 - Math.random() * 0.25,
          color: w.tick % 10 === 0 ? '#ff6b9d' : '#d896ff',
          size: 1.8, life: 16
        });
      }
    }
    if (this.pose && w.tick - this.pose.start >= this.pose.duration) {
      this.pose = null;
    }

    // Resolve Ash Disintegration DoT marks
    if (this.ashMarks.length) {
      const ch = ITEMS.kaguya;
      const st = w.engine.getCharacterStats(ch);
      const nextMarks = [];
      for (const m of this.ashMarks) {
        m.timer--;
        if (m.enemy.respawnTimer !== 0 || m.enemy.hp <= 0) continue;
        if (m.timer % 25 === 0) {
          const dmg = Math.round((8500 + st.atk * 4) * (this.shiftActive ? 1.25 : 1));
          w.damageEnemy(m.enemy, dmg, 'electro', false, false, { sourceChar: ch });
          w.particles.push({ x: m.enemy.x, y: m.enemy.y - 10, vx: (Math.random() - 0.5) * 0.8, vy: -0.8, color: '#cbd5e1', size: 2, life: 16 });
        }
        if (m.timer > 0) nextMarks.push(m);
      }
      this.ashMarks = nextMarks;
    }

    if (!this.pending.length) return;
    const rest = [];
    for (const c of this.pending) {
      if (w.tick >= c.tick) this.resolve(c);
      else rest.push(c);
    }
    this.pending = rest;
  }

  resolve(c) {
    const w = this.world;
    const ch = ITEMS.kaguya;
    const st = w.engine.getCharacterStats(ch);
    const fanfare = w.getFanfareMult();
    const shiftMult = this.shiftActive ? 1.25 : 1.0;

    if (c.type === 'vacuum_fist') {
      this.spawnEffect('kaguya_vacuum_fist', c.ox, c.oy, {
        angle: c.angle, length: c.range, life: 18, maxLife: 18
      });
      const hitPos = this.damageLine(c.ox, c.oy, c.angle, c.range, 22, 15500 * c.mult * shiftMult * fanfare, st, 'electro', ch, false, false);
      const endDist = hitPos ? hitPos.dist : c.range * 0.85;
      this.spawnEffect('kaguya_vacuum_impact', c.ox + Math.cos(c.angle) * endDist, c.oy + Math.sin(c.angle) * endDist, {
        life: 14, maxLife: 14, hit: !!hitPos
      });
    } else if (c.type === 'ash_bone') {
      this.spawnEffect('kaguya_ash_bone', c.ox, c.oy, {
        angle: c.angle, length: c.range, life: 20, maxLife: 20
      });
      const hitPos = this.damageLine(c.ox, c.oy, c.angle, c.range, 20, 19500 * c.mult * shiftMult * fanfare, st, 'electro', ch, true, false);
      if (hitPos) {
        this.spawnEffect('kaguya_ash_burst', hitPos.x, hitPos.y, { life: 18, maxLife: 18 });
      }
    } else if (c.type === 'hair_needle') {
      this.spawnEffect('kaguya_hair_needle', c.ox, c.oy, {
        angle: c.angle, length: c.range, life: 16, maxLife: 16
      });
      this.damageLine(c.ox, c.oy, c.angle, c.range, 14, 13800 * c.mult * shiftMult * fanfare, st, 'electro', ch, false, true);
    } else if (c.type === 'truth_pulse') {
      const isFinal = c.wave === 3;
      if (isFinal) {
        this.spawnEffect('kaguya_truth_detonate', c.tx, c.ty, { life: 26, maxLife: 26, maxRadius: 84 });
        w.player.shakeTimer = Math.max(w.player.shakeTimer || 0, 12);
        pixelAudio.playTone(110, 0.35, 'sawtooth', 0.08, 0);
      }
      for (const e of w.enemies) {
        if (e.respawnTimer !== 0 || e.hp <= 0) continue;
        if (Math.hypot(e.x - c.tx, e.y - c.ty) > c.radius) continue;
        const isCrit = Math.random() * 100 < st.critRate;
        const dmg = Math.round((19000 + st.atk * 6) * c.mult * shiftMult * fanfare * (isCrit ? 1 + st.critDmg / 100 : 1));
        w.damageEnemy(e, dmg, 'electro', isCrit, false, { sourceChar: ch, isBurstDmg: true });
      }
    }
  }

  damageLine(ox, oy, angle, length, width, baseAmount, st, element, ch, applyAsh, applyTenketsu) {
    const w = this.world;
    const dx = Math.cos(angle), dy = Math.sin(angle);
    let closest = null;
    for (const e of w.enemies) {
      if (e.respawnTimer !== 0 || e.hp <= 0) continue;
      if (e.kind === 'boss' && !w.isInBossZone(e)) continue;
      const rx = e.x - ox, ry = (e.y - 8) - oy;
      const proj = rx * dx + ry * dy;
      if (proj < -6 || proj > length + 8) continue;
      const perp = Math.abs(rx * -dy + ry * dx);
      if (perp > width) continue;
      const isCrit = Math.random() * 100 < st.critRate;
      const dmg = Math.round(baseAmount * (0.92 + Math.random() * 0.16) * (isCrit ? 1 + st.critDmg / 100 : 1));
      w.damageEnemy(e, dmg, element, isCrit, false, { sourceChar: ch });
      if (applyAsh) this.ashMarks.push({ enemy: e, timer: 75 });
      if (applyTenketsu && e.kind !== 'boss') e.freezeTimer = Math.max(e.freezeTimer || 0, 36);
      if (!closest || proj < closest.dist) closest = { dist: Math.max(16, proj), x: e.x, y: e.y - 8 };
    }
    return closest;
  }

  spawnEffect(type, x, y, extra = {}) {
    this.world.effects.push({ type, x, y, ...extra });
  }

  send(action, fields) {
    if (typeof multiplayer !== 'undefined' && multiplayer.isConnected()) {
      multiplayer.sendCombatAction({
        charId: 'kaguya', action, x: this.world.player.x, y: this.world.player.y,
        mapId: this.world.currentMapId, ...fields
      });
    }
  }

  receive(msg) {
    const w = this.world;
    const remote = w.remotePlayers.get(msg.senderId);
    const direction = msg.direction || msg.facingDir || 'down';
    const state = msg.state || (msg.action === 'burstQ' ? 'truthBall' : msg.action === 'skillE' ? 'yomotsu' : msg.action === 'charged' ? 'ashBone' : 'vacuum1');
    const move = KAGUYA_MOVES[state] || KAGUYA_MOVES.vacuum1;
    if (remote) remote.kaguyaPose = { state, direction, start: w.tick, duration: move.duration };
    const axis = getFacingAxis(direction);
    const angle = Number.isFinite(msg.angle) ? msg.angle : Math.atan2(axis.y, axis.x);
    const x = Number.isFinite(msg.x) ? msg.x : remote?.x ?? 0;
    const y = Number.isFinite(msg.y) ? msg.y : remote?.y ?? 0;
    if (state === 'truthBall') {
      this.spawnEffect('kaguya_truth_ball', msg.tx ?? x + axis.x * 86, msg.ty ?? y - 10 + axis.y * 82, { life: 70, maxLife: 70, maxRadius: 74 });
    } else if (state === 'hairNeedle') {
      this.spawnEffect('kaguya_byakugan_pulse', x, y - 14, { life: 18, maxLife: 18, maxRadius: 42 });
      for (let i = 0; i < 7; i++) {
        const a = angle + ((i / 6) - 0.5) * 0.80;
        this.spawnEffect('kaguya_hair_needle', x + axis.x * 12, y - 18 + axis.y * 10, { angle: a, length: 150, life: 16, maxLife: 16 });
      }
    } else if (state === 'ashBone') {
      this.spawnEffect('kaguya_ash_bone', x + axis.x * 18, y - 16 + axis.y * 14, { angle, length: 165, life: 18, maxLife: 18 });
    } else {
      this.spawnEffect('kaguya_vacuum_fist', x + axis.x * 16, y - 16 + axis.y * 12, { angle, length: 145, life: 16, maxLife: 16 });
    }
  }
}

function drawKaguyaAura(ctx, x, y, tick, shiftActive) {
  ctx.save();
  const pulse = 0.5 + Math.sin(tick * 0.14) * 0.25;
  ctx.strokeStyle = shiftActive ? '#ff6b9d' : '#c084fc';
  ctx.globalAlpha = shiftActive ? 0.65 * pulse : 0.35 * pulse;
  ctx.lineWidth = shiftActive ? 1.8 : 1.2;
  ctx.beginPath();
  ctx.ellipse(x, y - 1, shiftActive ? 14 : 11, 5, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function drawKaguyaEffect(ctx, ef) {
  const prog = (ef.maxLife - ef.life) / Math.max(1, ef.maxLife);
  const fade = 1 - prog;
  ctx.save();

  if (ef.type === 'kaguya_vacuum_fist') {
    const dist = ef.length * Math.min(1, prog * 1.48);
    const fx = ef.x + Math.cos(ef.angle) * dist;
    const fy = ef.y + Math.sin(ef.angle) * dist;
    ctx.translate(fx, fy);
    ctx.rotate(ef.angle);
    ctx.globalCompositeOperation = 'lighter';

    // Trailing chakra wind stream & 2 Mach shockwave rings
    const trailGrad = ctx.createLinearGradient(-46, 0, 12, 0);
    trailGrad.addColorStop(0, 'rgba(138, 92, 246, 0)');
    trailGrad.addColorStop(0.6, `rgba(155, 114, 255, ${(fade * 0.48).toFixed(2)})`);
    trailGrad.addColorStop(1, `rgba(168, 240, 255, ${(fade * 0.72).toFixed(2)})`);
    ctx.fillStyle = trailGrad;
    ctx.beginPath(); ctx.moveTo(-46, -4); ctx.lineTo(6, -12); ctx.lineTo(6, 12); ctx.lineTo(-46, 4); ctx.closePath(); ctx.fill();

    for (let r = 0; r < 2; r++) {
      ctx.strokeStyle = r === 0 ? '#a8f0ff' : '#c084fc';
      ctx.globalAlpha = fade * (0.75 - r * 0.25);
      ctx.lineWidth = 2 - r * 0.6;
      ctx.beginPath(); ctx.ellipse(-10 - r * 14, 0, 5, 13 + r * 4, 0, 0, Math.PI * 2); ctx.stroke();
    }

    // Sculpted Giant Chakra Fist silhouette (outer glow + palm + knuckles + thumb)
    ctx.globalAlpha = fade * 0.65;
    ctx.fillStyle = '#8b5cf6';
    ctx.beginPath(); ctx.ellipse(0, 0, 17, 13, 0, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = fade * 0.92;
    ctx.fillStyle = '#7de8ff';
    ctx.fillRect(-11, -9, 19, 18);
    ctx.fillStyle = '#e0f7ff';
    ctx.fillRect(-8, -7, 14, 14);
    // 4 sculpted white knuckles + thumb ridge
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(6, -8, 6, 3.5);
    ctx.fillRect(8, -4, 6, 3.5);
    ctx.fillRect(8, 0.5, 6, 3.5);
    ctx.fillRect(6, 4.5, 6, 3.5);
    ctx.fillRect(-2, 7, 8, 4);
    // Front pressure crescent
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.arc(4, 0, 14 + prog * 5, -1.05, 1.05); ctx.stroke();
  } else if (ef.type === 'kaguya_vacuum_impact') {
    const r = (ef.hit ? 24 : 16) * (0.35 + prog * 0.65);
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = '#a8f0ff';
    ctx.globalAlpha = fade * 0.9;
    ctx.lineWidth = 3 * fade + 1;
    ctx.beginPath(); ctx.arc(ef.x, ef.y, r, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#c084fc';
    ctx.lineWidth = 1.6 * fade;
    ctx.beginPath(); ctx.arc(ef.x, ef.y, r * 0.65, 0, Math.PI * 2); ctx.stroke();
  } else if (ef.type === 'kaguya_ash_bone') {
    const dist = ef.length * Math.min(1, prog * 1.55);
    const bx = ef.x + Math.cos(ef.angle) * dist;
    const by = ef.y + Math.sin(ef.angle) * dist;
    ctx.translate(bx, by);
    ctx.rotate(ef.angle);
    // Swirling dark-ash disintegration ribbon trail
    const grad = ctx.createLinearGradient(-44, 0, 16, 0);
    grad.addColorStop(0, 'rgba(30, 41, 59, 0)');
    grad.addColorStop(0.5, `rgba(148, 163, 184, ${(fade * 0.55).toFixed(2)})`);
    grad.addColorStop(1, `rgba(255, 255, 255, ${(fade * 0.85).toFixed(2)})`);
    ctx.strokeStyle = grad;
    ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(-44, 0); ctx.lineTo(14, 0); ctx.stroke();
    // Jagged obsidian-bordered ivory bone spear
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-19, -4, 31, 8);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(-17, -2.5, 26, 5);
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(-14, -1.2, 22, 2.4);
    ctx.beginPath(); ctx.moveTo(10, -4.5); ctx.lineTo(22, 0); ctx.lineTo(10, 4.5); ctx.closePath(); ctx.fill();
    // Orbiting grey ash flakes
    ctx.fillStyle = '#cbd5e1';
    for (let i = 0; i < 4; i++) {
      const ox = -6 - i * 8;
      const oy = Math.sin(prog * 14 + i * 2) * 5;
      ctx.fillRect(ox, oy, 2, 2);
    }
  } else if (ef.type === 'kaguya_ash_burst') {
    const r = 26 * (0.3 + prog * 0.7);
    ctx.strokeStyle = '#cbd5e1';
    ctx.globalAlpha = fade * 0.85;
    ctx.lineWidth = 2.5 * fade + 0.8;
    ctx.beginPath(); ctx.arc(ef.x, ef.y, r, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#94a3b8';
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + prog * 2;
      ctx.fillRect(ef.x + Math.cos(a) * r - 1, ef.y + Math.sin(a) * r - 1, 2.5, 2.5);
    }
  } else if (ef.type === 'kaguya_byakugan_pulse') {
    const r = (ef.maxRadius || 42) * (0.25 + prog * 0.75);
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = '#e9d5ff';
    ctx.globalAlpha = fade * 0.9;
    ctx.lineWidth = 3 * fade + 1;
    ctx.beginPath(); ctx.arc(ef.x, ef.y, r, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.4 * fade;
    ctx.beginPath(); ctx.arc(ef.x, ef.y, r * 0.7, 0, Math.PI * 2); ctx.stroke();
  } else if (ef.type === 'kaguya_hair_needle') {
    const head = ef.length * Math.min(1, prog * 1.65);
    const tail = Math.max(0, head - 52);
    const sx = ef.x + Math.cos(ef.angle) * tail;
    const sy = ef.y + Math.sin(ef.angle) * tail;
    const ex = ef.x + Math.cos(ef.angle) * head;
    const ey = ef.y + Math.sin(ef.angle) * head;
    ctx.globalCompositeOperation = 'lighter';
    // Flowing silver-lavender hair needle ribbon
    const grad = ctx.createLinearGradient(sx, sy, ex, ey);
    grad.addColorStop(0, 'rgba(216, 180, 254, 0)');
    grad.addColorStop(0.65, `rgba(233, 213, 255, ${(fade * 0.8).toFixed(2)})`);
    grad.addColorStop(1, `rgba(255, 255, 255, ${(fade * 0.98).toFixed(2)})`);
    ctx.strokeStyle = grad;
    ctx.lineWidth = 3.2 * fade + 1;
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.stroke();
    // Sharp gleaming needle tip
    ctx.fillStyle = '#ffffff';
    ctx.globalAlpha = fade;
    ctx.beginPath(); ctx.arc(ex, ey, 2.5, 0, Math.PI * 2); ctx.fill();
  } else if (ef.type === 'kaguya_truth_ball') {
    const grow = prog < 0.74 ? (0.22 + (prog / 0.74) * 0.78) : 1;
    const r = (ef.maxRadius || 74) * grow;
    // Ground gravity distortion ring beneath sphere
    ctx.save();
    ctx.strokeStyle = '#ff477e';
    ctx.globalAlpha = 0.55;
    ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.ellipse(ef.x, ef.y + 10, r * 0.95, r * 0.36, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();

    ctx.translate(ef.x, ef.y - 14);
    // Outer creation-destruction aura
    const grad = ctx.createRadialGradient(0, 0, r * 0.5, 0, 0, r * 1.25);
    grad.addColorStop(0, 'rgba(8, 4, 14, 0.98)');
    grad.addColorStop(0.68, 'rgba(138, 36, 196, 0.78)');
    grad.addColorStop(0.9, 'rgba(255, 59, 108, 0.45)');
    grad.addColorStop(1, 'rgba(255, 59, 108, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath(); ctx.arc(0, 0, r * 1.25, 0, Math.PI * 2); ctx.fill();

    // Pitch-black Truth-Seeking Core
    ctx.fillStyle = '#05030a';
    ctx.beginPath(); ctx.arc(0, 0, r * 0.76, 0, Math.PI * 2); ctx.fill();

    // Rotating crimson Rinne-Sharingan rim arcs + orbiting 6 tomoe nodes
    ctx.strokeStyle = '#ff477e';
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(0, 0, r * 0.78, prog * 7, prog * 7 + Math.PI * 1.45); ctx.stroke();
    ctx.strokeStyle = '#e0e7ff';
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(0, 0, r * 0.60, -prog * 9, -prog * 9 + Math.PI * 1.2); ctx.stroke();

    // Crackling jagged creation-destruction lightning bolts across the sphere
    ctx.globalCompositeOperation = 'lighter';
    for (let b = 0; b < 5; b++) {
      const a0 = prog * 6 + b * 1.25;
      const a1 = a0 + 0.9;
      ctx.strokeStyle = b % 2 === 0 ? '#ff6b9d' : '#ffffff';
      ctx.lineWidth = b % 2 === 0 ? 1.8 : 1.1;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a0) * r * 0.35, Math.sin(a0) * r * 0.35);
      ctx.lineTo(Math.cos((a0 + a1) * 0.5) * r * 0.88, Math.sin((a0 + a1) * 0.5) * r * 0.88);
      ctx.lineTo(Math.cos(a1) * r * 0.72, Math.sin(a1) * r * 0.72);
      ctx.stroke();
    }
  } else if (ef.type === 'kaguya_truth_detonate') {
    const r = (ef.maxRadius || 84) * (0.3 + prog * 0.7);
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = '#ff477e';
    ctx.globalAlpha = fade * 0.95;
    ctx.lineWidth = 12 * fade + 2;
    ctx.beginPath(); ctx.arc(ef.x, ef.y - 10, r, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#c084fc';
    ctx.lineWidth = 6 * fade + 1;
    ctx.beginPath(); ctx.arc(ef.x, ef.y - 10, r * 0.82, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3 * fade + 1;
    ctx.beginPath(); ctx.arc(ef.x, ef.y - 10, r * 0.62, 0, Math.PI * 2); ctx.stroke();
    // Cross-flare starlight burst
    ctx.fillStyle = '#ffffff';
    ctx.globalAlpha = fade * 0.85;
    ctx.fillRect(ef.x - r * 0.9, ef.y - 11, r * 1.8, 2.5);
    ctx.fillRect(ef.x - 1.2, ef.y - 10 - r * 0.9, 2.5, r * 1.8);
  }
  ctx.restore();
}
