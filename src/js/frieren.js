const FRIEREN_CAST_SIZE = { w: 38, h: 38 };
const FRIEREN_MOVES = {
  zoltraak: { duration: 14, impact: 4, color: '#7de8ff' },
  zoltraakVolley: { duration: 18, impact: 4, color: '#9cf6ff' },
  defensive: { duration: 16, impact: 3, color: '#8ef5ff' },
  judradjim: { duration: 24, impact: 6, color: '#c482ff' },
  vollzanbel: { duration: 48, impact: 16, color: '#ff8a36' }
};
const FRIEREN_BARRIER_DURATION = 6 * 60;
const FRIEREN_MANA_RELEASE_DURATION = 8 * 60;
const FRIEREN_CAST_FRAMES = new Map();
const FRIEREN_STAFFLESS_BODIES = new Map();

class FrierenCombat {
  constructor(world) {
    this.world = world;
    this.reset();
  }

  get attackRange() {
    return 150;
  }

  get locksMovement() {
    if (!this.pose) return false;
    const elapsed = this.world.tick - this.pose.start;
    return elapsed < this.pose.duration && this.pose.state === 'vollzanbel';
  }

  get barrierActive() {
    return this.barrierTimer > 0 && this.barrierCharges > 0;
  }

  get manaReleaseActive() {
    return this.manaReleaseTimer > 0;
  }

  reset() {
    this.pose = null;
    this.combo = 0;
    this.comboUntil = -1;
    this.barrierTimer = 0;
    this.barrierCharges = 0;
    this.barrierFlash = 0;
    this.manaReleaseTimer = 0;
    this.pendingCasts = [];
  }

  clearPose() {
    this.pose = null;
    this.pendingCasts = [];
  }

  aim() {
    const axis = this.world.getAimAxis();
    this.world.faceVector(axis.x, axis.y);
    return { axis, angle: Math.atan2(axis.y, axis.x), direction: this.world.player.facingDir };
  }

  staffOrigin(axis) {
    const p = this.world.player;
    const offsetY = axis.y > 0 ? axis.y * 22 : axis.y * 20;
    return { x: p.x + axis.x * 20, y: p.y - 16 + offsetY };
  }

  // Normal Attack: Smooth Zoltraak (Ordinary Offensive Magic) — 3-hit combo ending in 3-circle Volley
  castZoltraak() {
    const w = this.world;
    const p = w.player;
    if (this.locksMovement) return false;
    const { axis, angle, direction } = this.aim();
    if (w.tick > this.comboUntil) this.combo = 0;
    const isVolley = this.combo === 2;
    const state = isVolley ? 'zoltraakVolley' : 'zoltraak';
    this.combo = (this.combo + 1) % 3;
    this.comboUntil = w.tick + 48;

    const move = FRIEREN_MOVES[state];
    this.pose = { state, direction, angle, start: w.tick, duration: move.duration };
    p.attackTimer = move.duration;

    const origin = this.staffOrigin(axis);
    const angles = isVolley ? [angle - 0.14, angle, angle + 0.14] : [angle];
    angles.forEach((a, idx) => {
      const perpX = -Math.sin(a) * (isVolley ? (idx - 1) * 14 : 0);
      const perpY = Math.cos(a) * (isVolley ? (idx - 1) * 14 : 0);
      const ox = origin.x + perpX;
      const oy = origin.y + perpY;
      this.spawnEffect('frieren_circle', ox, oy, {
        angle: a, radius: isVolley ? 10 : 12, color: '#7de8ff', life: 18, maxLife: 18
      });
      this.pendingCasts.push({
        tick: w.tick + move.impact + idx * 2,
        type: 'zoltraak',
        ox, oy, angle: a,
        length: this.attackRange,
        mult: isVolley ? 0.84 : 1.08
      });
    });

    pixelAudio.playTone(isVolley ? 1060 : 880, 0.08, 'sine', 0.055, 0);
    if (isVolley) pixelAudio.playTone(1360, 0.09, 'triangle', 0.05, 0.05);
    this.send('attack', { state, direction, angle });
    return true;
  }

  // Charged Attack (K): Defensive Magic (Hexagonal Honeycomb Barrier + Repel Pulse)
  castDefensive() {
    const w = this.world;
    const p = w.player;
    if (p.stamina < 20) return false;
    p.stamina = Math.max(0, p.stamina - 20);
    const { direction, angle } = this.aim();
    const move = FRIEREN_MOVES.defensive;
    this.pose = { state: 'defensive', direction, angle, start: w.tick, duration: move.duration };
    p.attackTimer = move.duration;
    this.barrierTimer = FRIEREN_BARRIER_DURATION;
    this.barrierCharges = 3;
    this.barrierFlash = 14;

    this.spawnEffect('frieren_hex_pulse', p.x, p.y - 12, {
      life: 18, maxLife: 18, maxRadius: 48
    });
    const ch = ITEMS.frieren;
    const st = w.engine.getCharacterStats(ch);
    const fanfare = w.getFanfareMult();
    for (const e of w.enemies) {
      if (e.respawnTimer > 0) continue;
      const dist = Math.hypot(e.x - p.x, e.y - p.y);
      if (dist > 54) continue;
      const isCrit = Math.random() * 100 < st.critRate;
      const baseDmg = (12000 + Math.floor(Math.random() * 2500)) * fanfare;
      const dmg = Math.round(isCrit ? baseDmg * (1 + st.critDmg / 100) : baseDmg);
      w.damageEnemy(e, dmg, isCrit, '#8ef5ff', 'anemo', ch);
      if (dist > 0.1) {
        const pushX = e.x + ((e.x - p.x) / dist) * 14;
        const pushY = e.y + ((e.y - p.y) / dist) * 14;
        if (w.canStandAt(pushX, pushY)) { e.x = pushX; e.y = pushY; }
      }
    }
    w.addFloatingText(p.x, p.y - 34, w.engine.state.lang === 'vi' ? 'Ma Pháp Phòng Ngự!' : 'Defensive Magic!', '#8ef5ff');
    pixelAudio.playTone(660, 0.1, 'sine', 0.06, 0);
    pixelAudio.playTone(990, 0.12, 'triangle', 0.05, 0.05);
    this.send('charged', { state: 'defensive', direction });
    return true;
  }

  // Skill E: Judradjim (Ancient Destructive Purple Lightning)
  castJudradjim() {
    const w = this.world;
    const p = w.player;
    if (this.locksMovement) return false;
    const { axis, angle, direction } = this.aim();
    const move = FRIEREN_MOVES.judradjim;
    this.pose = { state: 'judradjim', direction, angle, start: w.tick, duration: move.duration };
    p.attackTimer = move.duration;

    const origin = this.staffOrigin(axis);
    this.spawnEffect('frieren_circle', origin.x, origin.y, {
      angle, radius: 15, color: '#c07bff', life: 22, maxLife: 22
    });
    [6, 11, 16].forEach((delay, idx) => {
      this.pendingCasts.push({
        tick: w.tick + delay,
        type: 'judradjim',
        ox: origin.x, oy: origin.y,
        angle: angle + (idx - 1) * 0.18,
        length: 155,
        mult: 1.55
      });
    });
    w.addFloatingText(p.x, p.y - 36, 'Judradjim!', '#c98aff');
    pixelAudio.playTone(320, 0.12, 'sawtooth', 0.05, 0);
    pixelAudio.playTone(940, 0.14, 'triangle', 0.06, 0.06);
    this.send('skillE', { state: 'judradjim', direction, angle });
    return true;
  }

  // Ultimate Q: Vollzanbel — Giant Sky Magic Circle -> Colossal Descending Hellfire Pillar -> Ground Impact Explosion
  castVollzanbel() {
    const w = this.world;
    const p = w.player;
    const { axis, angle, direction } = this.aim();
    const move = FRIEREN_MOVES.vollzanbel;
    this.pose = { state: 'vollzanbel', direction, angle, start: w.tick, duration: move.duration };
    p.attackTimer = move.duration;
    this.manaReleaseTimer = FRIEREN_MANA_RELEASE_DURATION;

    const targetX = p.x + axis.x * 78;
    const targetY = p.y - 4 + axis.y * 74;
    const skyY = targetY - 118;

    // Phase 1: Massive luminous magic circle materializes high in the sky + target lock seal on ground
    this.spawnEffect('frieren_sky_circle', targetX, skyY, {
      life: 92, maxLife: 92, radius: 66
    });
    this.spawnEffect('frieren_ground_seal', targetX, targetY, {
      life: 92, maxLife: 92, radius: 58
    });

    // Phase 2: Colossal Hellfire Pillar descends straight from sky circle to ground at tick + 16
    this.pendingCasts.push({
      tick: w.tick + 16,
      type: 'vollzanbel_beam',
      tx: targetX, ty: targetY, skyY
    });

    // Phase 3: Ground impact explosion + 5 roaring fire-wave ticks
    for (let i = 0; i < 6; i++) {
      this.pendingCasts.push({
        tick: w.tick + 21 + i * 9,
        type: 'vollzanbel_hit',
        tx: targetX, ty: targetY,
        wave: i,
        mult: i === 0 ? 2.2 : i === 5 ? 2.8 : 1.35
      });
    }

    w.addFloatingText(p.x, p.y - 40, w.engine.state.lang === 'vi' ? 'ĐỊA NGỤC HỎA VOLLZANBEL!' : 'VOLLZANBEL!', '#ffb347');
    pixelAudio.playTone(300, 0.18, 'sine', 0.06, 0);
    pixelAudio.playTone(520, 0.22, 'triangle', 0.06, 0.08);
    pixelAudio.playTone(220, 0.28, 'sawtooth', 0.07, 0.24);
    this.send('burstQ', { state: 'vollzanbel', direction, angle, targetX, targetY });
    return true;
  }

  tryBlockHit() {
    if (!this.barrierActive) return false;
    this.barrierCharges = Math.max(0, this.barrierCharges - 1);
    this.barrierFlash = 16;
    if (this.barrierCharges <= 0) this.barrierTimer = 0;
    const p = this.world.player;
    this.spawnEffect('frieren_hex_pulse', p.x, p.y - 12, { life: 14, maxLife: 14, maxRadius: 34 });
    this.world.addFloatingText(p.x, p.y - 30, this.world.engine.state.lang === 'vi' ? 'Chặn Đòn!' : 'Blocked!', '#8ef5ff');
    pixelAudio.playTone(1120, 0.08, 'sine', 0.06, 0);
    return true;
  }

  update() {
    const w = this.world;
    if (this.barrierTimer > 0) this.barrierTimer--;
    if (this.barrierFlash > 0) this.barrierFlash--;
    if (this.manaReleaseTimer > 0) {
      this.manaReleaseTimer--;
      if (w.tick % 5 === 0 && w.getActiveChar()?.id === 'frieren') {
        w.particles.push({
          x: w.player.x + (Math.random() * 18 - 9),
          y: w.player.y - 4 - Math.random() * 20,
          vx: (Math.random() - 0.5) * 0.25,
          vy: -0.45 - Math.random() * 0.3,
          color: Math.random() < 0.6 ? '#8ef5ff' : '#ffe89c',
          size: 1.7,
          life: 18
        });
      }
    }
    if (this.pose && w.tick - this.pose.start >= this.pose.duration) {
      this.pose = null;
    }
    if (!this.pendingCasts.length) return;
    const rest = [];
    for (const c of this.pendingCasts) {
      if (w.tick >= c.tick) this.resolveCast(c);
      else rest.push(c);
    }
    this.pendingCasts = rest;
  }

  resolveCast(c) {
    const w = this.world;
    const ch = ITEMS.frieren;
    const st = w.engine.getCharacterStats(ch);
    const fanfare = w.getFanfareMult();
    const manaBoost = this.manaReleaseActive ? 1.35 : 1.0;

    if (c.type === 'zoltraak') {
      const hitPos = this.damageLine(c.ox, c.oy, c.angle, c.length, 17, 15200 * c.mult * manaBoost * fanfare, st, '#8ef5ff', 'anemo', ch);
      const beamLen = hitPos ? Math.min(c.length, hitPos.dist + 12) : c.length;
      this.spawnEffect('frieren_zoltraak', c.ox, c.oy, {
        angle: c.angle, length: beamLen, life: 15, maxLife: 15
      });
      const tipX = c.ox + Math.cos(c.angle) * beamLen;
      const tipY = c.oy + Math.sin(c.angle) * beamLen;
      this.spawnEffect('frieren_zoltraak_hit', tipX, tipY, {
        life: 14, maxLife: 14, hit: !!hitPos
      });
      for (let i = 0; i < (hitPos ? 6 : 3); i++) {
        const a = Math.random() * Math.PI * 2;
        const sp = 0.8 + Math.random() * 1.4;
        w.particles.push({
          x: tipX, y: tipY,
          vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
          color: i % 2 === 0 ? '#ffffff' : '#7ae8ff', size: 1.7, life: 14
        });
      }
    } else if (c.type === 'judradjim') {
      this.spawnEffect('frieren_judradjim', c.ox, c.oy, {
        angle: c.angle, length: c.length, seed: (w.tick + Math.round(c.angle * 100)) & 255,
        life: 16, maxLife: 16
      });
      this.damageLine(c.ox, c.oy, c.angle, c.length, 24, 21000 * c.mult * manaBoost * fanfare, st, '#c98aff', 'electro', ch);
      pixelAudio.playTone(720 + Math.random() * 240, 0.06, 'sawtooth', 0.04, 0);
    } else if (c.type === 'vollzanbel_beam') {
      // Launch colossal descending sky-to-ground fire pillar
      this.spawnEffect('frieren_sky_pillar', c.tx, c.ty, {
        skyY: c.skyY, life: 64, maxLife: 64, width: 42
      });
      w.player.shakeTimer = Math.max(w.player.shakeTimer || 0, 12);
      pixelAudio.playTone(165, 0.35, 'sawtooth', 0.08, 0);
    } else if (c.type === 'vollzanbel_hit') {
      const isBurst = c.wave === 0 || c.wave === 5;
      if (isBurst) {
        this.spawnEffect('frieren_ground_impact', c.tx, c.ty, {
          life: 28, maxLife: 28, maxRadius: c.wave === 5 ? 74 : 60
        });
        w.player.shakeTimer = Math.max(w.player.shakeTimer || 0, c.wave === 5 ? 10 : 7);
      }
      // Spreading embers & rising flame sparks
      for (let k = 0; k < (isBurst ? 14 : 7); k++) {
        const a = Math.random() * Math.PI * 2;
        const rad = Math.random() * 26;
        w.particles.push({
          x: c.tx + Math.cos(a) * rad,
          y: c.ty + Math.sin(a) * rad * 0.55,
          vx: Math.cos(a) * (0.9 + Math.random() * 1.6),
          vy: -1.3 - Math.random() * 2.1,
          color: k % 3 === 0 ? '#fff6bd' : k % 3 === 1 ? '#ff9633' : '#ff471a',
          size: isBurst ? 2.4 : 1.9,
          life: 24
        });
      }
      const radius = c.wave === 5 ? 72 : 60;
      for (const e of w.enemies) {
        if (e.respawnTimer > 0) continue;
        if (Math.hypot(e.x - c.tx, e.y - c.ty) > radius) continue;
        const isCrit = Math.random() * 100 < st.critRate;
        const base = (19500 + Math.floor(Math.random() * 4000)) * c.mult * manaBoost * fanfare;
        const dmg = Math.round(isCrit ? base * (1 + st.critDmg / 100) : base);
        w.damageEnemy(e, dmg, isCrit, '#ff963b', 'pyro', ch);
      }
      pixelAudio.playTone(230 + c.wave * 38, 0.1, 'sawtooth', 0.05, 0);
    }
  }

  damageLine(ox, oy, angle, length, width, baseAmount, st, color, element, ch) {
    const w = this.world;
    const dx = Math.cos(angle), dy = Math.sin(angle);
    let closest = null;
    for (const e of w.enemies) {
      if (e.respawnTimer > 0) continue;
      const rx = e.x - ox, ry = (e.y - 8) - oy;
      const proj = rx * dx + ry * dy;
      if (proj < -6 || proj > length + 8) continue;
      const perp = Math.abs(rx * -dy + ry * dx);
      if (perp > width) continue;
      const isCrit = Math.random() * 100 < st.critRate;
      const variance = 0.9 + Math.random() * 0.2;
      const dmg = Math.round(baseAmount * variance * (isCrit ? 1 + st.critDmg / 100 : 1));
      w.damageEnemy(e, dmg, isCrit, color, element, ch);
      if (!closest || proj < closest.dist) closest = { dist: Math.max(12, proj), x: e.x, y: e.y - 8 };
    }
    return closest;
  }

  spawnEffect(type, x, y, extra = {}) {
    this.world.effects.push({ type, x, y, ...extra });
  }

  send(action, fields) {
    if (typeof multiplayer !== 'undefined' && multiplayer.isConnected()) {
      multiplayer.sendCombatAction({
        charId: 'frieren',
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
    const state = msg.state || (msg.action === 'burstQ' ? 'vollzanbel' : msg.action === 'skillE' ? 'judradjim' : msg.action === 'charged' ? 'defensive' : 'zoltraak');
    const move = FRIEREN_MOVES[state] || FRIEREN_MOVES.zoltraak;
    if (remote) {
      remote.frierenPose = { state, direction, start: w.tick, duration: move.duration };
    }
    const axis = getFacingAxis(direction);
    const angle = Number.isFinite(msg.angle) ? msg.angle : Math.atan2(axis.y, axis.x);
    const x = Number.isFinite(msg.x) ? msg.x : remote?.x ?? 0;
    const y = Number.isFinite(msg.y) ? msg.y : remote?.y ?? 0;
    const ox = x + axis.x * 18, oy = y - 16 + axis.y * 12;
    if (state === 'vollzanbel') {
      const tx = Number.isFinite(msg.targetX) ? msg.targetX : x + axis.x * 78;
      const ty = Number.isFinite(msg.targetY) ? msg.targetY : y - 4 + axis.y * 74;
      const skyY = ty - 118;
      this.spawnEffect('frieren_sky_circle', tx, skyY, { life: 84, maxLife: 84, radius: 66 });
      this.spawnEffect('frieren_ground_seal', tx, ty, { life: 84, maxLife: 84, radius: 58 });
      this.spawnEffect('frieren_sky_pillar', tx, ty, { skyY, life: 60, maxLife: 60, width: 42 });
      this.spawnEffect('frieren_ground_impact', tx, ty, { life: 28, maxLife: 28, maxRadius: 68 });
    } else if (state === 'judradjim') {
      this.spawnEffect('frieren_circle', ox, oy, { angle, radius: 15, color: '#c07bff', life: 20, maxLife: 20 });
      this.spawnEffect('frieren_judradjim', ox, oy, { angle, length: 150, seed: w.tick & 255, life: 16, maxLife: 16 });
    } else if (state === 'defensive') {
      this.spawnEffect('frieren_hex_pulse', x, y - 12, { life: 18, maxLife: 18, maxRadius: 48 });
    } else {
      this.spawnEffect('frieren_circle', ox, oy, { angle, radius: 12, color: '#7de8ff', life: 16, maxLife: 16 });
      this.spawnEffect('frieren_zoltraak', ox, oy, { angle, length: 150, life: 15, maxLife: 15 });
    }
  }
}

// === FRIEREN STAFF-FORWARD CASTING POSE ===
function drawFrierenStaff(ctx, handX, handY, staffAngle, glowColor, intensity) {
  ctx.save();
  ctx.translate(handX, handY);
  ctx.rotate(staffAngle);
  // Staff shaft (bold crimson-red with crisp dark pixel outline so it stays clearly visible at 0.4x scale)
  ctx.fillStyle = '#241418';
  ctx.fillRect(-14, -3, 36, 6);
  ctx.fillStyle = '#c42d3b';
  ctx.fillRect(-13, -1.7, 34, 3.4);
  ctx.fillStyle = '#f0c864';
  ctx.fillRect(-13, -2, 3.5, 4);
  ctx.fillRect(14, -2.6, 3.5, 5.2);
  // Iconic golden ring crescent + crimson orb at staff tip
  ctx.strokeStyle = '#241418';
  ctx.lineWidth = 5.2;
  ctx.beginPath();
  ctx.arc(24, 0, 7.0, -2.4, 2.4);
  ctx.stroke();
  ctx.strokeStyle = '#f5ce6b';
  ctx.lineWidth = 3.0;
  ctx.beginPath();
  ctx.arc(24, 0, 7.0, -2.35, 2.35);
  ctx.stroke();
  // Red decorative tassels below ring
  ctx.fillStyle = '#241418';
  ctx.fillRect(14, 2, 7, 7);
  ctx.fillStyle = '#d1303f';
  ctx.fillRect(15, 3, 2, 5);
  ctx.fillRect(18, 3, 2, 4);
  // Glowing ruby orb
  ctx.fillStyle = '#e0283b';
  ctx.beginPath();
  ctx.arc(24, 0, 3.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ff9aa8';
  ctx.beginPath();
  ctx.arc(23, -1, 1.4, 0, Math.PI * 2);
  ctx.fill();
  // Active spell mana glow at the staff orb
  if (intensity > 0.1) {
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = Math.min(0.95, intensity * 0.85);
    ctx.fillStyle = glowColor;
    ctx.beginPath();
    ctx.arc(24, 0, 6.0 + intensity * 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(24, 0, 2.8 + intensity * 1.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function getFrierenStafflessBody(base, direction) {
  if (FRIEREN_STAFFLESS_BODIES.has(direction)) return FRIEREN_STAFFLESS_BODIES.get(direction);
  const w = base.width, h = base.height;
  const body = makePixelCanvas(w, h);
  const bctx = body.getContext('2d');
  bctx.drawImage(base, 0, 0);
  const img = bctx.getImageData(0, 0, w, h);
  const d = img.data;
  const removed = new Uint8Array(w * h);

  const inStaffZone = (x) => (direction === 'left' ? x <= 20 : direction === 'right' ? x >= 55 : x >= 53);
  const isKeepBodyPixel = (r, g, b, a) => {
    if (a < 64) return false;
    // Silvery-white/lavender hair, white cloak, or warm peach skin
    const isWhiteOrHair = r > 135 && g > 130 && b > 135 && Math.abs(r - b) < 42;
    const isSkin = r > 190 && g > 150 && b > 120;
    return isWhiteOrHair || isSkin;
  };

  // Pass 1: remove ONLY crimson staff shaft/orb/tassels and top/bottom gold staff ring inside staff zone
  for (let y = 4; y < h - 4; y++) {
    for (let x = 0; x < w; x++) {
      if (!inStaffZone(x)) continue;
      const idx = (y * w + x) * 4;
      const a = d[idx + 3];
      if (a < 32) continue;
      const r = d[idx], g = d[idx + 1], b = d[idx + 2];
      const isRedStaff = r > 85 && r > g + 22 && r > b + 22 && !(r > 195 && g > 150 && b > 125);
      const isGoldStaff = (y <= 46 || y >= 72) && r > 130 && g > 90 && b < 115 && (r - b) > 42;
      if (isRedStaff || isGoldStaff) {
        d[idx + 3] = 0;
        removed[y * w + x] = 1;
      }
    }
  }

  // Pass 2: remove 1px dark outline pixels belonging ONLY to the removed staff (never touching hair/skin/cloak)
  for (let pass = 0; pass < 2; pass++) {
    const next = [];
    for (let y = 5; y < h - 5; y++) {
      for (let x = 1; x < w - 1; x++) {
        if (!inStaffZone(x)) continue;
        const i = y * w + x;
        const idx = i * 4;
        if (d[idx + 3] < 32) continue;
        const r = d[idx], g = d[idx + 1], b = d[idx + 2];
        if (r > 95 || g > 95 || b > 95) continue;
        let touchesRemoved = false;
        let touchesBody = false;
        for (const [ox, oy] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]]) {
          const ni = (y + oy) * w + (x + ox);
          if (removed[ni]) touchesRemoved = true;
          const nidx = ni * 4;
          if (isKeepBodyPixel(d[nidx], d[nidx + 1], d[nidx + 2], d[nidx + 3])) touchesBody = true;
        }
        if (touchesRemoved && !touchesBody) next.push(i);
      }
    }
    for (const i of next) {
      d[i * 4 + 3] = 0;
      removed[i] = 1;
    }
  }

  // Pass 3: for down/up poses, mirror the intact left twin-tail into any gap left behind by the removed staff
  if (direction === 'down' || direction === 'up') {
    const cx = 36;
    for (let y = 6; y <= 58; y++) {
      const maxSrcX = y < 24 ? 24 : y < 36 ? 15 : 18;
      for (let x = 2; x <= maxSrcX; x++) {
        const sidx = (y * w + x) * 4;
        const sa = d[sidx + 3];
        if (sa < 64) continue;
        const sr = d[sidx], sg = d[sidx + 1], sb = d[sidx + 2];
        const isSkin = sr > 195 && sg > 140 && sb > 110 && (sr - sb) > 35;
        const isGold = sr > 165 && sg > 125 && sb < 115 && (sr - sb) > 45;
        if (isSkin || isGold) continue;
        const mx = 2 * cx - x;
        if (mx < 0 || mx >= w) continue;
        const didx = (y * w + mx) * 4;
        if (d[didx + 3] < 64) {
          d[didx] = sr;
          d[didx + 1] = sg;
          d[didx + 2] = sb;
          d[didx + 3] = sa;
        }
      }
    }
  }

  bctx.putImageData(img, 0, 0);
  FRIEREN_STAFFLESS_BODIES.set(direction, body);
  return body;
}

function getFrierenFrame(direction = 'down', state = 'idle', tick = 0) {
  const move = FRIEREN_MOVES[state];
  if (!move) {
    return getSheetCharacterFrame(frierenSheet, null, direction, state, tick);
  }
  const step = Math.min(move.duration, Math.max(0, Math.floor(tick)));
  const key = `${direction}:${state}:${step}`;
  if (FRIEREN_CAST_FRAMES.has(key)) return FRIEREN_CAST_FRAMES.get(key);
  const base = frierenSheet(direction, 0);
  if (!base) return null;

  // Wider 96x96 canvas so forward-pointing staff never clips
  const frame = makePixelCanvas(96, 96);
  const ctx = frame.getContext('2d');
  const ox = 10; // centers 76px base inside 96px frame
  const isUlt = state === 'vollzanbel';
  const extend = step < move.impact
    ? 1 - (1 - step / Math.max(1, move.impact)) ** 3
    : Math.max(0.25, 1 - Math.max(0, step - move.impact - (isUlt ? 18 : 4)) / Math.max(1, move.duration - move.impact - 4));
  const glow = Math.min(1, extend * 1.15);

  // Surgical color-aware staff removal preserves 100% of hair, face, twin-tails, and cloak
  const body = getFrierenStafflessBody(base, direction);

  // Smoothly compute shoulder, wrist/hand, and forward-pointing staff angle
  let shX, shY, handX, handY, staffAngle;
  const leanX = direction === 'left' ? -Math.round(extend * 2) : direction === 'right' ? Math.round(extend * 2) : 0;
  const bobY = isUlt ? -Math.round(Math.sin(Math.min(1, step / 16) * Math.PI) * 2) : 0;

  if (direction === 'left') {
    shX = ox + 36 + leanX; shY = 56 + bobY;
    handX = shX - (6 + 11 * extend);
    handY = shY + (isUlt ? -4 * extend : 1 - 2 * extend);
    staffAngle = Math.PI + (isUlt ? (step < 16 ? 0.36 * extend : 0.08) : 0);
  } else if (direction === 'right') {
    shX = ox + 40 + leanX; shY = 56 + bobY;
    handX = shX + (6 + 11 * extend);
    handY = shY + (isUlt ? -4 * extend : 1 - 2 * extend);
    staffAngle = isUlt ? (step < 16 ? -0.36 * extend : -0.08) : 0;
  } else if (direction === 'up') {
    shX = ox + 49; shY = 54 + bobY;
    handX = ox + 60 + 4 * extend;
    handY = 46 - 8 * extend + bobY;
    staffAngle = -Math.PI / 2 + 0.34;
  } else {
    shX = ox + 49; shY = 56 + bobY;
    handX = ox + 59 + 4 * extend;
    handY = 58 + 5 * extend + bobY;
    staffAngle = Math.PI / 2 - 0.36;
  }

  const drawCastArmAndStaff = () => {
    // Draw staff gripped by wrist/hand
    drawFrierenStaff(ctx, handX, handY, staffAngle, move.color, glow);
    // Natural extending white-and-gold mage sleeve + wrist + hand
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(shX, shY);
    ctx.lineTo(handX, handY);
    ctx.lineWidth = 7;
    ctx.strokeStyle = '#241b26';
    ctx.stroke();
    ctx.lineWidth = 4.6;
    ctx.strokeStyle = '#f5f2eb';
    ctx.stroke();
    // Gold cuff accent near wrist
    const cuffX = shX + (handX - shX) * 0.78;
    const cuffY = shY + (handY - shY) * 0.78;
    ctx.fillStyle = '#e8be5a';
    ctx.fillRect(Math.round(cuffX) - 2, Math.round(cuffY) - 2, 4, 4);
    // Hand gripping staff
    ctx.fillStyle = '#241b26';
    ctx.fillRect(Math.round(handX) - 3, Math.round(handY) - 3, 6, 6);
    ctx.fillStyle = '#fce0cc';
    ctx.fillRect(Math.round(handX) - 2, Math.round(handY) - 2, 4, 4);
  };

  ctx.drawImage(body, ox + leanX, bobY);
  drawCastArmAndStaff();

  FRIEREN_CAST_FRAMES.set(key, frame);
  return frame;
}

function drawFrierenHexTile(ctx, x, y, r) {
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = (Math.PI / 3) * i - Math.PI / 6;
    const px = x + Math.cos(a) * r;
    const py = y + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

function drawFrierenBarrier(ctx, x, y, tick, charges, flash) {
  ctx.save();
  ctx.translate(x, y - 14);
  ctx.globalCompositeOperation = 'lighter';
  const boost = flash > 0 ? 0.35 * (flash / 16) : 0;
  const spin = tick * 0.03;
  const count = Math.max(1, Math.min(3, charges));
  for (let i = 0; i < count; i++) {
    const a = spin + (i * Math.PI * 2) / count;
    const hx = Math.cos(a) * 18;
    const hy = Math.sin(a) * 9;
    drawFrierenHexTile(ctx, hx, hy, 7.5);
    ctx.fillStyle = `rgba(115, 238, 255, ${0.22 + boost})`;
    ctx.fill();
    ctx.strokeStyle = `rgba(210, 252, 255, ${0.85 + boost})`;
    ctx.lineWidth = 1.4;
    ctx.stroke();
    drawFrierenHexTile(ctx, hx, hy, 4.2);
    ctx.strokeStyle = 'rgba(130, 240, 255, 0.55)';
    ctx.lineWidth = 0.9;
    ctx.stroke();
  }
  ctx.restore();
}

function drawFrierenEffect(ctx, ef) {
  const progress = (ef.maxLife - ef.life) / Math.max(1, ef.maxLife);
  const alpha = Math.max(0, 1 - progress);
  ctx.save();
  ctx.translate(ef.x, ef.y);
  ctx.globalCompositeOperation = 'lighter';

  if (ef.type === 'frieren_circle') {
    const easeIn = Math.min(1, progress * 5);
    const r = (ef.radius || 12) * (0.55 + 0.55 * easeIn);
    const col = ef.color || '#7de8ff';
    ctx.rotate(ef.angle || 0);
    ctx.scale(0.45, 1); // Perspective foreshortening perpendicular to cast direction
    ctx.rotate(progress * 2.6);
    ctx.globalAlpha = alpha * 0.92;
    ctx.strokeStyle = col;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.68, 0, Math.PI * 2);
    ctx.stroke();
    for (let s = 0; s < 2; s++) {
      ctx.beginPath();
      for (let i = 0; i < 3; i++) {
        const a = (i * Math.PI * 2) / 3 + s * Math.PI;
        const px = Math.cos(a) * r * 0.9;
        const py = Math.sin(a) * r * 0.9;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.strokeStyle = col;
      ctx.stroke();
    }
  } else if (ef.type === 'frieren_zoltraak') {
    ctx.rotate(ef.angle || 0);
    // Smooth cubic elongation from staff tip
    const extend = 1 - Math.pow(1 - Math.min(1, progress * 3.4), 3);
    const len = (ef.length || 150) * extend;
    const width = (1 - progress * 0.6) * 8.5;
    // Soft outer plasma bloom
    ctx.globalAlpha = alpha * 0.42;
    ctx.fillStyle = '#4cc8ff';
    ctx.beginPath();
    ctx.moveTo(0, -width * 0.65);
    ctx.lineTo(len * 0.88, -width * 1.15);
    ctx.lineTo(len, 0);
    ctx.lineTo(len * 0.88, width * 1.15);
    ctx.lineTo(0, width * 0.65);
    ctx.closePath();
    ctx.fill();
    // Bright cyan inner energy stream
    ctx.globalAlpha = alpha * 0.92;
    ctx.fillStyle = '#aef7ff';
    ctx.beginPath();
    ctx.moveTo(0, -width * 0.34);
    ctx.lineTo(len * 0.92, -width * 0.52);
    ctx.lineTo(len, 0);
    ctx.lineTo(len * 0.92, width * 0.52);
    ctx.lineTo(0, width * 0.34);
    ctx.closePath();
    ctx.fill();
    // Crisp white laser core
    ctx.globalAlpha = alpha;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, -width * 0.16, len * 0.96, width * 0.32);
    // Traveling mana pulse rings along beam
    ctx.strokeStyle = '#dffcff';
    ctx.lineWidth = 1.2;
    for (let r = 0; r < 2; r++) {
      const rx = ((progress * 1.6 + r * 0.45) % 1) * len;
      ctx.globalAlpha = alpha * 0.7;
      ctx.beginPath();
      ctx.ellipse(rx, 0, 2.2, width * 1.1, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  } else if (ef.type === 'frieren_zoltraak_hit') {
    const r = (ef.hit ? 14 : 9) * (0.4 + 0.8 * progress);
    ctx.globalAlpha = alpha * 0.9;
    ctx.strokeStyle = '#8ef5ff';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();
    // 4-point star flare
    ctx.fillStyle = '#ffffff';
    const sr = r * 1.15 * (1 - progress * 0.35);
    ctx.beginPath();
    ctx.moveTo(0, -sr); ctx.lineTo(sr * 0.22, -sr * 0.22);
    ctx.lineTo(sr, 0); ctx.lineTo(sr * 0.22, sr * 0.22);
    ctx.lineTo(0, sr); ctx.lineTo(-sr * 0.22, sr * 0.22);
    ctx.lineTo(-sr, 0); ctx.lineTo(-sr * 0.22, -sr * 0.22);
    ctx.closePath();
    ctx.fill();
  } else if (ef.type === 'frieren_hex_pulse') {
    const r = 10 + (ef.maxRadius || 48) * progress;
    ctx.globalAlpha = alpha * 0.85;
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3 + progress * 0.3;
      drawFrierenHexTile(ctx, Math.cos(a) * r * 0.65, Math.sin(a) * r * 0.65, 9 * (1 - progress * 0.3));
      ctx.fillStyle = 'rgba(120, 240, 255, 0.24)';
      ctx.fill();
      ctx.strokeStyle = '#c8fbff';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
    ctx.strokeStyle = '#8ef5ff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();
  } else if (ef.type === 'frieren_judradjim') {
    ctx.rotate(ef.angle || 0);
    const len = ef.length || 150;
    const segs = 10;
    let s = ef.seed || 7;
    const rand = () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
    const pts = [{ x: 0, y: 0 }];
    for (let i = 1; i <= segs; i++) {
      const t = i / segs;
      pts.push({ x: len * t, y: (i === segs ? 0 : (rand() - 0.5) * 26) });
    }
    ctx.globalAlpha = alpha * 0.55;
    ctx.strokeStyle = '#9b4dff';
    ctx.lineWidth = 9 * (1 - progress * 0.4);
    ctx.lineJoin = 'miter';
    ctx.beginPath();
    pts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
    ctx.stroke();
    ctx.globalAlpha = alpha * 0.95;
    ctx.strokeStyle = '#d49eff';
    ctx.lineWidth = 4;
    ctx.stroke();
    for (let i = 2; i < segs - 1; i += 2) {
      const bx = pts[i].x + 14 + rand() * 14;
      const by = pts[i].y + (rand() < 0.5 ? -1 : 1) * (12 + rand() * 14);
      ctx.beginPath();
      ctx.moveTo(pts[i].x, pts[i].y);
      ctx.lineTo(bx, by);
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#c88aff';
      ctx.stroke();
    }
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    pts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
    ctx.stroke();
  } else if (ef.type === 'frieren_sky_circle') {
    // MASSIVE ORNATE SKY MAGIC CIRCLE (Ultimate Q Phase 1)
    const open = 1 - Math.pow(1 - Math.min(1, progress * 6.5), 3);
    const fade = Math.min(1, ef.life / 16);
    const r = (ef.radius || 66) * open;
    ctx.globalAlpha = fade * 0.9;
    // Luminous sky bloom
    const grad = ctx.createRadialGradient(0, 0, 4, 0, 0, r * 1.25);
    grad.addColorStop(0, 'rgba(255, 245, 190, 0.72)');
    grad.addColorStop(0.5, 'rgba(255, 120, 40, 0.35)');
    grad.addColorStop(1, 'rgba(255, 40, 10, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 1.25, r * 0.52, 0, 0, Math.PI * 2);
    ctx.fill();
    // Perspective sky disk
    ctx.scale(1, 0.42);
    // Outer rotating crimson-gold ring
    ctx.save();
    ctx.rotate(progress * 3.8);
    ctx.strokeStyle = '#ff9838';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#fff0a8';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.86, 0, Math.PI * 2);
    ctx.stroke();
    // 8 orbiting rune nodes
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      ctx.fillStyle = i % 2 === 0 ? '#ffffff' : '#ffcf5c';
      ctx.beginPath();
      ctx.arc(Math.cos(a) * r * 0.93, Math.sin(a) * r * 0.93, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    // Counter-rotating inner sacred hexagram & core ring
    ctx.save();
    ctx.rotate(-progress * 5.2);
    ctx.strokeStyle = '#ffe285';
    ctx.lineWidth = 1.8;
    for (let s = 0; s < 2; s++) {
      ctx.beginPath();
      for (let i = 0; i < 3; i++) {
        const a = (i * Math.PI * 2) / 3 + s * Math.PI;
        const px = Math.cos(a) * r * 0.78;
        const py = Math.sin(a) * r * 0.78;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.stroke();
    }
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.42, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  } else if (ef.type === 'frieren_ground_seal') {
    const open = Math.min(1, progress * 6);
    const fade = Math.min(1, ef.life / 16);
    const r = (ef.radius || 58) * open;
    ctx.globalAlpha = fade * 0.65;
    ctx.scale(1, 0.56);
    ctx.rotate(-progress * 2.5);
    ctx.strokeStyle = '#ff7b2e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#ffe18a';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.68, 0, Math.PI * 2);
    ctx.stroke();
  } else if (ef.type === 'frieren_sky_pillar') {
    // COLOSSAL DESCENDING SKY-TO-GROUND HELLFIRE PILLAR (Ultimate Q Phase 2)
    const age = ef.maxLife - ef.life;
    const descend = Math.min(1, age / 6);
    const fade = Math.min(1, ef.life / 14);
    const topY = (ef.skyY ?? -118) - ef.y;
    const curBottom = topY * (1 - descend);
    const colH = Math.max(4, curBottom - topY);
    const pulse = 0.92 + 0.14 * Math.sin(age * 0.9);
    const w = (ef.width || 42) * pulse * (0.4 + 0.6 * fade);

    // 1. Deep crimson outer inferno aura
    ctx.globalAlpha = fade * 0.52;
    ctx.fillStyle = '#ff3814';
    ctx.fillRect(-w * 1.15, topY, w * 2.3, colH);
    // 2. Blazing orange main fire column
    ctx.globalAlpha = fade * 0.85;
    ctx.fillStyle = '#ff7c24';
    ctx.fillRect(-w * 0.76, topY, w * 1.52, colH);
    // 3. Golden-yellow hot core
    ctx.globalAlpha = fade * 0.95;
    ctx.fillStyle = '#ffda66';
    ctx.fillRect(-w * 0.42, topY, w * 0.84, colH);
    // 4. Blinding white-hot center beam
    ctx.globalAlpha = fade;
    ctx.fillStyle = '#fffbe0';
    ctx.fillRect(-w * 0.18, topY, w * 0.36, colH);

    // 5. Spiraling helical flame ribbons descending from sky circle to ground
    ctx.lineWidth = 2.6;
    for (let strand = 0; strand < 2; strand++) {
      ctx.strokeStyle = strand === 0 ? '#ffe78a' : '#ff6424';
      ctx.globalAlpha = fade * 0.85;
      ctx.beginPath();
      for (let step = 0; step <= 14; step++) {
        const t = step / 14;
        const py = topY + colH * t;
        const px = Math.sin(t * Math.PI * 3.5 - age * 0.55 + strand * Math.PI) * w * 0.95;
        if (step === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
    // Blazing ground contact crown once pillar touches earth
    if (descend >= 0.95) {
      ctx.globalAlpha = fade * 0.9;
      ctx.fillStyle = '#fff2b0';
      ctx.beginPath();
      ctx.ellipse(0, 0, w * 1.15, w * 0.48, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (ef.type === 'frieren_ground_impact') {
    // GROUND IMPACT EXPLOSION & SPREADING FIRE WAVES (Ultimate Q Phase 3)
    const r = 16 + (ef.maxRadius || 68) * (1 - Math.pow(1 - progress, 2.2));
    // Initial white-gold flash dome
    if (progress < 0.45) {
      const fAlpha = (1 - progress / 0.45) * 0.88;
      ctx.globalAlpha = fAlpha;
      ctx.fillStyle = '#fff9d6';
      ctx.beginPath();
      ctx.ellipse(0, -6, r * 0.72, r * 0.46, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    // Spreading outer fire wave ring
    ctx.globalAlpha = alpha * 0.9;
    ctx.strokeStyle = '#ff571a';
    ctx.lineWidth = 5 * (1 - progress * 0.5);
    ctx.beginPath();
    ctx.ellipse(0, 0, r, r * 0.52, 0, 0, Math.PI * 2);
    ctx.stroke();
    // Inner golden shockwave ring
    ctx.strokeStyle = '#ffe58a';
    ctx.lineWidth = 2.4 * (1 - progress * 0.4);
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 0.74, r * 0.38, 0, 0, Math.PI * 2);
    ctx.stroke();
    // Radiating flame tongues around impact perimeter
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4 + progress * 0.4;
      const fx = Math.cos(a) * r * 0.85;
      const fy = Math.sin(a) * r * 0.44;
      ctx.fillStyle = i % 2 === 0 ? '#ff8826' : '#ffe27a';
      ctx.beginPath();
      ctx.ellipse(fx, fy - 4 * (1 - progress), 5 * (1 - progress * 0.4), 9 * (1 - progress * 0.4), 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}
