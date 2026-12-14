const EMILIA_FIELD_RADIUS = 65;
const EMILIA_FIELD_DURATION = 4 * 60;
const EMILIA_GUARD_DURATION = 5 * 60;
const EMILIA_HAMMER_REACH = 24;
const EMILIA_PALE = '#e8faff';
const EMILIA_ICE = '#9cdeff';
const EMILIA_VIOLET = '#b29bf6';
const EMILIA_SPRITE_SIZE = { w: 24, h: 36 };
const EMILIA_POSE_TIMINGS = {
  emiliaFlick: { release: 5, duration: 13 },
  emiliaSweep: { release: 6, duration: 14 },
  emiliaLance: { release: 8, duration: 17 },
  emiliaHammer: { release: 12, duration: 23 },
  emiliaWard: { release: 5, duration: 17 },
  emiliaCircle: { release: 12, duration: 25 }
};
const EMILIA_MOVES = {
  attack: ['emiliaFlick', 'emiliaSweep', 'emiliaLance'],
  charged: ['emiliaHammer'],
  skillE: ['emiliaWard'],
  burstQ: ['emiliaCircle']
};

class EmiliaCombat {
  constructor(world) {
    this.world = world;
    this.effects = [];
    this.clearActions();
  }

  get guarding() { return this.guardHp > 0 && this.world.tick < this.guardEnd; }
  get gardenTimer() { return this.garden ? this.garden.duration - this.garden.age : 0; }

  clearPose() {
    this.cancelPreparation();
    this.pose = null;
    this.combo = 0;
    this.comboEnd = -1;
  }

  clearActions() {
    this.clearPose();
    this.guardHp = 0;
    this.guardEnd = 0;
    this.garden = null;
    this.effects.length = 0;
  }

  spawn(action, x, y, direction, combo, profile = null) {
    const state = EMILIA_MOVES[action][action === 'attack' ? combo : 0];
    const timing = EMILIA_POSE_TIMINGS[state];
    const type = action === 'attack' ? 'prepare' : action === 'charged' ? 'hammer' : action === 'skillE' ? 'guard' : 'garden';
    const pose = { state, direction, start: this.world.tick, duration: timing.duration };
    const effect = { type, state, x, y, direction, axis: profile ? this.world.getAimAxis() : getFacingAxis(direction), age: 0, combo, profile,
      release: timing.release, placedAt: this.world.tick, duration: type === 'garden' ? EMILIA_FIELD_DURATION : timing.duration };
    this.effects.push(effect);
    return { pose, effect };
  }

  cast(action, combo = 0) {
    const { player: p, engine, callbacks, currentMapId } = this.world;
    this.cancelPreparation();
    const profile = { stats: engine.getCharacterStats(ITEMS.emilia), fanfare: this.world.getFanfareMult() };
    const { pose, effect } = this.spawn(action, p.x, p.y, p.facingDir, combo, profile);
    this.pose = pose;
    p.attackTimer = Math.max(p.attackTimer, pose.duration);
    callbacks.onCoopAction?.(action, {
      charId: 'emilia', mapId: currentMapId, x: p.x, y: p.y, facingDir: p.facingDir, combo
    });
    return effect;
  }

  cancelPreparation() {
    for (let i = this.effects.length - 1; i >= 0; i--) {
      const effect = this.effects[i];
      if (effect.profile && (effect.type === 'prepare' || effect.type === 'hammer') && effect.age < effect.release) {
        this.effects.splice(i, 1);
      }
    }
  }

  normal() {
    const { tick } = this.world;
    if (tick > this.comboEnd) this.combo = 0;
    this.cast('attack', this.combo);
    this.combo = (this.combo + 1) % 3;
    this.comboEnd = tick + 42;
    pixelAudio.playTone(640 + this.combo * 90, 0.09, 'triangle', 0.045, 0);
  }

  charged() {
    const { player: p, engine } = this.world;
    if (p.stamina < 25) {
      this.world.addFloatingText(p.x, p.y - 34, engine.state.lang === 'vi' ? 'Hết thể lực!' : 'Out of Stamina!', '#ff9d2e');
      return;
    }
    p.stamina -= 25;
    p.staminaRegenDelay = 45;
    this.comboEnd = -1;
    this.cast('charged');
  }

  castSkill() {
    const effect = this.cast('skillE');
    this.guardHp = Math.round(1800 + 0.20 * effect.profile.stats.hp);
    this.guardEnd = this.world.tick + EMILIA_GUARD_DURATION;
    pixelAudio.playTone(698, 0.11, 'sine', 0.065, 0);
    pixelAudio.playTone(1046, 0.16, 'triangle', 0.055, 0.06);
  }

  absorb(amount) {
    if (!this.guarding) return amount;
    const absorbed = Math.min(amount, this.guardHp);
    this.guardHp -= absorbed;
    if (absorbed > 0) {
      const { player: p } = this.world;
      this.effects.push({ type: this.guardHp === 0 ? 'shatter' : 'wardHit',
        x: p.x, y: p.y - 13, age: 0, duration: this.guardHp === 0 ? 18 : 10 });
    }
    return amount - absorbed;
  }

  castBurst() {
    const old = this.garden;
    this.garden = this.cast('burstQ');
    this.replaceGarden(old, this.garden);
    const { player: p, engine } = this.world;
    this.world.addFloatingText(p.x, p.y - 45, engine.state.lang === 'vi' ? 'KẾT GIỚI BĂNG!' : 'ICICLE LINE!', EMILIA_ICE);
    [392, 523, 784].forEach((tone, i) => pixelAudio.playTone(tone, 0.18, 'triangle', 0.065, i * 0.06));
  }

  replaceGarden(old, next) {
    if (!old) return;
    const index = this.effects.indexOf(old);
    if (index >= 0) this.effects.splice(index, 1);
    // A new anchor refreshes the field without delaying its next pulse.
    next.age = old.age % 60;
    next.duration += next.age;
  }

  receive(msg) {
    const { x, y, action, senderId } = msg;
    if (!Number.isFinite(x) || !Number.isFinite(y) || x < 0 || y < 0 || x >= this.world.mapW || y >= this.world.mapH ||
      !Object.hasOwn(EMILIA_MOVES, action)) return;
    const direction = Object.hasOwn(FACING_AXES, msg.facingDir) ? msg.facingDir : 'down';
    const combo = Number.isInteger(msg.combo) && msg.combo >= 0 && msg.combo <= 2 ? msg.combo : 0;
    const { pose, effect } = this.spawn(action, x, y, direction, combo);
    effect.senderId = senderId;
    if (effect.type === 'garden') {
      const old = this.effects.find(previous => previous !== effect &&
        previous.type === 'garden' && !previous.profile && previous.senderId === senderId);
      this.replaceGarden(old, effect);
    }
    const remote = this.world.remotePlayers.get(senderId);
    if (remote?.charId === 'emilia') remote.emiliaPose = pose;
  }

  targets(effect, range, forward) {
    return this.world.enemies.filter(enemy =>
      enemy.hp > 0 && enemy.respawnTimer === 0 &&
      (enemy.kind !== 'boss' || this.world.isInBossZone(enemy)) &&
      Math.hypot(enemy.x - effect.x, enemy.y - effect.y) <= range &&
      (!forward || (enemy.x - effect.x) * effect.axis.x + (enemy.y - effect.y) * effect.axis.y >= -2) &&
      this.world.hasClearLine(effect.x, effect.y, enemy.x, enemy.y)
    );
  }

  damage(effect, targets, base, atkRatio, freezeFrames = 0) {
    if (!effect.profile) return;
    const { stats, fanfare } = effect.profile;
    const burst = effect.type === 'garden';
    for (const enemy of targets) {
      const crit = Math.random() * 100 < stats.critRate;
      const amount = Math.round((base + atkRatio * stats.atk + (burst ? stats.em * 6 : 0)) *
        fanfare * (crit ? 1 + stats.critDmg / 100 : 1));
      this.world.damageEnemy(enemy, amount, 'cryo', crit, false, { sourceChar: ITEMS.emilia, isBurstDmg: burst });
      if (freezeFrames && enemy.kind !== 'boss' && enemy.hp > 0) {
        enemy.freezeTimer = Math.max(enemy.freezeTimer || 0, freezeFrames);
      }
    }
  }

  advanceShard(effect) {
    const x = effect.x + effect.axis.x * 4.4, y = effect.y + effect.axis.y * 4.4;
    const clear = this.world.hasClearLine(effect.x, effect.y, x, y);
    const third = effect.combo === 2;
    if (clear) {
      effect.x = x;
      effect.y = y;
      const targets = this.targets(effect, third ? 15 : 10, true);
      if (!targets.length && effect.age < effect.duration) return;
      this.damage(effect, targets, third ? 10000 : 6800, third ? 5 : 4);
    }
    this.effects.push({ type: 'shatter', x: effect.x + effect.offsetX, y: effect.y + effect.offsetY, age: 0, duration: 12 });
    effect.duration = effect.age;
  }

  launchShard(effect) {
    const { x, y, axis, direction, state, release, combo, profile } = effect;
    const hand = getEmiliaCastOffset(direction, state, release);
    const distance = this.clearReach(x, y, axis, 8);
    this.effects.push({
      type: 'shard', x: x + axis.x * distance, y: y + axis.y * distance, axis, age: 0, duration: 24, combo, profile,
      offsetX: hand.x + axis.x * (3 - distance), offsetY: hand.y + axis.y * (3 - distance)
    });
    if (profile) pixelAudio.playTone(combo === 2 ? 880 : 690 + combo * 65, 0.1, 'triangle', 0.045, 0);
  }

  clearReach(x, y, axis, range) {
    let distance = 0;
    while (distance < range) {
      const next = Math.min(range, distance + 4);
      if (this.world.isSolidAtPixel(x + axis.x * next, y + axis.y * next)) break;
      distance = next;
    }
    return distance;
  }

  strikeHammer(effect) {
    const { x, y, axis, profile } = effect;
    const reach = this.clearReach(x, y, axis, EMILIA_HAMMER_REACH);
    effect.reach = reach;
    const impact = { ...effect, x: x + axis.x * reach, y: y + axis.y * reach };
    const victims = this.targets(impact, 24, false).filter(enemy =>
      (enemy.x - x) * axis.x + (enemy.y - y) * axis.y >= 1 && this.world.hasClearLine(x, y, enemy.x, enemy.y));
    this.damage(effect, victims, 16800, 6.8, 33);
    this.effects.push({ type: 'hammerImpact', x: impact.x, y: impact.y, axis, age: 0, duration: 19 });
    if (profile) {
      this.world.player.shakeTimer = Math.max(this.world.player.shakeTimer, victims.length ? 7 : 4);
      pixelAudio.playTone(165, 0.15, 'triangle', 0.065, 0);
      pixelAudio.playTone(1046, 0.09, 'sine', 0.04, 0);
    }
  }

  update() {
    for (let i = this.effects.length - 1; i >= 0; i--) {
      const effect = this.effects[i];
      const { type } = effect;
      const age = ++effect.age;
      if ((type === 'prepare' || type === 'hammer') && age <= effect.release) {
        const actor = effect.profile ? this.world.player : this.world.remotePlayers.get(effect.senderId);
        if (effect.profile || (actor?.charId === 'emilia' && actor.mapId === this.world.currentMapId)) {
          effect.x = actor.x;
          effect.y = actor.y;
        }
        if (age === effect.release) {
          if (type === 'prepare') this.launchShard(effect);
          else this.strikeHammer(effect);
        }
      } else if (type === 'shard') {
        this.advanceShard(effect);
      } else if (type === 'guard' && age === 5) {
        this.damage(effect, this.targets(effect, 32, false), 7700, 3.5);
      } else if (type === 'garden' && age % 60 === 12) {
        const victims = this.targets(effect, EMILIA_FIELD_RADIUS, false);
        this.damage(effect, victims, 10400, 4, 48);
        for (const enemy of victims) {
          this.effects.push({ type: 'frostHit', x: enemy.x, y: enemy.y, age: 0, duration: 16 });
        }
      }
      if (age >= effect.duration) {
        if (this.garden === effect) this.garden = null;
        this.effects.splice(i, 1);
      }
    }
  }

  drawGuard(ctx, x, y, behind) {
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y - 14));
    const flicker = Math.sin(this.world.tick * 0.12);
    const outline = behind ? [-17,5,-18,-8,-12,-18,0,-23,12,-18,18,-8,17,5] : [-17,5,-14,12,-9,17,0,20,9,17,14,12,17,5];
    if (behind) {
      pixelShape(ctx, 'rgba(135,185,246,0.22)', [0,-23,12,-18,18,-8,17,8,11,17,0,20,-11,17,-17,8,-18,-8,-12,-18]);
      pixelShape(ctx, 'rgba(178,155,246,0.34)', [-17,5,-17,-7,-11,-15,-13,-4,-12,10]);
      pixelShape(ctx, 'rgba(156,222,255,0.34)', [17,5,17,-7,11,-15,13,-4,12,10]);
    }
    ctx.globalAlpha = 0.69 + flicker * 0.1;
    ctx.strokeStyle = behind ? EMILIA_ICE : EMILIA_PALE;
    ctx.lineWidth = behind ? 1.35 : 1.1;
    ctx.beginPath();
    ctx.moveTo(outline[0], outline[1]);
    for (let i = 2; i < outline.length; i += 2) ctx.lineTo(outline[i], outline[i + 1]);
    ctx.stroke();
    if (!behind) {
      for (const side of [-1, 1]) {
        const flare = flicker * side;
        pixelShape(ctx, EMILIA_PALE, [side*15,4+flare,side*18,8+flare,side*16,13+flare,side*13,9+flare]);
        pixelRect(ctx, EMILIA_VIOLET, side * 10 - 1, 16, 2, 2);
      }
    }
    ctx.restore();
  }

  drawGroundEffects(ctx) {
    for (const effect of this.effects) {
      if (effect.type === 'hammer' && effect.direction === 'up') {
        ctx.save();
        ctx.translate(effect.x, effect.y);
        this.drawFloatingHammer(ctx, effect);
        ctx.restore();
        continue;
      }
      if (effect.type === 'hammerImpact') {
        ctx.save();
        ctx.translate(Math.round(effect.x), Math.round(effect.y));
        this.drawHammerImpact(ctx, effect);
        ctx.restore();
        continue;
      }
      if (effect.type !== 'garden') continue;
      const { x, y, age, duration, placedAt } = effect;
      const scale = Math.min(1, (this.world.tick - placedAt + 2) / 12);
      ctx.save();
      ctx.translate(Math.round(x), Math.round(y));
      ctx.globalAlpha = Math.min(1, (duration - age) / 16);
      ctx.scale(scale, scale);
      ctx.beginPath();
      ctx.arc(0, 0, EMILIA_FIELD_RADIUS, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(110,173,237,0.20)';
      ctx.fill();
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = '#addeff';
      ctx.stroke();
      ctx.strokeStyle = 'rgba(179,157,239,0.75)';
      ctx.beginPath();
      ctx.arc(0, 0, EMILIA_FIELD_RADIUS - 6, 0, Math.PI * 2);
      ctx.stroke();
      for (let i = 0; i < 6; i++) {
        const rim = EMILIA_FIELD_RADIUS - 5;
        ctx.lineWidth = 1;
        ctx.strokeStyle = 'rgba(201,231,255,0.49)';
        ctx.beginPath();
        ctx.moveTo(0, -8);
        ctx.lineTo(0, -rim);
        ctx.moveTo(-9, -40);
        ctx.lineTo(0, -32);
        ctx.lineTo(9, -40);
        ctx.stroke();
        pixelShape(ctx, EMILIA_VIOLET, [-4,-rim+2,0,-rim-7,4,-rim+2,0,-rim+6]);
        pixelShape(ctx, EMILIA_PALE, [-2,-rim+1,0,-rim-5,2,-rim+1,0,-rim+3]);
        const trail = ((age * 0.18 + i * 8) % 48) + 6;
        pixelRect(ctx, EMILIA_PALE, 3, -Math.round(trail), 2, 1);
        ctx.rotate(Math.PI / 3);
      }
      ctx.restore();
    }
  }

  draw(ctx) {
    for (const effect of this.effects) {
      const { type, x, y, age, duration, axis, combo } = effect;
      ctx.save();
      ctx.translate(Math.round(x), Math.round(y));
      if (type === 'shard') {
        ctx.translate(effect.offsetX, effect.offsetY);
        ctx.rotate(Math.atan2(axis.y, axis.x));
        this.drawShard(ctx, combo === 2 ? 1.5 : 0.91, Math.min(21, 3 + age * 3));
      } else if (type === 'prepare' && age < effect.release) {
        if (effect.profile) ctx.translate(this.world.player.x - x, this.world.player.y - y);
        const hand = getEmiliaCastOffset(effect.direction, effect.state, age);
        const progress = (age + 1) / effect.release;
        ctx.translate(hand.x, hand.y);
        ctx.rotate(Math.atan2(axis.y, axis.x));
        ctx.translate(1.6, 0);
        ctx.globalAlpha = Math.min(1, progress + 0.2);
        this.drawShard(ctx, progress * (combo === 2 ? 0.61 : 0.38), 0);
        this.drawFrostGrains(ctx, (1 - progress) * 7 + 2.5, -age, combo === 2 ? 6 : 4);
      } else if (type === 'hammer' && effect.direction !== 'up') {
        this.drawFloatingHammer(ctx, effect);
      } else if (type === 'garden') {
        this.drawGardenPulse(ctx, effect);
      } else if (type === 'frostHit') {
        ctx.globalAlpha = 1 - age / duration;
        this.drawIceCluster(ctx, 0.67 + age * 0.044);
        this.drawFrostGrains(ctx, 3 + age * 1.05, age, 5);
      } else if (type === 'guard' || type === 'wardHit' || type === 'shatter') {
        if (type === 'guard' && age < effect.release) {
          const hand = getEmiliaCastOffset(effect.direction, effect.state, age);
          ctx.save();
          ctx.translate(hand.x, hand.y);
          this.drawShard(ctx, 0.23 + age * 0.055, 0);
          this.drawFrostGrains(ctx, 7 - age * 0.65, -age, 5);
          ctx.restore();
        }
        const radius = 4 + age * (type === 'guard' ? 1.45 : 1.16);
        ctx.globalAlpha = 1 - age / duration;
        ctx.strokeStyle = type === 'wardHit' ? EMILIA_PALE : EMILIA_ICE;
        ctx.lineWidth = type === 'wardHit' ? 2 : 1;
        ctx.beginPath();
        ctx.ellipse(0, -3, radius, radius * 0.55, 0, 0, 2 * Math.PI);
        ctx.stroke();
        this.drawFrostGrains(ctx, radius, age, type === 'shatter' ? 8 : 6);
      }
      ctx.restore();
    }
  }

  drawFloatingHammer(ctx, effect) {
    const { x, y, axis, age, release, duration } = effect;
    const reach = effect.reach ?? this.clearReach(x, y, axis, EMILIA_HAMMER_REACH);
    const fall = Math.max(0, Math.min(1, (age - release + 5) / 5));
    const forming = Math.min(1, (age + 1) / 6);
    const fade = Math.min(1, (duration - age) / (duration - release));
    const clearance = Math.min(1, 0.55 + reach / 50);
    const hover = (axis.y > 0 ? 15 : 26) + Math.sin(age * 0.6) * 1.8;
    const height = hover * (1 - fall * fall) + (13 + Math.max(0, age - release) * 0.67) * fall * fall;
    const distance = reach * (0.91 + 0.09 * fall);
    ctx.translate(Math.round(axis.x * distance), Math.round(axis.y * distance));
    if (age < release) {
      ctx.globalAlpha = forming * 0.62;
      ctx.strokeStyle = EMILIA_VIOLET;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(0, 0, 4 + 3 * forming, 2, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.translate(0, -height);
    ctx.globalAlpha = forming * fade;
    this.drawFrostGrains(ctx, 9 + 4 * (1 - forming), age, 5);
    ctx.rotate(Math.atan2(axis.y, axis.x));
    ctx.scale(clearance, axis.x < 0 ? -clearance : clearance);
    ctx.rotate(-1.05 + 1.99 * fall);
    ctx.scale(0.68 + forming * 0.32, 0.68 + forming * 0.32);
    // Place the center of the original hammerhead over the ground impact point.
    ctx.translate(-12, 0);
    pixelRect(ctx, EMILIA_VIOLET, -12, -2, 23, 4);
    pixelRect(ctx, '#d6e5ff', -11, -1, 20, 1);
    pixelShape(ctx, EMILIA_ICE, [5,-13,14,-16,20,-12,20,11,14,15,5,12]);
    pixelShape(ctx, EMILIA_PALE, [5,-13,14,-16,20,-12,12,-9,5,-10]);
    pixelShape(ctx, '#899ad4', [12,10,20,6,20,11,14,15,5,12]);
  }

  drawShard(ctx, size, tail) {
    if (tail > 0) {
      pixelShape(ctx, 'rgba(145,185,247,0.58)', [-tail,0,-tail*0.45,-2,0,-3,0,2,-tail*0.62,2]);
    }
    ctx.save();
    ctx.scale(size, size);
    pixelShape(ctx, '#7666ae', [-6,0,-1,-4,6,-3,12,0,6,3,-2,4]);
    pixelShape(ctx, EMILIA_ICE, [-5,0,0,-3,6,-2,11,0,5,2,0,2]);
    pixelShape(ctx, EMILIA_PALE, [-2,-1,5,-1,11,0,4,1]);
    ctx.restore();
  }

  drawFrostGrains(ctx, radius, age, count) {
    for (let i = 0; i < count; i++) {
      const angle = i * Math.PI * 2 / count + 0.22 + age * 0.044;
      const x = Math.round(Math.cos(angle) * radius), y = Math.round(Math.sin(angle) * radius * 0.65 - age * 0.43);
      pixelRect(ctx, i % 2 ? EMILIA_PALE : EMILIA_VIOLET, x, y, 2, 1 + i % 3);
    }
  }

  drawIceCluster(ctx, size) {
    ctx.save();
    ctx.scale(size, size);
    pixelShape(ctx, '#7b73b0', [-13,0,-9,-12,-5,-8,-1,-19,4,-12,7,-8,10,-12,14,0,4,3]);
    pixelShape(ctx, EMILIA_ICE, [-11,0,-9,-10,-5,-7,-1,-18,2,-6,0,1]);
    pixelShape(ctx, EMILIA_PALE, [-3,0,-1,-16,3,-8,8,0,6,-6,10,-10,12,0]);
    ctx.restore();
  }

  drawHammerImpact(ctx, { age, duration, axis }) {
    const spread = 6 + age * 1.65;
    const angle = Math.atan2(axis.y, axis.x);
    ctx.globalAlpha = 1 - age / duration;
    ctx.rotate(angle);
    ctx.strokeStyle = EMILIA_ICE;
    ctx.lineWidth = 1.55;
    ctx.beginPath();
    ctx.ellipse(0, 0, spread, spread * 0.72, 0, -1.5, 1.5);
    ctx.stroke();
    for (let i = -2; i <= 2; i++) {
      const ray = i * 0.54;
      const reach = spread * (1 - Math.abs(i) * 0.13);
      ctx.strokeStyle = i % 2 ? EMILIA_VIOLET : EMILIA_PALE;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(ray) * reach * 0.53, Math.sin(ray) * reach * 0.53 - 2);
      ctx.lineTo(Math.cos(ray) * reach, Math.sin(ray) * reach);
      ctx.stroke();
    }
    ctx.rotate(-angle);
    this.drawIceCluster(ctx, Math.min(1.1, (age + 2) / 6));
    this.drawFrostGrains(ctx, spread * 0.78, age, 7);
  }

  drawGardenPulse(ctx, { age, placedAt }) {
    const fresh = this.world.tick - placedAt;
    if (fresh < 12) {
      ctx.save();
      ctx.translate(0, -29);
      ctx.globalAlpha = (fresh + 1) / 12;
      this.drawFrostGrains(ctx, 16 - fresh * 0.85, -fresh, 6);
      ctx.restore();
    }
    const pulse = (age + 54) % 60;
    if (age < 6 || pulse >= 18) return;
    ctx.globalAlpha = Math.min(1, (pulse + 1) / 3, (18 - pulse) / 10);
    for (let i = 0; i < 6; i++) {
      const angle = i * Math.PI / 3 + Math.floor(age / 60) * Math.PI / 12;
      const radius = (i % 2 ? 56 : 48) - pulse * 2.2;
      ctx.save();
      ctx.translate(Math.cos(angle) * radius, Math.sin(angle) * radius - 9);
      ctx.rotate(angle + Math.PI);
      this.drawShard(ctx, 1.2, 14 + pulse * 0.56);
      ctx.restore();
    }
  }
}
