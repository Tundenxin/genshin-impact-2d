const SUKUNA_DOMAIN_RADIUS = 118;
const SUKUNA_SLASH_RANGE = 96;
const SUKUNA_COMBO_STATES = ['sukunaJab', 'sukunaHook', 'sukunaHeavy'];
const SUKUNA_MOVES = {
  attack: { state: 'sukunaJab', duration: 22 },
  charged: { state: 'sukunaWorldSlash', duration: 38 },
  skillE: { state: 'sukunaFuga', duration: 42 },
  burstQ: { state: 'sukunaShrine', duration: 360 }
};

class SukunaCombat {
  constructor(world) {
    this.world = world;
    this.effects = [];
    this.clearActions();
  }

  get domainTimer() { return this.domain ? this.domain.duration - this.domain.age : 0; }

  clearPose() {
    if (this.pending && !this.pending.released && this.pending.action !== 'burstQ') {
      this.pending.duration = this.pending.age;
    }
    this.pending = null;
    this.queuedFuga = null;
    this.combo = 0;
    this.comboEnd = -1;
    this.pose = null;
  }

  clearActions() {
    this.clearPose();
    this.domain = null;
    this.effects.length = 0;
  }

  addMove(action, x, y, direction, combo = 0, profile = null, senderId = null) {
    const move = SUKUNA_MOVES[action];
    const state = action === 'attack' ? SUKUNA_COMBO_STATES[combo] : move.state;
    const timing = SUKUNA_POSE_TIMINGS[state];
    const pose = { state, start: this.world.tick, direction, duration: timing.duration };
    const effect = {
      action, pose, x, y, axis: profile ? this.world.getAimAxis() : getFacingAxis(direction), duration: move.duration, hitTick: timing.hit,
      combo, profile, senderId, age: 0, released: false
    };
    if (action === 'charged') {
      effect.hit = new Set();
      effect.shards = Array.from({ length: 20 }, (_, index) => ({
        at: 7 + Math.floor(index / 2) * 9 + Math.random() * 5,
        side: index % 2 ? 1 : -1, speed: 0.4 + Math.random() * 0.6,
        size: 2 + Math.random() * 4, angle: Math.random() - 0.5
      }));
    } else if (action === 'burstQ') {
      effect.slashes = [];
    }
    this.effects.push(effect);
    if (profile) {
      this.pending = effect;
      this.pose = pose;
      this.world.player.attackTimer = Math.max(this.world.player.attackTimer, pose.duration);
      this.world.callbacks.onCoopAction?.(action, {
        charId: 'sukuna', mapId: this.world.currentMapId, x, y, facingDir: direction, combo
      });
    }
    return effect;
  }

  cast(action, combo = 0, direction = this.world.player.facingDir) {
    const p = this.world.player;
    return this.addMove(action, p.x, p.y, direction, combo, {
      stats: this.world.engine.getCharacterStats(ITEMS.sukuna),
      fanfare: this.world.getFanfareMult()
    });
  }

  normal() {
    const { tick } = this.world;
    if (tick > this.comboEnd) this.combo = 0;
    this.cast('attack', this.combo);
    this.combo = (this.combo + 1) % SUKUNA_COMBO_STATES.length;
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
    const direction = this.world.player.facingDir;
    if (this.pending && this.world.tick - this.pending.pose.start < this.pending.hitTick + 3) {
      this.queuedFuga = direction;
      return;
    }
    this.queuedFuga = null;
    this.beginFuga(direction);
  }

  beginFuga(direction) {
    this.cast('skillE', 0, direction);
    pixelAudio.playTone(392, 0.13, 'triangle', 0.06, 0);
  }

  castBurst() {
    if (this.pending && !this.pending.released && this.pending.action !== 'burstQ') return false;
    const previous = this.domain;
    this.domain = this.cast('burstQ');
    this.replaceDomain(previous, this.domain);
    const { player: p, engine } = this.world;
    const name = engine.state.lang === 'vi' ? 'PHỤC MA NGỰ TRÙ TỬ!' : 'MALEVOLENT SHRINE!';
    this.world.addFloatingText(p.x, p.y - 49, name, '#ff7681');
    p.shakeTimer = Math.max(p.shakeTimer, 9);
    [99, 144, 196].forEach((tone, i) => pixelAudio.playTone(tone, 0.24, 'triangle', 0.075, i * 0.07));
    return true;
  }

  replaceDomain(previous, next) {
    if (!previous) return;
    this.effects.splice(this.effects.indexOf(previous), 1);
    next.age = previous.age < 20 ? previous.age : 20 + previous.age % 20;
    next.duration += next.age;
    next.released = next.age >= next.hitTick;
  }

  receive(msg) {
    const { x, y } = msg;
    if (!Number.isFinite(x) || !Number.isFinite(y) || x < 0 || y < 0 || x >= this.world.mapW || y >= this.world.mapH ||
      !Object.hasOwn(SUKUNA_MOVES, msg.action)) return;
    const direction = Object.hasOwn(FACING_AXES, msg.facingDir) ? msg.facingDir : 'down';
    const combo = Number.isInteger(msg.combo) && msg.combo >= 0 && msg.combo < SUKUNA_COMBO_STATES.length ? msg.combo : 0;
    const remote = this.world.remotePlayers.get(msg.senderId);
    const previous = msg.action === 'burstQ'
      ? this.effects.find(effect => effect.action === 'burstQ' && effect.senderId === msg.senderId && !effect.profile) : null;
    const effect = this.addMove(msg.action, x, y, direction, combo, null, msg.senderId);
    if (previous) this.replaceDomain(previous, effect);
    if (remote?.charId === 'sukuna') remote.sukunaPose = effect.pose;
  }

  damage(effect, enemy, amount, { element = 'pyro', alwaysCrit = false, burst = false } = {}) {
    if (!effect.profile) return;
    const { stats, fanfare } = effect.profile;
    const crit = alwaysCrit || Math.random() * 100 < stats.critRate;
    const damage = Math.round(amount * fanfare * (crit ? 1 + stats.critDmg / 100 : 1));
    this.world.damageEnemy(enemy, damage, element, crit, false, { sourceChar: ITEMS.sukuna, sourceStats: stats, isBurstDmg: burst });
  }

  canHit(enemy) {
    return enemy.hp > 0 && enemy.respawnTimer === 0 && (enemy.kind !== 'boss' || this.world.isInBossZone(enemy));
  }

  update() {
    for (let i = this.effects.length - 1; i >= 0; i--) {
      const effect = this.effects[i];
      if (++effect.age >= effect.duration) {
        if (effect === this.domain) this.domain = null;
        this.effects.splice(i, 1);
        continue;
      }
      if (effect.action === 'burstQ') {
        this.updateDomain(effect);
      } else if (effect.action === 'charged' || effect.action === 'attack' || effect.action === 'skillE') {
        if (effect.age === effect.hitTick) this.release(effect);
        if (effect.released && effect.action === 'charged') this.advanceCut(effect);
        if (effect.released && effect.action === 'skillE' && effect.age > effect.hitTick) this.advanceFuga(effect);
      }
    }
    if (this.queuedFuga && this.world.tick - this.pending.pose.start >= this.pending.hitTick + 3) {
      const direction = this.queuedFuga;
      this.queuedFuga = null;
      this.beginFuga(direction);
    }
  }

  release(effect) {
    const { world } = this;
    const { action, pose, profile, axis, combo } = effect;
    const actor = profile ? world.player : world.remotePlayers.get(effect.senderId);
    if (actor && (profile || actor.charId === 'sukuna')) {
      effect.x = actor.x;
      effect.y = actor.y;
    }
    const offset = getSukunaHandOffset(pose.direction, pose.state, effect.hitTick);
    effect.drawX = effect.x + offset.x;
    effect.drawY = effect.y + offset.y;
    effect.released = true;
    if (action === 'attack') {
      if (!profile) return;
      const finisher = combo === 2;
      const reach = finisher ? 35 : 27;
      for (const enemy of world.enemies) {
        if (!this.canHit(enemy)) continue;
        const dx = enemy.x - effect.x, dy = enemy.y - effect.y;
        if (dx * axis.x + dy * axis.y < 0 || Math.hypot(dx, dy) > reach ||
          !world.hasClearLine(effect.x, effect.y, enemy.x, enemy.y)) continue;
        this.damage(effect, enemy, (7100 + 4.5 * profile.stats.atk) * (finisher ? 1.4 : 1), { element: 'phys' });
      }
      pixelAudio.playTone(finisher ? 184 : 250 + combo * 35, 0.07, 'triangle', 0.06, 0);
      return;
    }

    if (!profile) return;
    const vi = world.engine.state.lang === 'vi';
    const cut = action === 'charged';
    const title = cut ? (vi ? 'NHÁT CHÉM THẾ GIỚI!' : 'WORLD CUTTING SLASH!') : (vi ? 'Khai: Hỏa Tiễn!' : 'Open: Fuga!');
    world.addFloatingText(effect.x, effect.y - 33, title, cut ? '#ff506d' : '#ffd38b');
    world.player.shakeTimer = Math.max(world.player.shakeTimer, cut ? 8 : 4);
    pixelAudio.playTone(cut ? 150 : 392, 0.15, 'sawtooth', 0.07, 0);
    pixelAudio.playTone(cut ? 420 : 646, 0.1, 'triangle', 0.05, 0.03);
  }

  advanceCut(effect) {
    const { axis, age, hitTick, profile } = effect;
    if (!profile || age > hitTick + 5) return;
    const reach = Math.min(SUKUNA_SLASH_RANGE, (age - hitTick + 1) * 18);
    for (const enemy of this.world.enemies) {
      if (!this.canHit(enemy) || effect.hit.has(enemy)) continue;
      const dx = enemy.x - effect.x, dy = enemy.y - effect.y;
      const along = dx * axis.x + dy * axis.y;
      const across = Math.abs(dx * axis.y - dy * axis.x);
      if (along < 0 || along > reach || across > 16) continue;
      effect.hit.add(enemy);
      this.damage(effect, enemy, 24000 + 8 * profile.stats.atk, { alwaysCrit: true });
    }
  }

  advanceFuga(effect) {
    const { world } = this;
    const { axis, age, profile } = effect;
    const speed = 6;
    const dx = axis.x * speed, dy = axis.y * speed;
    const x = effect.x + dx, y = effect.y + dy;
    if (!world.hasClearLine(effect.x, effect.y, x, y)) {
      this.explodeFuga(effect);
      return;
    }
    effect.x = x;
    effect.y = y;
    effect.drawX += dx;
    effect.drawY += dy;
    if (age % 2 === 0) world.spawnElementalBurst(effect.drawX - dx, effect.drawY - dy, 'pyro', 2);
    const direct = world.enemies.find(enemy => this.canHit(enemy) &&
      (enemy.x - x) * axis.x + (enemy.y - y) * axis.y >= -6 &&
      Math.hypot(enemy.x - x, enemy.y - y) <= 13 && world.hasClearLine(x, y, enemy.x, enemy.y));
    if (direct && profile) {
      const { atk, em } = profile.stats;
      this.damage(effect, direct, 22500 + 7.5 * atk + 11 * em);
    }
    if (direct || age === effect.duration - 1) this.explodeFuga(effect, direct);
  }

  explodeFuga(effect, direct = null) {
    const { x, y, drawX, drawY, profile } = effect;
    this.effects.push({ action: 'fugaExplosion', x: drawX, y: drawY, age: 0, duration: 26 });
    effect.duration = effect.age + 1;
    this.world.spawnElementalBurst(drawX, drawY, 'pyro', 17);
    if (!profile) return;
    const { atk, em } = profile.stats;
    for (const enemy of this.world.enemies) {
      if (enemy === direct || !this.canHit(enemy) || Math.hypot(enemy.x - x, enemy.y - y) > 36 ||
        !this.world.hasClearLine(x, y, enemy.x, enemy.y)) continue;
      this.damage(effect, enemy, 16500 + 5 * atk + 8 * em);
    }
    this.world.player.shakeTimer = Math.max(this.world.player.shakeTimer, 10);
    pixelAudio.playTone(127, 0.22, 'sawtooth', 0.075, 0);
  }

  updateDomain(effect) {
    const { age, profile, x, y, slashes } = effect;
    if (age === effect.hitTick) effect.released = true;
    for (const cut of slashes) cut.life--;
    while (slashes.length && slashes[0].life <= 0) slashes.shift();
    if (age >= 16 && age % 5 === 0) {
      for (let i = 0; i < 4; i++) {
        const angle = Math.random() * Math.PI * 2;
        const distance = Math.sqrt(Math.random()) * (SUKUNA_DOMAIN_RADIUS - 12);
        slashes.push({ x: Math.cos(angle) * distance, y: Math.sin(angle) * distance,
          angle: Math.random() * Math.PI * 2, width: 9 + Math.random() * 13, life: 10 });
      }
    }
    if (!profile || age < 20 || age % 20 !== 0) return;
    const { atk, em } = profile.stats;
    for (const enemy of this.world.enemies) {
      if (!this.canHit(enemy) || Math.hypot(enemy.x - x, enemy.y - y) > SUKUNA_DOMAIN_RADIUS ||
        !this.world.hasClearLine(x, y, enemy.x, enemy.y)) continue;
      this.damage(effect, enemy, 7200 + 2.8 * atk + 4.5 * em, { burst: true });
      slashes.push({ x: enemy.x - x, y: enemy.y - y - 6, angle: Math.random() * Math.PI * 2,
        width: 10, life: 10 });
    }
    pixelAudio.playTone(135 + Math.random() * 45, 0.07, 'sawtooth', 0.035, 0);
  }

  drawDomains(ctx) {
    for (const effect of this.effects) {
      if (effect.action === 'burstQ') drawSukunaDomain(ctx, effect);
    }
  }

  draw(ctx) {
    for (const effect of this.effects) drawSukunaEffect(ctx, effect);
  }
}
