const GOJO_NORMALS = ['jab', 'cross', 'palms'];
const GOJO_SHOTS = [
  { state: 'castRed', type: 'gojo_red', element: 'pyro', speed: 3.4, life: 55, radius: 22,
    damage: 26000, mastery: 24, color: '#ff4a6e', core: '#ffe6eb', name: ['Hách (Đỏ)!', 'Cursed Red!'] },
  { state: 'castBlue', type: 'gojo_blue', element: 'hydro', speed: 3.1, life: 60, radius: 22,
    damage: 29000, mastery: 26, color: '#40ccff', core: '#e8fbff', name: ['Thương (Xanh)!', 'Cursed Blue!'] },
  { state: 'castPurple', type: 'hollow_purple', element: 'electro', speed: 2.8, life: 78, radius: 30,
    damage: 58000, mastery: 40, color: '#d49eff', core: '#f5e8ff', name: ['Hư Thức: Tử!', 'Hollow Purple!'] }
];

class GojoCombat {
  constructor(world) {
    this.world = world;
    this.action = null;
    this.queuedSkills = [];
    this.remoteActions = new Map();
    this.combo = -1;
    this.comboEnd = -1;
  }

  clearPose() {
    this.action = null;
    this.queuedSkills.length = 0;
    this.combo = -1;
    this.comboEnd = -1;
    this.world.player.gojoPose = null;
  }

  clearActions() {
    this.clearPose();
    this.remoteActions.clear();
  }

  get locksMovement() {
    return this.action?.state === 'blackFlash' && this.world.tick - this.action.start <= GOJO_MOVES.blackFlash.hit;
  }

  get busy() {
    return this.action && this.world.tick - this.action.start < GOJO_MOVES[this.action.state].hit + 2;
  }

  normal() {
    if (this.busy || this.queuedSkills.length) return;
    const { world } = this;
    const combo = world.tick > this.comboEnd ? 0 : (this.combo + 1) % GOJO_NORMALS.length;
    this.combo = combo;
    this.comboEnd = world.tick + 42;
    this.start('attack', GOJO_NORMALS[combo], world.player.facingDir, { combo });
  }

  charged() {
    if (this.busy || this.queuedSkills.length) return;
    const { world } = this;
    const p = world.player;
    const vi = world.engine.state.lang === 'vi';
    const wpnId = world.engine.getEquippedWeapon(ITEMS.gojo)?.id ?? null;
    const maximum = wpnId === 'six_eyes' ? 5 : 3;
    if (p.gojoBlackFlashCharges == null) {
      p.gojoBlackFlashCharges = maximum;
    } else if (p.gojoLastWpnId !== wpnId) {
      if (wpnId === 'six_eyes' && p.gojoBlackFlashCd === 0) p.gojoBlackFlashCharges = Math.min(5, p.gojoBlackFlashCharges + 2);
      if (wpnId !== 'six_eyes') p.gojoBlackFlashCharges = Math.min(3, p.gojoBlackFlashCharges);
    }
    p.gojoLastWpnId = wpnId;
    if (p.stamina < 25) {
      world.addFloatingText(p.x, p.y - 24, vi ? 'Hết thể lực!' : 'Out of Stamina!', '#ff9d2e');
      return;
    }
    if (p.gojoBlackFlashCharges <= 0) {
      const remaining = (p.gojoBlackFlashCd / 60).toFixed(1);
      world.addFloatingText(p.x, p.y - 26, vi ? `Hết Hắc Thiểm! (${remaining}s)` : `No Black Flash! (${remaining}s)`, '#9aa6c4');
      return;
    }
    p.stamina -= 25;
    p.staminaRegenDelay = 45;
    p.gojoBlackFlashCharges--;
    if (!p.gojoBlackFlashCharges) p.gojoBlackFlashCd = 600;
    this.start('charged', 'blackFlash', p.facingDir, { maximum, remaining: p.gojoBlackFlashCharges });
  }

  castSkill() {
    const direction = this.world.player.facingDir;
    if (this.busy || this.queuedSkills.length) {
      if (this.queuedSkills.length < 2) this.queuedSkills.push(direction);
      return;
    }
    this.beginCast(direction);
  }

  beginCast(direction) {
    const stage = this.world.player.gojoEStage;
    const scale = this.world.engine.getEquippedWeapon(ITEMS.gojo)?.id === 'six_eyes' ? 1 : 0.62;
    this.start('skillE', GOJO_SHOTS[stage].state, direction, { stage, scale });
  }

  start(type, state, direction, details) {
    const { world } = this;
    const p = world.player;
    const move = GOJO_MOVES[state];
    const action = { state, direction, start: world.tick, duration: move.duration, ...details };
    this.action = action;
    p.gojoPose = action;
    if (type !== 'skillE') p.attackTimer = move.hit + 4;
    world.callbacks.onCoopAction?.(type, {
      charId: 'gojo', mapId: world.currentMapId, x: p.x, y: p.y,
      facingLeft: direction === 'left', facingDir: direction, ...details
    });
  }

  receive(msg) {
    if (!Number.isFinite(msg.x) || !Number.isFinite(msg.y)) return;
    const { world } = this;
    const direction = Object.hasOwn(FACING_AXES, msg.facingDir) ? msg.facingDir : msg.facingLeft ? 'left' : 'right';
    const remote = world.remotePlayers.get(msg.senderId);
    if (msg.action === 'burstQ') {
      this.remoteActions.delete(msg.senderId);
      if (remote) remote.gojoPose = { state: 'burst', direction: 'down', start: world.tick, duration: 26 };
      world.effects.push({ type: 'ring', x: msg.x, y: msg.y - 6, r: 10, maxR: 118, color: '#8ce8ff', life: 28, maxLife: 28 });
      return;
    }
    const combo = Number.isInteger(msg.combo) && msg.combo >= 0 && msg.combo < GOJO_NORMALS.length ? msg.combo : 0;
    const stage = Number.isInteger(msg.stage) && msg.stage >= 0 && msg.stage < GOJO_SHOTS.length ? msg.stage : 0;
    const state = msg.action === 'skillE' ? GOJO_SHOTS[stage].state
      : msg.action === 'charged' ? 'blackFlash' : msg.action === 'attack' ? GOJO_NORMALS[combo] : null;
    if (!state) return;
    const action = {
      state, direction, stage: msg.action === 'skillE' ? stage : undefined, combo,
      scale: msg.scale === 1 ? 1 : 0.62, start: world.tick, duration: GOJO_MOVES[state].duration,
      x: msg.x, y: msg.y, visualOnly: true
    };
    if (remote) remote.gojoPose = action;
    this.remoteActions.set(msg.senderId, action);
  }

  update() {
    const { world, action } = this;
    const p = world.player;
    if (action) {
      const { state, direction } = action;
      const age = world.tick - action.start;
      const move = GOJO_MOVES[state];
      if (state === 'blackFlash' && age > move.hit - 4 && age <= move.hit) this.dash(direction);
      if (age === move.hit) this.release(action, p.x, p.y);
      if (age >= move.duration) {
        this.action = null;
        if (p.gojoPose === action) p.gojoPose = null;
      }
    }
    if (!this.busy && this.queuedSkills.length) this.beginCast(this.queuedSkills.shift());

    for (const [id, remoteAction] of this.remoteActions) {
      if (world.tick - remoteAction.start < GOJO_MOVES[remoteAction.state].hit) continue;
      const remote = world.remotePlayers.get(id);
      if (!remote || remote.charId === 'gojo') this.release(remoteAction, remote?.x ?? remoteAction.x, remote?.y ?? remoteAction.y);
      this.remoteActions.delete(id);
    }
  }

  dash(direction) {
    const { world } = this;
    const p = world.player;
    const axis = !visualOnly ? world.getAimAxis() : getFacingAxis(direction);
    let step = 4.5;
    for (const enemy of world.enemies) {
      if (enemy.respawnTimer !== 0) continue;
      const dx = enemy.x - p.x, dy = enemy.y - p.y;
      const along = dx * axis.x + dy * axis.y;
      if (along >= 0 && Math.abs(dx * axis.y - dy * axis.x) < 9) {
        step = Math.min(step, Math.max(0, along - 9));
      }
    }
    const x = p.x + axis.x * step;
    const y = p.y + axis.y * step;
    const domain = p.infiniteVoidTimer > 0 ? p.infiniteVoidDomain : null;
    if (domain && Math.hypot(x - domain.x, y - domain.y) > domain.r - 6) return;
    if (!world.canStandAt(x, y) || !world.hasClearLine(p.x, p.y, x, y)) return;
    p.x = x;
    p.y = y;
  }

  release(action, x, y) {
    const { world } = this;
    const { state, direction, stage, visualOnly } = action;
    const axis = !visualOnly ? world.getAimAxis() : getFacingAxis(direction);
    const angle = Math.atan2(axis.y, axis.x);
    const offset = getGojoHandOffset(direction, state, GOJO_MOVES[state].hit);
    const fx = x + offset.x, fy = y + offset.y;
    if (stage !== undefined) {
      this.fire(action, x, y, axis, fx, fy);
      return;
    }

    const heavy = state === 'blackFlash';
    const finisher = state === 'palms';
    const color = heavy ? '#ff2e4c' : state === 'cross' ? '#b1a8ff' : '#8de4ff';
    const impact = finisher && !axis.x ? x : fx;
    world.effects.push({ type: heavy ? 'black_flash' : 'gojo_strike', x: impact, y: fy, angle, finisher, color, life: 12, maxLife: 12 });
    world.effects.push({ type: 'ring', x: impact, y: fy, r: 2, maxR: heavy ? 20 : finisher ? 16 : 10, color, life: 10, maxLife: 10 });
    if (visualOnly) return;

    const stats = world.engine.getCharacterStats(ITEMS.gojo);
    const multiplier = world.getFanfareMult();
    if (heavy) {
      world.player.blackFlashDimTimer = 24;
      world.player.shakeTimer = 9;
      const name = world.engine.state.lang === 'vi' ? 'HẮC THIỂM' : 'BLACK FLASH';
      world.addFloatingText(x, y - 30, `⚡ ${name}! (${action.remaining}/${action.maximum})`, color);
      pixelAudio.playTone(190, 0.14, 'sawtooth', 0.08, 0);
      pixelAudio.playTone(580, 0.1, 'square', 0.05, 0.02);
    } else {
      world.spawnElementalBurst(impact, fy, 'electro', finisher ? 8 : 3);
      pixelAudio.playTone(finisher ? 240 : 365 + action.combo * 60, 0.08, 'triangle', 0.06, 0);
    }
    for (const enemy of world.enemies) {
      if (enemy.respawnTimer !== 0) continue;
      const dx = enemy.x - x, dy = enemy.y - y;
      const along = dx * axis.x + dy * axis.y;
      const across = Math.abs(dx * axis.y - dy * axis.x);
      if (along < 0 || along > (heavy ? 42 : 33) || across > (heavy ? 24 : finisher ? 22 : 17)) continue;
      if (!world.hasClearLine(x, y, enemy.x, enemy.y)) continue;
      const crit = heavy || Math.random() * 100 < stats.critRate;
      const base = heavy ? 32000 + stats.em * 28 + Math.floor(Math.random() * 6000)
        : (14500 + Math.floor(Math.random() * 3200)) * (finisher ? 1.3 : 1);
      const damage = Math.round(base * multiplier * (crit ? 1 + stats.critDmg / 100 : 1));
      world.damageEnemy(enemy, damage, 'electro', crit, false, { sourceChar: ITEMS.gojo, sourceStats: stats });
    }
  }

  fire(action, groundX, groundY, axis, x, y) {
    const { world } = this;
    const { stage, scale, visualOnly } = action;
    const shot = GOJO_SHOTS[stage];
    const stats = visualOnly ? null : world.engine.getCharacterStats(ITEMS.gojo);
    const isCrit = stats && Math.random() * 100 < stats.critRate;
    const dmg = stats ? Math.round((shot.damage + stats.em * shot.mastery) * (isCrit ? 1 + stats.critDmg / 100 : 1)) : 0;
    world.effects.push({
      type: shot.type, stage, x, y, groundX, groundY, launchX: groundX, launchY: groundY,
      axis, scale, visualOnly, dmg, isCrit, stats,
      hitSet: new Set(), life: shot.life, maxLife: shot.life
    });
    world.effects.push({ type: 'ring', x, y, r: 2, maxR: (stage === 2 ? 34 : 20) * scale, color: shot.color, life: 12, maxLife: 12 });
    world.spawnElementalBurst(x, y, shot.element, stage === 2 ? 10 : 6);
    if (visualOnly) return;
    world.player.gojoEStage = (stage + 1) % GOJO_SHOTS.length;
    world.player.gojoEWindowTimer = stage === 2 ? 0 : 360;
    world.player.shakeTimer = stage === 2 ? (scale === 1 ? 12 : 7) : 4;
    world.addFloatingText(groundX, groundY - 30, shot.name[world.engine.state.lang === 'vi' ? 0 : 1], shot.color);
    pixelAudio.playTone([520, 680, 196][stage], stage === 2 ? 0.24 : 0.12, stage === 1 ? 'triangle' : 'sawtooth', 0.07, 0);
  }

  advanceProjectile(effect) {
    if (effect.life === effect.maxLife - 1) return;
    const { world } = this;
    const { axis, stage, scale } = effect;
    const shot = GOJO_SHOTS[stage];
    const vx = axis.x * shot.speed, vy = axis.y * shot.speed;
    const nextX = effect.groundX + vx, nextY = effect.groundY + vy;
    if (!world.hasClearLine(effect.groundX, effect.groundY, nextX, nextY)) {
      world.spawnElementalBurst(effect.x, effect.y, shot.element, 5);
      effect.life = 0;
      return;
    }
    effect.groundX = nextX;
    effect.groundY = nextY;
    effect.x += vx;
    effect.y += vy;
    if (effect.life % 3 === 0) world.spawnElementalBurst(effect.x - vx, effect.y - vy, shot.element, 2);
    if (effect.visualOnly) return;
    for (const enemy of world.enemies) {
      if (enemy.respawnTimer !== 0) continue;
      if ((enemy.x - effect.launchX) * axis.x + (enemy.y - effect.launchY) * axis.y < 0) continue;
      const dx = nextX - enemy.x, dy = nextY - enemy.y;
      const dist = Math.hypot(dx, dy);
      if (dist > (stage === 1 ? 46 : shot.radius) * scale || !world.hasClearLine(nextX, nextY, enemy.x, enemy.y)) continue;
      if (stage === 1 && !enemy.isBoss && enemy.kind !== 'boss') {
        const step = Math.min(1, 1.4 / Math.max(1, dist));
        const x = enemy.x + dx * step, y = enemy.y + dy * step;
        if (world.canStandAt(x, y)) {
          enemy.x = x;
          enemy.y = y;
        }
      }
      if (dist > shot.radius * scale || effect.hitSet.has(enemy)) continue;
      effect.hitSet.add(enemy);
      world.damageEnemy(enemy, effect.dmg, shot.element, effect.isCrit, false, { sourceChar: ITEMS.gojo, sourceStats: effect.stats });
      world.effects.push({ type: 'ring', x: enemy.x, y: enemy.y - 6, r: 3, maxR: shot.radius * scale, color: shot.color, life: 12, maxLife: 12 });
    }
  }

  projectileVisualScale(effect) {
    const age = effect.maxLife - effect.life;
    return effect.scale * Math.min(1, 0.29 + age * 0.075);
  }

  drawCharge(ctx, x, y, pose) {
    const shot = GOJO_SHOTS[pose?.stage];
    if (!shot) return;
    const age = this.world.tick - pose.start;
    const { hit } = GOJO_MOVES[pose.state];
    if (age < 1 || age >= hit) return;
    const offset = getGojoHandOffset(pose.direction, pose.state, age);
    const progress = age / hit;
    const scale = pose.scale * (1.5 + progress * 4);
    ctx.save();
    ctx.translate(Math.round(x + offset.x), Math.round(y + offset.y));
    if (pose.stage === 2) {
      const distance = (1 - progress) * 7;
      const dx = Math.round(Math.cos(age * 0.58) * distance);
      const dy = Math.round(Math.sin(age * 0.58) * distance);
      pixelRect(ctx, GOJO_SHOTS[0].color, dx - 1, dy - 1, 3, 3);
      pixelRect(ctx, GOJO_SHOTS[1].color, -dx - 1, -dy - 1, 3, 3);
    }
    const size = Math.round(scale);
    pixelShape(ctx, shot.color, [0,-size,size,0,0,size,-size,0]);
    pixelRect(ctx, shot.core, -1, -1, 2, 2);
    ctx.restore();
  }
}
