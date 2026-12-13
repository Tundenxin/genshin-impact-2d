const EMILIA_FIELD_RADIUS = 65;
const EMILIA_FIELD_DURATION = 4 * 60;
const EMILIA_GUARD_DURATION = 5 * 60;
const EMILIA_PALE = '#e8faff';
const EMILIA_ICE = '#9cdeff';
const EMILIA_VIOLET = '#b29bf6';
const EMILIA_MOVES = {
  attack: { type: 'shard', pose: 'attack', duration: 26, windup: 12 },
  charged: { type: 'hammer', pose: 'charged', duration: 22, windup: 21 },
  skillE: { type: 'guard', pose: 'skill', duration: 23, windup: 18 },
  burstQ: { type: 'garden', pose: 'burst', duration: EMILIA_FIELD_DURATION, windup: 24 }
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
    const move = EMILIA_MOVES[action];
    const pose = { state: move.pose, direction, start: this.world.tick, duration: move.windup };
    const effect = { type: move.type, x, y, axis: getFacingAxis(direction), duration: move.duration, age: 0, combo, profile };
    this.effects.push(effect);
    return { pose, effect };
  }

  cast(action, combo = 0) {
    const { player: p, engine, callbacks, currentMapId } = this.world;
    const profile = { stats: engine.getCharacterStats(ITEMS.emilia), fanfare: this.world.getFanfareMult() };
    const { pose, effect } = this.spawn(action, p.x, p.y, p.facingDir, combo, profile);
    this.pose = pose;
    p.attackTimer = Math.max(p.attackTimer, pose.duration);
    callbacks.onCoopAction?.(action, {
      charId: 'emilia', mapId: currentMapId, x: p.x, y: p.y, facingDir: p.facingDir, combo
    });
    return effect;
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
    if (this.guardHp === 0) {
      const { player: p } = this.world;
      this.effects.push({ type: 'shatter', x: p.x, y: p.y, age: 0, duration: 18 });
    }
    return amount - absorbed;
  }

  castBurst() {
    const old = this.garden;
    this.garden = this.cast('burstQ');
    this.replaceGarden(old, this.garden);
    const { player: p, engine } = this.world;
    this.world.addFloatingText(p.x, p.y - 45, engine.state.lang === 'vi' ? 'VƯỜN BĂNG LINH!' : 'FROST SPIRIT GARDEN!', EMILIA_ICE);
    [392, 523, 784].forEach((tone, i) => pixelAudio.playTone(tone, 0.18, 'triangle', 0.065, i * 0.06));
  }

  replaceGarden(old, next) {
    if (!old) return;
    this.effects.splice(this.effects.indexOf(old), 1);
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
    if (effect.type === 'garden') {
      const old = this.effects.find(previous => previous !== effect &&
        previous.type === 'garden' && !previous.profile && previous.senderId === senderId);
      effect.senderId = senderId;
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
      (!forward || (enemy.x - effect.x) * effect.axis.x + (enemy.y - effect.y) * effect.axis.y >= -4) &&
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
    this.effects.push({ type: 'shatter', x: effect.x, y: effect.y, age: 0, duration: 12 });
    effect.duration = effect.age;
  }

  update() {
    for (let i = this.effects.length - 1; i >= 0; i--) {
      const effect = this.effects[i];
      const { type } = effect;
      const age = ++effect.age;
      if (type === 'shard' && age >= 4) {
        this.advanceShard(effect);
      } else if (type === 'hammer' && age === 8) {
        this.damage(effect, this.targets(effect, 44, true), 16800, 6.8, 33);
        pixelAudio.playTone(190, 0.13, 'triangle', 0.06, 0);
      } else if (type === 'guard' && age === 5) {
        this.damage(effect, this.targets(effect, 32, false), 7700, 3.5);
      } else if (type === 'garden' && age % 60 === 12) {
        this.damage(effect, this.targets(effect, EMILIA_FIELD_RADIUS, false), 10400, 4, 48);
      }
      if (age >= effect.duration) {
        if (this.garden === effect) this.garden = null;
        this.effects.splice(i, 1);
      }
    }
  }

  drawGuard(ctx, x, y) {
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y - 19));
    ctx.globalAlpha = 0.7 + Math.sin(this.world.tick * 0.2) * 0.13;
    pixelShape(ctx, 'rgba(121,202,248,0.25)', [0,-20,16,-10,16,10,0,22,-16,10,-16,-10]);
    ctx.strokeStyle = EMILIA_ICE;
    ctx.beginPath();
    ctx.moveTo(0, -20);
    ctx.lineTo(16, -10);
    ctx.lineTo(16, 10);
    ctx.lineTo(0, 22);
    ctx.lineTo(-16, 10);
    ctx.lineTo(-16, -10);
    ctx.closePath();
    ctx.stroke();
    for (const side of [-1, 1]) {
      pixelRect(ctx, EMILIA_PALE, side * 15 - 1, -7, 2, 5);
      pixelRect(ctx, EMILIA_VIOLET, side * 13 - 1, 9, 3, 2);
    }
    ctx.restore();
  }

  drawGardens(ctx) {
    for (const effect of this.effects) {
      if (effect.type !== 'garden') continue;
      const { x, y, age, duration } = effect;
      const scale = Math.min(1, (age + 1) / 12);
      ctx.save();
      ctx.translate(Math.round(x), Math.round(y));
      ctx.globalAlpha = Math.min(1, (duration - age) / 16);
      ctx.scale(scale, scale);
      ctx.beginPath();
      ctx.arc(0, 0, EMILIA_FIELD_RADIUS, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(94,174,240,0.19)';
      ctx.fill();
      ctx.strokeStyle = '#88cafa';
      ctx.stroke();
      ctx.strokeStyle = 'rgba(201,231,255,0.52)';
      for (let i = 0; i < 6; i++) {
        ctx.rotate(Math.PI / 3);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, -58);
        ctx.moveTo(-8, -49);
        ctx.lineTo(0, -41);
        ctx.lineTo(8, -49);
        ctx.stroke();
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
        ctx.translate(axis.x * 9, axis.y * 9 - 14);
        ctx.rotate(Math.atan2(axis.y, axis.x));
        ctx.scale(combo === 2 ? 1.5 : 1, 1);
        pixelShape(ctx, EMILIA_VIOLET, [-10,0,-3,-6,6,-4,12,0,5,4,-4,5]);
        pixelShape(ctx, EMILIA_PALE, [-7,0,-2,-4,10,0,-1,2]);
      } else if (type === 'hammer') {
        ctx.translate(axis.x * 22, axis.y * 22 - 16);
        ctx.rotate(Math.atan2(axis.y, axis.x) + Math.min(age, 8) * 0.13);
        ctx.globalAlpha = Math.min(1, (duration - age) / 8);
        pixelRect(ctx, EMILIA_VIOLET, -15, -2, 26, 4);
        pixelShape(ctx, EMILIA_ICE, [5,-13,14,-16,20,-12,20,11,14,15,5,12]);
        pixelShape(ctx, EMILIA_PALE, [5,-13,14,-16,20,-12,12,-9,5,-10]);
      } else if (type === 'garden') {
        const pulse = (age + 48) % 60;
        if (age >= 12 && pulse < 20) {
          ctx.globalAlpha = 1 - pulse / 20;
          for (let i = 0; i < 6; i++) {
            const angle = i * Math.PI / 3 + Math.floor(age / 60) * 0.38;
            const spread = 22 + i % 2 * 19;
            ctx.save();
            ctx.translate(Math.round(Math.cos(angle) * spread), Math.round(Math.sin(angle) * spread));
            pixelShape(ctx, EMILIA_VIOLET, [-6,0,-4,-11,0,-18,4,-9,7,0]);
            pixelShape(ctx, EMILIA_PALE, [-3,-1,-2,-9,0,-18,2,-10,1,-2]);
            ctx.restore();
          }
        }
      } else {
        const radius = 4 + age * (type === 'guard' ? 1.4 : 1);
        ctx.globalAlpha = 1 - age / duration;
        ctx.strokeStyle = EMILIA_ICE;
        ctx.beginPath();
        ctx.ellipse(0, -5, radius, radius * 0.56, 0, 0, 2 * Math.PI);
        ctx.stroke();
        for (let i = 0; i < 6; i++) {
          const angle = i * Math.PI / 3 + 0.2;
          pixelRect(ctx, EMILIA_PALE, Math.round(Math.cos(angle) * radius),
            Math.round(Math.sin(angle) * radius * 0.56 - age * 0.7), 2, 3);
        }
      }
      ctx.restore();
    }
  }
}
