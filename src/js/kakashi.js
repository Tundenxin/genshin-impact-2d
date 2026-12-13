const KAKASHI_PORTRAIT = 'assets/sheets/kakashi-portrait.png';
const kakashiSheet = loadDirectionalSheet('assets/sheets/kakashi.png');

function getKakashiFrame(direction = 'down', state = 'idle', tick = 0) {
  let col = 0;
  if (state === 'walk' || state === 'run') col = Math.floor(tick / (state === 'run' ? 4 : 7)) % 8;
  else if (state === 'attack') col = [0, 3, 5][Math.min(2, Math.floor(tick / 4))];
  else if (state === 'skill') col = [2, 4, 6][Math.min(2, Math.floor(tick / 5))];
  else if (state === 'hit') col = 7;
  return kakashiSheet(direction, col);
}

const KAKASHI_TIMING = {
  skillCooldown: 9 * 60,
  burstCooldown: 18 * 60,
  infusion: 4 * 60,
  mark: 5 * 60,
  warpCharge: 20,
  staminaCost: 25
};
const KAKASHI_LIGHT = '#abf1ff';
const KAKASHI_BLUE = '#5dcfff';
const KAKASHI_VIOLET = '#b28bf7';

class KakashiCombat {
  constructor(world) {
    this.world = world;
    this.skillCooldown = 0;
    this.burstCooldown = 0;
    this.combo = 0;
    this.comboExpires = 0;
    this.pose = null;
    this.actions = [];
  }

  clearActions() {
    this.actions = [];
    this.clearPose();
  }

  clearPose() {
    this.pose = null;
    this.combo = 0;
    this.comboExpires = 0;
  }

  addAction(type, x, y, dir, life, extra = {}) {
    this.actions.push({ type, x, y, dir, life, maxLife: life, ...extra });
  }

  setPose(state, duration) {
    this.pose = { state, start: this.world.tick, duration };
  }

  send(action, extra = {}) {
    const { player, currentMapId, callbacks } = this.world;
    callbacks.onCoopAction?.(action, {
      charId: 'kakashi', x: player.x, y: player.y,
      facingDir: player.facingDir, facingLeft: player.facingLeft, mapId: currentMapId, ...extra
    });
  }

  validTarget(enemy) {
    return enemy.hp > 0 && enemy.respawnTimer === 0 &&
      (enemy.kind !== 'boss' || this.world.isInBossZone(enemy));
  }

  damageProfile() {
    return {
      stats: this.world.engine.getCharacterStats(ITEMS.kakashi),
      fanfare: this.world.getFanfareMult()
    };
  }

  hit(enemy, baseDamage, element, profile, isBurstDmg = false) {
    const { stats, fanfare } = profile;
    const isCrit = Math.random() * 100 < stats.critRate;
    const crit = isCrit ? 1 + stats.critDmg / 100 : 1;
    this.world.damageEnemy(enemy, Math.round(baseDamage * fanfare * crit), element, isCrit, false, {
      isBurstDmg, sourceChar: ITEMS.kakashi
    });
  }

  normal() {
    const { player, tick, enemies } = this.world;
    if (tick > this.comboExpires) this.combo = 0;
    const combo = this.combo;
    this.combo = (combo + 1) % 3;
    this.comboExpires = tick + 40;
    const dir = getFacingAxis(player.facingDir);
    const infused = player.eTimer > 0;
    const range = combo === 2 ? 34 : 27;
    const profile = this.damageProfile();
    const { atk, em } = profile.stats;

    player.attackTimer = combo === 2 ? 16 : 12;
    this.setPose('attack', player.attackTimer);
    this.addAction('slash', player.x, player.y, dir, 12, { combo, infused });
    for (const enemy of enemies) {
      if (!this.validTarget(enemy)) continue;
      const dx = enemy.x - player.x;
      const dy = enemy.y - player.y;
      if (Math.hypot(dx, dy) > range || dx * dir.x + dy * dir.y < -5) continue;
      if (!this.world.hasClearLine(player.x, player.y, enemy.x, enemy.y)) continue;
      const base = 6500 + 5 * atk + (infused ? em * 9 + 3700 : 0);
      this.hit(enemy, base * (combo === 2 ? 1.32 : 1), infused ? 'electro' : 'phys', profile);
    }
    pixelAudio.playTone(430 + combo * 95, 0.08, 'triangle', 0.04, 0);
    this.send('attack', { combo, infused });
  }

  charged() {
    const { player, engine } = this.world;
    if (player.stamina < KAKASHI_TIMING.staminaCost) {
      this.world.addFloatingText(player.x, player.y - 30, engine.state.lang === 'vi' ? 'Hết thể lực!' : 'Out of Stamina!', '#ff9d2e');
      return;
    }
    const dir = getFacingAxis(player.facingDir);
    player.stamina -= KAKASHI_TIMING.staminaCost;
    player.staminaRegenDelay = 45;
    player.attackTimer = 16;
    this.setPose('attack', 16);
    const infused = player.eTimer > 0;
    this.addAction('shuriken', player.x, player.y, dir, 19, { profile: this.damageProfile(), infused });
    pixelAudio.playTone(720, 0.09, 'triangle', 0.05, 0);
    this.send('charged', { infused });
  }

  raikiri() {
    if (this.skillCooldown > 0) return;
    const { player, enemies, engine } = this.world;
    const dir = getFacingAxis(player.facingDir);
    const startX = player.x;
    const startY = player.y;
    const domain = player.infiniteVoidTimer > 0 ? player.infiniteVoidDomain : null;
    for (let step = 0; step < 13; step++) {
      const x = player.x + dir.x * 4;
      const y = player.y + dir.y * 4;
      if (domain && Math.hypot(x - domain.x, y - domain.y) > domain.r - 6) break;
      if (!this.world.canStandAt(x, y)) break;
      player.x = x;
      player.y = y;
    }
    const distance = Math.hypot(player.x - startX, player.y - startY);
    player.targetX = null;
    player.targetY = null;
    player.eTimer = KAKASHI_TIMING.infusion;
    player.attackTimer = Math.max(player.attackTimer, 13);
    player.shakeTimer = Math.max(player.shakeTimer, 7);
    this.skillCooldown = KAKASHI_TIMING.skillCooldown;
    this.setPose('skill', 18);
    this.addAction('lightning', startX, startY, dir, 15, { targetX: player.x, targetY: player.y });
    const profile = this.damageProfile();
    const { atk, em } = profile.stats;
    for (const enemy of enemies) {
      if (!this.validTarget(enemy)) continue;
      const dx = enemy.x - startX;
      const dy = enemy.y - startY;
      const along = dx * dir.x + dy * dir.y;
      if (along < -5 || along > distance + 13 || Math.abs(dx * dir.y - dy * dir.x) > 15) continue;
      if (!this.world.hasClearLine(startX, startY, enemy.x, enemy.y)) continue;
      this.hit(enemy, 23000 + 12 * atk + 17 * em, 'electro', profile);
      if (this.validTarget(enemy)) enemy.kakashiMarkTimer = KAKASHI_TIMING.mark;
    }
    this.world.spawnElementalBurst(player.x, player.y - 8, 'electro', 18);
    this.world.addFloatingText(player.x, player.y - 34, engine.state.lang === 'vi' ? 'Lôi Thiết!' : 'Raikiri!', KAKASHI_LIGHT);
    pixelAudio.playTone(260, 0.15, 'sawtooth', 0.04, 0);
    pixelAudio.playTone(820, 0.15, 'triangle', 0.055, 0.04);
    this.send('skillE', { x: startX, y: startY, targetX: player.x, targetY: player.y });
  }

  kamui() {
    if (this.burstCooldown > 0) return false;
    const { player, enemies } = this.world;
    const dir = getFacingAxis(player.facingDir);
    let target = null;
    let best = Infinity;
    for (const enemy of enemies) {
      if (!this.validTarget(enemy)) continue;
      const dx = enemy.x - player.x;
      const dy = enemy.y - player.y;
      const distance = Math.hypot(dx, dy);
      if (distance > 110 || dx * dir.x + dy * dir.y < -7) continue;
      const score = distance - (enemy.kakashiMarkTimer > 0 ? 32 : 0);
      if (score >= best || !this.world.hasClearLine(player.x, player.y, enemy.x, enemy.y)) continue;
      target = enemy;
      best = score;
    }
    let x = target ? target.x : player.x;
    let y = target ? target.y : player.y;
    if (!target) {
      for (let step = 0; step < 12; step++) {
        const nextX = x + dir.x * 4;
        const nextY = y + dir.y * 4;
        if (this.world.isSolidAtPixel(nextX, nextY)) break;
        x = nextX;
        y = nextY;
      }
    }
    this.burstCooldown = KAKASHI_TIMING.burstCooldown;
    player.attackTimer = Math.max(player.attackTimer, 18);
    this.setPose('skill', 22);
    this.addAction('kamui', x, y, dir, 34, { profile: this.damageProfile() });
    this.world.addFloatingText(player.x, player.y - 34, 'Kamui!', KAKASHI_VIOLET);
    pixelAudio.playTone(196, 0.18, 'sine', 0.075, 0);
    this.send('burstQ', { targetX: x, targetY: y });
    return true;
  }

  receive(msg) {
    const width = this.world.mapW;
    const height = this.world.mapH;
    const isInMap = (x, y) => Number.isFinite(x) && Number.isFinite(y) && x >= 0 && y >= 0 && x < width && y < height;
    if (!isInMap(msg.x, msg.y)) return;
    const dir = getFacingAxis(msg.facingDir || (msg.facingLeft ? 'left' : 'right'));
    const remote = this.world.remotePlayers.get(msg.senderId);
    if (remote) remote.kakashiPose = {
      state: msg.action === 'attack' || msg.action === 'charged' ? 'attack' : 'skill',
      start: this.world.tick,
      duration: 18
    };
    if (msg.action === 'attack') {
      this.addAction('slash', msg.x, msg.y, dir, 12, {
        combo: msg.combo === 2 ? 2 : 0, infused: !!msg.infused
      });
    } else if (msg.action === 'charged') {
      this.addAction('shuriken', msg.x, msg.y, dir, 19, { infused: !!msg.infused });
    } else if (msg.action === 'skillE' && isInMap(msg.targetX, msg.targetY)) {
      if (Math.hypot(msg.targetX - msg.x, msg.targetY - msg.y) <= 54) {
        this.addAction('lightning', msg.x, msg.y, dir, 15, { targetX: msg.targetX, targetY: msg.targetY });
      }
    } else if (msg.action === 'burstQ' && isInMap(msg.targetX, msg.targetY)) {
      if (Math.hypot(msg.targetX - msg.x, msg.targetY - msg.y) <= 112) {
        this.addAction('kamui', msg.targetX, msg.targetY, dir, 34);
      }
    }
  }

  update() {
    if (this.skillCooldown > 0) this.skillCooldown--;
    if (this.burstCooldown > 0) this.burstCooldown--;
    for (let i = this.actions.length - 1; i >= 0; i--) {
      const action = this.actions[i];
      if (action.type === 'shuriken') this.updateShuriken(action);
      else if (action.type === 'kamui') this.updateKamui(action);
      action.life--;
      if (action.life <= 0) this.actions.splice(i, 1);
    }
  }

  updateShuriken(action) {
    for (let step = 0; step < 2; step++) {
      action.x += action.dir.x * 2.5;
      action.y += action.dir.y * 2.5;
      if (this.world.isSolidAtPixel(action.x, action.y)) {
        action.life = 0;
        return;
      }
      if (!action.profile) continue;
      const enemy = this.world.enemies.find(e =>
        this.validTarget(e) && Math.hypot(e.x - action.x, e.y - action.y) <= 10 &&
        this.world.hasClearLine(action.x, action.y, e.x, e.y)
      );
      if (!enemy) continue;
      const { atk, em } = action.profile.stats;
      this.hit(enemy, 14500 + 8 * atk + (action.infused ? em * 12 : 0), action.infused ? 'electro' : 'phys', action.profile);
      action.life = 0;
      return;
    }
  }

  updateKamui(action) {
    const elapsed = action.maxLife - action.life;
    if (elapsed > KAKASHI_TIMING.warpCharge) return;
    if (elapsed === KAKASHI_TIMING.warpCharge) {
      this.world.spawnElementalBurst(action.x, action.y - 8, 'electro', 20);
      if (!action.profile) return;
      this.world.player.shakeTimer = Math.max(this.world.player.shakeTimer, 9);
      pixelAudio.playTone(115, 0.22, 'triangle', 0.075, 0);
    }
    if (!action.profile) return;
    const { atk, em } = action.profile.stats;
    for (const enemy of this.world.enemies) {
      if (!this.validTarget(enemy)) continue;
      const dist = Math.hypot(action.x - enemy.x, action.y - enemy.y);
      if (dist > 45 || !this.world.hasClearLine(action.x, action.y, enemy.x, enemy.y)) continue;
      if (elapsed === KAKASHI_TIMING.warpCharge) {
        const marked = enemy.kakashiMarkTimer > 0;
        enemy.kakashiMarkTimer = 0;
        this.hit(enemy, (44000 + 16 * atk + 21 * em) * (marked ? 1.35 : 1), 'electro', action.profile, true);
        if (enemy.kind !== 'dummy' && this.validTarget(enemy)) {
          const hold = enemy.kind === 'boss' ? (marked ? 40 : 24) : (marked ? 105 : 70);
          enemy.freezeTimer = Math.max(enemy.freezeTimer || 0, hold);
        }
      } else if (enemy.kind !== 'boss' && enemy.kind !== 'dummy' && dist > 6) {
        const x = enemy.x + (action.x - enemy.x) / dist * 0.85;
        const y = enemy.y + (action.y - enemy.y) / dist * 0.85;
        if (this.world.canStandAt(x, y)) {
          enemy.x = x;
          enemy.y = y;
        }
        enemy.freezeTimer = Math.max(enemy.freezeTimer || 0, 2);
      }
    }
  }

  draw(ctx) {
    for (const action of this.actions) {
      const elapsed = action.maxLife - action.life;
      const { dir } = action;
      ctx.save();
      ctx.translate(Math.round(action.x), Math.round(action.y - 9));
      if (action.type === 'shuriken') {
        ctx.rotate(elapsed * Math.PI / 4);
        pixelShape(ctx, '#202738', [-7, 0, -2, -2, 0, -7, 2, -2, 7, 0, 2, 2, 0, 7, -2, 2]);
        const edge = action.infused ? KAKASHI_BLUE : '#afc5d7';
        pixelShape(ctx, edge, [-5, 0, -1, -1, 0, -5, 1, -1, 5, 0, 1, 1, 0, 5, -1, 1]);
        pixelRect(ctx, KAKASHI_LIGHT, -1, -1, 2, 2);
      } else if (action.type === 'slash') {
        ctx.rotate(Math.atan2(dir.y, dir.x));
        ctx.globalAlpha = action.life / action.maxLife;
        const spread = 12 + action.combo * 3;
        pixelShape(ctx, action.infused ? KAKASHI_BLUE : '#94b6cc', [7, -spread, 17, -10, 23, 0, 18, 10, 5, spread, 14, 7, 18, 0, 14, -6]);
        pixelShape(ctx, '#f2fbfc', [13, -11, 19, -6, 22, 0, 19, 5, 17, 1, 16, -5]);
      } else if (action.type === 'lightning') {
        this.drawLightning(ctx, action, elapsed);
      } else if (action.type === 'kamui') {
        this.drawKamui(ctx, action, elapsed);
      }
      ctx.restore();
    }
  }

  drawLightning(ctx, action, elapsed) {
    const dx = action.targetX - action.x;
    const dy = action.targetY - action.y;
    const duration = action.life / action.maxLife;
    ctx.globalAlpha = duration;
    ctx.strokeStyle = KAKASHI_BLUE;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    for (let i = 1; i < 6; i++) {
      const bend = Math.round(Math.sin(i * 2.9 + elapsed) * (i < 5 ? 5 : 1));
      ctx.lineTo(Math.round(dx * i / 6 - action.dir.y * bend), Math.round(dy * i / 6 + action.dir.x * bend));
    }
    ctx.lineTo(dx, dy);
    ctx.stroke();
    ctx.lineWidth = 1.2;
    ctx.strokeStyle = KAKASHI_LIGHT;
    ctx.stroke();
    for (let i = 0; i < 7; i++) {
      const angle = i * Math.PI * 2 / 7;
      const x = dx + Math.cos(angle) * (3 + elapsed);
      const y = dy + Math.sin(angle) * (3 + elapsed * 0.7);
      pixelRect(ctx, i % 2 ? KAKASHI_LIGHT : '#4b83f7', Math.round(x), Math.round(y), 2, 2);
    }
  }

  drawKamui(ctx, action, elapsed) {
    const charging = elapsed < KAKASHI_TIMING.warpCharge;
    const radius = charging ? 9 + elapsed * 0.9 : 26 + (elapsed - KAKASHI_TIMING.warpCharge) * 1.2;
    ctx.globalAlpha = charging ? 0.84 : action.life / 14;
    ctx.scale(1, 0.72);
    ctx.fillStyle = '#241638';
    ctx.beginPath();
    ctx.arc(0, 0, radius * (charging ? 0.72 : 0.38), 0, Math.PI * 2);
    ctx.fill();
    for (let i = 0; i < 3; i++) {
      ctx.strokeStyle = i % 2 ? '#edc5ff' : '#a082f4';
      ctx.lineWidth = i === 0 ? 2 : 1;
      const start = elapsed * 0.23 + i * 2.1;
      ctx.beginPath();
      ctx.arc(0, 0, radius - i * 4, start, start + 2.4);
      ctx.stroke();
      pixelRect(ctx, '#f1c5ff', Math.round(Math.cos(start) * radius), Math.round(Math.sin(start) * radius), 2, 2);
    }
  }

  drawHeldKunai(ctx, actor) {
    if (this.pose?.state !== 'attack' || this.world.tick - this.pose.start >= this.pose.duration) return;
    const dir = getFacingAxis(actor.facingDir);
    ctx.save();
    ctx.translate(Math.round(actor.x + dir.x * 8), Math.round(actor.y - 12 + dir.y * 4));
    ctx.rotate(Math.atan2(dir.y, dir.x));
    pixelShape(ctx, '#232940', [-4, -1, 1, -2, 5, -3, 8, 0, 5, 3, 1, 2, -4, 1]);
    pixelShape(ctx, this.world.player.eTimer > 0 ? KAKASHI_BLUE : '#aabed1', [1, 0, 5, -2, 7, 0, 5, 2]);
    pixelRect(ctx, '#a26259', -4, -1, 2, 2);
    ctx.restore();
  }
}
