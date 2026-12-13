const BROLY_TIMING = {
  superDuration: 14 * 60,
  reveal: 8,
  stamina: 25
};
const BROLY_GREEN = '#94fa52';
const BROLY_GLOW = '#e8ffc0';

class BrolyCombat {
  constructor(world) {
    this.world = world;
    this.superStart = 0;
    this.superEnd = 0;
    this.combo = 0;
    this.comboEnd = -1;
    this.pose = null;
    this.effects = [];
  }

  get superTimer() { return Math.max(0, this.superEnd - this.world.tick); }
  get showSuper() { return this.superTimer > 0 && this.world.tick >= this.superStart + BROLY_TIMING.reveal; }

  clearPose() {
    this.superEnd = 0;
    this.combo = 0;
    this.comboEnd = -1;
    this.pose = null;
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

  setPose(state, duration, direction = this.world.player.facingDir) {
    this.pose = { state, duration, direction, start: this.world.tick };
  }

  addEffect(type, x, y, direction, duration, data = {}) {
    this.effects.push({ type, x, y, direction, axis: getFacingAxis(direction), duration, age: 0, ...data });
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

  damageArea(effect, range, amount, element, forward = false, burst = false) {
    if (!effect.profile) return;
    const { stats, fanfare } = effect.profile;
    for (const enemy of this.world.enemies) {
      if (!this.validTarget(enemy) || Math.hypot(enemy.x - effect.x, enemy.y - effect.y) > range) continue;
      const dx = enemy.x - effect.x;
      const dy = enemy.y - effect.y;
      if (forward && dx * effect.axis.x + dy * effect.axis.y < -4) continue;
      if (!this.world.hasClearLine(effect.x, effect.y, enemy.x, enemy.y)) continue;
      const crit = Math.random() * 100 < stats.critRate;
      const multiplier = crit ? 1 + stats.critDmg / 100 : 1;
      this.world.damageEnemy(enemy, Math.round(amount * fanfare * multiplier), element, crit, false, {
        sourceChar: ITEMS.broly,
        isBurstDmg: burst
      });
    }
  }

  normal() {
    const { player: p, tick } = this.world;
    if (tick > this.comboEnd) this.combo = 0;
    const combo = this.combo;
    this.combo = (combo + 1) % 3;
    this.comboEnd = tick + 44;
    const superMode = this.showSuper;
    const profile = this.profile();
    p.attackTimer = combo === 2 ? 16 : 12;
    this.setPose('attack', p.attackTimer);
    this.addEffect('punch', p.x, p.y, p.facingDir, 12, { combo, superMode });
    const damage = (7500 + 5 * profile.stats.atk) * (combo === 2 ? 1.3 : 1) * (superMode ? 1.3 : 1);
    this.damageArea(
      { x: p.x, y: p.y, axis: getFacingAxis(p.facingDir), profile },
      combo === 2 ? 36 : 28, damage, superMode ? 'geo' : 'phys', true
    );
    pixelAudio.playTone(170 + combo * 40, 0.08, 'triangle', 0.065, 0);
    this.send('attack', { combo });
  }

  charged() {
    const { player: p, engine } = this.world;
    if (p.stamina < BROLY_TIMING.stamina) {
      this.world.addFloatingText(p.x, p.y - 36, engine.state.lang === 'vi' ? 'Hết thể lực!' : 'Out of Stamina!', '#ff9d2e');
      return;
    }
    p.stamina -= BROLY_TIMING.stamina;
    p.staminaRegenDelay = 45;
    p.attackTimer = 20;
    this.comboEnd = -1;
    this.setPose('charged', 20);
    this.addEffect('slam', p.x, p.y, p.facingDir, 24, { superMode: this.showSuper, profile: this.profile() });
    this.send('charged');
  }

  castSkill() {
    if (this.superTimer > 0 && !this.showSuper) return;
    const { player: p, engine } = this.world;
    const superMode = this.showSuper;
    p.attackTimer = Math.max(p.attackTimer, 18);
    this.setPose('skill', 22);
    this.addEffect('cannon', p.x, p.y, p.facingDir, superMode ? 39 : 31, { superMode, profile: this.profile() });
    const label = superMode
      ? (engine.state.lang === 'vi' ? 'Sao Băng Khổng Lồ!' : 'Gigantic Meteor!')
      : 'Eraser Cannon!';
    this.world.addFloatingText(p.x, p.y - 38, label, BROLY_GREEN);
    pixelAudio.playTone(250, 0.12, 'sawtooth', 0.05, 0);
    pixelAudio.playTone(570, 0.15, 'triangle', 0.075, 0.09);
    this.send('skillE');
  }

  castBurst() {
    if (this.superTimer > 0 && !this.showSuper) return false;
    const { player: p, tick, engine } = this.world;
    if (!this.showSuper) this.superStart = tick;
    this.superEnd = tick + BROLY_TIMING.superDuration;
    this.comboEnd = -1;
    p.attackTimer = Math.max(p.attackTimer, 26);
    p.shakeTimer = Math.max(p.shakeTimer, 14);
    this.setPose('burst', 28);
    this.addEffect('transform', p.x, p.y, p.facingDir, 36, { profile: this.profile() });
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
    const profile = {
      attack: ['punch', 12], charged: ['slam', 24], skillE: ['cannon', superMode ? 39 : 31], burstQ: ['transform', 36]
    };
    if (!Object.hasOwn(profile, msg.action)) return;
    const [type, duration] = profile[msg.action];
    const combo = Math.max(0, Math.min(2, Math.floor(Number(msg.combo) || 0)));
    this.addEffect(type, msg.x, msg.y, direction, duration, { superMode, combo });
    if (!remote) return;
    if (type === 'transform' && !superMode) remote.brolyRevealAt = tick + BROLY_TIMING.reveal;
    const state = type === 'cannon' ? 'skill' : type === 'transform' ? 'burst' : msg.action;
    remote.brolyPose = { state, start: tick, duration, direction };
  }

  update() {
    const { tick, player: p, callbacks } = this.world;
    if (this.superEnd && tick === this.superStart + BROLY_TIMING.reveal) callbacks.onPartyUpdate?.();
    if (this.superEnd && tick >= this.superEnd) {
      this.clearPose();
      this.addEffect('release', p.x, p.y, p.facingDir, 18);
      callbacks.onPartyUpdate?.();
    }
    for (let i = this.effects.length - 1; i >= 0; i--) {
      const effect = this.effects[i];
      effect.age++;
      if (effect.type === 'slam' && effect.age === 7 && effect.profile) {
        const damage = (16500 + 7 * effect.profile.stats.atk) * (effect.superMode ? 1.35 : 1);
        this.damageArea(effect, effect.superMode ? 48 : 37, damage, effect.superMode ? 'geo' : 'phys');
        this.world.player.shakeTimer = Math.max(this.world.player.shakeTimer, 8);
      } else if (effect.type === 'transform' && effect.age === BROLY_TIMING.reveal && this.showSuper) {
        if (effect.profile) this.damageArea(effect, 46, 23000 + 8 * effect.profile.stats.atk, 'geo', false, true);
      } else if (effect.type === 'cannon' && effect.age >= 7) {
        this.advanceCannon(effect);
      }
      if (effect.age >= effect.duration) this.effects.splice(i, 1);
    }
  }

  advanceCannon(effect) {
    const speed = effect.superMode ? 4.2 : 3.65;
    const x = effect.x + effect.axis.x * speed, y = effect.y + effect.axis.y * speed;
    const wall = this.world.isSolidAtPixel(x, y);
    if (!wall) {
      effect.x = x;
      effect.y = y;
    }
    const contact = !wall && this.world.enemies.some(enemy => this.validTarget(enemy) &&
      Math.hypot(enemy.x - x, enemy.y - y) <= (effect.superMode ? 17 : 13) &&
      this.world.hasClearLine(x, y, enemy.x, enemy.y));
    if (!wall && !contact && effect.age < effect.duration) return;

    effect.age = effect.duration;
    this.addEffect('impact', effect.x, effect.y, effect.direction, effect.superMode ? 22 : 15, { superMode: effect.superMode });
    if (wall || !effect.profile) return;
    const { atk, em } = effect.profile.stats;
    const amount = (23000 + 8 * atk + 14 * em) * (effect.superMode ? 1.45 : 1);
    this.damageArea(effect, effect.superMode ? 34 : 20, amount, 'geo');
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
      const { type, x, y, age, duration, axis, superMode } = effect;
      const fade = 1 - age / duration;
      ctx.save();
      ctx.translate(Math.round(x), Math.round(y));
      if (type === 'punch') {
        ctx.translate(axis.x * (12 + age), -12 + axis.y * (12 + age));
        ctx.rotate(Math.atan2(axis.y, axis.x));
        ctx.globalAlpha = fade;
        pixelShape(ctx, superMode ? BROLY_GREEN : '#f4d5b1', [-10,-6,-1,-3,10,-2,13,0,9,3,-1,3,-10,6,-5,0]);
      } else if (type === 'cannon') {
        if (age < 7) ctx.translate(axis.x * 9, axis.y * 9);
        ctx.translate(0, -13);
        const scale = age < 7 ? 0.5 + age / 14 : 1;
        ctx.scale(scale, scale);
        const radius = superMode ? 11 : 7;
        ctx.strokeStyle = '#64ce29';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, 0, radius + Math.sin(age) * 1.5, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = superMode ? '#cffc68' : '#a3f45c';
        ctx.beginPath();
        ctx.arc(0, 0, radius, 0, Math.PI * 2);
        ctx.fill();
        pixelRect(ctx, '#faffd9', -2, -2, 4, 4);
      } else {
        const transform = type === 'transform';
        const progress = type === 'slam' ? Math.max(0, age - 6) : age;
        const radius = transform ? 10 + age * 1.7 : 4 + progress * (superMode ? 2.15 : 1.8);
        ctx.globalAlpha = fade;
        ctx.strokeStyle = type === 'slam' && !superMode ? '#e4cd8d' : BROLY_GREEN;
        ctx.lineWidth = transform ? 2 : 1.25;
        ctx.beginPath();
        ctx.ellipse(0, 0, radius, radius * 0.54, 0, 0, Math.PI * 2);
        ctx.stroke();
        if (transform) {
          ctx.strokeStyle = BROLY_GLOW;
          ctx.beginPath();
          ctx.ellipse(0, -8, radius * 0.68, radius * 0.56, 0, 0, Math.PI * 2);
          ctx.stroke();
          this.drawAura(ctx, 0, 0, fade);
        }
        for (let i = 0; i < (transform ? 10 : 6); i++) {
          const theta = i * Math.PI / (transform ? 5 : 3) + age * 0.02;
          const sx = Math.round(Math.cos(theta) * radius);
          const sy = Math.round(Math.sin(theta) * radius * 0.54 - (transform ? age * 1.05 : 0));
          pixelRect(ctx, i % 2 ? BROLY_GLOW : BROLY_GREEN, sx, sy, 2, 3 + i % 2);
        }
      }
      ctx.restore();
    }
  }
}
