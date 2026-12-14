const KAKASHI_LIGHT = '#abf1ff';
const KAKASHI_BLUE = '#5dcfff';
const KAKASHI_VIOLET = '#b28bf7';
const KAKASHI_SUSANOO_TICKS = 12 * 60;
const KAKASHI_NORMALS = ['kunaiCut', 'kunaiBackhand', 'kunaiThrow'];
const KAKASHI_ARMORED_NORMALS = ['susanooCut', 'susanooBackhand', 'susanooHeavy'];

class KakashiCombat {
  constructor(world) {
    this.world = world;
    this.actions = [];
    this.remoteCasts = new Map();
    this.clearActions();
  }

  get susanooTimer() { return Math.max(0, this.susanooUntil - this.world.tick); }
  get showSusanoo() { return this.susanooTimer > 0; }
  get locksMovement() {
    const cast = this.pending;
    return cast?.action === 'charged' && this.world.tick - cast.start <= KAKASHI_POSES[cast.state].hit;
  }

  clearActions() {
    this.actions.length = 0;
    this.remoteCasts.clear();
    this.susanooUntil = 0;
    this.clearPose();
  }

  clearPose() {
    this.pose = null;
    this.pending = null;
    this.combo = 0;
    this.comboExpires = -1;
  }

  normal() {
    if (this.pending && !this.pending.released) return;
    const { tick } = this.world;
    const combo = tick > this.comboExpires ? 0 : this.combo;
    const states = this.showSusanoo ? KAKASHI_ARMORED_NORMALS : KAKASHI_NORMALS;
    this.begin('attack', states[combo], combo);
    this.combo = (combo + 1) % states.length;
    this.comboExpires = tick + 45;
  }

  charged() {
    if (this.pending && !this.pending.released) return;
    const { player: p, engine } = this.world;
    if (p.stamina < 25) {
      this.world.addFloatingText(p.x, p.y - 30, engine.state.lang === 'vi' ? 'Hết thể lực!' : 'Out of Stamina!', '#ff9d2e');
      return;
    }
    p.stamina -= 25;
    p.staminaRegenDelay = 45;
    this.comboExpires = -1;
    this.begin('charged', this.showSusanoo ? 'susanooLunge' : 'chidori');
    pixelAudio.playTone(255, 0.12, 'triangle', 0.055, 0);
  }

  castSkill() {
    if (this.pending && !this.pending.released) return;
    this.begin('skillE', this.showSusanoo ? 'kamuiShuriken' : 'kamui');
  }

  castBurst() {
    const { world } = this;
    const p = world.player;
    this.susanooUntil = world.tick + KAKASHI_SUSANOO_TICKS;
    this.comboExpires = -1;
    this.begin('burstQ', 'susanooRise');
    this.transform(p.x, p.y);
    world.addFloatingText(p.x, p.y - 50, 'SUSANOO!', KAKASHI_LIGHT);
    p.shakeTimer = Math.max(p.shakeTimer, 6);
    pixelAudio.playTone(135, 0.18, 'triangle', 0.07, 0);
    pixelAudio.playTone(340, 0.15, 'triangle', 0.055, 0.04);
    return true;
  }

  begin(action, state, combo = 0) {
    const { world } = this;
    const p = world.player;
    const direction = p.facingDir;
    const timing = KAKASHI_POSES[state];
    const armored = this.showSusanoo;
    const cast = {
      action, state, combo, armored, direction, axis: world.getAimAxis(), start: world.tick, duration: timing.duration,
      x: p.x, y: p.y, released: action === 'burstQ',
      profile: { stats: world.engine.getCharacterStats(ITEMS.kakashi), fanfare: world.getFanfareMult() }
    };
    if (state === 'kamui') cast.target = this.findKamuiTarget(p.x, p.y, direction, cast.axis);
    this.pose = cast;
    this.pending = cast;
    p.attackTimer = Math.max(p.attackTimer, timing.duration);
    if (action === 'charged') {
      p.targetX = null;
      p.targetY = null;
    }
    world.callbacks.onCoopAction?.(action, {
      charId: 'kakashi', mapId: world.currentMapId, x: p.x, y: p.y, facingDir: direction,
      armored, combo, targetX: cast.target?.x, targetY: cast.target?.y
    });
  }

  receive(msg) {
    const { x, y, action } = msg;
    if (!Number.isFinite(x) || !Number.isFinite(y) || x < 0 || y < 0 || x >= this.world.mapW || y >= this.world.mapH) return;
    const direction = Object.hasOwn(FACING_AXES, msg.facingDir) ? msg.facingDir : msg.facingLeft ? 'left' : 'down';
    const combo = Number.isInteger(msg.combo) && msg.combo >= 0 && msg.combo <= 2 ? msg.combo : 0;
    const armored = action === 'burstQ' || msg.armored === true;
    const state = action === 'attack' ? (armored ? KAKASHI_ARMORED_NORMALS : KAKASHI_NORMALS)[combo]
      : action === 'charged' ? (armored ? 'susanooLunge' : 'chidori')
      : action === 'skillE' ? (armored ? 'kamuiShuriken' : 'kamui') : action === 'burstQ' ? 'susanooRise' : null;
    if (!state) return;
    const cast = { action, state, direction, armored, combo, x, y, start: this.world.tick,
      duration: KAKASHI_POSES[state].duration };
    if (state === 'kamui') {
      const { targetX, targetY } = msg;
      cast.target = Number.isFinite(targetX) && Number.isFinite(targetY) && Math.hypot(targetX-x, targetY-y) <= 115
        ? { x: targetX, y: targetY } : this.findKamuiTarget(x, y, direction);
    }
    const remote = this.world.remotePlayers.get(msg.senderId);
    if (remote?.charId === 'kakashi') {
      remote.kakashiPose = cast;
      remote.kakashiSusanoo = armored;
    }
    if (action === 'burstQ') {
      this.remoteCasts.delete(msg.senderId);
      this.transform(x, y);
    } else {
      this.remoteCasts.set(msg.senderId, cast);
    }
  }

  validTarget(enemy) {
    return enemy.hp > 0 && enemy.respawnTimer === 0 &&
      (enemy.kind !== 'boss' || this.world.isInBossZone(enemy));
  }

  findKamuiTarget(x, y, direction, axisOverride = null) {
    const axis = axisOverride || getFacingAxis(direction);
    let chosen = null, distance = 106;
    for (const enemy of this.world.enemies) {
      if (!this.validTarget(enemy)) continue;
      const dx = enemy.x - x, dy = enemy.y - y;
      const along = dx * axis.x + dy * axis.y;
      const dist = Math.hypot(dx, dy);
      if (along < 3 || dist >= distance || Math.abs(dx * axis.y - dy * axis.x) > 13 + along * 0.42) continue;
      if (!this.world.hasClearLine(x, y, enemy.x, enemy.y)) continue;
      distance = dist;
      chosen = enemy;
    }
    if (chosen) return { x: chosen.x, y: chosen.y };
    let tx = x, ty = y;
    for (let i = 0; i < 14; i++) {
      const nx = tx + axis.x * 4, ny = ty + axis.y * 4;
      if (!this.world.hasClearLine(tx, ty, nx, ny)) break;
      tx = nx;
      ty = ny;
    }
    return { x: tx, y: ty };
  }

  update() {
    const { world, pending } = this;
    if (pending) {
      const age = world.tick - pending.start;
      const { hit } = KAKASHI_POSES[pending.state];
      if (pending.action === 'charged' && age > hit - 9 && age <= hit) this.dash(pending);
      if (!pending.released && age === hit) this.release(pending, world.player);
      if (age >= pending.duration) {
        this.pending = null;
        this.pose = null;
      }
    }

    for (const [id, cast] of this.remoteCasts) {
      if (world.tick - cast.start < KAKASHI_POSES[cast.state].hit) continue;
      const remote = world.remotePlayers.get(id);
      if (!remote || remote.charId === 'kakashi') this.release(cast, remote || cast);
      this.remoteCasts.delete(id);
    }

    for (let index = this.actions.length - 1; index >= 0; index--) {
      const effect = this.actions[index];
      if (effect.start === world.tick) continue;
      const age = world.tick - effect.start;
      if (age >= effect.duration) {
        this.actions.splice(index, 1);
        continue;
      }
      if (effect.type === 'kunai' || effect.type === 'shuriken') {
        if (this.projectileStep(effect)) this.actions.splice(index, 1);
      } else if (effect.type === 'vortex' && effect.profile) {
        this.updateVortex(effect, age);
      }
    }
  }

  dash(cast) {
    const { world } = this;
    const p = world.player;
    const axis = cast.axis || getFacingAxis(cast.direction);
    let step = cast.armored ? 5.5 : 5;
    for (const enemy of world.enemies) {
      if (!this.validTarget(enemy)) continue;
      const dx = enemy.x - p.x, dy = enemy.y - p.y;
      const along = dx * axis.x + dy * axis.y;
      const across = Math.abs(dx * axis.y - dy * axis.x);
      if (along >= 0 && across < (cast.armored ? 13 : 9)) step = Math.min(step, Math.max(0, along - 9));
    }
    const x = p.x + axis.x * step, y = p.y + axis.y * step;
    const domain = p.infiniteVoidTimer > 0 ? p.infiniteVoidDomain : null;
    if (step <= 0 || (domain && Math.hypot(x-domain.x, y-domain.y) > domain.r - 6) ||
      !world.canStandAt(x, y) || !world.hasClearLine(p.x, p.y, x, y)) return;
    if ((world.tick - cast.start) % 2 === 0) {
      this.effect('dashTrail', p.x, p.y, 10, { direction: cast.direction, armored: cast.armored });
    }
    p.x = x;
    p.y = y;
  }

  effect(type, x, y, duration, extra = {}) {
    this.actions.push({ type, x, y, start: this.world.tick, duration, ...extra });
  }

  release(cast, actor) {
    const { world } = this;
    const { armored, direction, state, combo, profile } = cast;
    const { x, y } = actor;
    const axis = cast.axis || getFacingAxis(direction);
    const offset = getKakashiHandOffset(direction, state, KAKASHI_POSES[state].hit, armored);
    const handX = x + offset.x, handY = y + offset.y;
    cast.released = true;
    if (state === 'kamui') {
      const target = cast.target;
      this.effect('vortex', target.x, target.y, 42, { profile });
      if (profile) {
        this.label(x, y, 'Kamui!', KAKASHI_VIOLET);
        pixelAudio.playTone(221, 0.18, 'triangle', 0.07, 0);
      }
      return;
    }
    if (state === 'kunaiThrow' || state === 'kamuiShuriken') {
      if (armored) {
        const hit = KAKASHI_POSES[state].hit;
        const hands = [0, 1].map(i => getKakashiHandOffset(direction, state, hit, true, i));
        const sideAxis = { x: -axis.y, y: axis.x };
        for (let i = 0; i < 2; i++) {
          const hand = hands[i], other = hands[1 - i];
          const lateral = (hand.x - other.x) * sideAxis.x + (hand.y - other.y) * sideAxis.y;
          const spread = Math.sign(lateral) || (i === 0 ? 1 : -1);
          const lane = spread * Math.max(4, Math.min(10, Math.abs(lateral) / 2));
          const angle = Math.atan2(axis.y, axis.x) + spread * 0.17;
          this.effect('shuriken', x + hand.x, y + hand.y, 24, {
            groundX: x + sideAxis.x * lane, groundY: y + sideAxis.y * lane,
            vx: Math.cos(angle) * 6.4, vy: Math.sin(angle) * 6.4, profile, spin: spread
          });
        }
        if (profile) this.label(x, y, world.engine.state.lang === 'vi' ? 'Song Phi Tiêu Kamui!' : 'Twin Kamui Shuriken!', KAKASHI_LIGHT);
      } else {
        this.effect('kunai', handX, handY, 21, {
          groundX: x, groundY: y, vx: axis.x * 6.2, vy: axis.y * 6.2, profile
        });
      }
      if (profile) pixelAudio.playTone(660, 0.08, 'triangle', 0.055, 0);
      return;
    }

    const charged = cast.action === 'charged';
    const lightning = state === 'chidori';
    this.effect(lightning ? 'lightning' : 'slash', handX, handY, charged ? 16 : 11,
      { direction, armored, charged, reverse: state.endsWith('Backhand') });
    if (!profile) return;
    const { atk, em } = profile.stats;
    const range = lightning ? 33 : armored ? (charged ? 56 : 42 + combo * 3) : 28;
    const base = lightning ? 23000 + 12 * atk + 17 * em
      : armored ? (charged ? 26000 + 10 * atk + 12 * em : (10500 + 7 * atk) * (combo === 2 ? 1.35 : 1))
      : 6800 + 5 * atk;
    for (const enemy of world.enemies) {
      if (!this.validTarget(enemy)) continue;
      const dx = enemy.x - x, dy = enemy.y - y;
      if (dx * axis.x + dy * axis.y < 0 || Math.hypot(dx, dy) > range ||
        !world.hasClearLine(x, y, enemy.x, enemy.y)) continue;
      this.hit(enemy, base, charged || armored ? 'electro' : 'phys', profile);
    }
    if (charged) {
      world.player.shakeTimer = Math.max(world.player.shakeTimer, armored ? 10 : 7);
      this.label(x, y, lightning ? 'Chidori!' : world.engine.state.lang === 'vi' ? 'Trảm Kích Susanoo!' : 'Susanoo Lunge!', KAKASHI_LIGHT);
    }
    pixelAudio.playTone(charged ? 173 : 450 + combo * 72, charged ? 0.13 : 0.07, charged ? 'sawtooth' : 'triangle', 0.055, 0);
  }

  projectileStep(effect) {
    const { world } = this;
    const { vx, vy, profile, type } = effect;
    const x = effect.groundX + vx, y = effect.groundY + vy;
    if (!world.hasClearLine(effect.groundX, effect.groundY, x, y)) {
      this.effect('impact', effect.x, effect.y, 11, { armored: type === 'shuriken' });
      return true;
    }
    effect.groundX = x;
    effect.groundY = y;
    effect.x += vx;
    effect.y += vy;
    const range = type === 'shuriken' ? 12 : 9;
    const enemy = world.enemies.find(en => this.validTarget(en) && (en.x - x) * vx + (en.y - y) * vy >= -range * 3 &&
      Math.hypot(en.x-x, en.y-y) < range && world.hasClearLine(x, y, en.x, en.y));
    if (!enemy) return false;
    this.effect('impact', effect.x, effect.y, 14, { armored: type === 'shuriken' });
    if (profile) {
      const { atk, em } = profile.stats;
      this.hit(enemy, type === 'shuriken' ? 12500 + 8 * atk + 8 * em : 9000 + 6 * atk, type === 'shuriken' ? 'electro' : 'phys', profile);
    }
    return true;
  }

  updateVortex(effect, age) {
    const { world } = this;
    if (age > 23) return;
    for (const enemy of world.enemies) {
      if (!this.validTarget(enemy)) continue;
      const dx = effect.x - enemy.x, dy = effect.y - enemy.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 39 || !world.hasClearLine(effect.x, effect.y, enemy.x, enemy.y)) continue;
      if (age === 21) {
        const { atk, em } = effect.profile.stats;
        this.hit(enemy, 25500 + 9 * atk + 16 * em, 'electro', effect.profile);
        continue;
      }
      if (age < 5 || enemy.kind === 'boss' || enemy.isBoss || enemy.kind === 'dummy') continue;
      if (dist > 8) {
        const nx = enemy.x + dx / dist, ny = enemy.y + dy / dist;
        if (world.canStandAt(nx, ny)) {
          enemy.x = nx;
          enemy.y = ny;
        }
      }
      enemy.freezeTimer = Math.max(enemy.freezeTimer || 0, 2);
    }
    if (age === 21) {
      world.player.shakeTimer = Math.max(world.player.shakeTimer, 7);
      pixelAudio.playTone(127, 0.19, 'sawtooth', 0.065, 0);
    }
  }

  hit(enemy, base, element, profile) {
    const { stats, fanfare } = profile;
    const crit = Math.random() * 100 < stats.critRate;
    const amount = Math.round(base * fanfare * (crit ? 1 + stats.critDmg / 100 : 1));
    this.world.damageEnemy(enemy, amount, element, crit, false, { sourceChar: ITEMS.kakashi, sourceStats: stats });
  }

  label(x, y, text, color) {
    this.world.addFloatingText(x, y - (this.showSusanoo ? 54 : 34), text, color);
  }

  transform(x, y) {
    this.effect('transform', x, y, 20);
    this.world.spawnElementalBurst(x, y - 11, 'electro', 13);
  }

  draw(ctx) {
    for (const effect of this.actions) drawKakashiEffect(ctx, effect, this.world.tick);
  }
}
