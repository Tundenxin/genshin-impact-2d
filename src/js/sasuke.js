const SASUKE_TIMING = {
  reveal: 12,
  duration: 12 * 60
};
const SASUKE_ACTIONS = {
  attack: 'attack', charged: 'charged', skillE: 'skill', burstQ: 'burst'
};

class SasukeCombat {
  constructor(world) {
    this.world = world;
    this.effects = [];
    this.clearPose();
  }

  get susanooTimer() { return Math.max(0, this.susanooEnd - this.world.tick); }
  get showSusanoo() { return this.susanooTimer > 0 && this.world.tick >= this.revealAt; }
  get transforming() { return this.susanooTimer > 0 && !this.showSusanoo; }
  get locksMovement() { return this.transforming || !!this.dash; }

  clearPose() {
    this.susanooEnd = 0;
    this.revealAt = 0;
    this.pose = null;
    this.combo = 0;
    this.comboEnd = -1;
    this.cancelDash();
  }

  cancelDash() {
    if (this.dash) {
      this.dash.profile = null;
      this.dash.age = this.dash.duration;
      this.dash = null;
    }
  }

  clearActions() {
    const hadForm = this.showSusanoo;
    this.clearPose();
    this.effects.length = 0;
    if (hadForm) this.world.callbacks.onPartyUpdate?.();
  }

  spawn(action, x, y, direction, armored, combo, profile = null) {
    const type = action === 'burstQ' ? 'awaken'
      : action === 'skillE' ? (armored ? 'arrow' : 'chidori')
      : action === 'charged' ? (armored ? 'sweep' : 'fireball') : 'slash';
    const duration = { awaken: 34, arrow: 35, chidori: 17, sweep: 20, fireball: 32, slash: 14 }[type];
    const pose = { state: SASUKE_ACTIONS[action], direction, start: this.world.tick, duration: Math.min(duration, 24) };
    const effect = { type, x, y, axis: getFacingAxis(direction), armored, combo, profile, age: 0, duration };
    if (type === 'chidori') effect.hit = new Set();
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
    p.attackTimer = Math.max(p.attackTimer, pose.duration);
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
    this.cast('charged');
    pixelAudio.playTone(this.showSusanoo ? 164 : 280, 0.12, 'triangle', 0.075, 0);
  }

  castSkill() {
    if (this.transforming) return;
    this.cancelDash();
    const effect = this.cast('skillE');
    if (effect.type === 'chidori') this.dash = effect;
    pixelAudio.playTone(470, 0.14, 'sawtooth', 0.06, 0);
  }

  castBurst() {
    if (this.transforming) return false;
    const { tick, player: p } = this.world;
    this.cancelDash();
    const armored = this.showSusanoo;
    if (!armored) this.revealAt = tick + SASUKE_TIMING.reveal;
    this.susanooEnd = (armored ? tick : this.revealAt) + SASUKE_TIMING.duration;
    this.comboEnd = -1;
    this.cast('burstQ');
    p.shakeTimer = Math.max(p.shakeTimer, 12);
    [147, 196, 294].forEach((tone, i) => pixelAudio.playTone(tone, 0.2, 'triangle', 0.08, i * 0.06));
    return true;
  }

  receive(msg) {
    const { x, y, action } = msg;
    if (!Number.isFinite(x) || !Number.isFinite(y) || x < 0 || y < 0 || x >= this.world.mapW || y >= this.world.mapH ||
      !Object.hasOwn(SASUKE_ACTIONS, action)) return;
    const direction = Object.hasOwn(FACING_AXES, msg.facingDir) ? msg.facingDir : 'down';
    const combo = Number.isInteger(msg.combo) && msg.combo >= 0 && msg.combo <= 2 ? msg.combo : 0;
    const { pose } = this.spawn(action, x, y, direction, msg.susanoo === true, combo);
    const remote = this.world.remotePlayers.get(msg.senderId);
    if (remote?.charId === 'sasuke') remote.sasukePose = pose;
  }

  targets(effect, range, forward = false) {
    return this.world.enemies.filter(enemy =>
      enemy.hp > 0 && enemy.respawnTimer === 0 && !effect.hit?.has(enemy) &&
      (enemy.kind !== 'boss' || this.world.isInBossZone(enemy)) &&
      Math.hypot(enemy.x - effect.x, enemy.y - effect.y) <= range &&
      (!forward || (enemy.x - effect.x) * effect.axis.x + (enemy.y - effect.y) * effect.axis.y >= -4) &&
      this.world.hasClearLine(effect.x, effect.y, enemy.x, enemy.y)
    );
  }

  damage(effect, range, base, atkScaling, element, forward = false) {
    if (!effect.profile) return;
    const { stats, fanfare } = effect.profile;
    for (const enemy of this.targets(effect, range, forward)) {
      effect.hit?.add(enemy);
      const crit = Math.random() * 100 < stats.critRate;
      const amount = Math.round((base + atkScaling * stats.atk) * fanfare * (crit ? 1 + stats.critDmg / 100 : 1));
      this.world.damageEnemy(enemy, amount, element, crit, false, {
        sourceChar: ITEMS.sasuke, isBurstDmg: effect.type === 'awaken'
      });
    }
  }

  update() {
    const { tick, player: p, callbacks } = this.world;
    if (this.susanooEnd && tick === this.revealAt) {
      this.world.addFloatingText(p.x, p.y - 65, 'SUSANOO!', '#d2a2ff');
      p.shakeTimer = Math.max(p.shakeTimer, 9);
      callbacks.onPartyUpdate?.();
    }
    if (this.susanooEnd && tick >= this.susanooEnd) {
      this.susanooEnd = 0;
      this.effects.push({ type: 'release', x: p.x, y: p.y, age: 0, duration: 16 });
      callbacks.onPartyUpdate?.();
    }
    for (let i = this.effects.length - 1; i >= 0; i--) {
      const effect = this.effects[i];
      const age = ++effect.age;
      const { type, armored, combo, profile } = effect;
      if ((type === 'fireball' || type === 'arrow') && age >= 5) {
        this.advanceProjectile(effect);
      } else if (type === 'chidori' && age >= 5 && age <= effect.duration) {
        this.advanceChidori(effect);
      } else if (profile && type === 'slash' && age === 5) {
        this.damage(effect, (armored ? 39 : 29) + combo * 3, (armored ? 10400 : 7100) + combo * 1000,
          armored ? 5.7 : 4.4, armored ? 'electro' : 'phys', true);
        pixelAudio.playTone(240 + combo * 42, 0.08, 'triangle', 0.055, 0);
      } else if (profile && type === 'sweep' && age === 7) {
        this.damage(effect, 53, 21800, 7.5, 'electro', true);
      } else if (profile && type === 'awaken' && age === SASUKE_TIMING.reveal && this.showSusanoo) {
        this.damage(effect, 46, 22500, 8, 'electro');
      }
      if (effect.age >= effect.duration) {
        if (this.dash === effect) this.dash = null;
        this.effects.splice(i, 1);
      }
    }
  }

  advanceChidori(effect) {
    const { axis, profile } = effect;
    const x = effect.x + axis.x * 4.5, y = effect.y + axis.y * 4.5;
    if (!this.world.canStandAt(x, y)) {
      effect.duration = effect.age;
      return;
    }
    effect.x = x;
    effect.y = y;
    if (profile && this.dash === effect) {
      this.world.player.x = x;
      this.world.player.y = y;
    }
    this.damage(effect, 17, 19600, 7.2, 'electro', true);
  }

  advanceProjectile(effect) {
    const arrow = effect.type === 'arrow';
    const step = arrow ? 5.5 : 3.6;
    const x = effect.x + effect.axis.x * step, y = effect.y + effect.axis.y * step;
    const clear = this.world.hasClearLine(effect.x, effect.y, x, y);
    if (clear) {
      effect.x = x;
      effect.y = y;
    }
    if (clear && effect.age < effect.duration && !this.targets(effect, arrow ? 14 : 13, true).length) return;
    effect.duration = effect.age;
    this.effects.push({ type: 'impact', x: effect.x, y: effect.y, armored: arrow, age: 0, duration: 15 });
    if (clear) this.damage(effect, arrow ? 30 : 24, arrow ? 26200 : 15000, arrow ? 8.5 : 5.2, arrow ? 'electro' : 'pyro');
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

  draw(ctx) {
    for (const effect of this.effects) {
      const { type, x, y, age, duration, axis, combo, armored } = effect;
      const fade = 1 - age / duration;
      ctx.save();
      ctx.translate(Math.round(x), Math.round(y));
      if (type === 'awaken' || type === 'release' || type === 'impact') {
        this.drawPulse(ctx, type, age, fade, armored);
      } else {
        const elevated = type === 'arrow' || armored ? 22 : 13;
        const reach = type === 'sweep' ? 26 : type === 'slash' || type === 'chidori' ? 12 : 4;
        ctx.translate(axis.x * reach, axis.y * reach - elevated);
        ctx.rotate(Math.atan2(axis.y, axis.x));
        if (type === 'fireball') {
          pixelShape(ctx, '#ea6233', [-16,-2,-9,-4,-3,-8,4,-7,9,-3,10,3,5,7,-3,7,-10,4]);
          pixelShape(ctx, '#ffe486', [-9,0,-1,-4,5,-3,7,1,3,4,-4,3]);
        } else if (type === 'arrow') {
          pixelShape(ctx, '#935aff', [-24,0,-6,-4,8,-3,17,0,8,3,-6,4]);
          pixelShape(ctx, '#f6dbff', [-19,0,9,-1,16,0,9,1]);
        } else if (type === 'chidori') {
          const color = age % 2 ? '#e3fbff' : '#80baff';
          pixelShape(ctx, color, [-22,0,-10,-4,-16,-6,-5,-5,0,-10,3,-4,11,0,4,4,2,9,-3,3,-11,6]);
          pixelRect(ctx, '#fff', 1, -2, 4, 4);
        } else {
          ctx.globalAlpha = fade;
          ctx.rotate(type === 'sweep' ? 0.48 : -0.38 + combo * 0.32);
          const width = type === 'sweep' ? 24 : armored ? 20 : 13;
          pixelShape(ctx, armored ? '#9d58ff' : '#819fce', [-width,-4,-3,-2,width,4,2,5,-width,-1]);
          pixelShape(ctx, '#eee5ff', [-width,-4,2,0,width,4,1,3]);
        }
      }
      ctx.restore();
    }
  }

  drawPulse(ctx, type, age, fade, armored) {
    const awaken = type === 'awaken';
    const radius = 5 + age * (awaken ? 1.5 : 1.2);
    ctx.globalAlpha = fade;
    ctx.strokeStyle = type === 'impact' && !armored ? '#ff983c' : '#be82ff';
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
