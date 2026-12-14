const BROLY_TIMING = {
  superDuration: 14 * 60,
  reveal: 8,
  stamina: 25
};
const BROLY_GREEN = '#94fa52';
const BROLY_GLOW = '#e8ffc0';
const BROLY_COMBO = ['brolyStraight', 'brolyHook', 'brolyHammer'];
const BROLY_MOVES = {
  brolyStraight: { impact: 5, duration: 13, range: 26, width: 12, power: 1 },
  brolyHook: { impact: 7, duration: 15, range: 29, width: 18, power: 1.13 },
  brolyHammer: { impact: 9, duration: 19, range: 34, width: 19, power: 1.32 },
  brolyBodyBlow: { windup: 6, impact: 12, duration: 23, travel: 20, range: 24, width: 11, stop: 15 },
  brolyKiRush: { windup: 8, impact: 17, duration: 30, travel: 42, range: 24, width: 16, stop: 13 },
  brolyOrb: { impact: 8, duration: 18, holdUntil: 12 },
  brolyBeam: { impact: 11, duration: 42, holdUntil: 36 }
};
const BROLY_BEAM_PULSES = [4, 12, 20];
const BROLY_BEAM_RANGE = 148;
const BROLY_SPRITE_SIZE = { base: { w: 28, h: 42 }, super: { w: 31, h: 46 } };

class BrolyCombat {
  constructor(world) {
    this.world = world;
    this.superStart = 0;
    this.superEnd = 0;
    this.combo = 0;
    this.comboEnd = -1;
    this.pose = null;
    this.effects = [];
    this.cannon = null;
    this.rush = null;
  }

  get superTimer() { return Math.max(0, this.superEnd - this.world.tick); }
  get showSuper() {
    return this.superEnd > 0 && this.world.tick >= this.superStart + BROLY_TIMING.reveal &&
      (this.superTimer > 0 || (this.pose?.superMode === true && this.world.tick < this.pose.start + this.pose.duration));
  }
  get transforming() { return this.superTimer > 0 && !this.showSuper; }
  get locksMovement() { return !!(this.cannon || this.rush); }

  clearPose() {
    this.superEnd = 0;
    this.combo = 0;
    this.comboEnd = -1;
    this.pose = null;
    const cast = this.cannon || this.rush;
    if (cast) {
      const index = this.effects.indexOf(cast);
      if (index >= 0) this.effects.splice(index, 1);
      this.cannon = null;
      this.rush = null;
    }
    this.cancelWindup();
  }

  clearActions() {
    const changedForm = this.showSuper;
    this.clearPose();
    this.effects.length = 0;
    if (changedForm) this.world.callbacks.onPartyUpdate?.();
  }

  profile() {
    return {
      stats: this.world.engine.getCharacterStats(ITEMS.broly),
      fanfare: this.world.getFanfareMult()
    };
  }

  setPose(state, duration, superMode) {
    this.pose = { state, duration, superMode, direction: this.world.player.facingDir, start: this.world.tick };
  }

  addEffect(type, x, y, direction, duration, data = {}) {
    const effect = { type, x, y, direction, axis: data.profile ? this.world.getAimAxis() : getFacingAxis(direction), duration, age: 0, ...data };
    this.effects.push(effect);
    return effect;
  }

  send(action, data = {}) {
    const { player, callbacks, currentMapId } = this.world;
    callbacks.onCoopAction?.(action, {
      charId: 'broly', mapId: currentMapId, x: player.x, y: player.y,
      facingDir: player.facingDir, superMode: this.showSuper, ...data
    });
  }

  validTarget(enemy) {
    return enemy.respawnTimer === 0 && enemy.hp > 0 &&
      (enemy.kind !== 'boss' || this.world.isInBossZone(enemy));
  }

  hit(enemy, amount, element, profile, burst = false) {
    const { stats, fanfare } = profile;
    const crit = Math.random() * 100 < stats.critRate;
    const multiplier = crit ? 1 + stats.critDmg / 100 : 1;
    this.world.damageEnemy(enemy, Math.round(amount * fanfare * multiplier), element, crit, false, {
      sourceChar: ITEMS.broly, sourceStats: stats, isBurstDmg: burst
    });
  }

  damageArea(effect, range, amount, element, width = 0, burst = false) {
    if (!effect.profile) return 0;
    let hits = 0;
    for (const enemy of this.world.enemies) {
      if (!this.validTarget(enemy) || Math.hypot(enemy.x - effect.x, enemy.y - effect.y) > range) continue;
      const dx = enemy.x - effect.x;
      const dy = enemy.y - effect.y;
      if (width && (dx * effect.axis.x + dy * effect.axis.y < -4 ||
        Math.abs(dx * effect.axis.y - dy * effect.axis.x) > width)) continue;
      if (!this.world.hasClearLine(effect.x, effect.y, enemy.x, enemy.y)) continue;
      this.hit(enemy, amount, element, effect.profile, burst);
      hits++;
    }
    return hits;
  }

  normal() {
    if (this.transforming || this.locksMovement) return;
    const { player: p, tick } = this.world;
    if (tick > this.comboEnd) this.combo = 0;
    const combo = this.combo;
    this.combo = (combo + 1) % 3;
    this.comboEnd = tick + 44;
    const superMode = this.superTimer > 0;
    const state = BROLY_COMBO[combo];
    const move = BROLY_MOVES[state];
    p.attackTimer = move.duration;
    this.setPose(state, move.duration, superMode);
    this.addEffect('strike', p.x, p.y, p.facingDir, move.duration, { move, combo, superMode, profile: this.profile() });
    this.send('attack', { combo });
  }

  charged() {
    if (this.transforming || this.locksMovement) return;
    const { player: p, engine } = this.world;
    if (p.stamina < BROLY_TIMING.stamina) {
      this.world.addFloatingText(p.x, p.y - 36, engine.state.lang === 'vi' ? 'Hết thể lực!' : 'Out of Stamina!', '#ff9d2e');
      return;
    }
    p.stamina -= BROLY_TIMING.stamina;
    p.staminaRegenDelay = 45;
    const superMode = this.superTimer > 0;
    const state = superMode ? 'brolyKiRush' : 'brolyBodyBlow';
    const move = BROLY_MOVES[state];
    p.attackTimer = move.duration;
    this.comboEnd = -1;
    this.setPose(state, move.duration, superMode);
    this.rush = this.addEffect('rush', p.x, p.y, p.facingDir, move.duration,
      { state, move, superMode, profile: this.profile() });
    pixelAudio.playTone(superMode ? 110 : 165, 0.11, 'triangle', 0.065, 0);
    this.send('charged');
  }

  castSkill() {
    if (this.transforming || this.locksMovement) return;
    const { player: p } = this.world;
    const superMode = this.superTimer > 0;
    const state = superMode ? 'brolyBeam' : 'brolyOrb';
    const move = BROLY_MOVES[state];
    this.cancelWindup();
    this.comboEnd = -1;
    p.attackTimer = move.duration;
    this.setPose(state, move.duration, superMode);
    this.cannon = this.addEffect('cannon', p.x, p.y, p.facingDir, move.duration,
      { state, move, superMode, profile: this.profile() });
    pixelAudio.playTone(205, 0.15, 'triangle', 0.065, 0);
    pixelAudio.playTone(superMode ? 455 : 345, 0.12, 'sine', 0.055, 0.055);
    this.send('skillE');
  }

  castBurst() {
    if (this.transforming || this.locksMovement) return false;
    const { player: p, tick, engine } = this.world;
    this.cancelWindup();
    if (!this.showSuper) this.superStart = tick;
    this.superEnd = tick + BROLY_TIMING.superDuration;
    this.comboEnd = -1;
    p.attackTimer = Math.max(p.attackTimer, 26);
    this.setPose('burst', 28, true);
    this.addEffect('transform', p.x, p.y, p.facingDir, 31, { superMode: true, profile: this.profile() });
    this.world.addFloatingText(p.x, p.y - 38,
      engine.state.lang === 'vi' ? 'SIÊU XAYDA HUYỀN THOẠI!' : 'LEGENDARY SUPER SAIYAN!', BROLY_GREEN);
    [125, 250, 380, 520].forEach((tone, i) => pixelAudio.playTone(tone, 0.18, 'triangle', 0.065, i * 0.055));
    this.send('burstQ');
    return true;
  }

  receive(msg) {
    const { mapW, mapH, tick, remotePlayers } = this.world;
    if (!Number.isFinite(msg.x) || !Number.isFinite(msg.y) || msg.x < 0 || msg.y < 0 || msg.x >= mapW || msg.y >= mapH) return;
    const direction = Object.hasOwn(FACING_AXES, msg.facingDir) ? msg.facingDir : 'down';
    const remote = remotePlayers.get(msg.senderId);
    const superMode = typeof msg.superMode === 'boolean' ? msg.superMode : !!remote?.brolySuper;
    const combo = Math.max(0, Math.min(2, Math.floor(Number(msg.combo) || 0)));
    const actions = {
      attack: ['strike', BROLY_COMBO[combo]],
      charged: ['rush', superMode ? 'brolyKiRush' : 'brolyBodyBlow'],
      skillE: ['cannon', superMode ? 'brolyBeam' : 'brolyOrb'],
      burstQ: ['transform', 'burst']
    };
    if (!Object.hasOwn(actions, msg.action)) return;
    const [type, state] = actions[msg.action];
    const move = BROLY_MOVES[state];
    const duration = move?.duration ?? 28;
    this.addEffect(type, msg.x, msg.y, direction, type === 'transform' ? 31 : duration,
      { state, move, superMode, combo });
    if (!remote) return;
    if (type === 'transform' && !superMode) remote.brolyRevealAt = tick + BROLY_TIMING.reveal;
    remote.brolyPose = { state, start: tick, duration, direction };
  }

  update() {
    const { tick, player: p, callbacks } = this.world;
    if (this.superEnd && tick === this.superStart + BROLY_TIMING.reveal) callbacks.onPartyUpdate?.();
    if (this.superEnd && tick >= this.superEnd && !this.showSuper) {
      this.superEnd = 0;
      this.comboEnd = -1;
      this.addEffect('release', p.x, p.y, p.facingDir, 18);
      callbacks.onPartyUpdate?.();
    }
    for (let i = this.effects.length - 1; i >= 0; i--) {
      const effect = this.effects[i];
      effect.age++;
      if (effect.type === 'strike') {
        this.advanceMelee(effect);
      } else if (effect.type === 'rush') {
        this.advanceRush(effect);
      } else if (effect.type === 'transform' && effect.age === BROLY_TIMING.reveal && effect.profile) {
        this.damageArea(effect, 46, 23000 + 8 * effect.profile.stats.atk, 'geo', 0, true);
        p.shakeTimer = Math.max(p.shakeTimer, 12);
        pixelAudio.playTone(88, 0.24, 'triangle', 0.09, 0);
      } else if (effect.type === 'cannon' && effect.age >= effect.move.impact) {
        this.advanceCannon(effect);
      } else if (effect.type === 'orb') {
        this.advanceOrb(effect);
      }
      if (effect.age >= effect.duration) {
        if (this.cannon === effect) this.cannon = null;
        if (this.rush === effect) this.rush = null;
        this.effects.splice(i, 1);
      }
    }
  }

  cancelWindup() {
    for (let i = this.effects.length - 1; i >= 0; i--) {
      const effect = this.effects[i];
      const impact = effect.type === 'transform' ? BROLY_TIMING.reveal
        : effect.type === 'strike' ? effect.move.impact : 0;
      if (effect.profile && effect.age < impact) {
        this.effects.splice(i, 1);
      }
    }
  }

  advanceMelee(effect) {
    const { age, move, profile, superMode, combo } = effect;
    if (!profile || age > move.impact) return;
    const { player } = this.world;
    effect.x = player.x;
    effect.y = player.y;
    if (age !== move.impact) return;

    const range = move.range + (superMode ? 8 : 0);
    const width = move.width + (superMode ? 5 : 0);
    const damage = (7500 + 5 * profile.stats.atk) * move.power * (superMode ? 1.4 : 1);
    const hits = this.damageArea(effect, range, damage, superMode ? 'geo' : 'phys', width);
    const heavy = combo === 2;
    if (hits) {
      player.shakeTimer = Math.max(player.shakeTimer, heavy ? (superMode ? 12 : 8) : (superMode ? 5 : 3));
      pixelAudio.playTone(heavy ? 86 : 140 - combo * 15, heavy ? 0.16 : 0.085, 'triangle', 0.09, 0);
    }
    pixelAudio.playTone(heavy ? 180 : 315 - combo * 25, 0.07, 'sawtooth', 0.04, 0);
  }

  advanceRush(effect) {
    const { age, move, axis, direction, state, superMode, profile } = effect;
    if (age <= move.windup || age > move.impact) return;
    const { player } = this.world;
    if (!effect.braking) {
      const pace = move.travel / (move.impact - move.windup);
      const ahead = this.rushTarget(effect, move.stop + pace, move.width);
      const distance = ahead ? (ahead.x - effect.x) * axis.x + (ahead.y - effect.y) * axis.y : Infinity;
      const step = Math.min(pace, Math.max(0, distance - move.stop));
      const x = effect.x + axis.x * step;
      const y = effect.y + axis.y * step;
      const domain = profile && player.infiniteVoidTimer > 0 ? player.infiniteVoidDomain : null;
      if (!this.world.canStandAt(x, y) || !this.world.hasClearLine(effect.x, effect.y, x, y) ||
        (domain && Math.hypot(x - domain.x, y - domain.y) > domain.r - 6)) {
        effect.braking = true;
        effect.blocked = true;
      } else {
        if (step > 0 && (age - move.windup) % 2 === 1) {
          this.addEffect('rushTrail', effect.x, effect.y, direction, 9, { superMode });
        }
        Object.assign(effect, { x, y, braking: step < pace });
        if (profile) Object.assign(player, { x, y });
      }
    }
    if (age !== move.impact) return;

    const target = this.rushTarget(effect, move.range, move.width);
    const hand = getBrolyHandOffset(direction, state, age, superMode);
    const x = target?.x ?? effect.x + (effect.blocked ? 0 : hand.x);
    const y = target ? target.y - 10 : effect.y + (effect.blocked ? -7 : hand.y);
    this.addEffect('rushImpact', x, y, direction, superMode ? 18 : 12, { connected: !!target, superMode });
    if (!profile) return;
    pixelAudio.playTone(target ? 95 : 180, 0.12, 'triangle', 0.075, 0);
    if (!target) return;

    const amount = (16500 + 7 * profile.stats.atk) * (superMode ? 1.5 : 1);
    this.hit(target, amount, superMode ? 'geo' : 'phys', profile);
    player.shakeTimer = Math.max(player.shakeTimer, superMode ? 13 : 8);
    if (!superMode) return;
    pixelAudio.playTone(155, 0.18, 'sawtooth', 0.06, 0);
    for (const enemy of this.world.enemies) {
      const dx = enemy.x - target.x;
      const dy = enemy.y - target.y;
      if (enemy === target || !this.validTarget(enemy) || Math.hypot(dx, dy) > 32 ||
        dx * axis.x + dy * axis.y < -2 || !this.world.hasClearLine(effect.x, effect.y, enemy.x, enemy.y) ||
        !this.world.hasClearLine(target.x, target.y, enemy.x, enemy.y)) continue;
      this.hit(enemy, amount * 0.56, 'geo', profile);
    }
  }

  rushTarget({ x, y, axis }, range, width) {
    let target = null;
    let nearest = Infinity;
    for (const enemy of this.world.enemies) {
      const dx = enemy.x - x;
      const dy = enemy.y - y;
      const front = dx * axis.x + dy * axis.y;
      const side = Math.abs(dx * axis.y - dy * axis.x);
      const distance = Math.hypot(dx, dy);
      if (front < 0 || front > range || side > width || distance >= nearest || !this.validTarget(enemy) ||
        !this.world.hasClearLine(x, y, enemy.x, enemy.y)) continue;
      target = enemy;
      nearest = distance;
    }
    return target;
  }

  advanceCannon(effect) {
    const { x, y, axis, age, move, state, superMode, profile, direction } = effect;
    const flight = age - move.impact;
    if (flight === 0) {
      const distance = this.lineReach(x, y, axis, superMode ? BROLY_BEAM_RANGE : 11);
      effect.length = distance;
      if (!superMode) {
        const palm = getBrolyHandOffset(direction, state, age, false);
        const clearance = 5;
        this.addEffect('orb', x + axis.x * distance, y + axis.y * distance, direction, 30,
          { profile, offsetX: palm.x + axis.x * (clearance - distance), offsetY: palm.y + axis.y * (clearance - distance) });
      }
      if (profile) {
        this.world.player.shakeTimer = Math.max(this.world.player.shakeTimer, superMode ? 9 : 4);
        pixelAudio.playTone(superMode ? 103 : 225, superMode ? 0.29 : 0.11, 'sawtooth', 0.08, 0);
        pixelAudio.playTone(superMode ? 295 : 585, 0.13, 'triangle', 0.06, 0);
      }
    }
    if (!superMode || !profile || !BROLY_BEAM_PULSES.includes(flight)) return;
    const { atk, em } = profile.stats;
    for (const enemy of this.world.enemies) {
      if (!this.validTarget(enemy)) continue;
      const dx = enemy.x - x, dy = enemy.y - y;
      const reach = dx * axis.x + dy * axis.y;
      const side = dx * axis.y - dy * axis.x;
      if (reach < 0 || reach > effect.length || Math.abs(side) > Math.min(16, 7 + reach * 0.34) ||
        !this.world.hasClearLine(x, y, enemy.x, enemy.y)) continue;
      this.hit(enemy, (23000 + 8 * atk + 14 * em) * 0.52, 'geo', profile);
      this.addEffect('beamImpact', enemy.x, enemy.y - 10, direction, 10);
      this.world.player.shakeTimer = Math.max(this.world.player.shakeTimer, 4);
    }
  }

  lineReach(x, y, axis, range) {
    let distance = 0;
    while (distance < range) {
      const next = Math.min(range, distance + 4);
      if (this.world.isSolidAtPixel(x + axis.x * next, y + axis.y * next)) break;
      distance = next;
    }
    return distance;
  }

  advanceOrb(effect) {
    const { axis, profile, offsetX, offsetY } = effect;
    const x = effect.x + axis.x * 4.65, y = effect.y + axis.y * 4.65;
    const wall = !this.world.hasClearLine(effect.x, effect.y, x, y);
    if (!wall) {
      effect.x = x;
      effect.y = y;
    }
    const contact = !wall && this.world.enemies.some(enemy => this.validTarget(enemy) &&
      Math.hypot(enemy.x - x, enemy.y - y) <= 12 && this.world.hasClearLine(x, y, enemy.x, enemy.y));
    if (!wall && !contact && effect.age < effect.duration) return;

    effect.age = effect.duration;
    this.addEffect('impact', effect.x + offsetX, effect.y + offsetY, effect.direction, 17);
    if (wall || !effect.profile) return;
    const { atk, em } = profile.stats;
    this.damageArea(effect, 21, 23000 + 8 * atk + 14 * em, 'geo');
    pixelAudio.playTone(117, 0.13, 'triangle', 0.075, 0);
  }

  drawAura(ctx, x, y, intensity = 1) {
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    const t = this.world.tick;
    const flicker = Math.sin(t * 0.27);
    ctx.globalAlpha = intensity * (0.58 + flicker * 0.12);
    pixelShape(ctx, 'rgba(65,179,25,0.38)', [-19,1,-22,-12,-15,-24,-13,-42,-5,-35,0,-50,7,-38,14,-46,17,-25,23,-14,20,1,12,6,-12,6]);
    pixelShape(ctx, 'rgba(148,248,48,0.45)', [-14,1,-18,-9,-13,-20,-10,-34,-5,-27,0,-42,6,-32,11,-35,13,-20,18,-10,14,1,9,4,-9,4]);
    ctx.strokeStyle = BROLY_GREEN;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.ellipse(0, 0, 15 + Math.abs(flicker) * 2, 6, 0, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 6; i++) {
      const height = (t * 0.9 + i * 8) % 49;
      const sx = Math.round(Math.cos(i * 2.1 + height * 0.13) * (13 + height * 0.15));
      pixelRect(ctx, i % 2 ? BROLY_GLOW : BROLY_GREEN, sx, -Math.round(height), 2, 2 + i % 2);
    }
    ctx.restore();
  }

  draw(ctx) {
    for (const effect of this.effects) {
      const { type, x, y, age, axis } = effect;
      ctx.save();
      ctx.translate(Math.round(x), Math.round(y));
      if (type === 'strike') this.drawStrike(ctx, effect);
      else if (type === 'rush') this.drawRush(ctx, effect);
      else if (type === 'rushImpact') this.drawRushImpact(ctx, effect);
      else if (type === 'rushTrail') {
        ctx.rotate(Math.atan2(axis.y, axis.x));
        ctx.globalAlpha = (1 - age / effect.duration) * 0.72;
        const color = effect.superMode ? '#a9f56c' : '#e8bc8d';
        pixelShape(ctx, color, [-18,2,-9,-3,3,-2,8,-1,1,1,-8,4]);
        pixelRect(ctx, color, -14 - age, -5, 7, 1.5);
        if (effect.superMode) pixelShape(ctx, '#e6ffbb', [-15,8,-7,4,4,4,-1,6]);
      } else if (type === 'cannon') this.drawCannon(ctx, effect);
      else if (type === 'orb') {
        ctx.translate(effect.offsetX, effect.offsetY);
        ctx.rotate(Math.atan2(axis.y, axis.x));
        const tail = Math.min(24, 5 + age * 4.65);
        pixelShape(ctx, 'rgba(80,210,49,0.58)', [-tail,0,-tail*.62,-3,-4,-4,2,-4,2,4,-4,5,-tail*.68,3]);
        pixelShape(ctx, '#c6fc80', [-tail*.67,0,-5,-2,1,-2,1,2,-5,2]);
        this.drawKiCore(ctx, 6.5 + Math.sin(age * 0.48) * 0.55);
      } else if (type === 'transform' || type === 'release') {
        this.drawTransform(ctx, effect);
      } else if (type === 'beamImpact') {
        ctx.globalAlpha = 1 - age / effect.duration;
        ctx.rotate(Math.atan2(axis.y, axis.x));
        pixelShape(ctx, BROLY_GLOW, [-7,0,-2,-2,6,-8,3,-2,11,0,3,2,7,7,-2,2]);
        this.drawSparks(ctx, 7 + age * 1.15, age, 5, BROLY_GREEN);
      } else if (type === 'impact') {
        ctx.globalAlpha = 1 - age / effect.duration;
        const radius = 5 + age * 1.75;
        if (age < 7) this.drawKiCore(ctx, 10 - age * 0.9);
        this.drawRing(ctx, radius, age * 0.2, BROLY_GREEN, 1.6);
        this.drawSparks(ctx, radius, age, 8, BROLY_GREEN);
      }
      ctx.restore();
    }
  }

  drawStrike(ctx, effect) {
    const { age, move, combo, superMode, axis, direction } = effect;
    const t = age - move.impact;
    if (t < -1) return;
    const size = superMode ? 1.26 : 1;
    const hand = getBrolyHandOffset(direction, BROLY_COMBO[combo], Math.min(age, move.impact), superMode);
    const reach = 4 + Math.max(0, t) * 0.8;
    const tint = superMode ? BROLY_GREEN : '#e9a56d';
    const core = superMode ? BROLY_GLOW : '#fff0d2';
    ctx.translate(hand.x + axis.x * reach, hand.y + axis.y * reach);
    ctx.rotate(Math.atan2(axis.y, axis.x));
    ctx.scale(size, size);
    ctx.globalAlpha = 1 - Math.max(0, t) / (effect.duration - move.impact);
    if (combo === 0) {
      pixelShape(ctx, tint, [-5,2,0,-4,7,-4,14,0,6,5,0,4]);
      pixelShape(ctx, core, [0,0,6,-2,12,0,6,2]);
    } else {
      ctx.save();
      ctx.rotate(combo === 1 ? -0.39 + t * 0.055 : 0.38 - t * 0.055);
      ctx.strokeStyle = tint;
      ctx.lineWidth = combo === 2 ? 4 : 2.8;
      ctx.beginPath();
      ctx.ellipse(0, 0, 17, combo === 2 ? 11 : 9, 0, -1.55, 1.22);
      ctx.stroke();
      ctx.strokeStyle = core;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(1, 0, 15, combo === 2 ? 9 : 7, 0, -1.07, 0.91);
      ctx.stroke();
      ctx.restore();
    }
    if (t >= 0) {
      ctx.translate(10, 0);
      this.drawSparks(ctx, 4 + t * 1.3, t, combo === 2 ? 8 : 5, tint);
      if (t <= 3) pixelShape(ctx, core, [-6,0,-2,-2,0,-7,2,-2,7,0,2,2,0,6,-2,2]);
    }
  }

  drawRush(ctx, { age, move, axis, superMode, blocked }) {
    if (age <= move.windup) {
      const progress = age / move.windup;
      ctx.globalAlpha = 0.35 + 0.4 * progress;
      this.drawRing(ctx, 13 - 4 * progress, 0, superMode ? BROLY_GREEN : '#e8bc8d', 1);
      return;
    }
    if (!superMode || blocked || age > move.impact + 2) return;
    ctx.translate(axis.x * 7, -15 + axis.y * 7);
    ctx.rotate(Math.atan2(axis.y, axis.x));
    ctx.globalAlpha = 0.72;
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = BROLY_GREEN;
    ctx.beginPath();
    ctx.ellipse(0, 0, 16 + Math.sin(age * 0.65) * 1.5, 13, 0, -1.5, 1.38);
    ctx.stroke();
    ctx.lineWidth = 1;
    ctx.strokeStyle = BROLY_GLOW;
    ctx.beginPath();
    ctx.ellipse(0, 0, 15, 11, 0, -1.02, 1.1);
    ctx.stroke();
    pixelShape(ctx, '#befb85', [-18,-10,-7,-15,4,-13,-9,-12]);
    pixelShape(ctx, '#95e54c', [-17,11,-5,13,6,10,-5,16]);
  }

  drawRushImpact(ctx, { age, duration, axis, connected, superMode }) {
    ctx.rotate(Math.atan2(axis.y, axis.x));
    ctx.globalAlpha = 1 - age / duration;
    const color = superMode ? BROLY_GREEN : '#e9aa70';
    if (!connected) {
      pixelShape(ctx, color, [-4,-3,5,-4,11,0,5,4,-4,3,2,0]);
      return;
    }
    if (age < 6) {
      pixelShape(ctx, color, [-9,0,-2,-4,8,-9,6,-3,17,0,6,4,8,9,-2,5]);
      pixelShape(ctx, superMode ? BROLY_GLOW : '#fff3d5', [-5,0,0,-2,6,-6,4,-2,11,0,2,3,0,6,-2,2]);
    }
    if (superMode) {
      const radius = Math.min(32, 7 + age * 2.1);
      ctx.strokeStyle = color;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(0, 0, radius, radius * 0.72, 0, -1.48, 1.48);
      ctx.stroke();
      ctx.strokeStyle = BROLY_GLOW;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(0, 0, radius * 0.78, radius * 0.55, 0, -1.25, 1.25);
      ctx.stroke();
    }
    this.drawSparks(ctx, 5 + age * (superMode ? 1.8 : 1.15), age, superMode ? 9 : 6, color);
  }

  drawCannon(ctx, effect) {
    const { direction, axis, superMode, state, age, move } = effect;
    const palm = getBrolyHandOffset(direction, state, age, superMode);
    const t = age - move.impact;
    ctx.translate(palm.x, palm.y);
    ctx.rotate(Math.atan2(axis.y, axis.x));
    if (t < 0) {
      const progress = age / move.impact;
      ctx.translate(2, 0);
      this.drawSparks(ctx, 12 - progress * 6, -age, superMode ? 8 : 5, BROLY_GREEN);
      this.drawKiCore(ctx, 0.9 + progress * (superMode ? 4.5 : 3.4));
      return;
    }
    if (!superMode) {
      if (t > 4) return;
      ctx.globalAlpha = 1 - t / 5;
      pixelShape(ctx, BROLY_GREEN, [-1,0,2,-3,6,-2,9,0,6,2,2,3]);
      this.drawKiCore(ctx, 2.8 - t * 0.33);
      return;
    }
    if (age >= move.holdUntil + 1) return;
    const thickness = Math.min(1, (t + 1) / 4, (move.holdUntil + 1 - age) / 7);
    const size = (15 + Math.sin(t * 1.9)) * thickness;
    // Wall collision uses the ground plane. The beam is drawn at arm height.
    const projectedPalm = palm.x * axis.x + (palm.y + 16) * axis.y;
    const length = Math.max(0, effect.length - projectedPalm) * Math.min(1, (t + 1) * 0.3);
    if (length < 3) {
      this.drawKiCore(ctx, 1.6 + size * 0.16);
      return;
    }
    ctx.globalAlpha = 0.62;
    const crest = length * (0.38 + Math.sin(t * 0.87) * 0.07);
    pixelShape(ctx, '#58c333', [0,0,6,-size*.28,length*.17,-size*.79,crest,-size*1.26,length*.56,-size*.99,
      length*.81,-size*1.18,length,0,length*.92,size*.76,length*.71,size*1.2,length*.47,size*.96,
      length*.24,size*1.18,6,size*.28]);
    ctx.globalAlpha = 0.93;
    pixelShape(ctx, '#469d28', [0,0,3,-size*.22,length*.25,-size,length*.68,-size*.9,length-4,-size*.86,length,0,
      length-5,size*.92,length*.61,size,length*.26,size*.92,3,size*.22]);
    pixelShape(ctx, '#91f34c', [0,0,4,-size*.31,length*.21,-size*.71,length*.57,-size*.73,length-3,-size*.62,
      length,0,length-6,size*.62,length*.57,size*.74,length*.22,size*.64,4,size*.3]);
    pixelShape(ctx, '#ebffbd', [0,-1,length*.21,-size*.22,length*.59,-size*.45,length-4,-size*.27,length,0,
      length*.67,size*.35,length*.32,size*.28,0,1]);
    for (let i = 0; i < 5; i++) {
      const dx = ((t * 0.13 + i * 0.22) % 1) * length;
      const dy = size * (i % 2 ? -0.32 : 0.3);
      const tail = Math.max(0, dx - length * 0.2);
      pixelShape(ctx, i % 2 ? '#deff9e' : '#f8ffd3', [tail,dy,dx,dy-1,dx,dy+1.5]);
    }
    for (let i = 0; i < 14; i++) {
      const f = ((t * 9 + i * 21) % 149) / 149;
      const dx = Math.round(length * f);
      const dy = Math.round(size * (i % 2 ? 1 : -1) * (0.45 + (i % 4) * 0.23));
      pixelRect(ctx, i % 3 ? '#b9fb73' : '#f6ffd7', dx, dy, Math.min(3 + i % 3, length - dx + 1), 1.4);
    }
    this.drawKiCore(ctx, 1.6 + size * 0.15);
    if (t < 8) {
      ctx.globalAlpha = 0.9 * (1 - t / 8);
      this.drawSparks(ctx, 8 + t * 1.2, t, 7, BROLY_GLOW);
    }
  }

  drawKiCore(ctx, r, color = BROLY_GREEN) {
    pixelShape(ctx, color, [-r,0,-r*.68,-r*.67,0,-r,r*.69,-r*.68,r,0,r*.74,r*.65,0,r,-r*.69,r*.67]);
    pixelShape(ctx, '#f1ffcb', [-r*.48,-1,0,-r*.58,r*.61,0,0,r*.47]);
  }

  drawRing(ctx, radius, y, color, width) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.ellipse(0, y, radius, radius * 0.51, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  drawSparks(ctx, radius, age, count, color) {
    for (let i = 0; i < count; i++) {
      const angle = i * Math.PI * 2 / count + age * 0.08;
      pixelRect(ctx, i % 3 ? color : BROLY_GLOW, Math.round(Math.cos(angle) * radius),
        Math.round(Math.sin(angle) * radius * 0.69), 2 + i % 2, 1 + i % 3);
    }
  }

  drawTransform(ctx, effect) {
    const { age, duration, type } = effect;
    const t = age - BROLY_TIMING.reveal;
    const fade = 1 - age / duration;
    if (type === 'release') {
      ctx.globalAlpha = fade;
      this.drawRing(ctx, 12 + age * 0.85, 0, BROLY_GREEN, 1.4);
      this.drawSparks(ctx, 13 + age, age, 6, BROLY_GREEN);
      return;
    }
    ctx.globalAlpha = fade;
    this.drawAura(ctx, 0, 0, t < 0 ? 0.55 + age * 0.08 : fade);
    if (t < 0) {
      this.drawRing(ctx, 28 - age * 1.8, 0, BROLY_GLOW, 1.8);
      this.drawSparks(ctx, 28 - age * 1.8, -age, 8, BROLY_GREEN);
      return;
    }
    const radius = 20 + t * 2.15;
    this.drawRing(ctx, radius, 0, BROLY_GREEN, 2.4);
    this.drawRing(ctx, radius * 0.74, -5, BROLY_GLOW, 1.3);
    this.drawSparks(ctx, radius, t, 11, BROLY_GREEN);
    if (t < 10) {
      pixelShape(ctx, 'rgba(189,255,104,0.28)', [-19,2,-24,-11,-15,-29,-13,-46,-8,-32,1,-55,7,-32,16,-49,17,-29,24,-13,18,3]);
    }
  }
}
