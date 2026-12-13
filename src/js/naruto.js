// Naruto uses separate sprite sheets and attack effects for each chakra form.
const NARUTO_TIMING = {
  sageDuration: 12 * 60,
  reveal: 6,
  staminaCost: 25
};
const NARUTO_GOLD = '#ffbd50';
const NARUTO_CYAN = '#7ceaff';

class NarutoCombat {
  constructor(world) {
    this.world = world;
    this.sageStart = 0;
    this.sageEnd = 0;
    this.combo = 0;
    this.comboEnd = -1;
    this.pose = null;
    this.actions = [];
  }

  get sageTimer() { return Math.max(0, this.sageEnd - this.world.tick); }
  get showSage() { return this.sageTimer > 0 && this.world.tick >= this.sageStart + NARUTO_TIMING.reveal; }

  clearPose() {
    this.sageEnd = 0;
    this.pose = null;
    this.combo = 0;
    this.comboEnd = -1;
  }

  clearActions() {
    const changedForm = this.showSage;
    this.clearPose();
    this.actions.length = 0;
    if (changedForm) this.world.callbacks.onPartyUpdate?.();
  }

  setPose(state, duration) {
    this.pose = { state, duration, start: this.world.tick, direction: this.world.player.facingDir };
  }

  send(action, extra = {}) {
    const { player, currentMapId, callbacks } = this.world;
    callbacks.onCoopAction?.(action, {
      charId: 'naruto', mapId: currentMapId,
      x: player.x, y: player.y, facingDir: player.facingDir, sage: this.showSage, ...extra
    });
  }

  addAction(type, x, y, direction, duration, extra = {}) {
    const action = { type, x, y, direction, axis: getFacingAxis(direction), duration, age: 0, ...extra };
    this.actions.push(action);
    return action;
  }

  profile() {
    return { stats: this.world.engine.getCharacterStats(ITEMS.naruto), fanfare: this.world.getFanfareMult() };
  }

  validTarget(enemy) {
    return enemy.respawnTimer === 0 && enemy.hp > 0 &&
      (enemy.kind !== 'boss' || this.world.isInBossZone(enemy));
  }

  hit(enemy, amount, element, profile) {
    const { fanfare, stats } = profile;
    const crit = Math.random() * 100 < stats.critRate;
    const multiplier = crit ? 1 + stats.critDmg / 100 : 1;
    this.world.damageEnemy(enemy, Math.round(amount * multiplier * fanfare), element, crit, false, {
      sourceChar: ITEMS.naruto
    });
  }

  normal() {
    const { player, enemies, tick } = this.world;
    if (tick > this.comboEnd) this.combo = 0;
    const combo = this.combo;
    const lastStrike = combo === 3;
    this.combo = (combo + 1) % 4;
    this.comboEnd = tick + 42;
    const sage = this.showSage;
    const profile = this.profile();
    const range = lastStrike ? 35 : 28;
    const amount = (6700 + 5 * profile.stats.atk) * (sage ? 1.25 : 1) * (lastStrike ? 1.22 : 1);
    const direction = player.facingDir;
    const axis = getFacingAxis(direction);

    player.attackTimer = lastStrike ? 15 : 12;
    this.setPose('attack', player.attackTimer);
    this.addAction('punch', player.x, player.y, direction, 12, { sage, combo });
    for (const enemy of enemies) {
      if (!this.validTarget(enemy) || Math.hypot(enemy.x - player.x, enemy.y - player.y) > range) continue;
      if (!this.world.isForwardStrikeReachable(enemy, player.x, player.y, axis)) continue;
      this.hit(enemy, amount, sage ? 'anemo' : 'phys', profile);
    }

    pixelAudio.playTone(300 + combo * 70, 0.08, 'triangle', 0.055, 0);
    this.send('attack', { combo });
  }

  charged() {
    const { player, engine } = this.world;
    if (player.stamina < NARUTO_TIMING.staminaCost) {
      this.world.addFloatingText(player.x, player.y - 32, engine.state.lang === 'vi' ? 'Hết thể lực!' : 'Out of Stamina!', '#ff9d2e');
      return;
    }
    player.stamina -= NARUTO_TIMING.staminaCost;
    player.staminaRegenDelay = 45;
    player.attackTimer = 17;
    this.comboEnd = -1;
    this.setPose('charged', 20);
    this.spawnClones(player.x, player.y, player.facingDir, this.showSage, this.profile());
    this.world.addFloatingText(player.x, player.y - 34, engine.state.lang === 'vi' ? 'Ảnh Phân Thân!' : 'Shadow Clones!', '#f7ddba');
    pixelAudio.playTone(270, 0.11, 'triangle', 0.07, 0);
    this.send('charged');
  }

  spawnClones(x, y, direction, sage, profile = null) {
    for (const side of [-1, 1]) this.addAction('clone', x, y, direction, 29, { side, profile, sage });
  }

  castSkill() {
    if (this.sageTimer > 0 && !this.showSage) return;
    const { player, engine } = this.world;
    const sage = this.showSage;
    player.attackTimer = Math.max(player.attackTimer, 16);
    this.setPose('skill', 22);
    this.addAction('projectile', player.x, player.y, player.facingDir, sage ? 31 : 24, { sage, profile: this.profile() });
    const label = sage
      ? (engine.state.lang === 'vi' ? 'Phong Độn: Loa Toàn Thủ Lý Kiếm!' : 'Wind Style: Rasenshuriken!')
      : (engine.state.lang === 'vi' ? 'Loa Toàn Hoàn!' : 'Rasengan!');
    this.world.addFloatingText(player.x, player.y - 36, label, sage ? NARUTO_GOLD : NARUTO_CYAN);
    pixelAudio.playTone(440, 0.1, 'triangle', 0.065, 0);
    pixelAudio.playTone(sage ? 1046.5 : 783.99, 0.14, 'sine', 0.07, 0.07);
    this.send('skillE');
  }

  castBurst() {
    if (this.sageTimer > 0 && !this.showSage) return false;
    const { player, tick, engine } = this.world;
    if (!this.showSage) this.sageStart = tick;
    this.sageEnd = tick + NARUTO_TIMING.sageDuration;
    this.comboEnd = -1;
    player.attackTimer = Math.max(player.attackTimer, 24);
    player.shakeTimer = Math.max(player.shakeTimer, 12);
    this.setPose('burst', 26);
    this.addAction('transform', player.x, player.y, player.facingDir, 34);
    this.world.spawnElementalBurst(player.x, player.y - 9, 'geo', 36);
    this.world.addFloatingText(player.x, player.y - 38,
      engine.state.lang === 'vi' ? 'TIÊN NHÂN LỤC ĐẠO!' : 'SIX PATHS SAGE MODE!', NARUTO_GOLD);
    [220, 440, 659.25, 880].forEach((f, i) => pixelAudio.playTone(f, 0.18, 'triangle', 0.07, i * 0.065));
    this.send('burstQ');
    return true;
  }

  receive(msg) {
    const { mapW, mapH, remotePlayers, tick } = this.world;
    if (!Number.isFinite(msg.x) || !Number.isFinite(msg.y) || msg.x < 0 || msg.y < 0 || msg.x >= mapW || msg.y >= mapH) return;
    const direction = Object.hasOwn(FACING_AXES, msg.facingDir) ? msg.facingDir : 'down';
    const remote = remotePlayers.get(msg.senderId);
    const sage = typeof msg.sage === 'boolean' ? msg.sage : !!remote?.narutoSage;
    let state;
    let duration;
    switch (msg.action) {
      case 'attack':
        state = 'attack';
        duration = 12;
        this.addAction('punch', msg.x, msg.y, direction, duration, { sage, combo: Math.max(0, Math.min(3, Math.floor(Number(msg.combo) || 0))) });
        break;
      case 'charged':
        state = 'charged';
        duration = 20;
        this.spawnClones(msg.x, msg.y, direction, sage);
        break;
      case 'skillE':
        state = 'skill';
        duration = 22;
        this.addAction('projectile', msg.x, msg.y, direction, sage ? 31 : 24, { sage });
        break;
      case 'burstQ':
        state = 'burst';
        duration = 26;
        this.addAction('transform', msg.x, msg.y, direction, 34);
        if (remote && !sage) remote.narutoRevealAt = tick + NARUTO_TIMING.reveal;
        break;
      default:
        return;
    }
    if (remote) remote.narutoPose = { state, duration, direction, start: tick };
  }

  update() {
    const { player, tick, callbacks } = this.world;
    if (this.sageEnd && tick === this.sageStart + NARUTO_TIMING.reveal) {
      callbacks.onPartyUpdate?.();
    }
    if (this.sageEnd && tick >= this.sageEnd) {
      this.clearPose();
      this.addAction('release', player.x, player.y, player.facingDir, 22);
      callbacks.onPartyUpdate?.();
    }
    for (let i = this.actions.length - 1; i >= 0; i--) {
      const action = this.actions[i];
      action.age++;
      if (action.type === 'projectile') this.advanceProjectile(action);
      if (action.type === 'clone') this.advanceClone(action);
      if (action.age >= action.duration) this.actions.splice(i, 1);
    }
  }

  advanceProjectile(action) {
    if (action.age < 6) return;
    const speed = action.sage ? 4.2 : 3.65;
    const nx = action.x + action.axis.x * speed;
    const ny = action.y + action.axis.y * speed;
    if (this.world.isSolidAtPixel(nx, ny)) {
      this.impactProjectile(action, null);
      return;
    }
    action.x = nx;
    action.y = ny;
    const target = this.world.enemies.find(enemy =>
      this.validTarget(enemy) && Math.hypot(enemy.x - nx, enemy.y - ny) <= (action.sage ? 17 : 12) &&
      this.world.hasClearLine(nx, ny, enemy.x, enemy.y));
    if (target || action.age >= action.duration) this.impactProjectile(action, target);
  }

  impactProjectile(action, target) {
    action.age = action.duration;
    this.addAction('impact', action.x, action.y, action.direction, action.sage ? 20 : 13, { sage: action.sage });
    if (!action.profile || !target) return;

    const { atk, em } = action.profile.stats;
    const amount = 22500 + 7 * atk + 15 * em;
    if (!action.sage) {
      this.hit(target, amount, 'anemo', action.profile);
      return;
    }
    for (const enemy of this.world.enemies) {
      if (!this.validTarget(enemy) || Math.hypot(enemy.x - action.x, enemy.y - action.y) > 30) continue;
      if (!this.world.hasClearLine(action.x, action.y, enemy.x, enemy.y)) continue;
      this.hit(enemy, amount * (enemy === target ? 1.35 : 0.65), 'anemo', action.profile);
    }
  }

  advanceClone(action) {
    const { axis, side, age, sage } = action;
    if (age >= 5 && age < 18 && !action.blocked) {
      const flank = age < 12 ? 0.9 : -0.42;
      const nx = action.x + axis.x * 2.2 - axis.y * side * flank;
      const ny = action.y + axis.y * 2.2 + axis.x * side * flank;
      if (this.world.canStandAt(nx, ny)) {
        action.x = nx;
        action.y = ny;
      } else {
        action.blocked = true;
      }
    }
    if (age !== 18) return;
    this.addAction('punch', action.x, action.y, action.direction, 10, { combo: 2, sage });
    if (!action.profile) return;

    const amount = (7800 + 4 * action.profile.stats.atk) * (sage ? 1.25 : 1);
    for (const enemy of this.world.enemies) {
      if (!this.validTarget(enemy) || Math.hypot(enemy.x - action.x, enemy.y - action.y) > 21) continue;
      if (!this.world.isForwardStrikeReachable(enemy, action.x, action.y, axis)) continue;
      this.hit(enemy, amount, sage ? 'anemo' : 'phys', action.profile);
    }
  }

  drawAura(ctx, x, y) {
    const pulse = (Math.sin(this.world.tick * 0.13) + 1) * 0.5;
    ctx.save();
    ctx.fillStyle = 'rgba(255,158,49,0.18)';
    ctx.strokeStyle = '#ffd16d';
    ctx.globalAlpha = 0.55 + pulse * 0.25;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(x, y - 1, 13 + pulse * 3, 5 + pulse, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    for (let i = 0; i < 5; i++) {
      const t = (this.world.tick * 0.55 + i * 10) % 44;
      const sx = Math.round(x + Math.cos(i * 2.4 + t * 0.08) * (13 + t * 0.13));
      pixelRect(ctx, i % 2 ? '#ff8d38' : '#ffe6a8', sx, Math.round(y - t), 2, 2);
    }
    ctx.restore();
  }

  draw(ctx) {
    for (const action of this.actions) {
      const { x, y, axis, age, duration, sage } = action;
      const strength = 1 - age / duration;
      const angle = Math.atan2(axis.y, axis.x);
      const color = sage ? NARUTO_GOLD : NARUTO_CYAN;
      ctx.save();
      if (action.type === 'punch') {
        ctx.translate(x + axis.x * (10 + age * 0.8), y - 11 + axis.y * (10 + age * 0.8));
        ctx.rotate(angle);
        ctx.globalAlpha = strength;
        pixelShape(ctx, color, [-7, -9, 4, -6, 11, 0, 4, 6, -7, 9, -1, 0]);
        if (action.combo === 3) pixelShape(ctx, '#fff4ca', [-8, -6, 3, -3, 8, 0, 3, 3, -8, 6, -3, 0]);
      } else if (action.type === 'projectile') {
        this.drawChakraOrb(ctx, x + (age < 6 ? axis.x * 8 : 0), y - 11 + (age < 6 ? axis.y * 8 : 0), age, sage);
      } else if (action.type === 'clone') {
        const art = getNarutoFrame(action.direction, age < 18 ? 'run' : 'attack', Math.max(0, age - (age < 18 ? 4 : 18)), sage);
        ctx.globalAlpha = Math.min(0.84, age / 5, strength * 3);
        if (art) ctx.drawImage(art, Math.round(x - 12), Math.round(y - 33), 24, 36);
        if (age < 8 || age > 22) {
          pixelRect(ctx, '#fbdeb7', Math.round(x - 8), Math.round(y - 11), 5, 4);
          pixelRect(ctx, '#fff3d2', Math.round(x + 5), Math.round(y - 17), 4, 4);
        }
      } else {
        const transform = action.type === 'transform';
        const release = action.type === 'release';
        const radius = transform ? 10 + age * 1.45 : 4 + age * (sage ? 1.6 : 1.1);
        ctx.translate(x, y - (transform ? 2 : 10));
        ctx.globalAlpha = strength * 0.88;
        ctx.strokeStyle = transform || release ? NARUTO_GOLD : color;
        ctx.lineWidth = transform ? 2 : 1.3;
        ctx.beginPath();
        ctx.ellipse(0, 0, radius, radius * 0.54, 0, 0, Math.PI * 2);
        ctx.stroke();
        if (transform) {
          ctx.strokeStyle = '#fff0b7';
          ctx.beginPath();
          ctx.ellipse(0, -5, radius * 0.66, radius * 0.45, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.rotate(0.07 * age);
        }
        for (let i = 0; i < (transform ? 9 : 5); i++) {
          const a = Math.PI * 2 * i / (transform ? 9 : 5);
          const sx = Math.round(Math.cos(a) * radius);
          const sy = Math.round(Math.sin(a) * radius * 0.55 - (transform ? age * 0.65 : 0));
          pixelRect(ctx, i % 2 ? '#fff1c2' : '#ff9747', sx - 1, sy - 1, 2 + i % 2, 3);
        }
      }
      ctx.restore();
    }
  }

  drawChakraOrb(ctx, x, y, age, sage) {
    const radius = sage ? 8 : 5.5;
    ctx.translate(Math.round(x), Math.round(y));
    if (age < 6) ctx.scale(0.5 + age * 0.1, 0.5 + age * 0.1);
    ctx.rotate(age * 0.28);
    if (sage) {
      for (let i = 0; i < 4; i++) {
        pixelShape(ctx, '#c8f5ff', [0, -5, 15, -8, 10, -2, 4, 3]);
        pixelShape(ctx, '#ffe39a', [0, -4, 11, -6, 7, -2, 4, 1]);
        ctx.rotate(Math.PI / 2);
      }
    }
    ctx.fillStyle = sage ? '#f69136' : '#2479b1';
    ctx.beginPath();
    ctx.arc(0, 0, radius + 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = sage ? '#fff1c2' : '#c9fdff';
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = sage ? '#ed972f' : '#42b9ec';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.65, -0.3, Math.PI * 1.45);
    ctx.stroke();
    pixelRect(ctx, '#ffffff', -1, -1, 2, 2);
  }
}
