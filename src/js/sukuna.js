const SUKUNA_DOMAIN_RADIUS = 68;
const SUKUNA_MOVES = {
  attack: { state: 'attack', duration: 14 },
  charged: { state: 'charged', duration: 20 },
  skillE: { state: 'skill', duration: 32 },
  burstQ: { state: 'burst', duration: 6 * 60 }
};

class SukunaCombat {
  constructor(world) {
    this.world = world;
    this.effects = [];
    this.clearActions();
  }

  get domainTimer() { return this.domain ? this.domain.duration - this.domain.age : 0; }

  clearPose() {
    this.combo = 0;
    this.comboEnd = -1;
    this.pose = null;
  }

  clearActions() {
    this.clearPose();
    this.domain = null;
    this.effects.length = 0;
  }

  addMove(action, x, y, direction, combo = 0, profile = null) {
    const move = SUKUNA_MOVES[action];
    const axis = getFacingAxis(direction);
    const pose = { state: move.state, start: this.world.tick, direction, duration: Math.min(24, move.duration) };
    const effect = { action, x, y, axis, duration: move.duration, combo, profile, age: 0 };
    this.effects.push(effect);
    if (action === 'skillE') effect.hit = new Set();
    if (profile) {
      this.pose = pose;
      this.world.player.attackTimer = Math.max(this.world.player.attackTimer, pose.duration);
      this.world.callbacks.onCoopAction?.(action, {
        charId: 'sukuna', mapId: this.world.currentMapId, x, y, facingDir: direction, combo
      });
    }
    return { pose, effect };
  }

  cast(action, combo = 0) {
    const p = this.world.player;
    return this.addMove(action, p.x, p.y, p.facingDir, combo, {
      stats: this.world.engine.getCharacterStats(ITEMS.sukuna),
      fanfare: this.world.getFanfareMult()
    }).effect;
  }

  normal() {
    const { tick } = this.world;
    if (tick > this.comboEnd) this.combo = 0;
    this.cast('attack', this.combo);
    this.combo = (this.combo + 1) % 3;
    this.comboEnd = tick + 45;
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
    this.cast('skillE');
    pixelAudio.playTone(310, 0.11, 'sawtooth', 0.075, 0);
  }

  castBurst() {
    const pulseAge = (this.domain?.age || 0) % 60;
    if (this.domain) this.effects = this.effects.filter(effect => effect !== this.domain);
    this.domain = this.cast('burstQ');
    this.domain.age = pulseAge;
    this.domain.duration += pulseAge;
    const { player: p, engine } = this.world;
    const label = engine.state.lang === 'vi' ? 'PHỤC MA NGỰ TRÙ TỬ!' : 'MALEVOLENT SHRINE!';
    this.world.addFloatingText(p.x, p.y - 49, label, '#ff626e');
    p.shakeTimer = Math.max(p.shakeTimer, 12);
    [99, 144, 196].forEach((tone, i) => pixelAudio.playTone(tone, 0.24, 'triangle', 0.075, i * 0.07));
    return true;
  }

  receive(msg) {
    const { x, y } = msg;
    if (!Number.isFinite(x) || !Number.isFinite(y) || x < 0 || y < 0 || x >= this.world.mapW || y >= this.world.mapH ||
      !Object.hasOwn(SUKUNA_MOVES, msg.action)) return;
    const direction = Object.hasOwn(FACING_AXES, msg.facingDir) ? msg.facingDir : 'down';
    const combo = Number.isInteger(msg.combo) && msg.combo >= 0 && msg.combo <= 2 ? msg.combo : 0;
    const remote = this.world.remotePlayers.get(msg.senderId);
    // The cast persists after a party switch. Only the current Sukuna actor takes the casting pose.
    const previous = msg.action === 'burstQ'
      ? this.effects.find(effect => effect.action === 'burstQ' && effect.senderId === msg.senderId && !effect.profile) : null;
    if (previous) this.effects.splice(this.effects.indexOf(previous), 1);
    const { pose, effect } = this.addMove(msg.action, x, y, direction, combo);
    effect.senderId = msg.senderId;
    if (previous) {
      effect.age = previous.age % 60;
      effect.duration += effect.age;
    }
    if (remote?.charId === 'sukuna') remote.sukunaPose = pose;
  }

  strike(effect, range, amount, { forward = false, burst = false, element = 'pyro' } = {}) {
    const { stats, fanfare } = effect.profile;
    for (const enemy of this.world.enemies) {
      if (enemy.hp <= 0 || enemy.respawnTimer !== 0 || effect.hit?.has(enemy) ||
        (enemy.kind === 'boss' && !this.world.isInBossZone(enemy))) continue;
      const dx = enemy.x - effect.x, dy = enemy.y - effect.y;
      if (Math.hypot(dx, dy) > range || (forward && dx * effect.axis.x + dy * effect.axis.y < -3) ||
        !this.world.hasClearLine(effect.x, effect.y, enemy.x, enemy.y)) continue;
      effect.hit?.add(enemy);
      const crit = Math.random() * 100 < stats.critRate;
      const damage = Math.round(amount * fanfare * (crit ? 1 + stats.critDmg / 100 : 1));
      this.world.damageEnemy(enemy, damage, element, crit, false, { sourceChar: ITEMS.sukuna, isBurstDmg: burst });
    }
  }

  update() {
    for (let i = this.effects.length - 1; i >= 0; i--) {
      const effect = this.effects[i];
      const { action, axis, profile } = effect;
      const age = ++effect.age;
      if (action === 'skillE' && age >= 5) {
        const x = effect.x + axis.x * 4, y = effect.y + axis.y * 4;
        if (!this.world.hasClearLine(effect.x, effect.y, x, y)) {
          effect.duration = age;
        } else {
          effect.x = x;
          effect.y = y;
          if (profile) this.strike(effect, 13, 19500 + 7 * profile.stats.atk + 10 * profile.stats.em, { forward: true });
        }
      } else if (profile) {
        const { atk, em } = profile.stats;
        if (action === 'attack' && age === 4) {
          const finisher = effect.combo === 2;
          this.strike(effect, finisher ? 35 : 27, (7100 + 4.5 * atk) * (finisher ? 1.4 : 1), { forward: true, element: 'phys' });
          pixelAudio.playTone(225 + effect.combo * 35, 0.07, 'triangle', 0.06, 0);
        } else if (action === 'charged' && age === 7) {
          this.strike(effect, 42, 15700 + 6 * atk, { forward: true });
          pixelAudio.playTone(160, 0.13, 'sawtooth', 0.055, 0);
        } else if (action === 'burstQ' && age % 60 === 24) {
          this.strike(effect, SUKUNA_DOMAIN_RADIUS, 9500 + 3.8 * atk + 6 * em, { burst: true });
          pixelAudio.playTone(130, 0.08, 'triangle', 0.035, 0);
        }
      }
      if (age >= effect.duration) {
        if (effect === this.domain) this.domain = null;
        this.effects.splice(i, 1);
      }
    }
  }

  drawDomains(ctx) {
    for (const effect of this.effects) {
      if (effect.action !== 'burstQ') continue;
      const { age, duration, x, y } = effect;
      const scale = Math.min(1, (age + 1) / 24);
      const opacity = Math.min(1, (duration - age) / 20);
      ctx.save();
      ctx.translate(Math.round(x), Math.round(y));
      ctx.globalAlpha = opacity;
      const radius = SUKUNA_DOMAIN_RADIUS * scale;
      ctx.fillStyle = 'rgba(67, 9, 32, 0.47)';
      ctx.strokeStyle = '#d84862';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(0, 0, radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = 'rgba(231, 104, 123, 0.52)';
      ctx.setLineDash([3, 5]);
      ctx.lineDashOffset = -age / 4;
      ctx.beginPath();
      ctx.arc(0, 0, radius * 0.9, 0, Math.PI * 2);
      ctx.stroke();
      ctx.translate(0, -17 * scale);
      ctx.scale(scale, scale);
      this.drawShrine(ctx);
      ctx.restore();
    }
  }

  drawShrine(ctx) {
    pixelRect(ctx, '#211524', -24, 0, 48, 5);
    pixelRect(ctx, '#743049', -20, -3, 40, 3);
    pixelRect(ctx, '#2b172a', -16, -23, 32, 21);
    pixelRect(ctx, '#080916', -6, -22, 12, 20);
    for (const x of [-16, -10, 8, 14]) {
      pixelRect(ctx, '#ac4057', x, -23, 2, 21);
      pixelRect(ctx, '#e47f86', x, -20, 1, 8);
    }
    for (const [y, w] of [[-22, 23], [-34, 18]]) {
      pixelShape(ctx, '#211427', [-w,y,-w+4,y+1,-w+10,y-4,-6,y-8,6,y-8,w-10,y-4,w-4,y+1,w,y,w,y+4,-w,y+4]);
      pixelRect(ctx, '#c45162', -w + 4, y + 2, (w - 4) * 2, 2);
    }
    pixelRect(ctx, '#ffd6ad', -2, -17, 4, 4);
    pixelRect(ctx, '#d85a66', -1, -13, 2, 5);
  }

  draw(ctx) {
    for (const effect of this.effects) {
      const { action, age, duration, axis, combo } = effect;
      ctx.save();
      ctx.translate(Math.round(effect.x), Math.round(effect.y));
      if (action === 'burstQ') {
        const beat = (age + 36) % 60;
        if (age >= 24 && beat < 14) {
          ctx.globalAlpha = 1 - beat / 14;
          for (let i = 0; i < 6; i++) {
            const angle = i * Math.PI / 3 + Math.floor(age / 60) * 0.53;
            ctx.save();
            ctx.translate(Math.cos(angle) * 35, Math.sin(angle) * 35 - 8);
            ctx.rotate(angle + 0.8);
            this.drawSlash(ctx, 24 + beat);
            ctx.restore();
          }
        }
      } else {
        const projectile = action === 'skillE';
        const reach = action === 'charged' ? 22 : 13;
        if (!projectile) ctx.translate(axis.x * reach, axis.y * reach);
        ctx.translate(0, -13);
        ctx.rotate(Math.atan2(axis.y, axis.x));
        ctx.globalAlpha = projectile ? Math.min(1, (age + 1) / 5) : Math.max(0, 1 - age / duration);
        if (action === 'charged') {
          ctx.rotate(-0.32);
          this.drawSlash(ctx, 21);
          ctx.rotate(0.64);
          this.drawSlash(ctx, 21);
        } else {
          ctx.rotate(projectile ? 1.15 : -0.65 + combo * 0.43);
          this.drawSlash(ctx, projectile ? 17 : 11 + combo * 3);
        }
      }
      ctx.restore();
    }
  }

  drawSlash(ctx, width) {
    pixelShape(ctx, '#d63058', [-width,-3,0,-1,width,4,1,3,-width,-1]);
    pixelShape(ctx, '#ffe1cb', [-width,-3,0,0,width,4,0,1]);
  }
}
