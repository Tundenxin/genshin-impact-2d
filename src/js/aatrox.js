// === AATROX, THE DARKIN BLADE (CHIBI / TFT STYLE - LEAGUE OF LEGENDS) ===
// High-detail 4-direction walk + combat + dedicated World Ender Demon Form sprite sheets,
// snappy 3-hit Darkin Blade Sweetspot combo, detailed Infernal Chains (W), Umbral Dash (E), and World Ender (R).

const AATROX_SPRITE_SIZE = { w: 38, h: 42 };
const AATROX_COMBAT_SIZE = { w: 46, h: 46 };
const AATROX_ENDER_SIZE = { w: 54, h: 54 };
const AATROX_CELL = 104;

// Deliberate, weighty Darkin greatsword cadence (clear windup -> razor-sharp heavy cleave -> recovery)
const AATROX_MOVES = {
  q1: { duration: 24, impact: 9, colWindup: 0, colExec: 1 },
  q2: { duration: 24, impact: 9, colWindup: 0, colExec: 1 },
  q3: { duration: 30, impact: 11, colWindup: 0, colExec: 1 },
  chains: { duration: 18, impact: 6, colWindup: 0, colExec: 2 },
  dash: { duration: 13, impact: 2, colWindup: 2, colExec: 2 },
  worldEnder: { duration: 24, impact: 7, colWindup: 3, colExec: 3 }
};

const AATROX_ENDER_DURATION = 9 * 60;
const AATROX_SHEETS = {
  walk: null, combat: null, ender: null,
  walkReady: false, combatReady: false, enderReady: false
};
const AATROX_FRAME_CACHE = new Map();

function ensureAatroxSheets() {
  if (!AATROX_SHEETS.walk) {
    const img = new Image();
    img.onload = () => { AATROX_SHEETS.walkReady = true; AATROX_FRAME_CACHE.clear(); };
    img.src = 'assets/sheets/aatrox-walk.png?v=20261216r';
    AATROX_SHEETS.walk = img;
  }
  if (!AATROX_SHEETS.combat) {
    const img = new Image();
    img.onload = () => { AATROX_SHEETS.combatReady = true; AATROX_FRAME_CACHE.clear(); };
    img.src = 'assets/sheets/aatrox-combat.png?v=20261216r';
    AATROX_SHEETS.combat = img;
  }
  if (!AATROX_SHEETS.ender) {
    const img = new Image();
    img.onload = () => { AATROX_SHEETS.enderReady = true; AATROX_FRAME_CACHE.clear(); };
    img.src = 'assets/sheets/aatrox-ender.png?v=20261216u';
    AATROX_SHEETS.ender = img;
  }
}

function getAatroxCell(kind, row, col) {
  ensureAatroxSheets();
  const ready = kind === 'walk' ? AATROX_SHEETS.walkReady : kind === 'ender' ? AATROX_SHEETS.enderReady : AATROX_SHEETS.combatReady;
  const img = kind === 'walk' ? AATROX_SHEETS.walk : kind === 'ender' ? AATROX_SHEETS.ender : AATROX_SHEETS.combat;
  if (!ready || !img) return null;
  const key = `${kind}:${row}:${col}`;
  if (AATROX_FRAME_CACHE.has(key)) return AATROX_FRAME_CACHE.get(key);
  const c = makePixelCanvas(AATROX_CELL, AATROX_CELL);
  const ctx = c.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(img, col * AATROX_CELL, row * AATROX_CELL, AATROX_CELL, AATROX_CELL, 0, 0, AATROX_CELL, AATROX_CELL);
  AATROX_FRAME_CACHE.set(key, c);
  return c;
}

function getAatroxFrame(direction = 'down', state = 'idle', tick = 0, worldEnder = false) {
  ensureAatroxSheets();
  const row = direction === 'down' ? 0 : direction === 'left' ? 1 : direction === 'up' ? 2 : 3;
  const move = AATROX_MOVES[state];

  // Dedicated World Ender Transformed Demon Form (all 4 directions for idle, glide, and 3-phase arm swing attacks!)
  if (worldEnder && AATROX_SHEETS.enderReady) {
    if (move) {
      const step = Math.max(0, Math.floor(tick));
      let col;
      if (state === 'worldEnder') {
        col = 3;
      } else if (state === 'dash') {
        col = step < 3 ? 1 : 2;
      } else {
        // Clear 3-phase greatsword arm motion: Col 3 (high overhead windup) -> Col 2 (blazing cleave) -> Col 1 (recovery)
        col = step < move.impact ? 3 : (step < move.duration - 4 ? 2 : 1);
      }
      return getAatroxCell('ender', row, col);
    }
    const glideCol = (state === 'walk' || state === 'run')
      ? (Math.floor(tick / 7) % 2)
      : (Math.floor(tick / 18) % 2);
    return getAatroxCell('ender', row, glideCol);
  }

  if (move) {
    const step = Math.max(0, Math.floor(tick));
    const col = step < move.impact ? move.colWindup : move.colExec;
    return getAatroxCell('combat', row, col) || getAatroxCell('walk', row, 0);
  }
  if (state === 'walk' || state === 'run') {
    const col = Math.floor(tick / (state === 'run' ? 4 : 6)) % 8;
    return getAatroxCell('walk', row, col);
  }
  const idleCol = Math.floor(tick / 26) % 2 === 0 ? 0 : 4;
  return getAatroxCell('walk', row, idleCol);
}

class AatroxCombat {
  constructor(world) {
    this.world = world;
    this.reset();
  }

  get attackRange() {
    return 76;
  }

  get locksMovement() {
    if (!this.pose) return false;
    const elapsed = this.world.tick - this.pose.start;
    return elapsed < 12 && this.pose.state === 'worldEnder';
  }

  get worldEnderActive() {
    return this.worldEnderTimer > 0;
  }

  reset() {
    this.pose = null;
    this.combo = 0;
    this.comboUntil = -1;
    this.worldEnderTimer = 0;
    this.dashEmpower = false;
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

  healOmnivamp(dmg, fromX = null, fromY = null) {
    const w = this.world;
    const p = w.player;
    const pct = this.worldEnderActive ? 0.14 : 0.06;
    const heal = Math.min(Math.round(p.maxHp * 0.12), Math.max(450, Math.round(dmg * pct)));
    if (fromX !== null && fromY !== null) {
      w.particles.push({
        x: fromX, y: fromY - 8,
        vx: (p.x - fromX) * 0.09, vy: (p.y - 12 - fromY) * 0.09,
        color: '#ff2e4c', size: 2.5, life: 12
      });
    }
    if (p.hp < p.maxHp) {
      p.hp = Math.min(p.maxHp, p.hp + heal);
      w.addFloatingText(p.x, p.y - 26, `+${heal.toLocaleString()}`, '#6ef29e');
    }
  }

  // Normal Attack: Weighty, rhythmic 3-hit Darkin Blade Q1 -> Q2 -> Q3 with windup gleam & razor-sharp impact cleave!
  castDarkinBlade() {
    const w = this.world;
    const p = w.player;
    if (this.locksMovement) return false;
    const { axis, angle, direction } = this.aim();
    if (w.tick > this.comboUntil) this.combo = 0;
    const seq = ['q1', 'q2', 'q3'];
    const state = seq[this.combo % 3];
    this.combo = (this.combo + 1) % 3;
    this.comboUntil = w.tick + 78;

    const move = AATROX_MOVES[state];
    this.pose = { state, direction, angle, start: w.tick, duration: move.duration };
    p.attackTimer = move.duration;

    // Deliberate forward step into the heavy greatsword swing
    this.dashStep(axis, state === 'q3' ? 14 : 6);
    const empower = this.dashEmpower ? 1.25 : 1.0;
    this.dashEmpower = false;

    // Brief Darkin blade charge gleam during windup, then razor-sharp cleave at impact
    this.spawnEffect('aatrox_windup_glint', p.x + axis.x * 8, p.y - 18 + axis.y * 5, {
      angle, stage: state, life: move.impact, maxLife: move.impact, ender: this.worldEnderActive
    });

    this.pending.push({
      tick: w.tick + move.impact,
      type: state,
      x: p.x, y: p.y,
      angle, axis, empower
    });

    // Heavy greatsword raise whoosh
    pixelAudio.playTone(state === 'q3' ? 120 : 155, 0.09, 'triangle', 0.045, 0);
    this.send('attack', { state, direction, angle });
    return true;
  }

  // Charged Attack (K): Infernal Chains (W — Linked Hellfire Chain + Ornate Cage Pull!)
  castInfernalChains() {
    const w = this.world;
    const p = w.player;
    if (this.locksMovement || p.stamina < 20) return false;
    p.stamina = Math.max(0, p.stamina - 20);
    const { axis, angle, direction } = this.aim();
    const move = AATROX_MOVES.chains;
    this.pose = { state: 'chains', direction, angle, start: w.tick, duration: move.duration };
    p.attackTimer = move.duration;

    this.pending.push({
      tick: w.tick + move.impact,
      type: 'chains_launch',
      ox: p.x + axis.x * 14,
      oy: p.y - 12 + axis.y * 10,
      angle, range: 145
    });

    w.addFloatingText(p.x, p.y - 38, w.engine.state.lang === 'vi' ? 'Xiềng Xích Địa Ngục!' : 'Infernal Chains!', '#ff5c4d');
    pixelAudio.playTone(260, 0.11, 'sawtooth', 0.06, 0);
    pixelAudio.playTone(440, 0.08, 'triangle', 0.05, 0.03);
    this.send('charged', { state: 'chains', direction, angle });
    return true;
  }

  // Skill E: Umbral Dash (E — Instant 360° Shadow-Crimson Dash + Twin Blade Slash + Empower!)
  castUmbralDash() {
    const w = this.world;
    const p = w.player;
    if (this.locksMovement) return false;
    const { axis, angle, direction } = this.aim();
    const move = AATROX_MOVES.dash;
    this.pose = { state: 'dash', direction, angle, start: w.tick, duration: move.duration };
    p.attackTimer = move.duration;
    this.dashEmpower = true;

    const startX = p.x, startY = p.y;
    this.dashStep(axis, 64);

    for (let i = 0; i < 4; i++) {
      const t = i / 4;
      this.spawnEffect('aatrox_dash_trail', startX + (p.x - startX) * t, startY - 12 + (p.y - startY) * t, {
        angle, life: 14 - i * 2, maxLife: 14 - i * 2
      });
    }
    this.spawnEffect('aatrox_dash_slash', p.x, p.y - 10, { angle, life: 15, maxLife: 15 });

    const ch = ITEMS.aatrox;
    const st = w.engine.getCharacterStats(ch);
    const mult = (this.worldEnderActive ? 1.35 : 1.0) * w.getFanfareMult();
    let totalHit = 0, lastE = null;
    for (const e of w.enemies) {
      if (e.respawnTimer !== 0 || e.hp <= 0) continue;
      if (e.kind === 'boss' && !w.isInBossZone(e)) continue;
      if (Math.hypot(e.x - p.x, e.y - p.y) <= 46) {
        const isCrit = Math.random() * 100 < st.critRate;
        const dmg = Math.round((14000 + st.atk * 5) * mult * (isCrit ? 1 + st.critDmg / 100 : 1));
        w.damageEnemy(e, dmg, 'pyro', isCrit, false, { sourceChar: ch });
        totalHit += dmg; lastE = e;
      }
    }
    if (totalHit > 0) this.healOmnivamp(totalHit, lastE?.x, lastE?.y);

    w.addFloatingText(p.x, p.y - 36, w.engine.state.lang === 'vi' ? 'Bộ Pháp Hắc Ám!' : 'Umbral Dash!', '#ff4252');
    pixelAudio.playTone(360, 0.08, 'sawtooth', 0.06, 0);
    this.send('skillE', { state: 'dash', direction, angle });
    return true;
  }

  // Ultimate Q: World Ender (R — Ascended Demon Transformation + Blood Sigil + Fear Shockwave!)
  castWorldEnder() {
    const w = this.world;
    const p = w.player;
    const { angle, direction } = this.aim();
    const move = AATROX_MOVES.worldEnder;
    this.pose = { state: 'worldEnder', direction, angle, start: w.tick, duration: move.duration };
    p.attackTimer = move.duration;
    this.worldEnderTimer = AATROX_ENDER_DURATION;

    this.spawnEffect('aatrox_world_ender', p.x, p.y - 6, { life: 42, maxLife: 42, maxRadius: 96 });
    w.player.shakeTimer = Math.max(w.player.shakeTimer || 0, 12);

    this.pending.push({ tick: w.tick + move.impact, type: 'ender_roar', x: p.x, y: p.y, radius: 96 });

    w.addFloatingText(p.x, p.y - 46, w.engine.state.lang === 'vi' ? '✦ CHIẾN BINH TẬN THẾ! ✦' : '✦ WORLD ENDER! ✦', '#ff2e4c');
    pixelAudio.playTone(108, 0.34, 'sawtooth', 0.08, 0);
    pixelAudio.playTone(165, 0.28, 'triangle', 0.07, 0.08);
    this.send('burstQ', { state: 'worldEnder', direction, angle });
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
    if (this.worldEnderTimer > 0) {
      this.worldEnderTimer--;
      if (w.tick % 4 === 0 && w.getActiveChar()?.id === 'aatrox') {
        w.particles.push({
          x: w.player.x + (Math.random() * 26 - 13),
          y: w.player.y - 6 - Math.random() * 26,
          vx: (Math.random() - 0.5) * 0.45,
          vy: -0.75 - Math.random() * 0.45,
          color: w.tick % 8 === 0 ? '#ffd166' : '#ff2e4c',
          size: 2.1, life: 18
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
    const ch = ITEMS.aatrox;
    const st = w.engine.getCharacterStats(ch);
    const enderMult = this.worldEnderActive ? 1.35 : 1.0;
    const fanfare = w.getFanfareMult();

    if (c.type === 'q1') {
      const px = w.player.x, py = w.player.y;
      this.spawnEffect('aatrox_swing_arc', px, py - 12, {
        angle: c.angle, stage: 'q1', life: 14, maxLife: 14, ender: this.worldEnderActive
      });
      this.spawnEffect('aatrox_q1_slam', px, py - 4, { angle: c.angle, length: 78, life: 22, maxLife: 22 });
      w.player.shakeTimer = Math.max(w.player.shakeTimer || 0, 5);
      const dx = Math.cos(c.angle), dy = Math.sin(c.angle);
      for (let k = 0; k < 7; k++) {
        const dist = 28 + k * 7;
        w.particles.push({
          x: px + dx * dist + (Math.random() * 10 - 5),
          y: py - 4 + dy * dist + (Math.random() * 8 - 4),
          vx: dx * 1.1 + (Math.random() - 0.5) * 1.4,
          vy: -1.1 - Math.random() * 1.1,
          color: k >= 4 ? '#ffd166' : '#ff2e4c', size: 2.1, life: 16
        });
      }
      pixelAudio.playTone(135, 0.14, 'sawtooth', 0.075, 0);
      pixelAudio.playTone(540, 0.06, 'triangle', 0.045, 0.01);
      let total = 0, lastE = null;
      for (const e of w.enemies) {
        if (e.respawnTimer !== 0 || e.hp <= 0) continue;
        if (e.kind === 'boss' && !w.isInBossZone(e)) continue;
        const rx = e.x - px, ry = (e.y - 6) - py;
        const proj = rx * dx + ry * dy;
        const perp = Math.abs(rx * -dy + ry * dx);
        if (proj < 4 || proj > 82 || perp > 20) continue;
        const sweet = proj >= 44;
        const isCrit = sweet || Math.random() * 100 < st.critRate;
        const dmg = Math.round((15500 + st.atk * 5) * (sweet ? 1.45 : 1.0) * c.empower * enderMult * fanfare * (isCrit ? 1 + st.critDmg / 100 : 1));
        w.damageEnemy(e, dmg, 'pyro', isCrit, false, { sourceChar: ch });
        if (sweet && e.kind !== 'boss') e.freezeTimer = Math.max(e.freezeTimer || 0, 20);
        total += dmg; lastE = e;
      }
      if (total > 0) this.healOmnivamp(total, lastE?.x, lastE?.y);
    } else if (c.type === 'q2') {
      const px = w.player.x, py = w.player.y;
      this.spawnEffect('aatrox_swing_arc', px, py - 12, {
        angle: c.angle, stage: 'q2', life: 15, maxLife: 15, ender: this.worldEnderActive
      });
      this.spawnEffect('aatrox_q2_cleave', px, py - 6, { angle: c.angle, radius: 68, life: 22, maxLife: 22 });
      w.player.shakeTimer = Math.max(w.player.shakeTimer || 0, 6);
      for (let k = 0; k < 8; k++) {
        const a = c.angle - 0.7 + (k / 7) * 1.4;
        w.particles.push({
          x: px + Math.cos(a) * 52, y: py - 6 + Math.sin(a) * 46,
          vx: Math.cos(a) * 1.5, vy: Math.sin(a) * 1.1 - 0.9,
          color: k % 2 === 0 ? '#ffd166' : '#ff2e4c', size: 2.2, life: 16
        });
      }
      pixelAudio.playTone(150, 0.14, 'sawtooth', 0.08, 0);
      pixelAudio.playTone(640, 0.07, 'triangle', 0.05, 0.01);
      let total = 0, lastE = null;
      for (const e of w.enemies) {
        if (e.respawnTimer !== 0 || e.hp <= 0) continue;
        if (e.kind === 'boss' && !w.isInBossZone(e)) continue;
        const rx = e.x - px, ry = e.y - py;
        const d = Math.hypot(rx, ry);
        if (d > 70) continue;
        let diff = Math.atan2(ry, rx) - c.angle;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        if (Math.abs(diff) > 0.76) continue;
        const sweet = d >= 36;
        const isCrit = sweet || Math.random() * 100 < st.critRate;
        const dmg = Math.round((17500 + st.atk * 5.5) * (sweet ? 1.45 : 1.0) * c.empower * enderMult * fanfare * (isCrit ? 1 + st.critDmg / 100 : 1));
        w.damageEnemy(e, dmg, 'pyro', isCrit, false, { sourceChar: ch });
        if (sweet && e.kind !== 'boss') e.freezeTimer = Math.max(e.freezeTimer || 0, 22);
        total += dmg; lastE = e;
      }
      if (total > 0) this.healOmnivamp(total, lastE?.x, lastE?.y);
    } else if (c.type === 'q3') {
      const px = w.player.x, py = w.player.y;
      const cx = px + c.axis.x * 28, cy = py + c.axis.y * 26;
      this.spawnEffect('aatrox_swing_arc', px, py - 14, {
        angle: c.angle, stage: 'q3', life: 16, maxLife: 16, ender: this.worldEnderActive
      });
      this.spawnEffect('aatrox_q3_smash', cx, cy, { radius: 52, life: 26, maxLife: 26 });
      w.player.shakeTimer = Math.max(w.player.shakeTimer || 0, 10);
      for (let k = 0; k < 14; k++) {
        const a = (k / 14) * Math.PI * 2;
        w.particles.push({
          x: cx + Math.cos(a) * 14, y: cy + Math.sin(a) * 8,
          vx: Math.cos(a) * 1.8, vy: -1.4 - Math.random() * 1.4,
          color: k % 3 === 0 ? '#ffffff' : k % 2 === 0 ? '#ffd166' : '#ff2e4c', size: 2.4, life: 20
        });
      }
      let total = 0, lastE = null;
      for (const e of w.enemies) {
        if (e.respawnTimer !== 0 || e.hp <= 0) continue;
        if (e.kind === 'boss' && !w.isInBossZone(e)) continue;
        const d = Math.hypot(e.x - cx, e.y - cy);
        if (d > 54) continue;
        const sweet = d <= 28;
        const isCrit = sweet || Math.random() * 100 < st.critRate;
        const dmg = Math.round((23000 + st.atk * 7) * (sweet ? 1.55 : 1.0) * c.empower * enderMult * fanfare * (isCrit ? 1 + st.critDmg / 100 : 1));
        w.damageEnemy(e, dmg, 'pyro', isCrit, false, { sourceChar: ch });
        if (sweet && e.kind !== 'boss') e.freezeTimer = Math.max(e.freezeTimer || 0, 28);
        total += dmg; lastE = e;
      }
      if (total > 0) this.healOmnivamp(total, lastE?.x, lastE?.y);
      pixelAudio.playTone(95, 0.22, 'sawtooth', 0.09, 0);
      pixelAudio.playTone(460, 0.08, 'triangle', 0.055, 0.015);
    } else if (c.type === 'chains_launch') {
      this.spawnEffect('aatrox_chain_line', c.ox, c.oy, { angle: c.angle, length: c.range, life: 18, maxLife: 18 });
      const dx = Math.cos(c.angle), dy = Math.sin(c.angle);
      let hitTarget = null, bestD = Infinity;
      for (const e of w.enemies) {
        if (e.respawnTimer !== 0 || e.hp <= 0) continue;
        if (e.kind === 'boss' && !w.isInBossZone(e)) continue;
        const rx = e.x - c.ox, ry = (e.y - 8) - c.oy;
        const proj = rx * dx + ry * dy;
        const perp = Math.abs(rx * -dy + ry * dx);
        if (proj < 0 || proj > c.range + 8 || perp > 20) continue;
        if (proj < bestD) { bestD = proj; hitTarget = e; }
      }
      if (hitTarget) {
        const dmg = Math.round((17000 + st.atk * 5) * enderMult * fanfare);
        w.damageEnemy(hitTarget, dmg, 'pyro', false, false, { sourceChar: ch });
        if (hitTarget.kind !== 'boss') hitTarget.freezeTimer = Math.max(hitTarget.freezeTimer || 0, 36);
        this.spawnEffect('aatrox_chain_cage', hitTarget.x, hitTarget.y, { life: 36, maxLife: 36, radius: 34 });
        this.pending.push({ tick: w.tick + 32, type: 'chains_pull', target: hitTarget, cx: hitTarget.x, cy: hitTarget.y });
      }
    } else if (c.type === 'chains_pull') {
      const e = c.target;
      if (e && e.respawnTimer === 0 && e.hp > 0) {
        if (e.kind !== 'boss' && w.canStandAt(c.cx, c.cy)) { e.x = c.cx; e.y = c.cy; }
        const dmg = Math.round((25000 + st.atk * 7) * enderMult * fanfare);
        w.damageEnemy(e, dmg, 'pyro', true, false, { sourceChar: ch });
        this.healOmnivamp(dmg, e.x, e.y);
        this.spawnEffect('aatrox_q3_smash', e.x, e.y, { radius: 34, life: 18, maxLife: 18 });
        pixelAudio.playTone(170, 0.14, 'sawtooth', 0.065, 0);
      }
    } else if (c.type === 'ender_roar') {
      let total = 0;
      for (const e of w.enemies) {
        if (e.respawnTimer !== 0 || e.hp <= 0) continue;
        if (e.kind === 'boss' && !w.isInBossZone(e)) continue;
        if (Math.hypot(e.x - c.x, e.y - c.y) > c.radius) continue;
        const dmg = Math.round((35000 + st.atk * 9) * enderMult * fanfare);
        w.damageEnemy(e, dmg, 'pyro', true, false, { sourceChar: ch, isBurstDmg: true });
        if (e.kind !== 'boss') e.freezeTimer = Math.max(e.freezeTimer || 0, 44);
        total += dmg;
      }
      if (total > 0) this.healOmnivamp(total);
    }
  }

  spawnEffect(type, x, y, extra = {}) {
    this.world.effects.push({ type, x, y, ...extra });
  }

  send(action, fields) {
    if (typeof multiplayer !== 'undefined' && multiplayer.isConnected()) {
      multiplayer.sendCombatAction({
        charId: 'aatrox', action, x: this.world.player.x, y: this.world.player.y,
        mapId: this.world.currentMapId, ...fields
      });
    }
  }

  receive(msg) {
    const w = this.world;
    const remote = w.remotePlayers.get(msg.senderId);
    const direction = msg.direction || msg.facingDir || 'down';
    const state = msg.state || (msg.action === 'burstQ' ? 'worldEnder' : msg.action === 'skillE' ? 'dash' : msg.action === 'charged' ? 'chains' : 'q1');
    const move = AATROX_MOVES[state] || AATROX_MOVES.q1;
    if (remote) remote.aatroxPose = { state, direction, start: w.tick, duration: move.duration };
  }
}

function drawAatroxAura(ctx, x, y, tick, worldEnder) {
  ctx.save();
  const pulse = 0.65 + Math.sin(tick * 0.16) * 0.25;
  if (worldEnder) {
    // Rotating Darkin Blood Sigil ring + rising crimson flame glow under transformed Aatrox
    ctx.strokeStyle = '#ff2e4c';
    ctx.globalAlpha = 0.85 * pulse;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(x, y - 1, 20, 7.5, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#ffd166';
    ctx.globalAlpha = 0.7 * pulse;
    ctx.lineWidth = 1.2;
    ctx.setLineDash([5, 4]);
    ctx.lineDashOffset = -tick * 0.8;
    ctx.beginPath();
    ctx.ellipse(x, y - 1, 24, 9, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  } else {
    ctx.strokeStyle = '#991b1b';
    ctx.globalAlpha = 0.35 * pulse;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.ellipse(x, y - 1, 12, 4.5, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

function drawRazorCrescent(ctx, cx, cy, outerR, thickness, startA, endA, fillStyle) {
  // True tapered razor-sharp blade crescent: outer arc + offset inner arc meeting cleanly at pointed tips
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
    // Taper thickness smoothly to 0 at both sharp blade tips (sin^1.3)
    const taper = Math.pow(Math.sin(t * Math.PI), 1.25);
    const r = outerR - thickness * taper;
    ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
  }
  ctx.closePath();
  ctx.fill();
}

function drawAatroxEffect(ctx, ef) {
  const prog = (ef.maxLife - ef.life) / Math.max(1, ef.maxLife);
  const fade = 1 - prog;
  ctx.save();

  if (ef.type === 'aatrox_windup_glint') {
    // Darkin blade gathering power during deliberate windup
    ctx.translate(ef.x, ef.y);
    const s = 4 + Math.sin(prog * Math.PI) * (ef.stage === 'q3' ? 11 : 7);
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = ef.ender ? '#ffd166' : '#ff2e4c';
    ctx.globalAlpha = 0.85 * Math.sin(prog * Math.PI);
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-s * 1.6, 0); ctx.lineTo(s * 1.6, 0);
    ctx.moveTo(0, -s * 1.2); ctx.lineTo(0, s * 1.2);
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(0, 0, s * 0.25, 0, Math.PI * 2); ctx.fill();
  } else if (ef.type === 'aatrox_swing_arc') {
    // Razor-sharp tapered Darkin blade crescent with dark blood backing + blazing white-gold edge!
    ctx.translate(ef.x, ef.y);
    ctx.rotate(ef.angle);
    const r = ef.stage === 'q3' ? 44 : ef.stage === 'q2' ? 54 : 46;
    const sweep = ef.stage === 'q2' ? 1.25 : 0.95;
    const startA = -sweep + prog * 0.55;
    const endA = sweep * 0.95;
    // 1. Dark obsidian-blood silhouette backing for razor contrast
    ctx.globalAlpha = fade * 0.88;
    drawRazorCrescent(ctx, 2, 0, r + 3, 18 * fade + 4, startA, endA, '#1c0308');
    // 2. Vibrant Darkin crimson blade body
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = fade * 0.96;
    drawRazorCrescent(ctx, 2, 0, r + 1, 13 * fade + 2.5, startA + 0.04, endA, ef.ender ? '#ff3d1f' : '#e11d48');
    // 3. Incandescent gold-white razor cutting edge
    drawRazorCrescent(ctx, 2, 0, r + 2, 4.5 * fade + 1.2, startA + 0.14, endA, '#ffd166');
    drawRazorCrescent(ctx, 2, 0, r + 2.5, 1.8 * fade + 0.5, startA + 0.22, endA, '#ffffff');
  } else if (ef.type === 'aatrox_q1_slam') {
    ctx.translate(ef.x, ef.y);
    ctx.rotate(ef.angle);
    const len = ef.length;
    // Heavy obsidian-crimson ground fissure wedge (tapered, razor-sharp blade cut!)
    ctx.globalAlpha = fade * 0.82;
    ctx.fillStyle = '#1a0308';
    ctx.beginPath();
    ctx.moveTo(4, -5); ctx.lineTo(len + 8, 0); ctx.lineTo(4, 5);
    ctx.lineTo(14, 15); ctx.lineTo(len - 4, 15); ctx.lineTo(len + 8, 0);
    ctx.lineTo(len - 4, -15); ctx.lineTo(14, -15); ctx.closePath();
    ctx.fill();
    // Glowing volcanic crimson border + sharp jagged ground cracks
    ctx.strokeStyle = '#ff2e4c';
    ctx.globalAlpha = fade * 0.95;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(8, -12); ctx.lineTo(len - 4, -14); ctx.lineTo(len + 7, 0);
    ctx.lineTo(len - 4, 14); ctx.lineTo(8, 12); ctx.closePath();
    ctx.stroke();
    // Razor-sharp central sword cleave line + blazing Sweetspot X-cut at tip!
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = `rgba(255, 196, 72, ${(fade * 0.62).toFixed(2)})`;
    ctx.beginPath();
    ctx.moveTo(44, -14); ctx.lineTo(len + 6, 0); ctx.lineTo(44, 14); ctx.lineTo(50, 0); ctx.closePath();
    ctx.fill();
    // Central white-hot blade slit (tapered sharp diamond!)
    ctx.fillStyle = '#ffffff';
    ctx.globalAlpha = fade * 0.98;
    ctx.beginPath();
    ctx.moveTo(6, 0); ctx.lineTo(len * 0.58, -3.2 * fade); ctx.lineTo(len + 12, 0); ctx.lineTo(len * 0.58, 3.2 * fade); ctx.closePath();
    ctx.fill();
    // Sweetspot cross-slash impact star
    const sx = len - 10, ss = (14 + prog * 8) * fade;
    ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2.2 * fade + 0.6;
    ctx.beginPath();
    ctx.moveTo(sx - ss, -ss * 0.8); ctx.lineTo(sx + ss, ss * 0.8);
    ctx.moveTo(sx - ss, ss * 0.8); ctx.lineTo(sx + ss, -ss * 0.8);
    ctx.stroke();
  } else if (ef.type === 'aatrox_q2_cleave') {
    ctx.translate(ef.x, ef.y);
    ctx.rotate(ef.angle);
    const r = ef.radius;
    // Deep crimson-black cleave shadow sweep
    ctx.globalAlpha = fade * 0.78;
    drawRazorCrescent(ctx, 0, 0, r + 2, 26 * fade + 6, -0.82, 0.82, '#1a0308');
    // Fiery crimson blade crescent
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = fade * 0.95;
    drawRazorCrescent(ctx, 0, 0, r, 19 * fade + 4, -0.78, 0.78, '#e11d48');
    // Blazing gold Sweetspot outer blade
    drawRazorCrescent(ctx, 0, 0, r + 2, 7.5 * fade + 1.8, -0.74, 0.74, '#ffd166');
    // Pure white razor edge
    drawRazorCrescent(ctx, 0, 0, r + 3, 2.4 * fade + 0.6, -0.68, 0.68, '#ffffff');
    // Sharp radial speed-slash lines slicing outward
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 1.4 * fade;
    for (let i = -2; i <= 2; i++) {
      const a = i * 0.3;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * (r * 0.58), Math.sin(a) * (r * 0.58));
      ctx.lineTo(Math.cos(a) * (r + 10 * prog + 4), Math.sin(a) * (r + 10 * prog + 4));
      ctx.stroke();
    }
  } else if (ef.type === 'aatrox_q3_smash') {
    const r = (ef.radius || 52) * (0.28 + prog * 0.72);
    // Heavy obsidian-blood crater base
    ctx.fillStyle = `rgba(26, 3, 8, ${(fade * 0.74).toFixed(2)})`;
    ctx.beginPath(); ctx.arc(ef.x, ef.y, r, 0, Math.PI * 2); ctx.fill();
    ctx.globalCompositeOperation = 'lighter';
    // Vertical descending greatsword impact flash in the first 40%
    if (prog < 0.42) {
      const bf = 1 - prog / 0.42;
      ctx.fillStyle = '#ffffff';
      ctx.globalAlpha = bf * 0.95;
      ctx.beginPath();
      ctx.moveTo(ef.x, ef.y - 68 * bf);
      ctx.lineTo(ef.x + 7 * bf, ef.y);
      ctx.lineTo(ef.x, ef.y + 12 * bf);
      ctx.lineTo(ef.x - 7 * bf, ef.y);
      ctx.closePath();
      ctx.fill();
    }
    // Razor crimson outer shockwave ring
    ctx.strokeStyle = '#ff1e3c';
    ctx.globalAlpha = fade * 0.98;
    ctx.lineWidth = 8 * fade + 2;
    ctx.beginPath(); ctx.arc(ef.x, ef.y, r, 0, Math.PI * 2); ctx.stroke();
    // Blazing gold-white Sweetspot center + 4-point razor star cut
    ctx.fillStyle = `rgba(255, 209, 102, ${(fade * 0.65).toFixed(2)})`;
    ctx.beginPath(); ctx.arc(ef.x, ef.y, r * 0.5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.6 * fade + 0.8;
    ctx.beginPath(); ctx.arc(ef.x, ef.y, r * 0.5, 0, Math.PI * 2); ctx.stroke();
    // 8 jagged Darkin fissures slicing outward
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 2 * fade + 0.6;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + 0.2;
      ctx.beginPath();
      ctx.moveTo(ef.x + Math.cos(a) * 5, ef.y + Math.sin(a) * 5);
      ctx.lineTo(ef.x + Math.cos(a + 0.09) * (r * 0.58), ef.y + Math.sin(a + 0.09) * (r * 0.58));
      ctx.lineTo(ef.x + Math.cos(a) * (r * 1.08), ef.y + Math.sin(a) * (r * 1.08));
      ctx.stroke();
    }
  } else if (ef.type === 'aatrox_chain_line') {
    const len = ef.length * Math.min(1, prog * 1.9);
    ctx.translate(ef.x, ef.y);
    ctx.rotate(ef.angle);
    // Individual glowing metallic Darkin chain links + barbed spear tip
    for (let d = 6; d < len - 6; d += 10) {
      ctx.strokeStyle = '#1a080d'; ctx.lineWidth = 4.2;
      ctx.strokeRect(d - 3, -2.5, 7, 5);
      ctx.strokeStyle = d % 20 === 6 ? '#ff3b5c' : '#ffd166'; ctx.lineWidth = 1.8;
      ctx.strokeRect(d - 3, -2.5, 7, 5);
    }
    ctx.fillStyle = '#ff2e4c';
    ctx.beginPath(); ctx.moveTo(len + 9, 0); ctx.lineTo(len - 4, -5.5); ctx.lineTo(len - 1, 0); ctx.lineTo(len - 4, 5.5); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.moveTo(len + 7, 0); ctx.lineTo(len - 1, -2.2); ctx.lineTo(len - 1, 2.2); ctx.closePath(); ctx.fill();
  } else if (ef.type === 'aatrox_chain_cage') {
    const r = ef.radius || 34;
    // Ornate 4-corner Infernal Cage + converging crimson pull chains
    ctx.fillStyle = `rgba(180, 16, 36, ${(0.18 + prog * 0.16).toFixed(2)})`;
    ctx.fillRect(ef.x - r, ef.y - r * 0.72, r * 2, r * 1.44);
    ctx.strokeStyle = '#ff2e4c';
    ctx.lineWidth = 2.2;
    ctx.strokeRect(ef.x - r, ef.y - r * 0.72, r * 2, r * 1.44);
    // 4 chains pulling from corners toward center
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 1.6;
    ctx.setLineDash([4, 3]);
    for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      ctx.beginPath();
      ctx.moveTo(ef.x + sx * r, ef.y + sy * r * 0.72);
      ctx.lineTo(ef.x + sx * r * (1 - prog), ef.y + sy * r * 0.72 * (1 - prog));
      ctx.stroke();
    }
    ctx.setLineDash([]);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.arc(ef.x, ef.y, r * (1 - prog * 0.78), 0, Math.PI * 2); ctx.stroke();
  } else if (ef.type === 'aatrox_dash_trail') {
    ctx.fillStyle = `rgba(190, 20, 42, ${(fade * 0.45).toFixed(2)})`;
    ctx.beginPath(); ctx.ellipse(ef.x, ef.y, 13, 17, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = `rgba(255, 209, 102, ${(fade * 0.6).toFixed(2)})`;
    ctx.lineWidth = 1.2;
    ctx.stroke();
  } else if (ef.type === 'aatrox_dash_slash') {
    ctx.translate(ef.x, ef.y); ctx.rotate(ef.angle);
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = '#ff2e4c'; ctx.globalAlpha = fade * 0.95; ctx.lineWidth = 7 * fade + 1.5;
    ctx.beginPath(); ctx.arc(0, 0, 36, -1.2, 1.2); ctx.stroke();
    ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2.5 * fade + 0.8;
    ctx.beginPath(); ctx.arc(2, 0, 38, -1.05, 1.05); ctx.stroke();
  } else if (ef.type === 'aatrox_world_ender') {
    const r = (ef.maxRadius || 96) * (0.18 + prog * 0.82);
    ctx.globalCompositeOperation = 'lighter';
    // Towering crimson-gold transformation pillar
    if (prog < 0.65) {
      const pf = 1 - prog / 0.65;
      ctx.fillStyle = `rgba(255, 36, 66, ${(pf * 0.55).toFixed(2)})`;
      ctx.fillRect(ef.x - 22 * pf, ef.y - 115, 44 * pf, 120);
      ctx.fillStyle = `rgba(255, 224, 130, ${(pf * 0.7).toFixed(2)})`;
      ctx.fillRect(ef.x - 8 * pf, ef.y - 115, 16 * pf, 120);
    }
    // Triple roaring shockwave rings + Darkin star cross
    ctx.strokeStyle = '#ff1e3c';
    ctx.globalAlpha = fade * 0.96;
    ctx.lineWidth = 11 * fade + 2;
    ctx.beginPath(); ctx.arc(ef.x, ef.y, r, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 4 * fade + 1;
    ctx.beginPath(); ctx.arc(ef.x, ef.y, r * 0.78, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2 * fade + 0.8;
    ctx.beginPath(); ctx.arc(ef.x, ef.y, r * 0.52, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.restore();
}
