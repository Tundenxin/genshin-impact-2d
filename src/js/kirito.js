// === KIRITO, THE BLACK SWORDSMAN (SWORD ART ONLINE) ===
// High-detail 4-direction walk (8x4) + combat (4x4) Dual Blades sprite sheets (Elucidator + Dark Repulser),
// 4-hit Dual Blades combo, Vorpal Strike (K), Sonic Leap + Horizontal Square (E), and 16-Hit Starburst Stream (Q).

const KIRITO_SPRITE_SIZE = { w: 38, h: 42 };
const KIRITO_COMBAT_SIZE = { w: 48, h: 48 };
const KIRITO_CELL = 104;

// Rhythmic, crisp Dual Blades Sword Skill timings
const KIRITO_MOVES = {
  slash1: { duration: 18, impact: 6, colWindup: 0, colExec: 1 },
  slash2: { duration: 18, impact: 6, colWindup: 0, colExec: 2 },
  cross: { duration: 20, impact: 7, colWindup: 0, colExec: 3 },
  finisher: { duration: 24, impact: 8, colWindup: 0, colExec: 3 },
  vorpal: { duration: 22, impact: 7, colWindup: 0, colExec: 1 },
  sonicLeap: { duration: 15, impact: 3, colWindup: 0, colExec: 3 },
  starburst: { duration: 54, impact: 8, colWindup: 0, colExec: 3 }
};

const KIRITO_AWAKEN_DURATION = 8 * 60;
const KIRITO_SHEETS = {
  walk: null, combat: null,
  walkReady: false, combatReady: false
};
const KIRITO_FRAME_CACHE = new Map();

function ensureKiritoSheets() {
  if (!KIRITO_SHEETS.walk) {
    const img = new Image();
    img.onload = () => { KIRITO_SHEETS.walkReady = true; KIRITO_FRAME_CACHE.clear(); };
    img.src = 'assets/sheets/kirito-walk.png?v=20261216ab';
    KIRITO_SHEETS.walk = img;
  }
  if (!KIRITO_SHEETS.combat) {
    const img = new Image();
    img.onload = () => { KIRITO_SHEETS.combatReady = true; KIRITO_FRAME_CACHE.clear(); };
    img.src = 'assets/sheets/kirito-combat.png?v=20261216z';
    KIRITO_SHEETS.combat = img;
  }
}

function getKiritoCell(kind, row, col) {
  ensureKiritoSheets();
  const ready = kind === 'walk' ? KIRITO_SHEETS.walkReady : KIRITO_SHEETS.combatReady;
  const img = kind === 'walk' ? KIRITO_SHEETS.walk : KIRITO_SHEETS.combat;
  if (!ready || !img) return null;
  const key = `${kind}:${row}:${col}`;
  if (KIRITO_FRAME_CACHE.has(key)) return KIRITO_FRAME_CACHE.get(key);
  const c = makePixelCanvas(KIRITO_CELL, KIRITO_CELL);
  const ctx = c.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(img, col * KIRITO_CELL, row * KIRITO_CELL, KIRITO_CELL, KIRITO_CELL, 0, 0, KIRITO_CELL, KIRITO_CELL);
  KIRITO_FRAME_CACHE.set(key, c);
  return c;
}

function getKiritoFrame(direction = 'down', state = 'idle', tick = 0) {
  ensureKiritoSheets();
  const row = direction === 'down' ? 0 : direction === 'left' ? 1 : direction === 'up' ? 2 : 3;
  const move = KIRITO_MOVES[state];
  if (move) {
    const step = Math.max(0, Math.floor(tick));
    let col;
    if (state === 'starburst') {
      if (step < 6) col = 0;
      else if (step < 40) col = [1, 2, 3][Math.floor((step - 6) / 2) % 3];
      else col = 3;
    } else if (step < move.impact) {
      col = move.colWindup;
    } else if (step < move.duration - 3) {
      col = move.colExec;
    } else {
      // Smooth recovery frame back toward neutral stance
      col = move.colWindup;
    }
    return getKiritoCell('combat', row, col) || getKiritoCell('walk', row, 0);
  }
  if (state === 'walk' || state === 'run') {
    // Classic 4-frame RPG walk cycle: Contact A (0) -> Passing (1) -> Contact B (2) -> Passing (3)
    const col = Math.floor(tick / (state === 'run' ? 5 : 8)) % 4;
    return getKiritoCell('walk', row, col);
  }
  // Neutral standing pose (Col 1 / Col 3 gentle idle shift)
  const idleCol = Math.floor(tick / 28) % 2 === 0 ? 1 : 3;
  return getKiritoCell('walk', row, idleCol);
}

// Fluid procedural body kinematics anchored at Kirito's feet (breathing, stride bounce/lean, attack coil & lunge!)
function getKiritoMotion(direction = 'down', state = 'idle', tick = 0, angle = 0) {
  const move = KIRITO_MOVES[state];
  if (move) {
    const step = Math.max(0, tick);
    if (state === 'starburst') {
      if (step < 6) {
        const t = step / 6;
        return { ox: 0, oy: 1.5 * t, sx: 1 + 0.05 * t, sy: 1 - 0.06 * t, rot: -0.06 * t };
      }
      if (step < 40) {
        const phase = (step - 6) * 1.45;
        return {
          ox: Math.cos(phase) * 4.5,
          oy: -Math.abs(Math.sin(phase)) * 2.5,
          sx: 1.06, sy: 0.95,
          rot: Math.sin(phase) * 0.11
        };
      }
      const rec = Math.max(0, 1 - (step - 40) / 14);
      return { ox: Math.cos(angle) * 5 * rec, oy: -2 * rec, sx: 1 + 0.06 * rec, sy: 1 - 0.05 * rec, rot: 0.08 * rec };
    }
    if (step < move.impact) {
      // Coil back before strike
      const t = step / Math.max(1, move.impact);
      const ease = Math.sin(t * Math.PI * 0.5);
      return {
        ox: -Math.cos(angle) * 3.2 * ease,
        oy: -Math.sin(angle) * 1.8 * ease + 1.2 * ease,
        sx: 1 - 0.04 * ease,
        sy: 1 + 0.04 * ease,
        rot: (direction === 'left' ? 0.08 : -0.08) * ease
      };
    }
    // Explosive snap-forward on cleave, then smooth elastic settle
    const post = (step - move.impact) / Math.max(1, move.duration - move.impact);
    const snap = Math.pow(1 - Math.min(1, post), 1.8);
    const lunge = state === 'vorpal' ? 8.5 : state === 'finisher' ? 7 : 5.5;
    return {
      ox: Math.cos(angle) * lunge * snap,
      oy: Math.sin(angle) * (lunge * 0.65) * snap - 1.6 * snap,
      sx: 1 + 0.08 * snap,
      sy: 1 - 0.06 * snap,
      rot: (direction === 'left' ? -0.10 : 0.10) * snap
    };
  }
  if (state === 'walk' || state === 'run') {
    const isRun = state === 'run';
    const speed = isRun ? 0.55 : 0.36;
    const phase = tick * speed;
    const bounce = Math.abs(Math.sin(phase));
    const leanDir = direction === 'right' ? 1 : direction === 'left' ? -1 : 0;
    const sway = Math.sin(phase) * (isRun ? 0.045 : 0.03);
    return {
      ox: 0,
      oy: -bounce * (isRun ? 3.2 : 2.2),
      sx: 1 + (0.5 - bounce) * (isRun ? 0.05 : 0.03),
      sy: 1 + (bounce - 0.5) * (isRun ? 0.06 : 0.04),
      rot: leanDir * (isRun ? 0.065 : 0.04) + sway
    };
  }
  // Natural idle breathing & subtle coat sway
  const breath = Math.sin(tick * 0.09);
  return {
    ox: 0,
    oy: 0,
    sx: 1 - breath * 0.018,
    sy: 1 + breath * 0.026,
    rot: Math.sin(tick * 0.045) * 0.012
  };
}

class KiritoCombat {
  constructor(world) {
    this.world = world;
    this.reset();
  }

  get attackRange() {
    return 72;
  }

  get locksMovement() {
    if (!this.pose) return false;
    const elapsed = this.world.tick - this.pose.start;
    return this.pose.state === 'starburst' && elapsed < 44;
  }

  get awakenActive() {
    return this.awakenTimer > 0;
  }

  reset() {
    this.pose = null;
    this.combo = 0;
    this.comboUntil = -1;
    this.awakenTimer = 0;
    this.leapEmpower = false;
    this.pending = [];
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

  // Normal Attack (J / LMB): 4-Hit Dual Blades Combo (Elucidator -> Dark Repulser -> X-Cross -> Vertical Square)
  castDualCombo() {
    const w = this.world;
    const p = w.player;
    if (this.locksMovement) return false;
    const { axis, angle, direction } = this.aim();
    if (w.tick > this.comboUntil) this.combo = 0;
    const seq = ['slash1', 'slash2', 'cross', 'finisher'];
    const state = seq[this.combo % 4];
    this.combo = (this.combo + 1) % 4;
    this.comboUntil = w.tick + 74;

    const move = KIRITO_MOVES[state];
    this.pose = { state, direction, angle, start: w.tick, duration: move.duration };
    p.attackTimer = move.duration;

    this.dashStep(axis, state === 'finisher' ? 12 : state === 'cross' ? 8 : 5);
    const empower = this.leapEmpower ? 1.3 : 1.0;
    this.leapEmpower = false;

    this.spawnEffect('kirito_windup', p.x + axis.x * 10, p.y - 14 + axis.y * 6, {
      color: state === 'slash2' ? '#22d3ee' : state === 'slash1' ? '#c084fc' : '#38bdf8',
      life: move.impact, maxLife: move.impact
    });

    this.pending.push({
      tick: w.tick + move.impact,
      type: state,
      angle, axis, empower
    });

    pixelAudio.playTone(state === 'slash2' ? 390 : state === 'slash1' ? 310 : 460, 0.06, 'triangle', 0.04, 0);
    this.send('attack', { state, direction, angle });
    return true;
  }

  // Charged Attack (K / RMB): Vorpal Strike (Blazing Crimson-Orange Heavy Lunge Thrust)
  castVorpalStrike() {
    const w = this.world;
    const p = w.player;
    if (this.locksMovement || p.stamina < 20) return false;
    p.stamina = Math.max(0, p.stamina - 20);
    const { axis, angle, direction } = this.aim();
    const move = KIRITO_MOVES.vorpal;
    this.pose = { state: 'vorpal', direction, angle, start: w.tick, duration: move.duration };
    p.attackTimer = move.duration;

    // Iconic crimson-orange SAO Sword Skill activation gleam during crouch windup
    this.spawnEffect('kirito_windup', p.x + axis.x * 8, p.y - 14 + axis.y * 6, {
      color: '#fb923c', life: move.impact, maxLife: move.impact, heavy: true
    });

    this.pending.push({
      tick: w.tick + move.impact,
      type: 'vorpal_thrust',
      angle, axis, range: 135
    });

    w.addFloatingText(p.x, p.y - 38, 'Vorpal Strike!', '#fb923c');
    pixelAudio.playTone(280, 0.09, 'sawtooth', 0.055, 0);
    pixelAudio.playTone(580, 0.08, 'triangle', 0.05, 0.04);
    this.send('charged', { state: 'vorpal', direction, angle });
    return true;
  }

  // Skill E: Sonic Leap (High-Speed 360° Black-Coat Dash + Horizontal Square Shockwave + Empower)
  castSonicLeap() {
    const w = this.world;
    const p = w.player;
    if (this.locksMovement) return false;
    const { axis, angle, direction } = this.aim();
    const move = KIRITO_MOVES.sonicLeap;
    this.pose = { state: 'sonicLeap', direction, angle, start: w.tick, duration: move.duration };
    p.attackTimer = move.duration;
    this.leapEmpower = true;

    const sx = p.x, sy = p.y;
    this.dashStep(axis, 72);

    for (let i = 0; i < 4; i++) {
      const t = i / 4;
      this.spawnEffect('kirito_sonic_afterimage', sx + (p.x - sx) * t, sy - 12 + (p.y - sy) * t, {
        life: 14 - i * 2, maxLife: 14 - i * 2
      });
    }
    this.spawnEffect('kirito_sonic_ring', p.x, p.y - 6, { angle, radius: 52, life: 18, maxLife: 18 });
    w.player.shakeTimer = Math.max(w.player.shakeTimer || 0, 5);

    const ch = ITEMS.kirito;
    const st = w.engine.getCharacterStats(ch);
    const mult = (this.awakenActive ? 1.25 : 1.0) * w.getFanfareMult();
    for (const e of w.enemies) {
      if (e.respawnTimer !== 0 || e.hp <= 0) continue;
      if (e.kind === 'boss' && !w.isInBossZone(e)) continue;
      if (Math.hypot(e.x - p.x, e.y - p.y) <= 54) {
        const isCrit = Math.random() * 100 < st.critRate;
        const dmg = Math.round((15500 + st.atk * 5.2) * mult * (isCrit ? 1 + st.critDmg / 100 : 1));
        w.damageEnemy(e, dmg, 'electro', isCrit, false, { sourceChar: ch });
      }
    }

    w.addFloatingText(p.x, p.y - 36, w.engine.state.lang === 'vi' ? 'Nhảy Siêu Thanh!' : 'Sonic Leap!', '#38bdf8');
    pixelAudio.playTone(460, 0.08, 'triangle', 0.06, 0);
    pixelAudio.playTone(740, 0.07, 'sine', 0.05, 0.02);
    this.send('skillE', { state: 'sonicLeap', direction, angle });
    return true;
  }

  // Ultimate Q: Starburst Stream (16-Hit Dual Blades Flurry + Starburst Finale + Dual Blades Awakening)
  castStarburstStream() {
    const w = this.world;
    const p = w.player;
    const { axis, angle, direction } = this.aim();
    const move = KIRITO_MOVES.starburst;
    this.pose = { state: 'starburst', direction, angle, start: w.tick, duration: move.duration };
    p.attackTimer = move.duration;
    this.awakenTimer = KIRITO_AWAKEN_DURATION;

    const tx = p.x + axis.x * 34;
    const ty = p.y + axis.y * 28;
    this.spawnEffect('kirito_starburst_field', tx, ty, { radius: 82, life: 54, maxLife: 54 });

    // Schedule 15 rapid alternating Elucidator & Dark Repulser slashes + 4 flurry hit waves + massive 16th Finale!
    for (let i = 0; i < 15; i++) {
      this.pending.push({
        tick: w.tick + 6 + i * 2,
        type: 'starburst_slash',
        idx: i, tx, ty, angle, radius: 82,
        doDamage: i % 3 === 0
      });
    }
    this.pending.push({
      tick: w.tick + 40,
      type: 'starburst_finale',
      tx, ty, angle, radius: 88
    });

    w.addFloatingText(p.x, p.y - 46, w.engine.state.lang === 'vi' ? '✦ TINH BỘC KHÍ LƯU TRẢM! ✦' : '✦ STARBURST STREAM! ✦', '#38bdf8');
    pixelAudio.playTone(220, 0.16, 'sawtooth', 0.07, 0);
    pixelAudio.playTone(520, 0.18, 'triangle', 0.06, 0.05);
    this.send('burstQ', { state: 'starburst', direction, angle });
    return true;
  }

  dashStep(axis, dist) {
    const w = this.world;
    const p = w.player;
    const steps = Math.max(1, Math.ceil(dist / 6));
    for (let i = 0; i < steps; i++) {
      const nx = p.x + (axis.x * dist) / steps;
      const ny = p.y + (axis.y * dist) / steps;
      if (w.canStandAt(nx, ny)) { p.x = nx; p.y = ny; } else break;
    }
  }

  update() {
    const w = this.world;
    if (this.awakenTimer > 0) {
      this.awakenTimer--;
      if (w.tick % 5 === 0 && w.getActiveChar()?.id === 'kirito') {
        w.particles.push({
          x: w.player.x + (Math.random() * 22 - 11),
          y: w.player.y - 4 - Math.random() * 24,
          vx: (Math.random() - 0.5) * 0.4,
          vy: -0.7 - Math.random() * 0.4,
          color: w.tick % 10 === 0 ? '#22d3ee' : '#a78bfa',
          size: 2, life: 16
        });
      }
    }
    if (this.pose && w.tick - this.pose.start >= this.pose.duration) {
      this.pose = null;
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
    const p = w.player;
    const ch = ITEMS.kirito;
    const st = w.engine.getCharacterStats(ch);
    const awkMult = this.awakenActive ? 1.25 : 1.0;
    const fanfare = w.getFanfareMult();

    if (c.type === 'slash1' || c.type === 'slash2') {
      const isRepulser = c.type === 'slash2';
      this.spawnEffect(isRepulser ? 'kirito_slash_repulser' : 'kirito_slash_elucidator', p.x, p.y - 10, {
        angle: c.angle, radius: 56, flip: isRepulser, life: 14, maxLife: 14
      });
      p.shakeTimer = Math.max(p.shakeTimer || 0, 3);
      for (let k = 0; k < 6; k++) {
        const a = c.angle - 0.65 + (k / 5) * 1.3;
        w.particles.push({
          x: p.x + Math.cos(a) * 42, y: p.y - 8 + Math.sin(a) * 38,
          vx: Math.cos(a) * 1.5, vy: Math.sin(a) * 1.1 - 0.6,
          color: isRepulser ? '#22d3ee' : '#c084fc', size: 2, life: 14
        });
      }
      pixelAudio.playTone(isRepulser ? 680 : 520, 0.07, 'triangle', 0.055, 0);
      pixelAudio.playTone(isRepulser ? 240 : 185, 0.09, 'sawtooth', 0.05, 0);
      this.damageCone(p.x, p.y, c.angle, 66, 0.85, (14500 + st.atk * 4.8) * c.empower * awkMult * fanfare, st, ch);
    } else if (c.type === 'cross') {
      this.spawnEffect('kirito_cross_slash', p.x + c.axis.x * 26, p.y - 8 + c.axis.y * 22, {
        angle: c.angle, radius: 44, life: 16, maxLife: 16
      });
      p.shakeTimer = Math.max(p.shakeTimer || 0, 5);
      pixelAudio.playTone(620, 0.08, 'triangle', 0.06, 0);
      pixelAudio.playTone(170, 0.12, 'sawtooth', 0.065, 0.01);
      this.damageCone(p.x, p.y, c.angle, 72, 0.92, (18500 + st.atk * 5.8) * c.empower * awkMult * fanfare, st, ch);
    } else if (c.type === 'finisher') {
      const fx = p.x + c.axis.x * 30, fy = p.y - 6 + c.axis.y * 26;
      this.spawnEffect('kirito_vertical_square', fx, fy, { angle: c.angle, radius: 52, life: 22, maxLife: 22 });
      p.shakeTimer = Math.max(p.shakeTimer || 0, 8);
      for (let k = 0; k < 12; k++) {
        const a = (k / 12) * Math.PI * 2;
        w.particles.push({
          x: fx + Math.cos(a) * 14, y: fy + Math.sin(a) * 10,
          vx: Math.cos(a) * 1.8, vy: Math.sin(a) * 1.4 - 0.8,
          color: k % 2 === 0 ? '#22d3ee' : '#a78bfa', size: 2.3, life: 18
        });
      }
      pixelAudio.playTone(760, 0.09, 'triangle', 0.06, 0);
      pixelAudio.playTone(135, 0.16, 'sawtooth', 0.075, 0.01);
      this.damageRadius(fx, fy, 56, (23500 + st.atk * 7) * c.empower * awkMult * fanfare, st, ch, true);
    } else if (c.type === 'vorpal_thrust') {
      const ox = p.x, oy = p.y - 10;
      this.dashStep(c.axis, 52);
      this.spawnEffect('kirito_vorpal_strike', ox, oy, { angle: c.angle, length: c.range, life: 20, maxLife: 20 });
      p.shakeTimer = Math.max(p.shakeTimer || 0, 7);
      const dx = Math.cos(c.angle), dy = Math.sin(c.angle);
      for (let k = 0; k < 10; k++) {
        const dist = 20 + k * 12;
        w.particles.push({
          x: ox + dx * dist, y: oy + dy * dist,
          vx: dx * 1.6 + (Math.random() - 0.5) * 1.2, vy: dy * 1.6 - 0.8,
          color: k % 2 === 0 ? '#fb923c' : '#ffffff', size: 2.2, life: 16
        });
      }
      pixelAudio.playTone(160, 0.16, 'sawtooth', 0.08, 0);
      pixelAudio.playTone(720, 0.08, 'triangle', 0.06, 0.01);
      for (const e of w.enemies) {
        if (e.respawnTimer !== 0 || e.hp <= 0) continue;
        if (e.kind === 'boss' && !w.isInBossZone(e)) continue;
        const rx = e.x - ox, ry = (e.y - 8) - oy;
        const proj = rx * dx + ry * dy;
        const perp = Math.abs(rx * -dy + ry * dx);
        if (proj < 0 || proj > c.range + 10 || perp > 24) continue;
        const isCrit = true;
        const dmg = Math.round((27500 + st.atk * 7.5) * awkMult * fanfare * (1 + st.critDmg / 100));
        w.damageEnemy(e, dmg, 'pyro', isCrit, false, { sourceChar: ch });
        if (e.kind !== 'boss') e.freezeTimer = Math.max(e.freezeTimer || 0, 24);
      }
    } else if (c.type === 'starburst_slash') {
      const isCyan = c.idx % 2 === 1;
      const slashA = c.angle + ((c.idx * 1.37) % (Math.PI * 2)) - Math.PI;
      const sx = c.tx + Math.cos(slashA + 1.2) * (10 + (c.idx % 3) * 14);
      const sy = c.ty + Math.sin(slashA + 1.2) * (8 + (c.idx % 3) * 10);
      this.spawnEffect('kirito_starburst_slash', sx, sy, {
        angle: slashA, isCyan, radius: 44 + (c.idx % 3) * 10, life: 12, maxLife: 12
      });
      if (c.idx % 3 === 0) pixelAudio.playTone(isCyan ? 780 : 560, 0.05, 'triangle', 0.045, 0);
      if (c.doDamage) {
        this.damageRadius(c.tx, c.ty, c.radius, (10500 + st.atk * 3.4) * awkMult * fanfare, st, ch, false, true);
      }
    } else if (c.type === 'starburst_finale') {
      this.spawnEffect('kirito_starburst_finale', c.tx, c.ty, { angle: c.angle, radius: c.radius, life: 30, maxLife: 30 });
      p.shakeTimer = Math.max(p.shakeTimer || 0, 14);
      for (let k = 0; k < 20; k++) {
        const a = (k / 20) * Math.PI * 2;
        w.particles.push({
          x: c.tx + Math.cos(a) * 18, y: c.ty + Math.sin(a) * 14,
          vx: Math.cos(a) * 2.4, vy: Math.sin(a) * 1.8 - 1.1,
          color: k % 3 === 0 ? '#ffffff' : k % 2 === 0 ? '#22d3ee' : '#a78bfa', size: 2.5, life: 24
        });
      }
      pixelAudio.playTone(110, 0.28, 'sawtooth', 0.09, 0);
      pixelAudio.playTone(840, 0.14, 'triangle', 0.065, 0.02);
      this.damageRadius(c.tx, c.ty, c.radius + 8, (36000 + st.atk * 9.5) * awkMult * fanfare, st, ch, true, true);
    }
  }

  damageCone(ox, oy, angle, range, halfSpread, baseDmg, st, ch) {
    const w = this.world;
    for (const e of w.enemies) {
      if (e.respawnTimer !== 0 || e.hp <= 0) continue;
      if (e.kind === 'boss' && !w.isInBossZone(e)) continue;
      const rx = e.x - ox, ry = e.y - oy;
      if (Math.hypot(rx, ry) > range) continue;
      let diff = Math.atan2(ry, rx) - angle;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      if (Math.abs(diff) > halfSpread) continue;
      const isCrit = Math.random() * 100 < st.critRate;
      const dmg = Math.round(baseDmg * (isCrit ? 1 + st.critDmg / 100 : 1));
      w.damageEnemy(e, dmg, 'electro', isCrit, false, { sourceChar: ch });
    }
  }

  damageRadius(cx, cy, radius, baseDmg, st, ch, forceCrit = false, isBurst = false) {
    const w = this.world;
    for (const e of w.enemies) {
      if (e.respawnTimer !== 0 || e.hp <= 0) continue;
      if (e.kind === 'boss' && !w.isInBossZone(e)) continue;
      if (Math.hypot(e.x - cx, e.y - cy) > radius) continue;
      const isCrit = forceCrit || Math.random() * 100 < st.critRate;
      const dmg = Math.round(baseDmg * (isCrit ? 1 + st.critDmg / 100 : 1));
      w.damageEnemy(e, dmg, 'electro', isCrit, false, { sourceChar: ch, isBurstDmg: isBurst });
      if (forceCrit && e.kind !== 'boss') e.freezeTimer = Math.max(e.freezeTimer || 0, 24);
    }
  }

  spawnEffect(type, x, y, extra = {}) {
    this.world.effects.push({ type, x, y, ...extra });
  }

  send(action, fields) {
    if (typeof multiplayer !== 'undefined' && multiplayer.isConnected()) {
      multiplayer.sendCombatAction({
        charId: 'kirito', action, x: this.world.player.x, y: this.world.player.y,
        mapId: this.world.currentMapId, ...fields
      });
    }
  }

  receive(msg) {
    const w = this.world;
    const remote = w.remotePlayers.get(msg.senderId);
    const direction = msg.direction || msg.facingDir || 'down';
    const state = msg.state || (msg.action === 'burstQ' ? 'starburst' : msg.action === 'skillE' ? 'sonicLeap' : msg.action === 'charged' ? 'vorpal' : 'slash1');
    const move = KIRITO_MOVES[state] || KIRITO_MOVES.slash1;
    if (remote) remote.kiritoPose = { state, direction, start: w.tick, duration: move.duration };
  }
}

function drawKiritoAura(ctx, x, y, tick, awaken) {
  ctx.save();
  const pulse = 0.65 + Math.sin(tick * 0.15) * 0.25;
  if (awaken) {
    ctx.strokeStyle = '#22d3ee';
    ctx.globalAlpha = 0.78 * pulse;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(x, y - 1, 18, 6.5, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#a78bfa';
    ctx.globalAlpha = 0.65 * pulse;
    ctx.lineWidth = 1.2;
    ctx.setLineDash([4, 4]);
    ctx.lineDashOffset = -tick * 0.9;
    ctx.beginPath();
    ctx.ellipse(x, y - 1, 22, 8, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  } else {
    ctx.strokeStyle = '#38bdf8';
    ctx.globalAlpha = 0.28 * pulse;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.ellipse(x, y - 1, 11, 4, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

function drawKiritoRazorCrescent(ctx, cx, cy, outerR, thickness, startA, endA, fillStyle) {
  const steps = 16;
  ctx.fillStyle = fillStyle;
  ctx.beginPath();
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const a = startA + (endA - startA) * t;
    const px = cx + Math.cos(a) * outerR;
    const py = cy + Math.sin(a) * outerR;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  for (let i = steps; i >= 0; i--) {
    const t = i / steps;
    const a = startA + (endA - startA) * t;
    const taper = Math.pow(Math.sin(t * Math.PI), 1.25);
    const r = outerR - thickness * taper;
    ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
  }
  ctx.closePath();
  ctx.fill();
}

function drawKiritoEffect(ctx, ef) {
  const prog = (ef.maxLife - ef.life) / Math.max(1, ef.maxLife);
  const fade = 1 - prog;
  ctx.save();

  if (ef.type === 'kirito_windup') {
    ctx.translate(ef.x, ef.y);
    const s = (ef.heavy ? 6 : 4) + Math.sin(prog * Math.PI) * (ef.heavy ? 12 : 7);
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = ef.color || '#38bdf8';
    ctx.globalAlpha = 0.9 * Math.sin(prog * Math.PI);
    ctx.lineWidth = ef.heavy ? 2.2 : 1.5;
    ctx.beginPath();
    ctx.moveTo(-s * 1.8, 0); ctx.lineTo(s * 1.8, 0);
    ctx.moveTo(0, -s * 1.2); ctx.lineTo(0, s * 1.2);
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(0, 0, s * 0.26, 0, Math.PI * 2); ctx.fill();
  } else if (ef.type === 'kirito_slash_elucidator' || ef.type === 'kirito_slash_repulser') {
    const isCyan = ef.type === 'kirito_slash_repulser';
    ctx.translate(ef.x, ef.y);
    ctx.rotate(ef.angle);
    if (isCyan) ctx.scale(1, -1);
    const r = ef.radius || 56;
    const startA = -1.05 + prog * 0.55;
    const endA = 1.02;
    ctx.globalAlpha = fade * 0.85;
    drawKiritoRazorCrescent(ctx, 2, 0, r + 2, 18 * fade + 4, startA, endA, isCyan ? '#082f49' : '#0f0a1e');
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = fade * 0.96;
    drawKiritoRazorCrescent(ctx, 2, 0, r, 12 * fade + 2.5, startA + 0.05, endA, isCyan ? '#06b6d4' : '#8b5cf6');
    drawKiritoRazorCrescent(ctx, 2, 0, r + 1.5, 4.5 * fade + 1, startA + 0.14, endA, isCyan ? '#67e8f9' : '#e2e8f0');
    drawKiritoRazorCrescent(ctx, 2, 0, r + 2.5, 1.8 * fade + 0.5, startA + 0.22, endA, '#ffffff');
  } else if (ef.type === 'kirito_cross_slash') {
    ctx.translate(ef.x, ef.y);
    ctx.rotate(ef.angle);
    const len = (ef.radius || 44) * (0.72 + prog * 0.35);
    ctx.globalCompositeOperation = 'lighter';
    // Diagonal 1: Elucidator (obsidian-violet + silver-white razor)
    ctx.save(); ctx.rotate(-0.62);
    ctx.fillStyle = `rgba(139, 92, 246, ${(fade * 0.92).toFixed(2)})`;
    ctx.beginPath(); ctx.moveTo(-len, 0); ctx.lineTo(0, -5.5 * fade); ctx.lineTo(len, 0); ctx.lineTo(0, 5.5 * fade); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.globalAlpha = fade;
    ctx.beginPath(); ctx.moveTo(-len * 0.9, 0); ctx.lineTo(0, -2 * fade); ctx.lineTo(len * 0.9, 0); ctx.lineTo(0, 2 * fade); ctx.closePath(); ctx.fill();
    ctx.restore();
    // Diagonal 2: Dark Repulser (aqua-cyan + white razor)
    ctx.save(); ctx.rotate(0.62);
    ctx.fillStyle = `rgba(34, 211, 238, ${(fade * 0.92).toFixed(2)})`;
    ctx.beginPath(); ctx.moveTo(-len, 0); ctx.lineTo(0, -5.5 * fade); ctx.lineTo(len, 0); ctx.lineTo(0, 5.5 * fade); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.globalAlpha = fade;
    ctx.beginPath(); ctx.moveTo(-len * 0.9, 0); ctx.lineTo(0, -2 * fade); ctx.lineTo(len * 0.9, 0); ctx.lineTo(0, 2 * fade); ctx.closePath(); ctx.fill();
    ctx.restore();
  } else if (ef.type === 'kirito_vertical_square') {
    const r = (ef.radius || 52) * (0.35 + prog * 0.65);
    ctx.translate(ef.x, ef.y);
    ctx.globalCompositeOperation = 'lighter';
    // Glowing SAO Vertical Square 4-edge diamond rune
    ctx.strokeStyle = '#22d3ee'; ctx.globalAlpha = fade * 0.95; ctx.lineWidth = 4.5 * fade + 1.2;
    ctx.beginPath();
    ctx.moveTo(0, -r); ctx.lineTo(r * 0.85, 0); ctx.lineTo(0, r); ctx.lineTo(-r * 0.85, 0); ctx.closePath();
    ctx.stroke();
    ctx.strokeStyle = '#a78bfa'; ctx.lineWidth = 2.5 * fade + 0.8;
    ctx.beginPath(); ctx.arc(0, 0, r * 0.78, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.2 * fade + 0.6;
    ctx.beginPath();
    ctx.moveTo(0, -r * 1.15); ctx.lineTo(0, r * 1.15);
    ctx.moveTo(-r * 0.95, 0); ctx.lineTo(r * 0.95, 0);
    ctx.stroke();
  } else if (ef.type === 'kirito_vorpal_strike') {
    const len = ef.length * Math.min(1, 0.35 + prog * 1.5);
    ctx.translate(ef.x, ef.y);
    ctx.rotate(ef.angle);
    // Dark crimson-black shadow casing for intense contrast
    ctx.globalAlpha = fade * 0.82;
    ctx.fillStyle = '#260804';
    ctx.beginPath(); ctx.moveTo(0, -10 * fade); ctx.lineTo(len + 12, 0); ctx.lineTo(0, 10 * fade); ctx.closePath(); ctx.fill();
    ctx.globalCompositeOperation = 'lighter';
    // Blazing SAO Vorpal Strike orange-crimson lance beam
    ctx.fillStyle = `rgba(249, 115, 22, ${(fade * 0.92).toFixed(2)})`;
    ctx.beginPath(); ctx.moveTo(0, -7 * fade); ctx.lineTo(len + 10, 0); ctx.lineTo(0, 7 * fade); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.globalAlpha = fade;
    ctx.beginPath(); ctx.moveTo(4, -2.5 * fade); ctx.lineTo(len + 14, 0); ctx.lineTo(4, 2.5 * fade); ctx.closePath(); ctx.fill();
    // Impact shock-ring & cross flare at lance tip
    ctx.strokeStyle = '#fdba74'; ctx.lineWidth = 2.2 * fade + 0.6;
    ctx.beginPath(); ctx.ellipse(len * 0.72, 0, 5, 18 * (0.4 + prog * 0.6), 0, 0, Math.PI * 2); ctx.stroke();
  } else if (ef.type === 'kirito_sonic_afterimage') {
    ctx.fillStyle = `rgba(15, 23, 42, ${(fade * 0.62).toFixed(2)})`;
    ctx.beginPath(); ctx.ellipse(ef.x, ef.y, 12, 16, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = `rgba(56, 189, 248, ${(fade * 0.82).toFixed(2)})`;
    ctx.lineWidth = 1.4;
    ctx.stroke();
  } else if (ef.type === 'kirito_sonic_ring') {
    const r = (ef.radius || 52) * (0.28 + prog * 0.72);
    ctx.translate(ef.x, ef.y);
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = '#38bdf8'; ctx.globalAlpha = fade * 0.95; ctx.lineWidth = 4.5 * fade + 1;
    ctx.beginPath(); ctx.ellipse(0, 0, r, r * 0.62, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2 * fade + 0.6;
    ctx.beginPath(); ctx.moveTo(-r * 1.1, 0); ctx.lineTo(r * 1.1, 0); ctx.stroke();
  } else if (ef.type === 'kirito_starburst_field') {
    const r = ef.radius || 82;
    ctx.translate(ef.x, ef.y);
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = '#38bdf8'; ctx.globalAlpha = fade * 0.55; ctx.lineWidth = 2;
    ctx.setLineDash([8, 6]); ctx.lineDashOffset = -prog * 60;
    ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
  } else if (ef.type === 'kirito_starburst_slash') {
    ctx.translate(ef.x, ef.y);
    ctx.rotate(ef.angle);
    const r = ef.radius || 48;
    ctx.globalAlpha = fade * 0.82;
    drawKiritoRazorCrescent(ctx, 0, 0, r + 2, 14 * fade + 3, -1.0, 1.0, ef.isCyan ? '#082f49' : '#130926');
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = fade * 0.96;
    drawKiritoRazorCrescent(ctx, 0, 0, r, 10 * fade + 2, -0.95, 0.95, ef.isCyan ? '#22d3ee' : '#a78bfa');
    drawKiritoRazorCrescent(ctx, 0, 0, r + 1.5, 2.4 * fade + 0.6, -0.85, 0.85, '#ffffff');
  } else if (ef.type === 'kirito_starburst_finale') {
    const r = (ef.radius || 88) * (0.25 + prog * 0.75);
    ctx.translate(ef.x, ef.y);
    ctx.globalCompositeOperation = 'lighter';
    // Giant Dual X-Cross Starburst Stream Finale
    for (const [rot, col] of [[-0.65, '#a78bfa'], [0.65, '#22d3ee']]) {
      ctx.save(); ctx.rotate(rot);
      ctx.fillStyle = col; ctx.globalAlpha = fade * 0.92;
      ctx.beginPath(); ctx.moveTo(-r * 1.15, 0); ctx.lineTo(0, -10 * fade); ctx.lineTo(r * 1.15, 0); ctx.lineTo(0, 10 * fade); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffffff'; ctx.globalAlpha = fade;
      ctx.beginPath(); ctx.moveTo(-r * 1.05, 0); ctx.lineTo(0, -3.5 * fade); ctx.lineTo(r * 1.05, 0); ctx.lineTo(0, 3.5 * fade); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
    ctx.strokeStyle = '#38bdf8'; ctx.globalAlpha = fade * 0.95; ctx.lineWidth = 8 * fade + 2;
    ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#c084fc'; ctx.lineWidth = 3.5 * fade + 1;
    ctx.beginPath(); ctx.arc(0, 0, r * 0.72, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2 * fade + 0.6;
    ctx.beginPath(); ctx.arc(0, 0, r * 0.44, 0, Math.PI * 2); ctx.stroke();
  }

  ctx.restore();
}
