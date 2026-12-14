// Naruto uses separate sprite sheets and attack effects for each chakra form.
const NARUTO_TIMING = {
  sageDuration: 12 * 60,
  reveal: 6,
  staminaCost: 25,
  cloneDuration: 8 * 60
};
const NARUTO_CLONE_FACTOR = 0.7;
const NARUTO_CLONE_RADIUS = 110;
const NARUTO_GRAB_RANGE = 112;
const NARUTO_GRAB_WINDUP = 3;
const NARUTO_GRAB_CONTACT = 12;
const NARUTO_GRAB_REEL_END = 22;
const NARUTO_GRAB_LUNGE_END = 38;
const NARUTO_STRIKES = [
  { pose: 'jab', duration: 12, impact: 4, range: 25, width: 12, power: 1 },
  { pose: 'hook', duration: 14, impact: 6, range: 28, width: 18, power: 1.07 },
  { pose: 'kick', duration: 15, impact: 7, range: 32, width: 14, power: 1.16 },
  { pose: 'roundhouse', duration: 18, impact: 8, range: 37, width: 26, power: 1.32 }
];
const NARUTO_GOLD = '#ffbd50';
const NARUTO_CYAN = '#7ceaff';

function narutoDirection(dx, dy) {
  return Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : (dy < 0 ? 'up' : 'down');
}

class NarutoCombat {
  constructor(world) {
    this.world = world;
    this.sageStart = 0;
    this.sageEnd = 0;
    this.combo = 0;
    this.comboEnd = -1;
    this.pose = null;
    this.actions = [];
    this.clones = [];
    this.dash = null;
    this.grab = null;
  }

  get sageTimer() { return Math.max(0, this.sageEnd - this.world.tick); }
  get showSage() { return this.sageTimer > 0 && this.world.tick >= this.sageStart + NARUTO_TIMING.reveal; }
  get transforming() { return this.sageTimer > 0 && !this.showSage; }
  get locksMovement() { return !!(this.dash || this.grab); }

  clearPose() {
    this.sageEnd = 0;
    this.pose = null;
    this.combo = 0;
    this.comboEnd = -1;
    this.stopDash();
    this.stopGrab();
  }

  clearActions() {
    const changedForm = this.showSage;
    this.clearPose();
    this.actions.length = 0;
    this.clones.length = 0;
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
    const action = { type, x, y, direction, axis: extra.profile ? this.world.getAimAxis() : getFacingAxis(direction), duration, age: 0, ...extra };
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
      sourceChar: ITEMS.naruto, sourceStats: stats
    });
  }

  normal() {
    if (this.transforming || this.locksMovement) return;
    const { player, tick } = this.world;
    if (tick > this.comboEnd) this.combo = 0;
    const combo = this.combo;
    this.combo = (combo + 1) % 4;
    this.comboEnd = tick + 42;
    const sage = this.showSage;
    const move = NARUTO_STRIKES[combo];
    player.attackTimer = move.duration;
    this.setPose(move.pose, move.duration);
    this.addAction('strike', player.x, player.y, player.facingDir, move.duration,
      { sage, combo, profile: this.profile(), followPlayer: true });
    pixelAudio.playTone(combo < 2 ? 275 + combo * 70 : 195, 0.08, 'triangle', 0.055, 0);
    this.send('attack', { combo });
  }

  charged() {
    if (this.transforming || this.locksMovement) return;
    const { player, engine } = this.world;
    if (player.stamina < NARUTO_TIMING.staminaCost) {
      this.world.addFloatingText(player.x, player.y - 32, engine.state.lang === 'vi' ? 'Hết thể lực!' : 'Out of Stamina!', '#ff9d2e');
      return;
    }
    player.stamina -= NARUTO_TIMING.staminaCost;
    player.staminaRegenDelay = 45;
    const sage = this.showSage;
    player.attackTimer = sage ? 23 : 25;
    this.comboEnd = -1;
    this.setPose(sage ? 'charged' : 'rasengan', player.attackTimer);
    const action = this.addAction(sage ? 'bomb' : 'rasengan', player.x, player.y, player.facingDir,
      sage ? 42 : 22, { sage, profile: this.profile() });
    if (!sage) this.dash = action;
    this.world.addFloatingText(player.x, player.y - 38, sage
      ? (engine.state.lang === 'vi' ? 'BOM VĨ THÚ!' : 'TAILED BEAST BOMB!')
      : (engine.state.lang === 'vi' ? 'LOA TOÀN HOÀN!' : 'RASENGAN!'), sage ? NARUTO_GOLD : NARUTO_CYAN);
    pixelAudio.playTone(sage ? 166 : 395, 0.16, sage ? 'sawtooth' : 'sine', 0.07, 0);
    this.send('charged');
  }

  summonClones(x, y, direction, owner, profile = null) {
    for (let i = this.clones.length - 1; i >= 0; i--) {
      if (this.clones[i].owner === owner) this.dismissClone(i);
    }
    const axis = getFacingAxis(direction);
    const stats = profile && Object.fromEntries(Object.entries(profile.stats)
      .map(([key, value]) => [key, typeof value === 'number' ? value * NARUTO_CLONE_FACTOR : value]));
    const maxHp = stats ? Math.round(stats.hp) : 1;
    const speed = this.world.player.speed * NARUTO_CLONE_FACTOR;
    for (const side of [-1, 1]) {
      const offset = [19, 13, 7, 0].find(distance =>
        this.world.canStandAt(x - axis.y * side * distance, y + axis.x * side * distance)) ?? 0;
      const spawnX = x - axis.y * side * offset;
      const spawnY = y + axis.x * side * offset;
      this.clones.push({
        owner, side, x: spawnX, y: spawnY, direction, speed, hp: maxHp, maxHp,
        leader: { x, y, facingDir: direction }, trail: [{ x, y }],
        age: 0, swingAt: 0, nextCombo: side < 0 ? 0 : 1, stride: 0, pose: null,
        profile: stats ? { stats, fanfare: profile.fanfare, factor: NARUTO_CLONE_FACTOR } : null
      });
      this.addAction('smoke', spawnX, spawnY, direction, 19);
    }
  }

  castSkill() {
    if (this.transforming || this.grab) return;
    const { player, engine } = this.world;
    const sage = this.showSage;
    player.attackTimer = Math.max(player.attackTimer, 16);
    if (!this.dash) this.setPose('skill', sage ? NARUTO_GRAB_REEL_END + 1 : 22);
    if (sage) {
      this.comboEnd = -1;
      this.grab = this.createGrab(player.x, player.y, player.facingDir, this.profile());
    } else {
      this.summonClones(player.x, player.y, player.facingDir, null, this.profile());
      const label = engine.state.lang === 'vi' ? 'ẢNH PHÂN THÂN!' : 'SHADOW CLONES!';
      this.world.addFloatingText(player.x, player.y - 36, label, NARUTO_CYAN);
    }
    pixelAudio.playTone(440, 0.1, 'triangle', 0.065, 0);
    pixelAudio.playTone(sage ? 1046.5 : 783.99, 0.14, 'sine', 0.07, 0.07);
    this.send('skillE');
  }

  castBurst() {
    if (this.transforming) return false;
    const { player, tick, engine } = this.world;
    this.stopDash();
    this.stopGrab();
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
      case 'attack': {
        const combo = Number.isInteger(msg.combo) && msg.combo >= 0 && msg.combo < NARUTO_STRIKES.length ? msg.combo : 0;
        ({ pose: state, duration } = NARUTO_STRIKES[combo]);
        this.addAction('strike', msg.x, msg.y, direction, duration, { sage, combo });
        break;
      }
      case 'charged':
        state = sage ? 'charged' : 'rasengan';
        duration = sage ? 23 : 25;
        this.addAction(sage ? 'bomb' : 'rasengan', msg.x, msg.y, direction, sage ? 42 : 22, { sage });
        break;
      case 'skillE':
        state = 'skill';
        duration = sage ? NARUTO_GRAB_REEL_END + 1 : 22;
        if (sage) this.createGrab(msg.x, msg.y, direction);
        else this.summonClones(msg.x, msg.y, direction, msg.senderId || 'remote');
        break;
      case 'grabPunch':
        ({ pose: state, duration } = NARUTO_STRIKES[0]);
        this.addAction('strike', msg.x, msg.y, direction, duration, { sage: true, combo: 0 });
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
    const localLeader = this.clones.length && this.world.getActiveChar().id === 'naruto' ? player : null;
    for (let i = this.clones.length - 1; i >= 0; i--) {
      const clone = this.clones[i];
      clone.age++;
      if (clone.age >= NARUTO_TIMING.cloneDuration || clone.hp <= 0) {
        this.dismissClone(i);
      } else {
        const remote = this.world.remotePlayers.get(clone.owner);
        const leader = clone.owner === null ? localLeader
          : remote?.charId === 'naruto' && remote.mapId === this.world.currentMapId ? remote : null;
        this.updateClone(clone, leader);
      }
    }
    for (let i = this.actions.length - 1; i >= 0; i--) {
      const action = this.actions[i];
      action.age++;
      if (action.age <= action.duration) {
        if (action.type === 'rasengan') this.advanceRasengan(action);
        else if (action.type === 'bomb') this.advanceBomb(action);
        else if (action.type === 'grab') this.advanceGrab(action);
        else if (action.type === 'strike') this.advanceStrike(action);
      }
      if (action.age >= action.duration) {
        if (this.dash === action) this.dash = null;
        if (this.grab === action) {
          this.grab = null;
          this.pose = null;
        }
        this.actions.splice(i, 1);
      }
    }
  }

  stopDash() {
    if (this.dash) {
      const index = this.actions.indexOf(this.dash);
      if (index >= 0) this.actions.splice(index, 1);
      this.dash = null;
    }
  }

  stopGrab() {
    if (!this.grab) return;
    const index = this.actions.indexOf(this.grab);
    if (index >= 0) this.actions.splice(index, 1);
    this.grab = null;
  }

  dismissClone(index) {
    const [clone] = this.clones.splice(index, 1);
    clone.hp = 0;
    this.addAction('smoke', clone.x, clone.y, clone.direction, 19);
  }

  closest(x, y, range, allowed) {
    let chosen = null;
    let nearest = range + 0.001;
    for (const enemy of this.world.enemies) {
      const distance = Math.hypot(enemy.x - x, enemy.y - y);
      if (distance >= nearest || !this.validTarget(enemy) || (allowed && !allowed(enemy)) ||
        !this.world.hasClearLine(x, y, enemy.x, enemy.y)) continue;
      chosen = enemy;
      nearest = distance;
    }
    return chosen;
  }

  updateClone(clone, leader) {
    if (leader) {
      const { x, y, facingDir } = leader;
      Object.assign(clone.leader, { x, y, facingDir });
      const last = clone.trail[clone.trail.length - 1];
      if (Math.hypot(last.x - x, last.y - y) >= 5 && this.world.canStandAt(x, y)) {
        clone.trail.push({ x, y });
        if (clone.trail.length > 64) clone.trail.shift();
      }
    }
    if (clone.age < 8 || (clone.pose && clone.age < clone.pose.end)) return;
    const { x: leaderX, y: leaderY, facingDir } = clone.leader;
    const target = this.closest(clone.x, clone.y, NARUTO_CLONE_RADIUS, enemy =>
      Math.hypot(enemy.x - leaderX, enemy.y - leaderY) <= NARUTO_CLONE_RADIUS);
    clone.stride = 0;
    if (!target) {
      this.followWithClone(clone, leaderX, leaderY, facingDir);
      return;
    }
    const dx = target.x - clone.x, dy = target.y - clone.y;
    const distance = Math.hypot(dx, dy);
    clone.direction = narutoDirection(dx, dy);
    if (distance <= 21) {
      if (clone.age < clone.swingAt) return;
      const combo = clone.nextCombo;
      const move = NARUTO_STRIKES[combo];
      clone.nextCombo = (combo + 1) % NARUTO_STRIKES.length;
      clone.pose = { state: move.pose, start: clone.age, end: clone.age + move.duration };
      clone.swingAt = clone.age + Math.ceil(23 / NARUTO_CLONE_FACTOR);
      this.addAction('strike', clone.x, clone.y, clone.direction, move.duration,
        { combo, profile: clone.profile, clone });
    } else {
      this.moveClone(clone, dx, dy, distance, clone.speed);
    }
  }

  followWithClone(clone, x, y, direction) {
    const axis = getFacingAxis(direction);
    const side = clone.side * 14;
    const sideX = x - axis.y * side;
    const sideY = y + axis.x * side;
    let goalX = sideX - axis.x * 15, goalY = sideY - axis.y * 15;
    if (!this.canCloneReach(clone, goalX, goalY)) {
      if (this.canCloneReach(clone, sideX, sideY)) {
        goalX = sideX;
        goalY = sideY;
      } else {
        // Follow the same turns as Naruto when terrain blocks the formation.
        const waypoint = this.canCloneReach(clone, x, y) ? clone.leader
          : clone.trail.findLast(point => this.canCloneReach(clone, point.x, point.y));
        if (!waypoint) return;
        goalX = waypoint.x;
        goalY = waypoint.y;
      }
    }
    const dx = goalX - clone.x, dy = goalY - clone.y;
    const distance = Math.hypot(dx, dy);
    if (distance <= 3) {
      clone.direction = direction;
      return;
    }
    // Formation catch-up keeps clones with a sprinting Naruto without changing their combat stats.
    const speed = Math.max(clone.speed, this.world.player.speed * (distance > 15 ? 1.86 : 1.12));
    clone.direction = narutoDirection(dx, dy);
    this.moveClone(clone, dx, dy, distance, speed);
  }

  canCloneReach(clone, x, y) {
    const distance = Math.hypot(x - clone.x, y - clone.y);
    if (distance > 52) return false;
    const steps = Math.max(1, Math.ceil(distance / 3));
    for (let i = 1; i <= steps; i++) {
      if (!this.world.canStandAt(clone.x + (x - clone.x) * i / steps, clone.y + (y - clone.y) * i / steps)) return false;
    }
    return true;
  }

  moveClone(clone, dx, dy, distance, speed) {
    const fraction = Math.min(1, speed / distance);
    const { x, y } = clone;
    const nx = x + dx * fraction, ny = y + dy * fraction;
    if (this.world.canStandAt(nx, y)) clone.x = nx;
    if (this.world.canStandAt(clone.x, ny)) clone.y = ny;
    if (clone.x !== x || clone.y !== y) clone.stride = clone.age;
  }

  damageClonesNear(x, y, range, amount) {
    for (const clone of this.clones) {
      if (!clone.profile || clone.hp <= 0 || Math.hypot(clone.x - x, clone.y - y) > range ||
        !this.world.hasClearLine(x, y, clone.x, clone.y)) continue;
      clone.hp = Math.max(0, clone.hp - Math.round(amount * 1000 / (1000 + clone.profile.stats.def)));
    }
  }

  advanceStrike(action) {
    const move = NARUTO_STRIKES[action.combo];
    if (action.age <= move.impact && action.followPlayer && this.world.getActiveChar().id === 'naruto') {
      action.x = this.world.player.x;
      action.y = this.world.player.y;
    }
    if (!action.profile || action.age !== move.impact || (action.clone && action.clone.hp <= 0)) return;
    const { x, y, axis, sage, profile } = action;
    const amount = (6600 * (profile.factor ?? 1) + 5 * profile.stats.atk) * move.power * (sage ? 1.28 : 1);
    for (const enemy of this.world.enemies) {
      const dx = enemy.x - x, dy = enemy.y - y;
      if (!this.validTarget(enemy) || Math.hypot(dx, dy) > move.range + (sage ? 7 : 0) ||
        dx * axis.x + dy * axis.y < -4 || Math.abs(dx * axis.y - dy * axis.x) > move.width ||
        !this.world.hasClearLine(x, y, enemy.x, enemy.y)) continue;
      this.hit(enemy, amount, sage ? 'anemo' : 'phys', profile);
    }
  }

  advanceRasengan(action) {
    if (action.age < 6) return;
    const { player } = this.world;
    const { axis, profile } = action;
    const nx = action.x + axis.x * 3.7, ny = action.y + axis.y * 3.7;
    const domain = player.infiniteVoidTimer > 0 ? player.infiniteVoidDomain : null;
    if (!this.world.canStandAt(nx, ny) || (profile && domain && Math.hypot(nx - domain.x, ny - domain.y) > domain.r - 6)) {
      action.duration = action.age;
      this.addAction('impact', action.x + axis.x * 5, action.y + axis.y * 5, action.direction, 14);
      return;
    }
    action.x = nx;
    action.y = ny;
    if (this.dash === action) Object.assign(player, { x: nx, y: ny });
    const target = this.closest(nx, ny, 17, enemy => (enemy.x - nx) * axis.x + (enemy.y - ny) * axis.y >= -4);
    if (!target) return;
    action.duration = action.age;
    this.addAction('impact', target.x, target.y, action.direction, 18);
    if (profile) this.hit(target, 22500 + 7 * profile.stats.atk + 12 * profile.stats.em, 'anemo', profile);
    if (profile) pixelAudio.playTone(160, 0.14, 'triangle', 0.075, 0);
  }

  advanceBomb(action) {
    if (action.age < 8) return;
    const { axis, profile } = action;
    const nx = action.x + axis.x * 5.2, ny = action.y + axis.y * 5.2;
    const clear = this.world.hasClearLine(action.x, action.y, nx, ny);
    if (clear) {
      action.x = nx;
      action.y = ny;
    }
    const target = clear && this.closest(nx, ny, 16, enemy => (enemy.x - nx) * axis.x + (enemy.y - ny) * axis.y >= -4);
    if (clear && !target && action.age < action.duration) return;
    action.duration = action.age;
    const x = target ? target.x : action.x;
    const y = target ? target.y : action.y;
    this.addAction('explosion', x, y, action.direction, 28, { sage: true });
    if (!profile) return;
    pixelAudio.playTone(101, 0.24, 'sawtooth', 0.075, 0);
    for (const enemy of this.world.enemies) {
      if (!this.validTarget(enemy) || Math.hypot(enemy.x - x, enemy.y - y) > 41 ||
        !this.world.hasClearLine(action.x, action.y, enemy.x, enemy.y) ||
        !this.world.hasClearLine(x, y, enemy.x, enemy.y)) continue;
      const amount = 28200 + 8 * profile.stats.atk + 14 * profile.stats.em;
      this.hit(enemy, amount * (enemy === target ? 1 : 0.65), 'anemo', profile);
    }
  }

  createGrab(x, y, direction, profile = null) {
    const axis = getFacingAxis(direction);
    const target = this.closest(x, y, NARUTO_GRAB_RANGE, enemy => {
      const dx = enemy.x - x, dy = enemy.y - y;
      return dx * axis.x + dy * axis.y >= -2 && Math.abs(dx * axis.y - dy * axis.x) < 32;
    });
    let handX = target?.x ?? x;
    let handY = target?.y ?? y;
    if (!target) {
      for (let distance = 4; distance <= 72; distance += 4) {
        const nextX = x + axis.x * distance, nextY = y + axis.y * distance;
        if (this.world.isSolidAtPixel(nextX, nextY)) break;
        handX = nextX;
        handY = nextY;
      }
    }
    return this.addAction('grab', x, y, direction, target ? NARUTO_GRAB_LUNGE_END : 24,
      { target, handX, handY, profile });
  }

  advanceGrab(action) {
    const { target, age, profile } = action;
    const { player } = this.world;
    if (action.punchAt) {
      if (age === action.punchAt + NARUTO_STRIKES[0].impact && this.validTarget(target) &&
        Math.hypot(target.x - player.x, target.y - player.y) <= 21 &&
        this.world.hasClearLine(player.x, player.y, target.x, target.y)) {
        this.hit(target, 15000 + 6 * profile.stats.atk, 'anemo', profile);
        player.shakeTimer = Math.max(player.shakeTimer, 5);
        this.addAction('grabImpact', target.x, target.y, player.facingDir, 13);
        pixelAudio.playTone(147, 0.12, 'triangle', 0.08, 0);
      }
      return;
    }
    if (!target || action.releaseAt) return;
    if (!this.validTarget(target) || Math.hypot(target.x - action.x, target.y - action.y) > NARUTO_GRAB_RANGE + 3 ||
      !this.world.hasClearLine(action.x, action.y, target.x, target.y)) {
      action.releaseAt = Math.max(age, NARUTO_GRAB_CONTACT);
      action.duration = action.releaseAt + 8;
      return;
    }
    if (age <= NARUTO_GRAB_REEL_END) {
      if (age === NARUTO_GRAB_CONTACT && profile) {
        this.hit(target, 21800 + 7 * profile.stats.atk + 10 * profile.stats.em, 'anemo', profile);
        if (target.hp <= 0) {
          action.releaseAt = age;
          action.duration = age + 8;
          return;
        }
        const stun = target.kind === 'boss' ? 42 : 84;
        target.narutoStunUntil = Math.max(target.narutoStunUntil || 0, this.world.tick + stun);
        pixelAudio.playTone(240, 0.1, 'triangle', 0.065, 0);
      }
      action.handX = target.x;
      action.handY = target.y;
      if (age >= NARUTO_GRAB_CONTACT) action.grabbed = true;
      if (age > NARUTO_GRAB_CONTACT && target.kind !== 'boss') {
        const dx = action.x - target.x, dy = action.y - target.y;
        const distance = Math.hypot(dx, dy);
        const step = profile ? 3.15 : (age - NARUTO_GRAB_CONTACT) * 3.15;
        if (distance > 30) {
          const amount = Math.min(step, distance - 30) / distance;
          const x = target.x + dx * amount, y = target.y + dy * amount;
          if (this.world.canStandAt(x, y) && this.world.hasClearLine(target.x, target.y, x, y)) {
            if (profile) Object.assign(target, { x, y });
            Object.assign(action, { handX: x, handY: y });
          }
        }
      }
      return;
    }
    if (!profile) return;

    const dx = target.x - player.x, dy = target.y - player.y;
    const distance = Math.hypot(dx, dy);
    player.facingDir = distance > 0.01 ? narutoDirection(dx, dy) : action.direction;
    if (dx !== 0) player.facingLeft = dx < 0;
    if (distance <= 15.1) {
      const jab = NARUTO_STRIKES[0];
      action.punchAt = age;
      action.duration = age + jab.duration;
      player.attackTimer = jab.duration;
      this.setPose(jab.pose, jab.duration);
      this.addAction('strike', player.x, player.y, player.facingDir, jab.duration, { sage: true, combo: 0 });
      this.send('grabPunch');
      return;
    }

    const step = Math.min(6.25, distance - 15) / distance;
    const nx = player.x + dx * step, ny = player.y + dy * step;
    const domain = player.infiniteVoidTimer > 0 ? player.infiniteVoidDomain : null;
    if (!this.world.canStandAt(nx, ny) || !this.world.hasClearLine(player.x, player.y, nx, ny) ||
      (domain && Math.hypot(nx - domain.x, ny - domain.y) > domain.r - 6)) {
      action.duration = age;
      return;
    }
    if (this.pose?.state !== 'run' || this.pose.direction !== player.facingDir) {
      this.setPose('run', NARUTO_GRAB_LUNGE_END - age + 1);
    }
    if (age % 2) this.addAction('dashSpark', player.x, player.y, player.facingDir, 9);
    Object.assign(player, { x: nx, y: ny });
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

  drawClone(ctx, clone) {
    const { x, y, age, pose, direction } = clone;
    const attacking = pose && age < pose.end;
    const art = getNarutoFrame(direction, attacking ? pose.state : clone.stride ? 'run' : 'idle',
      attacking ? age - pose.start : clone.stride);
    if (!art) return;
    ctx.save();
    ctx.globalAlpha = Math.min(0.93, age / 8, (NARUTO_TIMING.cloneDuration - age) / 12);
    ctx.fillStyle = 'rgba(30,28,40,0.35)';
    ctx.beginPath();
    ctx.ellipse(x, y, 8, 3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.drawImage(art, Math.round(x - 12), Math.round(y - 34), 24, 36);
    if (clone.profile) {
      pixelRect(ctx, '#2a2131', Math.round(x - 7), Math.round(y - 38), 14, 3);
      pixelRect(ctx, '#f2cf81', Math.round(x - 6), Math.round(y - 37), Math.round(12 * clone.hp / clone.maxHp), 1);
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
      if (action.type === 'strike') {
        this.drawStrike(ctx, action, angle);
      } else if (action.type === 'rasengan' || action.type === 'bomb') {
        const bomb = action.type === 'bomb';
        const reach = bomb && age >= 8 ? 0 : 13;
        this.drawChakraOrb(ctx, x + axis.x * reach, y - 14 + axis.y * reach, age, bomb);
      } else if (action.type === 'grab') {
        this.drawGrab(ctx, action);
      } else if (action.type === 'dashSpark') {
        ctx.translate(Math.round(x), Math.round(y - 11));
        ctx.rotate(angle);
        ctx.globalAlpha = strength * 0.8;
        pixelShape(ctx, '#f98934', [-23,-5,-7,-7,5,-4,-4,-2,-14,-1]);
        pixelShape(ctx, '#ffd679', [-20,2,-9,0,2,1,-8,4]);
        pixelRect(ctx, '#fff2be', -8, -5, 7, 1);
      } else if (action.type === 'grabImpact') {
        ctx.translate(Math.round(x), Math.round(y - 14));
        ctx.rotate(angle);
        ctx.globalAlpha = strength;
        for (let i = 0; i < 7; i++) {
          const theta = i * Math.PI * 2 / 7;
          const radius = 4 + age * 1.3;
          const px = Math.round(Math.cos(theta) * radius);
          const py = Math.round(Math.sin(theta) * radius);
          pixelRect(ctx, i % 2 ? '#ff9438' : '#fff2bb', px, py, 3, 2);
        }
        if (age < 6) pixelShape(ctx, '#fff0b2', [-7,0,-2,-2,1,-8,3,-2,10,0,3,2,0,7,-2,2]);
      } else if (action.type === 'smoke') {
        ctx.translate(Math.round(x), Math.round(y - 10));
        ctx.globalAlpha = strength * 0.9;
        for (let i = 0; i < 6; i++) {
          const phase = i * Math.PI / 3;
          const sx = Math.cos(phase) * (4 + age * 0.85);
          const sy = Math.sin(phase) * (3 + age * 0.46) - age * 0.37;
          pixelRect(ctx, i % 2 ? '#d3ccd8' : '#fff1e1', Math.round(sx), Math.round(sy), 5 - i % 2, 4);
        }
      } else if (action.type === 'explosion') {
        this.drawExplosion(ctx, x, y, age, strength);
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

  drawStrike(ctx, action, angle) {
    const { x, y, axis, age, sage, combo } = action;
    const move = NARUTO_STRIKES[combo];
    if (age < move.impact - 2) return;
    const fade = 1 - (age - move.impact + 2) / (move.duration - move.impact + 2);
    const distance = (combo < 2 ? 12 : 15) + (sage ? 4 : 0) + (age - move.impact) * 0.5;
    ctx.translate(Math.round(x + axis.x * distance), Math.round(y + axis.y * distance - 16));
    ctx.rotate(angle);
    ctx.globalAlpha = fade;
    ctx.strokeStyle = sage ? NARUTO_GOLD : '#c3eaff';
    ctx.lineWidth = combo === 3 ? 2.7 : 1.5;
    if (combo === 0) {
      pixelShape(ctx, sage ? '#ff9b4d' : '#82c9e9', [-15,-3,3,-5,12,0,4,4,-11,2]);
      pixelShape(ctx, '#fff5d5', [-7,-1,6,-2,12,0,4,2]);
    } else {
      ctx.rotate(combo === 1 ? -0.35 : combo === 2 ? 0.43 : 0.05);
      ctx.beginPath();
      ctx.ellipse(0, 0, combo === 3 ? 16 : 12, combo === 1 ? 9 : 7, 0, -1.35, 1.32);
      ctx.stroke();
      ctx.strokeStyle = '#fff0ce';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(0, 0, combo === 3 ? 13 : 9, 4.5, 0, -0.9, 0.9);
      ctx.stroke();
    }
    if (age <= move.impact + 2) {
      pixelRect(ctx, '#fff5d5', 10, -1, 3, 3);
      pixelRect(ctx, sage ? '#fb7a29' : '#8be7ff', 14, -4, 2, 2);
      pixelRect(ctx, '#fff5d5', 16, 5, 2, 1);
    }
  }

  drawGrab(ctx, action) {
    const { x, y, axis, handX, handY, age } = action;
    const releaseAt = action.releaseAt ?? (action.grabbed ? NARUTO_GRAB_REEL_END : 16);
    const remaining = 1 - Math.max(0, age - releaseAt) / 8;
    if (remaining <= 0) return;
    const ahead = Math.max(0, (handX - x) * axis.x + (handY - y) * axis.y);
    const rootOffset = Math.min(6.5, ahead * 0.45);
    const originX = x + axis.x * rootOffset;
    const originY = y - 18 + axis.y * rootOffset * 0.5;
    const extend = Math.max(0, Math.min(1, (age - NARUTO_GRAB_WINDUP) / (NARUTO_GRAB_CONTACT - NARUTO_GRAB_WINDUP)));
    const reach = (1 - (1 - extend) ** 2) * remaining;
    if (reach < 0.25) {
      if (age >= NARUTO_GRAB_CONTACT) return;
      const flare = 3 + age * 0.9;
      ctx.translate(Math.round(originX), Math.round(originY));
      pixelShape(ctx, '#e87531', [-flare,1,-2,-2,0,-flare,2,-2,flare,0,2,2,0,flare,-2,2]);
      pixelRect(ctx, '#fff0ad', -1, -2, 3, 4);
      return;
    }

    const wrist = Math.min(4, ahead * 0.2);
    const dx = (handX - axis.x * wrist - originX) * reach;
    const dy = (handY - axis.y * wrist - 14 - originY) * reach;
    const length = Math.hypot(dx, dy);
    const angle = length > 1 ? Math.atan2(dy, dx) : Math.atan2(axis.y, axis.x);
    const wave = Math.min(10, length * 0.27) * Math.sin(age * 0.3);
    ctx.globalAlpha = Math.min(1, remaining * 1.3);
    ctx.translate(originX, originY);
    ctx.rotate(angle);
    ctx.fillStyle = '#a94a24';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(length * 0.25, wave - 4, length * 0.65, -wave - 7, length, -4);
    ctx.lineTo(length, 4);
    ctx.bezierCurveTo(length * 0.65, -wave + 6, length * 0.24, wave + 3, 0, 0);
    ctx.fill();
    ctx.strokeStyle = '#ff9634';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(length * 0.06, 0);
    ctx.bezierCurveTo(length * 0.3, wave, length * 0.69, -wave - 1, length, 0);
    ctx.stroke();
    ctx.strokeStyle = '#ffd477';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    for (let i = 0; i < 4; i++) {
      const t = (age * 0.065 + i / 4) % 1;
      pixelRect(ctx, i % 2 ? '#ff9b43' : '#ffe19d', Math.round(length * t),
        Math.round(Math.sin(t * Math.PI * 2 + age * 0.18) * (4 + t * 4)), 2 + i % 2, 1);
    }

    ctx.translate(Math.round(length), 0);
    const size = Math.min(1, reach * 1.22);
    ctx.scale(size, size);
    const grip = action.grabbed && remaining > 0.65;
    pixelShape(ctx, '#ac4925', [-7,-4,-2,-7,5,-7,10,-4,10,4,5,8,-3,7,-7,4]);
    pixelShape(ctx, '#ff9b37', [-8,-2,-2,-5,5,-6,9,-3,9,3,4,6,-2,5,-7,3]);
    for (let finger = 0; finger < 4; finger++) {
      const fy = -6 + finger * 3;
      const length = finger === 0 || finger === 3 ? 11 : 15;
      const claw = grip
        ? [3,fy,10,fy-2,length,fy+1,10,fy+4,7,fy+3,9,fy+1,3,fy+2]
        : [3,fy,length-3,fy-3,length,fy-2,length-2,fy+1,3,fy+2];
      pixelShape(ctx, finger % 2 ? '#ffd373' : '#ffb34b', claw);
    }
    pixelShape(ctx, '#ffe095', [-4,2,0,1,6,5,8,8,4,9,0,6,-4,5]);
  }

  drawExplosion(ctx, x, y, age, strength) {
    const radius = 9 + age * 1.42;
    ctx.translate(Math.round(x), Math.round(y - 8));
    ctx.globalAlpha = strength;
    ctx.beginPath();
    ctx.ellipse(0, 0, radius, radius * 0.65, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(181,66,50,0.45)';
    ctx.fill();
    ctx.strokeStyle = '#ffad57';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    const core = Math.max(1, 24 - age);
    ctx.beginPath();
    ctx.arc(0, -4, core, 0, Math.PI * 2);
    ctx.fillStyle = '#fff5c6';
    ctx.fill();
    for (let i = 0; i < 12; i++) {
      const angle = i * Math.PI / 6 + 0.2;
      const dx = Math.cos(angle) * radius, dy = Math.sin(angle) * radius * 0.64 - age * 0.46;
      pixelRect(ctx, i % 2 ? '#ff8b45' : '#ffe6a5', Math.round(dx), Math.round(dy), 3, 3);
    }
  }

  drawChakraOrb(ctx, x, y, age, bomb) {
    const radius = bomb ? 8 : 6;
    ctx.translate(Math.round(x), Math.round(y));
    const scale = Math.min(1, 0.45 + age / 11);
    ctx.scale(scale, scale);
    ctx.rotate(age * 0.28);
    ctx.fillStyle = bomb ? '#f08043' : '#2479b1';
    ctx.beginPath();
    ctx.arc(0, 0, radius + 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = bomb ? '#241a3b' : '#c9fdff';
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = bomb ? '#c189ff' : '#42b9ec';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.65, -0.3, Math.PI * 1.45);
    ctx.stroke();
    pixelRect(ctx, bomb ? '#dfb7ff' : '#ffffff', -1, -1, 2, 2);
  }
}
