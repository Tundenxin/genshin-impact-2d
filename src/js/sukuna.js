const SUKUNA_DOMAIN_RADIUS = 118;
const SUKUNA_COMBO_STATES = ['sukunaJab', 'sukunaHook', 'sukunaHeavy'];
const SUKUNA_MOVES = {
  attack: { state: 'sukunaJab', duration: 14 },
  charged: { state: 'sukunaWorldSlash', duration: 22 },
  skillE: { state: 'sukunaFuga', duration: 34 },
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
    const poseState = action === 'attack' ? (SUKUNA_COMBO_STATES[combo] || 'sukunaJab') : move.state;
    const pose = { state: poseState, start: this.world.tick, direction, duration: Math.min(24, move.duration) };
    const effect = { action, x, y, axis, duration: move.duration, combo, profile, age: 0 };
    if (action === 'charged') {
      // Precompute shatter shards along the World Cutting Slash line
      effect.shards = Array.from({ length: 12 }, (_, idx) => ({
        t: 10 + idx * 7,
        side: idx % 2 === 0 ? 1 : -1,
        spd: 0.45 + (idx % 3) * 0.25,
        rot: (idx * 0.9) % Math.PI
      }));
    } else if (action === 'burstQ') {
      effect.randomSlashes = [];
    }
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
    const label = engine.state.lang === 'vi' ? 'NHÁT CHÉM THẾ GIỚI!' : 'WORLD CUTTING SLASH!';
    this.world.addFloatingText(p.x, p.y - 36, label, '#ff4d6a');
    p.shakeTimer = Math.max(p.shakeTimer, 10);
  }

  castSkill() {
    const { player: p, engine } = this.world;
    this.cast('skillE');
    const label = engine.state.lang === 'vi' ? 'Khai: Hỏa Tiễn!' : 'Open: Fuga!';
    this.world.addFloatingText(p.x, p.y - 34, label, '#ffb347');
    pixelAudio.playTone(392, 0.12, 'sawtooth', 0.075, 0);
    pixelAudio.playTone(587, 0.14, 'triangle', 0.06, 0.06);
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
      if (action === 'skillE' && age >= 6) {
        const x = effect.x + axis.x * 5.2, y = effect.y + axis.y * 5.2;
        if (!this.world.hasClearLine(effect.x, effect.y, x, y)) {
          this.effects.push({ action: 'fuga_explosion', x: effect.x, y: effect.y, axis, age: 0, duration: 24 });
          if (profile) {
            this.strike({ x: effect.x, y: effect.y, axis, profile }, 38, 26000 + 8 * profile.stats.atk + 12 * profile.stats.em, {});
          }
          pixelAudio.playTone(145, 0.22, 'sawtooth', 0.08, 0);
          effect.duration = age;
        } else {
          effect.x = x;
          effect.y = y;
          if (age % 2 === 0) {
            this.world.spawnElementalBurst(effect.x, effect.y - 10, 'pyro', 2);
          }
          if (profile) {
            const hitCountBefore = effect.hit.size;
            this.strike(effect, 15, 22500 + 7.5 * profile.stats.atk + 11 * profile.stats.em, { forward: true });
            if (effect.hit.size > hitCountBefore) {
              this.effects.push({ action: 'fuga_explosion', x: effect.x, y: effect.y, axis, age: 0, duration: 24 });
              this.strike({ x: effect.x, y: effect.y, axis, profile, hit: effect.hit }, 36, 16500 + 5 * profile.stats.atk + 8 * profile.stats.em, {});
              pixelAudio.playTone(145, 0.22, 'sawtooth', 0.08, 0);
              effect.duration = age;
            }
          }
        }
      } else if (action === 'burstQ') {
        // Spawn many random wide-area slashes inside Malevolent Shrine
        if (age >= 18 && age % 5 === 0) {
          for (let s = 0; s < 3; s++) {
            const ang = Math.random() * Math.PI * 2;
            const dist = 14 + Math.random() * (SUKUNA_DOMAIN_RADIUS - 18);
            effect.randomSlashes.push({
              ox: Math.cos(ang) * dist,
              oy: Math.sin(ang) * dist - 6,
              rot: Math.random() * Math.PI * 2,
              len: 16 + Math.random() * 18,
              life: 11,
              maxLife: 11
            });
          }
        }
        for (let r = effect.randomSlashes.length - 1; r >= 0; r--) {
          effect.randomSlashes[r].life--;
          if (effect.randomSlashes[r].life <= 0) effect.randomSlashes.splice(r, 1);
        }
        if (profile && age >= 20 && age % 20 === 0) {
          const { atk, em } = profile.stats;
          this.strike(effect, SUKUNA_DOMAIN_RADIUS, 7200 + 2.8 * atk + 4.5 * em, { burst: true });
          pixelAudio.playTone(135 + Math.random() * 45, 0.07, 'sawtooth', 0.035, 0);
        }
      } else if (profile) {
        const { atk } = profile.stats;
        if (action === 'attack' && age === 4) {
          const finisher = effect.combo === 2;
          this.strike(effect, finisher ? 35 : 27, (7100 + 4.5 * atk) * (finisher ? 1.4 : 1), { forward: true, element: 'phys' });
          pixelAudio.playTone(225 + effect.combo * 35, 0.07, 'triangle', 0.06, 0);
        } else if (action === 'charged' && age === 6) {
          // World Cutting Slash: straight 92px line cutting everything in half!
          effect.hit = new Set();
          const px = -axis.y, py = axis.x;
          for (const enemy of this.world.enemies) {
            if (enemy.hp <= 0 || enemy.respawnTimer !== 0 || (enemy.kind === 'boss' && !this.world.isInBossZone(enemy))) continue;
            const dx = enemy.x - effect.x, dy = enemy.y - effect.y;
            const proj = dx * axis.x + dy * axis.y;
            const perp = Math.abs(dx * px + dy * py);
            if (proj >= -4 && proj <= 94 && perp <= 24) {
              const crit = true;
              const dmg = Math.round((24000 + 8 * atk) * profile.fanfare * (1 + profile.stats.critDmg / 100));
              this.world.damageEnemy(enemy, dmg, 'pyro', crit, false, { sourceChar: ITEMS.sukuna });
            }
          }
          pixelAudio.playTone(150, 0.16, 'sawtooth', 0.07, 0);
          pixelAudio.playTone(420, 0.11, 'square', 0.04, 0.03);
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
    // Stepped stone foundation & cursed mist
    pixelRect(ctx, '#1b111e', -32, 2, 64, 6);
    pixelRect(ctx, '#381b2c', -28, -2, 56, 4);
    pixelRect(ctx, '#743049', -24, -5, 48, 3);
    // Skulls at the base of Malevolent Shrine
    for (const sx of [-22, -14, 12, 20]) {
      pixelRect(ctx, '#e8d7c5', sx, -4, 3, 3);
      pixelRect(ctx, '#211524', sx + 1, -3, 1, 1);
    }
    // Dark shrine chamber & 4 vermilion-black pillars
    pixelRect(ctx, '#261425', -20, -28, 40, 24);
    pixelRect(ctx, '#090713', -8, -27, 16, 23);
    for (const x of [-20, -13, 11, 18]) {
      pixelRect(ctx, '#a6364f', x, -28, 3, 24);
      pixelRect(ctx, '#e47f86', x + 1, -25, 1, 10);
    }
    // Double curved pagoda roofs with upturned eaves
    for (const [y, w] of [[-27, 29], [-40, 22]]) {
      pixelShape(ctx, '#1d1122', [-w,y,-w+5,y+2,-w+12,y-4,-7,y-9,7,y-9,w-12,y-4,w-5,y+2,w,y,w,y+4,-w,y+4]);
      pixelRect(ctx, '#c4465a', -w + 5, y + 2, (w - 5) * 2, 2);
      pixelRect(ctx, '#f2a288', -w + 8, y + 1, (w - 8) * 2, 1);
    }
    // Demonic skull crest on upper gable
    pixelRect(ctx, '#f2d9bf', -3, -22, 6, 5);
    pixelRect(ctx, '#180c16', -2, -20, 1, 2);
    pixelRect(ctx, '#180c16', 1, -20, 1, 2);
    pixelRect(ctx, '#d8455b', -1, -17, 2, 6);
  }

  draw(ctx) {
    for (const effect of this.effects) {
      const { action, age, duration, axis, combo } = effect;
      ctx.save();
      ctx.translate(Math.round(effect.x), Math.round(effect.y));
      if (action === 'burstQ') {
        // Many random wide-area slashes scattered across Malevolent Shrine
        if (effect.randomSlashes) {
          for (const rs of effect.randomSlashes) {
            ctx.save();
            ctx.translate(Math.round(rs.ox), Math.round(rs.oy));
            ctx.rotate(rs.rot);
            ctx.globalAlpha = Math.max(0, rs.life / rs.maxLife);
            this.drawSlash(ctx, rs.len);
            ctx.restore();
          }
        }
      } else if (action === 'fuga_explosion') {
        const p = age / duration;
        ctx.globalAlpha = Math.max(0, 1 - p);
        const r = 10 + p * 32;
        ctx.fillStyle = 'rgba(255, 110, 30, 0.45)';
        ctx.beginPath();
        ctx.arc(0, -10, r, 0, Math.PI * 2);
        ctx.fill();
        // Rising flame pillar
        pixelShape(ctx, '#ff5924', [-r * 0.45, 0, -r * 0.28, -36 * (1 - p * 0.3), 0, -48 * (1 - p * 0.2), r * 0.28, -36 * (1 - p * 0.3), r * 0.45, 0]);
        pixelShape(ctx, '#ffe27a', [-r * 0.22, 0, 0, -34 * (1 - p * 0.25), r * 0.22, 0]);
      } else if (action === 'charged') {
        // World Cutting Slash: straight red cutting beam + split-in-half shattering shards!
        ctx.translate(0, -12);
        ctx.rotate(Math.atan2(axis.y, axis.x));
        const p = age / duration;
        const alpha = Math.max(0, 1 - Math.max(0, p - 0.35) / 0.65);
        ctx.globalAlpha = alpha;
        const len = Math.min(92, age * 15);
        // Dark spatial split crack behind the red beam
        ctx.fillStyle = '#12040a';
        ctx.fillRect(0, -3, len, 6);
        // Straight crimson-red cutting beam with white core
        ctx.fillStyle = '#ff1f44';
        ctx.fillRect(0, -2, len, 4);
        ctx.fillStyle = '#fff0e8';
        ctx.fillRect(0, -1, len, 2);
        // Shattering debris pieces splitting apart in two halves!
        if (effect.shards) {
          for (const sh of effect.shards) {
            if (sh.t > len) continue;
            const sep = age * sh.spd;
            ctx.save();
            ctx.translate(sh.t, sh.side * (3 + sep));
            ctx.rotate(sh.rot + age * 0.12 * sh.side);
            pixelRect(ctx, '#1b0912', -3, -2, 6, 4);
            pixelRect(ctx, '#ff3d5c', -2, -1, 4, 2);
            ctx.restore();
          }
        }
      } else if (action === 'skillE') {
        // Fuga: Divine Flame Arrow drawn from hand then fired straight!
        ctx.translate(0, -13);
        ctx.rotate(Math.atan2(axis.y, axis.x));
        if (age < 6) {
          const pull = age / 6;
          ctx.strokeStyle = '#ff9d2e';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(8, 0, 13, -1.15, 1.15);
          ctx.stroke();
          ctx.strokeStyle = '#ffe999';
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(12, -11);
          ctx.lineTo(12 - pull * 6, 0);
          ctx.lineTo(12, 11);
          ctx.stroke();
        }
        // Blazing fire arrow shaft + arrowhead
        ctx.globalAlpha = Math.min(1, (age + 1) / 4);
        pixelShape(ctx, '#ff4d1f', [-12, -2, 8, -3, 18, 0, 8, 3, -12, 2]);
        pixelShape(ctx, '#ffae38', [-8, -1, 7, -2, 16, 0, 7, 2, -8, 1]);
        pixelShape(ctx, '#fff7cc', [0, -1, 13, 0, 0, 1]);
      } else {
        // Normal Attack: subtle fist wind-impact burst (no sword slash!)
        const reach = 14 + combo * 2;
        ctx.translate(axis.x * reach, axis.y * reach - 12);
        ctx.globalAlpha = Math.max(0, 1 - age / duration);
        const r = 4 + (age / duration) * (combo === 2 ? 11 : 7);
        ctx.strokeStyle = combo === 2 ? '#ff8b66' : '#ffdcc8';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  drawSlash(ctx, width) {
    pixelShape(ctx, '#d63058', [-width,-3,0,-1,width,4,1,3,-width,-1]);
    pixelShape(ctx, '#ffe1cb', [-width,-3,0,0,width,4,0,1]);
  }
}
