const SASUKE_TIMING = {
  duration: 12 * 60,
  burnDuration: 4 * 60,
  transformFade: 24
};
const SASUKE_NORMAL = [
  { state: 'uchihaJab', contact: 4, life: 12, range: 25, width: 12, power: 1 },
  { state: 'uchihaHook', contact: 6, life: 14, range: 29, width: 18, power: 1.1 },
  { state: 'uchihaKick', contact: 8, life: 18, range: 35, width: 17, power: 1.3 }
];
const SUSANOO_NORMAL = [
  { state: 'bladeSlash', contact: 7, life: 17, range: 41, width: 27, power: 1, from: -1.25, to: 0.8 },
  { state: 'bladeBack', contact: 8, life: 19, range: 46, width: 30, power: 1.14, from: 1.2, to: -0.9 },
  { state: 'bladeCrush', contact: 11, life: 24, range: 51, width: 32, power: 1.42, from: -1.65, to: 0.35 }
];
const SASUKE_TECHNIQUES = {
  chidori: { state: 'chidori', life: 24, windup: 7, poseLife: 26 },
  fireball: { state: 'fireBreath', life: 46, windup: 9, poseLife: 23, step: 4, hitRange: 17, splash: 30, base: 19100, scale: 6 },
  wave: { state: 'bladeWave', life: 39, windup: 11, poseLife: 26, step: 5.3, hitRange: 23, splash: 27, base: 25800, scale: 8 },
  arrow: { state: 'bow', life: 46, windup: 13, poseLife: 24, step: 6, hitRange: 14, splash: 41, base: 28400, scale: 8.5 },
  awaken: { state: 'burst', life: 25, poseLife: 14 }
};

class SasukeCombat {
  constructor(world) {
    this.world = world;
    this.effects = [];
    this.burns = new Map();
    this.clearPose();
  }

  get susanooTimer() { return Math.max(0, this.susanooEnd - this.world.tick); }
  get showSusanoo() { return this.susanooTimer > 0; }
  get locksMovement() { return !!this.dash; }
  get transformationShade() {
    if (this.transformAt === null || !this.showSusanoo) return 0;
    const elapsed = this.world.tick - this.transformAt;
    const fade = Math.max(0, (SASUKE_TIMING.transformFade - elapsed) / SASUKE_TIMING.transformFade);
    const rise = Math.min(1, (elapsed + 2) / 4);
    return 0.36 * rise * fade * fade;
  }

  clearPose() {
    this.susanooEnd = 0;
    this.transformAt = null;
    this.pose = null;
    this.combo = 0;
    this.comboEnd = -1;
    this.cancelDash();
  }

  cancelDash() {
    if (this.dash) {
      const index = this.effects.indexOf(this.dash);
      if (index >= 0) this.effects.splice(index, 1);
      this.dash = null;
    }
  }

  clearActions() {
    const hadForm = this.showSusanoo;
    this.clearPose();
    this.effects.length = 0;
    this.burns.clear();
    if (hadForm) this.world.callbacks.onPartyPortraitUpdate?.('sasuke');
  }

  spawn(action, x, y, direction, armored, combo, profile = null) {
    const type = action === 'burstQ' ? 'awaken'
      : action === 'skillE' ? (armored ? 'arrow' : 'fireball')
      : action === 'charged' ? (armored ? 'wave' : 'chidori') : 'strike';
    const move = type === 'strike' ? (armored ? SUSANOO_NORMAL : SASUKE_NORMAL)[combo] : SASUKE_TECHNIQUES[type];
    const pose = { state: move.state, direction, start: this.world.tick, duration: move.poseLife ?? move.life };
    const effect = { type, x, y, axis: profile ? this.world.getAimAxis() : getFacingAxis(direction), armored, combo, profile, move, age: 0, duration: move.life };
    this.effects.push(effect);
    return { pose, effect };
  }

  cast(action, combo = 0) {
    const { player: p, engine, callbacks, currentMapId } = this.world;
    const armored = this.showSusanoo;
    const { effect, pose } = this.spawn(action, p.x, p.y, p.facingDir, armored, combo, {
      stats: engine.getCharacterStats(ITEMS.sasuke),
      fanfare: this.world.getFanfareMult()
    });
    this.pose = pose;
    if (action !== 'burstQ') p.attackTimer = Math.max(p.attackTimer, pose.duration);
    callbacks.onCoopAction?.(action, {
      charId: 'sasuke', mapId: currentMapId, x: p.x, y: p.y, facingDir: p.facingDir, susanoo: armored, combo
    });
    return effect;
  }

  normal() {
    if (this.locksMovement) return;
    const { tick } = this.world;
    if (tick > this.comboEnd) this.combo = 0;
    this.cast('attack', this.combo);
    this.combo = (this.combo + 1) % 3;
    this.comboEnd = tick + 44;
  }

  charged() {
    if (this.locksMovement) return;
    const { player: p, engine } = this.world;
    if (p.stamina < 25) {
      this.world.addFloatingText(p.x, p.y - 35, engine.state.lang === 'vi' ? 'Hết thể lực!' : 'Out of Stamina!', '#ff9d2e');
      return;
    }
    p.stamina -= 25;
    p.staminaRegenDelay = 45;
    this.comboEnd = -1;
    const effect = this.cast('charged');
    const armored = effect.armored;
    if (!armored) this.dash = effect;
    const name = armored ? (engine.state.lang === 'vi' ? 'TRẢM KÍCH SUSANOO!' : 'SUSANOO BLADE WAVE!') : 'CHIDORI!';
    this.world.addFloatingText(p.x, p.y - (armored ? 62 : 40), name, armored ? '#d4a4ff' : '#a5ddff');
    pixelAudio.playTone(armored ? 135 : 470, 0.16, 'sawtooth', 0.06, 0);
  }

  castSkill() {
    this.cancelDash();
    const effect = this.cast('skillE');
    const { player: p, engine } = this.world;
    const label = effect.armored ? (engine.state.lang === 'vi' ? 'CUNG CHAKRA!' : 'CHAKRA BOW!')
      : (engine.state.lang === 'vi' ? 'HỎA ĐỘN: HÀO HỎA CẦU!' : 'FIRE STYLE: FIREBALL JUTSU!');
    this.world.addFloatingText(p.x, p.y - (effect.armored ? 63 : 40), label, effect.armored ? '#e2bcff' : '#ffa35c');
    pixelAudio.playTone(effect.armored ? 400 : 180, 0.14, 'triangle', 0.065, 0);
  }

  castBurst() {
    const { tick, player: p, callbacks } = this.world;
    this.cancelDash();
    const entering = !this.showSusanoo;
    if (entering) {
      this.transformAt = tick;
      p.attackTimer = 0;
      this.effects = this.effects.filter(effect => effect.type !== 'strike' || !effect.profile);
    }
    this.susanooEnd = tick + SASUKE_TIMING.duration;
    this.comboEnd = -1;
    this.cast('burstQ');
    if (entering) {
      this.world.addFloatingText(p.x, p.y - 65, 'SUSANOO!', '#d2a2ff');
      callbacks.onPartyPortraitUpdate?.('sasuke');
    }
    callbacks.onCombatHudUpdate?.();
    pixelAudio.playTone(147, 0.11, 'triangle', 0.08, 0);
    pixelAudio.playTone(294, 0.15, 'triangle', 0.07, 0.05);
    return true;
  }

  receive(msg) {
    const { x, y, action } = msg;
    if (!Number.isFinite(x) || !Number.isFinite(y) || x < 0 || y < 0 || x >= this.world.mapW || y >= this.world.mapH ||
      !['attack', 'charged', 'skillE', 'burstQ'].includes(action)) return;
    const direction = Object.hasOwn(FACING_AXES, msg.facingDir) ? msg.facingDir : 'down';
    const combo = Number.isInteger(msg.combo) && msg.combo >= 0 && msg.combo <= 2 ? msg.combo : 0;
    const { pose } = this.spawn(action, x, y, direction, msg.susanoo === true, combo);
    const remote = this.world.remotePlayers.get(msg.senderId);
    if (remote?.charId === 'sasuke') {
      remote.sasukePose = pose;
      if (action === 'burstQ') remote.sasukeSusanoo = true;
    }
  }

  targets(effect, range, width = Infinity) {
    return this.world.enemies.filter(enemy =>
      enemy.hp > 0 && enemy.respawnTimer === 0 &&
      (enemy.kind !== 'boss' || this.world.isInBossZone(enemy)) &&
      Math.hypot(enemy.x - effect.x, enemy.y - effect.y) <= range &&
      (width === Infinity || ((enemy.x - effect.x) * effect.axis.x + (enemy.y - effect.y) * effect.axis.y >= -4 &&
        Math.abs((enemy.x - effect.x) * effect.axis.y - (enemy.y - effect.y) * effect.axis.x) <= width)) &&
      this.world.hasClearLine(effect.x, effect.y, enemy.x, enemy.y)
    );
  }

  damage(effect, targets, base, atkScaling, element) {
    if (!effect.profile) return;
    const { stats, fanfare } = effect.profile;
    for (const enemy of targets) {
      const crit = Math.random() * 100 < stats.critRate;
      const amount = Math.round((base + atkScaling * stats.atk) * fanfare * (crit ? 1 + stats.critDmg / 100 : 1));
      this.world.damageEnemy(enemy, amount, element, crit, false, {
        sourceChar: ITEMS.sasuke, sourceStats: stats, isBurstDmg: effect.type === 'awaken'
      });
      if (effect.type === 'fireball' && enemy.hp > 0 && enemy.respawnTimer === 0) this.ignite(enemy, effect.profile);
    }
  }

  ignite(enemy, profile) {
    const tick = this.world.tick;
    const previous = this.burns.get(enemy);
    this.burns.set(enemy, {
      stats: profile.stats,
      amount: Math.round((4800 + 2 * profile.stats.atk + 6 * profile.stats.em) * profile.fanfare),
      nextTick: previous?.nextTick ?? tick + 60,
      expiresAt: tick + SASUKE_TIMING.burnDuration
    });
  }

  updateBurns() {
    const { enemies, tick } = this.world;
    for (const [enemy, burn] of this.burns) {
      if (!enemies.includes(enemy) || enemy.hp <= 0 || enemy.respawnTimer !== 0 || tick > burn.expiresAt) {
        this.burns.delete(enemy);
        continue;
      }
      if (tick >= burn.nextTick) {
        burn.nextTick += 60;
        this.world.damageEnemy(enemy, burn.amount, 'pyro', false, false, {
          sourceChar: ITEMS.sasuke, sourceStats: burn.stats, skipCoordinated: true
        });
      }
      if (tick === burn.expiresAt || enemy.hp <= 0 || enemy.respawnTimer !== 0) this.burns.delete(enemy);
    }
  }

  update() {
    const { tick, player: p, callbacks } = this.world;
    this.updateBurns();
    if (this.susanooEnd && tick >= this.susanooEnd) {
      this.susanooEnd = 0;
      this.effects.push({ type: 'release', x: p.x, y: p.y, age: 0, duration: 16 });
      callbacks.onPartyPortraitUpdate?.('sasuke');
    }
    for (let i = this.effects.length - 1; i >= 0; i--) {
      const effect = this.effects[i];
      const age = ++effect.age;
      const { type, move, profile } = effect;
      if (move?.step) {
        if (age <= move.windup && profile && this.isActive()) Object.assign(effect, { x: p.x, y: p.y });
        if (type === 'wave' && age === move.windup) this.aimWave(effect);
        if (age >= move.windup) this.advanceProjectile(effect);
      } else if (type === 'chidori' && age >= move.windup) {
        this.advanceChidori(effect);
      } else if (type === 'strike') {
        if (age <= move.contact && profile && this.isActive()) Object.assign(effect, { x: p.x, y: p.y });
        if (age === move.contact) this.resolveStrike(effect);
      } else if (profile && type === 'awaken' && age === 3 && this.showSusanoo) {
        this.damage(effect, this.targets(effect, 46), 22500, 8, 'electro');
      }
      if (effect.age >= effect.duration) {
        if (this.dash === effect) this.dash = null;
        this.effects.splice(i, 1);
      }
    }
  }

  isActive() {
    return this.world.getActiveChar().id === 'sasuke';
  }

  resolveStrike(effect) {
    const { armored, move, combo, profile } = effect;
    const targets = this.targets(effect, move.range, move.width);
    this.damage(effect, targets, (armored ? 11500 : 7100) * move.power,
      (armored ? 6.4 : 4.5) * move.power, armored ? 'electro' : 'phys');
    if (!profile) return;
    pixelAudio.playTone(armored ? 140 - combo * 12 : 270 - combo * 25, 0.09, armored ? 'sawtooth' : 'triangle', 0.06, 0);
    if (armored && targets.length && this.isActive()) {
      this.world.player.shakeTimer = Math.max(this.world.player.shakeTimer, combo === 2 ? 8 : 4);
    }
  }

  advanceChidori(effect) {
    const { axis, profile } = effect;
    const x = effect.x + axis.x * 4.5, y = effect.y + axis.y * 4.5;
    const { player } = this.world;
    const domain = player.infiniteVoidTimer > 0 ? player.infiniteVoidDomain : null;
    if (!this.world.canStandAt(x, y) || (profile && domain && Math.hypot(x - domain.x, y - domain.y) > domain.r - 6)) {
      effect.duration = effect.age;
      this.effects.push({ type: 'impact', x: effect.x, y: effect.y, age: 0, duration: 13, color: '#8acfef' });
      return;
    }
    effect.x = x;
    effect.y = y;
    if (profile && this.dash === effect) {
      this.world.player.x = x;
      this.world.player.y = y;
    }
    const targets = this.targets(effect, 18, 10);
    if (!targets.length) return;
    effect.duration = effect.age;
    const [target] = targets;
    this.effects.push({ type: 'impact', x: target.x, y: target.y, age: 0, duration: 18, color: '#90dcff' });
    this.damage(effect, [target], 22500, 8, 'electro');
    if (profile) pixelAudio.playTone(285, 0.12, 'sawtooth', 0.07, 0);
  }

  aimWave(effect) {
    let aim = null;
    let nearest = Infinity;
    const range = (effect.move.life - effect.move.windup + 1) * effect.move.step;
    for (const enemy of this.targets(effect, range, 26)) {
      const dx = enemy.x - effect.x, dy = enemy.y - effect.y;
      const distance = Math.hypot(dx, dy);
      if (distance < 4 || distance >= nearest) continue;
      nearest = distance;
      aim = { x: dx / distance, y: dy / distance };
    }
    if (aim) effect.axis = aim;
  }

  advanceProjectile(effect) {
    const { move, axis, type, profile } = effect;
    const x = effect.x + axis.x * move.step, y = effect.y + axis.y * move.step;
    const clear = this.world.hasClearLine(effect.x, effect.y, x, y);
    if (clear) {
      effect.x = x;
      effect.y = y;
    }
    const target = clear && this.targets(effect, move.hitRange, move.hitRange)[0];
    if (clear && effect.age < effect.duration && !target) return;
    effect.duration = effect.age;
    const impact = target || effect;
    if (type === 'wave') {
      this.effects.push({ type: 'impact', x: impact.x, y: impact.y, age: 0, duration: 18, color: '#d291ff' });
    } else {
      this.effects.push({ type: 'explosion', x: impact.x, y: impact.y, age: 0, duration: 28, fire: type === 'fireball' });
    }
    if (!clear || !profile) return;
    const blast = this.targets(impact, move.splash).filter(enemy =>
      this.world.hasClearLine(effect.x, effect.y, enemy.x, enemy.y));
    this.damage(effect, blast, move.base, move.scale, type === 'fireball' ? 'pyro' : 'electro');
    if (blast.length) {
      pixelAudio.playTone(type === 'wave' ? 170 : 115, 0.19, 'sawtooth', 0.06, 0);
      if (this.isActive()) this.world.player.shakeTimer = Math.max(this.world.player.shakeTimer, 7);
    }
  }

  drawAura(ctx, x, y) {
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    const tick = this.world.tick;
    ctx.globalAlpha = 0.43 + Math.sin(tick * 0.25) * 0.13;
    ctx.fillStyle = 'rgba(111, 53, 205, 0.34)';
    ctx.strokeStyle = '#ae6dff';
    ctx.beginPath();
    ctx.ellipse(0, 0, 21, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    for (let i = 0; i < 7; i++) {
      const h = (tick * 0.78 + i * 7) % 52;
      const dx = Math.cos(i * 2.7 + h * 0.13) * (16 + h / 8);
      pixelRect(ctx, i % 2 ? '#cca1ff' : '#8f42ff', Math.round(dx), -Math.round(h), 2, 2 + i % 3);
    }
    ctx.restore();
  }

  drawBurn(ctx, enemy, x, y) {
    if (!this.burns.has(enemy)) return;
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    const tick = this.world.tick;
    for (const offset of [-7, 4, 10]) {
      const sway = Math.round(Math.sin((tick + offset * 4) * 0.21) * 2);
      ctx.save();
      ctx.translate(offset, -3 - Math.abs(sway) * 2);
      pixelShape(ctx, '#ad361f', [-4,5,-6,1,-4,-4,-2,-2,-1,-10,2,-7,3,-3,5,-4,6,2,3,5]);
      pixelShape(ctx, '#ff8139', [-3,4,-3,0,-1,-4,0,-1,2,-5,4,1,3,4]);
      pixelRect(ctx, '#ffd471', 0, 0, 2, 3);
      ctx.restore();
    }
    ctx.restore();
  }

  drawWeapon(ctx, x, y, direction, pose) {
    if (!pose) return;
    const age = this.world.tick - pose.start;
    if (age < 0 || age >= pose.duration) return;
    const bow = pose.state === 'bow';
    const wave = pose.state === 'bladeWave';
    const move = SUSANOO_NORMAL.find(entry => entry.state === pose.state);
    if (!bow && !wave && !move) return;
    const axis = getFacingAxis(direction);
    ctx.save();
    ctx.translate(Math.round(x + axis.x * 10), Math.round(y + axis.y * 10 - 24));
    ctx.rotate(Math.atan2(axis.y, axis.x));
    if (bow) {
      const windup = SASUKE_TECHNIQUES.arrow.windup;
      const tension = Math.min(1, age / windup);
      ctx.globalAlpha = Math.min(1, (pose.duration - age) / 8);
      ctx.translate(5, 0);
      pixelShape(ctx, '#5a269d', [-3,-25,3,-24,9,-15,10,-6,8,0,10,6,9,15,3,24,-3,25,2,17,4,8,3,0,4,-8,2,-17]);
      pixelShape(ctx, '#c47aff', [-3,-24,2,-23,7,-15,8,-7,6,0,8,7,7,15,2,23,-3,24,3,14,4,7,3,0,4,-7,3,-14]);
      ctx.strokeStyle = '#f1d8ff';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(-3, -24);
      ctx.lineTo(-3 - (age < windup ? tension * 15 : 3), 0);
      ctx.lineTo(-3, 24);
      ctx.stroke();
      if (age < windup) this.drawArrow(ctx, -tension * 11, 0);
    } else {
      const contact = move?.contact ?? SASUKE_TECHNIQUES.wave.windup;
      const from = move?.from ?? -1.65;
      const to = move?.to ?? 1.03;
      const swing = Math.max(0, Math.min(1, (age - contact + 4) / 9));
      // Short windup, fast follow-through and a longer recovery sell the weight.
      const snap = swing * swing * (3 - 2 * swing);
      ctx.rotate(from + (to - from) * snap);
      const length = wave ? 43 : move === SUSANOO_NORMAL[2] ? 39 : 35;
      pixelRect(ctx, '#54308e', -7, -2, 10, 4);
      pixelRect(ctx, '#9f77eb', 1, -6, 4, 12);
      pixelShape(ctx, '#7e37c7', [4,-5,14,-6,length-5,-4,length,0,length-7,5,10,5,4,3]);
      pixelShape(ctx, '#c389ff', [4,-2,15,-4,length-3,-2,length,0,length-9,2,10,2]);
      pixelShape(ctx, '#fff1ff', [5,0,14,-1,length,0,18,1]);
    }
    ctx.restore();
  }

  draw(ctx) {
    for (const effect of this.effects) {
      const { type, x, y, age, duration, axis, armored, move } = effect;
      const fade = 1 - age / duration;
      ctx.save();
      ctx.translate(Math.round(x), Math.round(y));
      if (type === 'awaken' || type === 'release' || type === 'impact') {
        this.drawPulse(ctx, type, age, fade, effect.color);
      } else if (type === 'explosion') {
        this.drawExplosion(ctx, age, fade, effect.fire);
      } else {
        const elevated = type === 'fireball' ? 24 : armored ? 23 : 15;
        const reach = type === 'fireball' ? 8 : type === 'strike' ? (armored ? 28 : 15) : type === 'chidori' ? 15 : 4;
        ctx.translate(axis.x * reach, axis.y * reach - elevated);
        ctx.rotate(Math.atan2(axis.y, axis.x));
        if (type === 'fireball') {
          this.drawFireball(ctx, age, move.windup);
        } else if (type === 'arrow' && age >= move.windup) {
          this.drawArrow(ctx, 0, 0);
          ctx.globalAlpha = 0.48;
          pixelShape(ctx, '#8d43df', [-43,-1,-13,-5,6,0,-12,5]);
        } else if (type === 'wave' && age >= move.windup) {
          this.drawBladeArc(ctx, 21, 34, 0.23, 0.96);
        } else if (type === 'chidori') {
          const charge = Math.min(1, (age + 2) / move.windup);
          ctx.scale(charge, charge);
          ctx.shadowColor = '#5dcfff';
          ctx.shadowBlur = 10;
          // Electric Chidori core
          ctx.fillStyle = age % 2 ? '#dff7ff' : '#70c4ff';
          ctx.beginPath();
          ctx.arc(2, 0, 5.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(2, 0, 2.5, 0, Math.PI * 2);
          ctx.fill();
          // Crackling jagged lightning arcs around Sasuke's extended hand
          for (let b = 0; b < 5; b++) {
            const ang = age * 0.65 + b * (Math.PI * 2 / 5);
            const r1 = 3;
            const r2 = 8 + (b % 2) * 3;
            const r3 = 13 + ((age + b) % 3) * 2;
            ctx.strokeStyle = b % 2 === 0 ? '#ffffff' : '#66d9ff';
            ctx.lineWidth = b % 2 === 0 ? 1.4 : 1.1;
            ctx.beginPath();
            ctx.moveTo(2 + Math.cos(ang) * r1, Math.sin(ang) * r1);
            ctx.lineTo(2 + Math.cos(ang + 0.4) * r2, Math.sin(ang + 0.4) * r2);
            ctx.lineTo(2 + Math.cos(ang - 0.25) * r3, Math.sin(ang - 0.25) * r3);
            ctx.stroke();
          }
          if (age > move.windup) {
            ctx.globalAlpha = 0.72;
            ctx.strokeStyle = '#9ce8ff';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(-26, -3);
            ctx.lineTo(-14, 2);
            ctx.lineTo(-4, -2);
            ctx.lineTo(4, 0);
            ctx.stroke();
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(-22, 3);
            ctx.lineTo(-10, -2);
            ctx.lineTo(2, 1);
            ctx.stroke();
          }
        } else if (type === 'strike' && age >= move.contact - 2) {
          if (armored) this.drawBladeArc(ctx, 18 + effect.combo * 4, 16 + effect.combo * 5,
            effect.combo === 1 ? 0.44 : -0.32, fade);
          else this.drawTaijutsu(ctx, effect.combo, fade);
        }
      }
      ctx.restore();
    }
  }

  drawTaijutsu(ctx, combo, fade) {
    ctx.globalAlpha = fade;
    if (combo === 0) {
      pixelShape(ctx, '#a8c5e6', [-12,-3,5,-3,12,0,6,3,-9,2]);
      pixelRect(ctx, '#fff1db', 8, -1, 4, 2);
    } else {
      ctx.rotate(combo === 1 ? -0.48 : 0.47);
      ctx.beginPath();
      ctx.ellipse(0, 0, combo === 1 ? 12 : 17, combo === 1 ? 6 : 9, 0, -1.34, 1.45);
      ctx.strokeStyle = '#d7edff';
      ctx.lineWidth = combo === 1 ? 1.4 : 2;
      ctx.stroke();
      pixelRect(ctx, '#f7dfbb', 13, -2, 3, 2);
    }
  }

  drawBladeArc(ctx, reach, spread, tilt, intensity) {
    ctx.rotate(tilt);
    ctx.globalAlpha = intensity;
    ctx.beginPath();
    ctx.moveTo(-reach, -spread);
    ctx.quadraticCurveTo(reach * 2.1, -spread * 0.4, -reach * 0.2, spread);
    ctx.quadraticCurveTo(reach * 1.11, 0, -reach, -spread);
    ctx.fillStyle = '#9345f2';
    ctx.fill();
    ctx.strokeStyle = '#dda5ff';
    ctx.lineWidth = 1.55;
    ctx.beginPath();
    ctx.moveTo(-reach, -spread);
    ctx.quadraticCurveTo(reach * 2.1, -spread * 0.4, -reach * 0.2, spread);
    ctx.stroke();
    pixelRect(ctx, '#fff0ff', reach * 0.7, -4, 3, 3);
  }

  drawFireball(ctx, age, windup) {
    const size = Math.min(1.17, 0.22 + age * 0.088);
    if (age < windup) ctx.translate(age * 0.64, 0);
    ctx.scale(size, size);
    pixelShape(ctx, '#a12820', [-30,1,-18,-7,-23,-9,-8,-13,1,-18,13,-16,21,-9,24,0,20,10,10,17,-2,17,-13,10,-22,9]);
    pixelShape(ctx, '#f35529', [-25,2,-12,-5,-17,-9,-4,-10,3,-15,13,-13,19,-8,22,0,18,9,8,14,-2,13,-13,7,-23,7]);
    pixelShape(ctx, '#ff9e36', [-19,0,-6,-5,1,-12,12,-11,19,-4,19,4,11,10,0,10,-7,5]);
    pixelShape(ctx, '#ffe690', [-9,1,2,-4,8,-10,14,-7,16,0,12,6,5,7,-2,4]);
    for (let i = 0; i < 5; i++) {
      const drift = (age * 2 + i * 8) % 35;
      pixelRect(ctx, i % 2 ? '#ffca58' : '#ee6533', Math.round(3 - drift), Math.round(Math.sin(i * 2 + age * 0.18) * (8 + drift * 0.31)), 3, 2);
    }
  }

  drawArrow(ctx, x, y) {
    ctx.save();
    ctx.translate(x, y);
    pixelShape(ctx, '#9e57ec', [-22,-1,-15,-5,-10,-3,11,-2,12,-6,21,0,12,6,11,2,-10,3,-16,4]);
    pixelShape(ctx, '#fae5ff', [-20,0,-10,-1,12,-1,12,-3,20,0,12,3,12,1]);
    ctx.restore();
  }

  drawExplosion(ctx, age, fade, fire) {
    const radius = 10 + age * (fire ? 1.02 : 1.4);
    ctx.translate(0, -8);
    ctx.globalAlpha = fade;
    ctx.beginPath();
    ctx.ellipse(0, 4, radius, radius * 0.6, 0, 0, Math.PI * 2);
    ctx.fillStyle = fire ? 'rgba(236,70,30,0.35)' : 'rgba(143,77,247,0.38)';
    ctx.fill();
    ctx.strokeStyle = fire ? '#ff9c4d' : '#c27cff';
    ctx.lineWidth = 2.2;
    ctx.stroke();
    for (let i = 0; i < 10; i++) {
      const angle = i * Math.PI / 5 + 0.2;
      ctx.save();
      ctx.translate(Math.round(Math.cos(angle) * radius * 0.57), Math.round(Math.sin(angle) * radius * 0.43 - age * 0.65));
      pixelShape(ctx, i % 2 ? (fire ? '#f5532c' : '#923deb') : (fire ? '#ffd461' : '#e6b7ff'),
        [-4,4,-6,0,-2,-3,0,-9,3,-5,6,1,3,4]);
      ctx.restore();
    }
    const flash = Math.max(0, 15 - age * 0.9);
    if (flash) {
      ctx.beginPath();
      ctx.arc(0, -3, flash, 0, Math.PI * 2);
      ctx.fillStyle = fire ? '#ffdc91' : '#f6deff';
      ctx.fill();
    }
  }

  drawPulse(ctx, type, age, fade, color = '#be82ff') {
    const awaken = type === 'awaken';
    const radius = 5 + age * (awaken ? 1.5 : 1.2);
    ctx.globalAlpha = fade;
    ctx.strokeStyle = color;
    ctx.lineWidth = awaken ? 2 : 1.2;
    ctx.beginPath();
    ctx.ellipse(0, 0, radius, radius * 0.5, 0, 0, Math.PI * 2);
    ctx.stroke();
    if (!awaken) return;
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.scale(side, 1);
      ctx.translate(Math.round(13 + radius * 0.16), -28);
      pixelShape(ctx, 'rgba(131,57,235,0.65)', [-6,24,-12,13,-10,-1,-5,-9,-7,-21,0,-15,6,-9,4,1,9,12,5,24]);
      pixelShape(ctx, '#e2bdff', [-5,15,-7,6,-4,1,-6,-11,-1,-4,0,1,-3,7]);
      ctx.restore();
    }
  }
}
