const EREN_SPRITE_SIZE = { w: 28, h: 40 };
const EREN_TITAN_SIZE = { w: 77, h: 88 };
const EREN_TITAN_POSE = { width: 112, height: 128 };
const EREN_TITAN_DETAIL = 2;
const EREN_TITAN_CELL = {
  width: EREN_TITAN_POSE.width * EREN_TITAN_DETAIL,
  height: EREN_TITAN_POSE.height * EREN_TITAN_DETAIL
};
const EREN_TITAN_STRIDE = 42;
const EREN_TITAN_WALK_FRAMES = 8;
const EREN_TITAN_GAIT_STEPS = 40;
const EREN_TITAN_GAIT_PADDING = 8;
const erenSheet = loadDirectionalSheet('assets/sheets/eren.png?v=20261215p', false, {
  rowMap: { down: 0, up: 1, left: 2, right: 3 }
});
const erenTitanWalkSheet = loadDirectionalSheet('assets/sheets/eren-titan-walk.png?v=20261215x', false, {
  ...EREN_TITAN_CELL, columns: EREN_TITAN_WALK_FRAMES, rowMap: { up: 0, down: 1, left: 2, right: 3 }
});
const erenTitanCombatSheet = loadDirectionalSheet('assets/sheets/eren-titan-combat.png?v=20261215av', false, {
  ...EREN_TITAN_CELL, columns: 8, rowMap: { up: 0, down: 1, left: 2, right: 3 }
});
const EREN_TITAN_COMBAT_COLS = {
  jab: { windup: 0, impact: 1 },
  cross: { windup: 2, impact: 3 },
  heavy: { windup: 4, impact: 5 },
  pillar: { windup: 6, impact: 7 }
};
const EREN_MOVES = {
  jab: { impact: 5, duration: 14, side: 1 },
  cross: { impact: 6, duration: 15, side: -1 },
  heavy: { impact: 11, duration: 25, side: 1 },
  pillar: { impact: 13, duration: 29, side: 1 }
};
const EREN_REVEAL = 8;
const EREN_TRANSFORM = 19;
const EREN_TITAN_DURATION = 16 * 60;
const EREN_FRAMES = new Map();
const EREN_TITAN_ACTION_FRAMES = new Map();
const EREN_HUMAN_STANCES = new Map();
const EREN_FISTS = new WeakMap();

class ErenCombat {
  constructor(world) {
    this.world = world;
    this.reset();
  }

  reset() {
    if (this.pose) this.world.player.attackTimer = 0;
    this.pose = null;
    this.formEnd = 0;
    this.revealAt = 0;
    this.combo = 0;
    this.comboUntil = 0;
    this.gait = { distance: 0, weight: 0 };
  }

  get titanTimer() { return Math.max(0, this.formEnd - this.world.tick); }
  get showTitan() { return this.titanTimer > 0 && this.world.tick >= this.revealAt; }
  get transforming() { return this.pose?.state === 'transform'; }
  get castingPillar() { return this.pose?.state === 'pillar'; }

  get locksMovement() {
    const state = this.pose?.state;
    return this.transforming || ((state === 'heavy' || state === 'pillar') &&
      this.world.tick - this.pose.start <= EREN_MOVES[state].impact + 1);
  }

  get attackRange() { return this.showTitan ? 58 : 36; }

  startPunch(heavy) {
    const { tick, player, engine } = this.world;
    if (this.transforming || (this.pose && tick - this.pose.start < this.pose.duration - 4)) return;
    if (heavy && player.stamina < 25) {
      this.world.addFloatingText(player.x, player.y - 28, engine.state.lang === 'vi' ? 'Hết thể lực!' : 'Out of Stamina!', '#ffb561');
      return;
    }
    if (heavy) {
      player.stamina -= 25;
      player.staminaRegenDelay = 45;
    }
    const state = heavy ? 'heavy' : tick < this.comboUntil && this.combo === 0 ? 'cross' : 'jab';
    this.combo = state === 'cross' ? 1 : 0;
    this.comboUntil = heavy ? 0 : tick + 38;
    this.pose = this.makePose(state, this.aim(), this.showTitan);
    player.attackTimer = this.pose.duration;
    this.send(heavy ? 'charged' : 'attack', { combo: this.combo });
  }

  castSkill() {
    const { tick, player } = this.world;
    if (this.transforming || (this.pose && tick - this.pose.start < this.pose.duration - 4)) return;
    const direction = this.aim();
    const axis = this.world.getAimAxis();
    this.pose = this.makePose('pillar', direction, this.showTitan, axis);
    this.pose.target = this.pillarTarget(player, direction, this.showTitan, axis);
    this.comboUntil = 0;
    player.attackTimer = this.pose.duration;
    player.targetX = player.targetY = null;
    this.effect('eren_fissure', this.pose.target, EREN_MOVES.pillar.impact, { titan: this.pose.titan });
    pixelAudio.playTone(145, 0.16, 'triangle', 0.055, 0);
    this.send('skillE', { targetX: this.pose.target.x, targetY: this.pose.target.y });
  }

  castBurst() {
    const { tick, player } = this.world;
    if (this.titanTimer > 0 || this.castingPillar) return false;
    this.pose = this.makePose('transform', this.aim(), false);
    this.revealAt = tick + EREN_REVEAL;
    this.formEnd = this.revealAt + EREN_TITAN_DURATION;
    this.comboUntil = 0;
    player.targetX = player.targetY = null;
    player.attackTimer = EREN_TRANSFORM;
    this.effect('eren_transform', player, 42);
    pixelAudio.playTone(98, 0.24, 'triangle', 0.085, 0);
    this.send('burstQ');
    return true;
  }

  pillarTarget(actor, direction, titan, axisOverride = null) {
    const world = this.world;
    const axis = axisOverride || getFacingAxis(direction);
    const reach = titan ? 76 : 52;
    let nearest = Infinity;
    let target = null;
    for (const enemy of world.enemies) {
      if (enemy.respawnTimer !== 0) continue;
      const dx = enemy.x - actor.x, dy = enemy.y - actor.y;
      const forward = dx * axis.x + dy * axis.y;
      const offset = Math.abs(dx * axis.y - dy * axis.x);
      if (forward < 9 || forward > reach || offset > (titan ? 24 : 17) ||
          !world.isForwardStrikeReachable(enemy, actor.x, actor.y, axis)) continue;
      const score = forward + offset * 1.6;
      if (score < nearest) {
        target = { x: enemy.x, y: enemy.y };
        nearest = score;
      }
    }
    if (target) return target;
    for (let distance = reach * 0.72; distance >= 8; distance -= 4) {
      const x = actor.x + axis.x * distance, y = actor.y + axis.y * distance;
      if (world.canStandAt(x, y) && world.hasClearLine(actor.x, actor.y, x, y)) return { x, y };
    }
    return { x: actor.x, y: actor.y };
  }

  aim() {
    const axis = this.world.getAimAxis();
    this.world.faceVector(axis.x, axis.y);
    return this.world.player.facingDir;
  }

  makePose(state, direction, titan, axisOverride = null) {
    return {
      state, direction, titan,
      axis: axisOverride || this.world.getAimAxis(),
      start: this.world.tick,
      duration: EREN_MOVES[state]?.duration ?? EREN_TRANSFORM
    };
  }

  send(action, fields = {}) {
    const { callbacks, player, currentMapId } = this.world;
    callbacks.onCoopAction?.(action, {
      charId: 'eren', x: player.x, y: player.y, facingDir: this.pose.direction,
      mapId: currentMapId, titan: this.pose.titan, ...fields
    });
  }

  receive(msg) {
    const player = this.world.remotePlayers.get(msg.senderId);
    if (player?.charId !== 'eren' || player.mapId !== this.world.currentMapId) return;
    const direction = Object.hasOwn(FACING_AXES, msg.facingDir) ? msg.facingDir : 'down';
    if (msg.action === 'burstQ') {
      player.erenPose = this.makePose('transform', direction, false);
      player.erenRevealAt = this.world.tick + EREN_REVEAL;
      this.effect('eren_transform', player, 42);
      return;
    }
    const titan = typeof msg.titan === 'boolean' ? msg.titan : player.erenTitan;
    if (msg.action === 'skillE') {
      player.erenPose = this.makePose('pillar', direction, titan);
      const { targetX: x, targetY: y } = msg;
      player.erenPose.target = Number.isFinite(x) && Number.isFinite(y) &&
        Math.hypot(x - player.x, y - player.y) <= 110
        ? { x, y } : this.pillarTarget(player, direction, titan);
      this.effect('eren_fissure', player.erenPose.target, EREN_MOVES.pillar.impact, { titan });
      return;
    }
    const state = msg.action === 'charged' ? 'heavy' : msg.combo === 1 ? 'cross' : 'jab';
    player.erenPose = this.makePose(state, direction, titan);
  }

  update() {
    const { tick, player, engine, remotePlayers, currentMapId } = this.world;
    if (this.formEnd && tick === this.revealAt) {
      player.shakeTimer = 10;
      this.world.addFloatingText(player.x, player.y - 67,
        engine.state.lang === 'vi' ? 'TITAN TIẾN CÔNG' : 'ATTACK TITAN', '#ffe1a0');
      pixelAudio.playTone(164, 0.16, 'triangle', 0.09, 0);
      pixelAudio.playTone(66, 0.23, 'sine', 0.1, 0.025);
    }
    if (this.formEnd && tick >= this.formEnd) {
      this.reset();
      this.effect('eren_steam', player, 28);
    }
    if (this.pose && !this.advance(player, this.pose, false)) this.pose = null;
    for (const remote of remotePlayers.values()) {
      if (remote.erenPose && (remote.mapId !== currentMapId || !this.advance(remote, remote.erenPose, true))) {
        remote.erenPose = null;
      }
    }
  }

  advance(actor, pose, visualOnly) {
    const frame = this.world.tick - pose.start;
    if (frame >= pose.duration) return false;
    if (frame !== EREN_MOVES[pose.state]?.impact) return true;
    if (pose.state === 'pillar') {
      this.raisePillar(pose, visualOnly);
      return true;
    }
    const world = this.world;
    const axis = pose.axis || getFacingAxis(pose.direction);
    const heavy = pose.state === 'heavy';
    if (!visualOnly) {
      const step = heavy ? 6 : 3;
      const x = actor.x + axis.x * step;
      const y = actor.y + axis.y * step;
      const domain = actor.infiniteVoidTimer > 0 ? actor.infiniteVoidDomain : null;
      if ((!domain || Math.hypot(x - domain.x, y - domain.y) <= domain.r - 6) && world.canStandAt(x, y)) {
        actor.x = x;
        actor.y = y;
      }
    }
    const reach = pose.titan ? 30 : heavy ? 19 : 15;
    const at = { x: actor.x + axis.x * reach, y: actor.y + axis.y * reach };
    const sprite = getErenFrame(pose.direction, pose.state, frame, pose.titan);
    const hand = sprite && EREN_FISTS.get(sprite);
    const size = pose.titan ? EREN_TITAN_SIZE : EREN_SPRITE_SIZE;
    const contact = hand ? {
      x: Math.floor(actor.x - size.w / 2) + hand.x * size.w / sprite.width,
      y: Math.floor(actor.y - size.h + 2) + hand.y * size.h / sprite.height
    } : { x: at.x, y: at.y - 12 };
    this.effect('eren_impact', contact, heavy ? 18 : 10,
      { heavy, titan: pose.titan, direction: pose.direction });
    if (!visualOnly) {
      const radius = pose.titan ? 29 : heavy ? 23 : 20;
      const stats = world.engine.getCharacterStats(ITEMS.eren);
      const damage = (heavy ? 28500 : 10000) * (pose.titan ? 1.65 : 1) * world.getFanfareMult();
      for (const enemy of world.enemies) {
        if (enemy.respawnTimer !== 0 || Math.hypot(enemy.x - at.x, enemy.y - at.y) > radius ||
            !world.isForwardStrikeReachable(enemy, actor.x, actor.y, axis)) continue;
        const crit = Math.random() * 100 < stats.critRate;
        world.damageEnemy(enemy, Math.round(damage * (crit ? 1 + stats.critDmg / 100 : 1)), 'phys', crit, false);
      }
      world.player.shakeTimer = Math.max(world.player.shakeTimer, heavy ? (pose.titan ? 8 : 5) : 2);
      pixelAudio.playTone(pose.titan ? 99 : heavy ? 155 : 235, heavy ? 0.13 : 0.065, 'triangle', 0.07, 0);
    }
    return true;
  }

  raisePillar({ target, titan, direction }, visualOnly) {
    const world = this.world;
    this.effect('eren_pillar', target, 54, { titan, direction });
    if (visualOnly) return;
    const radius = titan ? 26 : 17;
    const stats = world.engine.getCharacterStats(ITEMS.eren);
    const power = (titan ? 34500 : 21500) * world.getFanfareMult();
    for (const enemy of world.enemies) {
      if (enemy.respawnTimer !== 0 || Math.hypot(enemy.x - target.x, enemy.y - target.y) > radius ||
          !world.hasClearLine(target.x, target.y, enemy.x, enemy.y)) continue;
      const crit = Math.random() * 100 < stats.critRate;
      world.damageEnemy(enemy, Math.round(power * (crit ? 1 + stats.critDmg / 100 : 1)), 'phys', crit, false);
      if (enemy.kind !== 'boss' && !enemy.isBoss) enemy.freezeTimer = Math.max(12, enemy.freezeTimer || 0);
    }
    world.player.shakeTimer = Math.max(world.player.shakeTimer, titan ? 7 : 4);
    pixelAudio.playTone(titan ? 96 : 136, 0.16, 'triangle', 0.08, 0);
    pixelAudio.playTone(410, 0.08, 'triangle', 0.042, 0.015);
  }

  effect(type, actor, life, fields = {}) {
    this.world.effects.push({ type, x: actor.x, y: actor.y, life, maxLife: life, ...fields });
  }
}

function advanceErenTitanGait(gait, distance) {
  if (distance > 12) return { distance: 0, weight: 0 };
  const moving = distance > 0.025;
  const weight = moving ? Math.min(1, gait.weight + 0.34) : Math.max(0, gait.weight - 0.25);
  return {
    distance: weight > 0 ? (gait.distance + (moving ? distance : 0)) % EREN_TITAN_STRIDE : 0,
    weight
  };
}

const EREN_TITAN_LEFT_ORDER = [0, 1, 2, 3, 5, 6, 7, 0];
const EREN_TITAN_VERTICAL_GAIT = [
  { col: 0, mirror: false, bob: 0 },
  { col: 2, mirror: false, bob: -1 },
  { col: 5, mirror: false, bob: -2 },
  { col: 7, mirror: false, bob: -1 },
  { col: 0, mirror: true, bob: 0 },
  { col: 2, mirror: true, bob: -1 },
  { col: 5, mirror: true, bob: -2 },
  { col: 7, mirror: true, bob: -1 }
];
const EREN_TITAN_VERTICAL_FRAMES = new Map();

function getErenTitanVerticalWalkFrame(direction, step) {
  const idx = ((step % 8) + 8) % 8;
  const key = `${direction}:${idx}`;
  if (EREN_TITAN_VERTICAL_FRAMES.has(key)) return EREN_TITAN_VERTICAL_FRAMES.get(key);
  const spec = EREN_TITAN_VERTICAL_GAIT[idx];
  const src = erenTitanWalkSheet(direction, spec.col);
  const upperSrc = erenTitanWalkSheet(direction, 0);
  if (!src || !upperSrc) return null;
  const frame = makePixelCanvas(src.width, src.height);
  const ctx = frame.getContext('2d');
  const d = EREN_TITAN_DETAIL;
  const splitY = 84 * d;
  const bob = Math.round(spec.bob * d);
  // Lower legs alternate left/right cleanly while upper body stays un-flipped (zero hair flicker)
  ctx.save();
  if (spec.mirror) {
    ctx.translate(src.width, 0);
    ctx.scale(-1, 1);
  }
  ctx.drawImage(src, 0, splitY - 2, src.width, src.height - (splitY - 2), 0, splitY - 2 + Math.round(bob * 0.5), src.width, src.height - (splitY - 2));
  ctx.restore();
  ctx.drawImage(upperSrc, 0, 0, src.width, splitY + 2, 0, bob, src.width, splitY + 2);
  EREN_TITAN_VERTICAL_FRAMES.set(key, frame);
  return frame;
}

function getErenFrame(direction, state, tick, titan = false, gait = null) {
  const move = EREN_MOVES[state];
  const moving = state === 'walk' || state === 'run';
  if (titan && (moving || state === 'idle')) {
    const stride = gait || { distance: tick * (state === 'run' ? 1.7024 : 1.12), weight: moving ? 1 : 0 };
    if (stride.weight > 0) {
      const phase = stride.distance % EREN_TITAN_STRIDE / EREN_TITAN_STRIDE;
      const step = Math.floor(phase * EREN_TITAN_WALK_FRAMES) % EREN_TITAN_WALK_FRAMES;
      const frame = erenTitanWalkSheet(direction, step);
      if (frame) return frame;
    }
    return getErenTitanRestFrame(direction);
  }
  const phase = moving ? Math.floor(tick / (state === 'run' ? 4 : 6)) % 8 : 0;
  if (!titan && !move && state !== 'transform') return erenSheet(direction, phase);

  const step = move ? Math.min(move.duration, Math.floor(tick)) : state === 'transform' ? Math.min(EREN_TRANSFORM, Math.floor(tick)) : phase;
  const key = `${direction}:${state}:${step}`;
  const frames = titan ? EREN_TITAN_ACTION_FRAMES : EREN_FRAMES;
  if (frames.has(key)) return frames.get(key);
  const frame = titan ? drawErenTitan(direction, state, step) : drawErenHuman(direction, state, step);
  if (frame) {
    if (titan && frames.size >= 96) frames.delete(frames.keys().next().value);
    frames.set(key, frame);
  }
  return frame;
}

function getErenPunch(state, step) {
  const move = EREN_MOVES[state];
  if (!move) return { pull: 0, thrust: 0 };
  const windup = move.impact - 3;
  if (step < windup) return { pull: Math.sin(step / windup * Math.PI / 2), thrust: 0 };
  if (step < move.impact) {
    const release = (step - windup) / 3;
    return { pull: (1 - release) ** 2, thrust: release ** 2 };
  }
  const recovery = Math.min(1, Math.max(0, (step - move.impact - 1) / (move.duration - move.impact - 2)));
  const thrust = 1 - recovery ** 1.45;
  return { pull: 0, thrust };
}

function drawErenHuman(direction, state, step) {
  const base = erenSheet(direction, 0);
  if (!base) return null;
  const frame = makePixelCanvas(base.width, base.height);
  const ctx = frame.getContext('2d');
  const axis = getFacingAxis(direction);
  const move = EREN_MOVES[state];
  if (!move) {
    const crouch = Math.min(3, step);
    ctx.drawImage(base, 0, crouch, base.width, base.height - crouch);
    return frame;
  }
  const profile = axis.x !== 0;
  const bodySide = direction === 'up' ? -move.side : move.side;
  const farProfile = profile && move.side < 0;
  const shoulder = { x: profile ? (direction === 'left' ? 33 : 29) + (farProfile ? axis.x * 5 : 0) : 32 + bodySide * 11, y: 55 };
  const near = profile ? !farProfile : direction === 'down';
  const { pull, thrust } = getErenPunch(state, step);
  const pillar = state === 'pillar';
  const heavy = state === 'heavy';
  const shift = Math.round(axis.x * (thrust * (heavy ? 4 : 2) - pull * 2));
  const dip = pillar ? Math.round(thrust * 5) : Math.round(axis.y * (thrust * (heavy ? 3 : 1) - pull * 2));
  shoulder.x += shift;
  shoulder.y += Math.round(pull * 2) + dip * (1 - shoulder.y / base.height);
  const hand = {
    x: profile ? shoulder.x + axis.x * (4 + (pillar ? 12 : heavy ? 22 : 18) * thrust - 9 * pull)
      : shoulder.x + bodySide * (1 + (heavy ? 8 : 5) * thrust + 3 * pull),
    y: shoulder.y + (pillar ? 12 + 15 * thrust - 19 * pull : profile ? 13 - 13 * thrust - 7 * pull
      : 12 - 6 * pull + (axis.y > 0 ? (heavy ? 8 : 5) : -21) * thrust)
  };
  const elbow = {
    x: (shoulder.x + hand.x) * 0.5 + (profile ? -axis.x : bodySide) * (4 - 3 * thrust),
    y: (shoulder.y + hand.y) * 0.5 + 4 * (1 - thrust)
  };
  const fistScale = 1 + (heavy ? 0.24 : 0.1) * thrust;
  const drawArm = () => {
    drawErenHumanArm(ctx, shoulder, elbow, hand, fistScale);
    if (heavy) drawErenHardening(ctx, elbow, hand, step, 1);
  };
  if (!near) drawArm();
  ctx.drawImage(farProfile ? base : getErenHumanStance(base, direction, bodySide),
    shift, dip, base.width, base.height - dip);
  if (near) drawArm();
  EREN_FISTS.set(frame, hand);
  return frame;
}

function drawErenHardening(ctx, elbow, hand, step, scale) {
  const contact = EREN_MOVES.heavy.impact;
  const growth = Math.min(1, Math.max(0, (step - 1) / 6), Math.max(0, (contact + 9 - step) / 5));
  if (growth <= 0) return;
  ctx.save();
  ctx.translate(hand.x, hand.y);
  ctx.rotate(Math.atan2(hand.y - elbow.y, hand.x - elbow.x));
  ctx.scale(scale, scale);
  const cuff = 4 + 8 * growth, width = 3.3 + 2.9 * growth;
  pixelShape(ctx, '#4a5d70', [-cuff,-width+1,-cuff*0.43,-width-1,4,-width,7,-2,7,3,2,width,-cuff*0.55,width-1,-cuff,width-2]);
  pixelShape(ctx, '#9eafbb', [-cuff+1,-width+2,-cuff*0.35,-width,3,-width+1,6,-1,6,2,2,width-1,-cuff*0.54,width-2,-cuff+1,width-3]);
  pixelShape(ctx, '#e0e8e9', [-cuff*0.7,-width*0.42,-cuff*0.35,-width,3,-width+1,6,-1,1,1,-cuff*0.35,0]);
  pixelShape(ctx, '#607b91', [-cuff+1,1,-cuff*0.3,0,1,2,5,2,2,width-1,-cuff*0.55,width-2]);
  pixelShape(ctx, '#f8f7e9', [-cuff*0.32,-width+1,2,-width+2,4,-2,1,-1]);
  ctx.restore();
}

function getErenHumanStance(base, direction, side) {
  const key = `${direction}:${side}`;
  if (EREN_HUMAN_STANCES.has(key)) return EREN_HUMAN_STANCES.get(key);
  const frame = makePixelCanvas(base.width, base.height);
  const ctx = frame.getContext('2d');
  ctx.drawImage(base, 0, 0);
  const mask = direction === 'left' ? [33,54,39,56,43,62,48,64,50,68,46,72,40,70,35,64,31,59]
    : direction === 'right' ? [26,54,32,55,31,60,27,65,21,70,15,71,12,67,18,62,21,57]
    : side < 0 ? [18,55,22,57,20,62,19,69,16,73,11,71,12,66,14,59]
      : [44,55,49,57,51,64,54,70,49,73,45,70,44,63,41,58];
  ctx.globalCompositeOperation = 'destination-out';
  pixelShape(ctx, '#000', mask);
  ctx.globalCompositeOperation = 'source-over';
  // The dark lining is visible where the sleeve pulls away from the coat.
  const lining = direction === 'left' ? [31,56,36,56,41,60,44,66,44,70,39,69,34,65,30,60]
    : direction === 'right' ? [26,55,30,56,28,63,25,68,19,70,18,66,21,61] : null;
  if (lining) pixelShape(ctx, '#302d37', lining);
  EREN_HUMAN_STANCES.set(key, frame);
  return frame;
}

function drawErenHumanArm(ctx, shoulder, elbow, hand, fistScale) {
  drawErenLimb(ctx, shoulder, elbow, 4.4, 3.5, '#18151e', '#45414c', '#5d5260');
  drawErenLimb(ctx, elbow, hand, 3.65, 2.35, '#18151e', '#383441', '#514854');
  ctx.save();
  ctx.translate(hand.x, hand.y);
  ctx.scale(fistScale, fistScale);
  pixelShape(ctx, '#1f1820', [-4,-2,-2,-4,2,-4,4,-2,4,2,1,4,-3,3]);
  pixelShape(ctx, '#d9a387', [-3,-1,-1,-3,2,-3,3,-1,3,1,0,3,-2,2]);
  pixelRect(ctx, '#f2c8a6', -1, -2, 3, 1);
  ctx.restore();
}

function drawErenLimb(ctx, root, tip, startWidth, endWidth, ink, color, light) {
  const length = Math.hypot(tip.x - root.x, tip.y - root.y) || 1;
  const nx = (tip.y - root.y) / length, ny = (root.x - tip.x) / length;
  pixelShape(ctx, ink, [root.x+nx*startWidth,root.y+ny*startWidth,tip.x+nx*endWidth,tip.y+ny*endWidth,
    tip.x-nx*endWidth,tip.y-ny*endWidth,root.x-nx*startWidth,root.y-ny*startWidth]);
  pixelShape(ctx, color, [root.x+nx*(startWidth-1),root.y+ny*(startWidth-1),tip.x+nx*(endWidth-0.8),tip.y+ny*(endWidth-0.8),
    tip.x-nx*(endWidth-0.8),tip.y-ny*(endWidth-0.8),root.x-nx*(startWidth-1),root.y-ny*(startWidth-1)]);
  pixelShape(ctx, light, [root.x+nx*(startWidth-1),root.y+ny*(startWidth-1),tip.x+nx*(endWidth-0.8),tip.y+ny*(endWidth-0.8),
    tip.x+nx*(endWidth-1.9),tip.y+ny*(endWidth-1.9),root.x+nx*(startWidth-2.1),root.y+ny*(startWidth-2.1)]);
}

const EREN_TITAN_REST_COLUMNS = { up: 2, down: 3, left: 0, right: 4 };
const EREN_TITAN_REST_FRAMES = new Map();
const EREN_TITAN_GAIT_FRAMES = new Map();
const EREN_TITAN_GAIT_PARTS = new Map();
const EREN_TITAN_GAIT_SHAPES = {
  up: {
    hip: { x: 48, y: 82 }, knee: { x: 49, y: 100 },
    ankle: { x: 50, y: 114 }, toe: { x: 50, y: 122 },
    leg: [40,76,57,76,57,128,40,128],
    body: [0,0,112,0,112,92,72,92,70,84,56,88,42,84,40,92,0,92]
  },
  down: {
    hip: { x: 48, y: 82 }, knee: { x: 49, y: 100 },
    ankle: { x: 50, y: 114 }, toe: { x: 50, y: 122 },
    leg: [40,76,57,76,57,128,40,128],
    body: [0,0,112,0,112,92,72,92,70,84,56,88,42,84,40,92,0,92]
  },
  left: {
    column: 2,
    hip: { x: 56, y: 80 }, knee: { x: 46, y: 100 },
    ankle: { x: 44, y: 116 }, toe: { x: 30, y: 121 },
    leg: [48,76,65,76,65,86,58,92,55,96,53,104,52,110,50,118,48,125,24,125,24,117,35,114,38,104,40,94,42,86,46,80],
    body: [0,0,112,0,112,90,71,90,68,81,56,82,48,81,46,86,36,86,36,90,0,90]
  },
  right: {
    column: 4,
    hip: { x: 53, y: 82 }, knee: { x: 69, y: 100 },
    ankle: { x: 69, y: 117 }, toe: { x: 79, y: 122 },
    leg: [46,75,60,75,64,81,67,86,69,91,72,97,74,100,73,106,74,115,82,120,85,122,82,125,61,125,63,118,64,114,64,111,62,107,63,103,65,100,61,99,56,95,52,91,46,89,44,83],
    body: [0,0,112,0,112,92,65,92,63,82,54,83,46,82,44,93,0,93]
  }
};
const EREN_TITAN_ARMS = {
  down: { shoulder: [72, 53], elbow: [76, 66], hand: [76, 82],
    cut: [68,48,76,49,80,54,81,63,83,71,83,82,79,89,71,89,69,85,72,77,70,69,68,62,66,56] },
  up: { shoulder: [72, 53], elbow: [76, 67], hand: [77, 81],
    cut: [69,48,77,48,80,53,81,63,83,72,83,84,79,89,71,89,70,84,72,76,70,68,68,61,67,55] },
  left: { shoulder: [60, 53], elbow: [66, 66], hand: [66, 83],
    cut: [55,48,64,48,68,53,70,63,72,70,72,82,68,89,62,90,59,86,61,78,61,70,58,62,53,57],
    backfill: [56,50,62,48,65,54,64,64,61,72,60,80,56,80,55,71,55,61] },
  right: { shoulder: [52, 55], elbow: [46, 71], hand: [40, 84],
    cut: [46,50,55,51,57,56,53,63,50,70,46,80,44,89,37,93,33,90,34,82,37,73,40,64,43,55],
    backfill: [48,51,54,51,56,56,53,63,51,70,51,76,47,80,44,77,45,64] }
};
const EREN_TITAN_ARM_PARTS = new Map();

function getErenTitanRestFrame(direction) {
  return erenTitanWalkSheet(direction, direction === 'left' || direction === 'right' ? 2 : 0);
}

function getErenTitanGaitFrame(direction, phase, weight) {
  const step = Math.round(phase * EREN_TITAN_GAIT_STEPS) % EREN_TITAN_GAIT_STEPS;
  const key = weight === 1 ? direction + ':' + step : weight === 0 ? direction + ':idle' : null;
  if (EREN_TITAN_GAIT_FRAMES.has(key)) return EREN_TITAN_GAIT_FRAMES.get(key);
  if (direction === 'right') {
    const mirrored = getErenTitanGaitFrame('left', phase, weight);
    if (!mirrored) return null;
    const frame = makePixelCanvas(mirrored.width, mirrored.height);
    const ctx = frame.getContext('2d');
    ctx.translate(frame.width, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(mirrored, 0, 0);
    if (key) EREN_TITAN_GAIT_FRAMES.set(key, frame);
    return frame;
  }
  const parts = getErenTitanGaitParts(direction);
  if (!parts) return null;
  const cycle = weight === 1 ? step / EREN_TITAN_GAIT_STEPS : phase;
  const frame = makePixelCanvas(EREN_TITAN_CELL.width, EREN_TITAN_CELL.height + EREN_TITAN_GAIT_PADDING * EREN_TITAN_DETAIL);
  const ctx = frame.getContext('2d');
  ctx.scale(EREN_TITAN_DETAIL, EREN_TITAN_DETAIL);
  if (direction === 'up' || direction === 'down') {
    drawErenTitanRearGait(ctx, parts, cycle, weight, direction === 'down');
  } else {
    drawErenTitanSideGait(ctx, parts, getFacingAxis(direction).x, cycle, weight);
  }
  if (key) EREN_TITAN_GAIT_FRAMES.set(key, frame);
  return frame;
}

function getErenTitanGaitParts(direction) {
  if (EREN_TITAN_GAIT_PARTS.has(direction)) return EREN_TITAN_GAIT_PARTS.get(direction);
  const shape = EREN_TITAN_GAIT_SHAPES[direction];
  const base = direction === 'up' || direction === 'down'
    ? getErenTitanRestFrame(direction) : erenTitanWalkSheet(direction, shape.column);
  if (!base) return null;
  const { hip, knee, ankle, leg, body } = shape;
  const texture = makeErenTitanLayer(base, leg);
  const { width, height } = texture;
  const parts = {
    ...shape, mesh: makeErenTitanLegMesh(leg, knee.y, ankle.y),
    texture: texture.getContext('2d').getImageData(0, 0, width, height),
    body: makeErenTitanLayer(base, body),
    upperLength: Math.hypot(knee.x - hip.x, knee.y - hip.y),
    lowerLength: Math.hypot(ankle.x - knee.x, ankle.y - knee.y)
  };
  EREN_TITAN_GAIT_PARTS.set(direction, parts);
  return parts;
}

function drawErenTitanRearGait(ctx, parts, cycle, weight, front = false) {
  const { width, height } = EREN_TITAN_POSE;
  const { hip, knee, ankle, toe, body } = parts;
  const angle = cycle * 2 * Math.PI;
  const sway = Math.sin(angle) * weight * 1.1;
  const bodyY = -1.6 * Math.sin(angle) ** 2 * weight;

  const legStates = [0, 1].map((side) => {
    const legAngle = angle + (side === 1 ? Math.PI : 0);
    const swing = Math.max(0, Math.sin(legAngle));
    const forward = Math.cos(legAngle);
    return { side, swing, forward };
  });
  // Draw receding leg first, advancing leg in front
  const order = (front ? legStates[0].forward > legStates[1].forward : legStates[0].forward < legStates[1].forward)
    ? [1, 0] : [0, 1];

  for (const idx of order) {
    const { side, swing, forward } = legStates[idx];
    const hipShift = side === 1 ? -sway : sway;
    const lift = swing * weight;
    const shade = 0.91 + 0.09 * Math.max(0, front ? forward : -forward);
    const hipPose = {
      x: hip.x + hipShift * 0.9,
      y: hip.y + bodyY - lift * 3.0
    };
    const kneePose = {
      x: knee.x + hipShift * 0.45 + lift * 1.4,
      y: knee.y + bodyY * 0.45 - lift * 8.0 + forward * weight * 1.4
    };
    const anklePose = {
      x: ankle.x + lift * 0.7,
      y: ankle.y - lift * 12.0 + Math.max(0, forward) * weight * 1.0
    };
    const toePose = {
      x: anklePose.x + (toe.x - ankle.x) + lift * 0.6,
      y: anklePose.y + (toe.y - ankle.y) - lift * 1.4
    };
    ctx.save();
    if (side === 1) {
      ctx.translate(width, 0);
      ctx.scale(-1, 1);
    }
    drawErenTitanLeg(ctx, parts, shade, hipPose, kneePose, anklePose, toePose);
    ctx.restore();
  }

  ctx.save();
  ctx.translate(width / 2 + sway, hip.y + bodyY);
  ctx.rotate(sway * 0.008);
  ctx.drawImage(body, -width / 2, -hip.y, width, height);
  ctx.restore();
}

function drawErenTitanSideGait(ctx, parts, axis, cycle, weight) {
  const { width, height } = EREN_TITAN_POSE;
  const { hip, ankle, toe, body } = parts;
  const bodyY = -2.0 * Math.sin(cycle * 2 * Math.PI) ** 2 * weight;
  const travel = 46;
  const footAngle = Math.atan2(toe.y - ankle.y, Math.abs(toe.x - ankle.x));
  const footLength = Math.hypot(toe.x - ankle.x, toe.y - ankle.y);
  // In profile the leg on the far side is always behind the torso and the near leg.
  for (const far of [true, false]) {
    if (!far) {
      // Compact pelvis/hip muscle backing prevents any transparent gap when thighs rotate
      ctx.save();
      ctx.translate(hip.x, hip.y + bodyY + 1);
      ctx.fillStyle = '#241613';
      ctx.beginPath();
      ctx.ellipse(0, 0, 8.2, 6.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#9c6650';
      ctx.beginPath();
      ctx.ellipse(0, 0, 7.2, 5.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#c48a6f';
      ctx.beginPath();
      ctx.ellipse(axis * 1.2, -0.5, 4.6, 3.6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    const legCycle = (cycle + (far ? 0.5 : 0)) % 1;
    const { offset, lift, pitch } = getErenTitanFootCycle(legCycle, travel, 8.5);
    const hipPose = {
      x: hip.x + (far ? -axis * 2 : 0) - axis * offset * 0.14 * weight,
      y: hip.y + bodyY - lift * 0.14 * weight
    };
    const footX = hipPose.x + axis * ((far ? -2 : 3) * (1 - weight) - offset * weight);
    const footY = ankle.y - (lift + Math.max(0, pitch) * footLength * 0.45) * weight - (far ? 1 : 0);
    const { kneePose, anklePose } = getErenTitanSideLegJoints(parts, hipPose, footX, footY, axis);
    const angle = footAngle + pitch * weight * 0.85;
    const toePose = {
      x: anklePose.x + axis * Math.cos(angle) * footLength,
      y: anklePose.y + Math.sin(angle) * footLength
    };
    drawErenTitanLeg(ctx, parts, far ? 0.78 : 1, hipPose, kneePose, anklePose, toePose);
  }
  ctx.translate(hip.x, hip.y + bodyY);
  ctx.rotate(axis * weight * (0.028 + 0.018 * Math.cos(cycle * 4 * Math.PI)));
  ctx.drawImage(body, -hip.x, -hip.y, width, height);
}

function getErenTitanSideLegJoints({ upperLength, lowerLength }, hip, footX, footY, axis) {
  const dx = footX - hip.x, dy = footY - hip.y;
  const reach = Math.hypot(dx, dy);
  const x = dx / reach, y = dy / reach;
  const minLength = Math.hypot(upperLength, lowerLength) * 0.88;
  const length = Math.max(minLength, Math.min(reach, upperLength + lowerLength - 0.2));
  const along = (length ** 2 + upperLength ** 2 - lowerLength ** 2) / (2 * length);
  const bent = Math.sqrt(Math.max(0, upperLength ** 2 - along ** 2));
  return {
    kneePose: { x: hip.x + x * along + axis * y * bent, y: hip.y + y * along - axis * x * bent },
    anklePose: { x: hip.x + x * length, y: hip.y + y * length }
  };
}

function makeErenTitanLegMesh(outline, kneeY, ankleY) {
  const xs = outline.filter((_, index) => index % 2 === 0);
  const ys = outline.filter((_, index) => index % 2 === 1);
  const left = Math.floor(Math.min(...xs));
  const right = Math.ceil(Math.max(...xs));
  const top = Math.floor(Math.min(...ys) / 2) * 2;
  const bottom = Math.ceil(Math.max(...ys) / 2) * 2;
  const rows = [];
  for (let y = top; y <= bottom; y += 2) {
    const mixKnee = Math.max(0, Math.min(1, (y - kneeY + 7) / 14));
    const mixAnkle = Math.max(0, Math.min(1, (y - ankleY + 5) / 10));
    rows.push({
      y, left, right,
      knee: mixKnee * mixKnee * (3 - 2 * mixKnee),
      ankle: mixAnkle * mixAnkle * (3 - 2 * mixAnkle)
    });
  }
  return rows;
}

function getErenTitanLimbTransform(from, to, root, joint) {
  const x = to.x - from.x, y = to.y - from.y;
  const dx = joint.x - root.x, dy = joint.y - root.y;
  const sourceLength = Math.hypot(x, y), targetLength = Math.hypot(dx, dy);
  const u = x / sourceLength, v = y / sourceLength;
  const a = dx / sourceLength, b = dy / sourceLength;
  const c = -dy / targetLength, d = dx / targetLength;
  return (px, py) => ({
    x: root.x + (px - from.x) * (a * u - c * v) + (py - from.y) * (a * v + c * u),
    y: root.y + (px - from.x) * (b * u - d * v) + (py - from.y) * (b * v + d * u)
  });
}

let erenTitanLegCanvas;
let erenTitanLegPixels;

function drawErenTitanLeg(ctx, { hip, knee, ankle, toe, mesh, texture }, shade, hipPose, kneePose, anklePose, toePose) {
  if (!erenTitanLegCanvas) {
    erenTitanLegCanvas = makePixelCanvas(EREN_TITAN_CELL.width, EREN_TITAN_CELL.height + EREN_TITAN_GAIT_PADDING * EREN_TITAN_DETAIL);
    erenTitanLegPixels = erenTitanLegCanvas.getContext('2d')
      .createImageData(erenTitanLegCanvas.width, erenTitanLegCanvas.height);
  }
  erenTitanLegPixels.data.fill(0);
  const thigh = getErenTitanLimbTransform(hip, knee, hipPose, kneePose);
  const shin = getErenTitanLimbTransform(knee, ankle, kneePose, anklePose);
  const foot = getErenTitanLimbTransform(ankle, toe, anklePose, toePose);
  // The vertices on each side of a joint deform together across the same texture.
  function vertex(x, row) {
    const a = thigh(x, row.y);
    const b = shin(x, row.y);
    const c = foot(x, row.y);
    const w = (1 - row.ankle) * (1 - row.knee);
    const v = (1 - row.ankle) * row.knee;
    return {
      u: x * EREN_TITAN_DETAIL, v: row.y * EREN_TITAN_DETAIL,
      x: (a.x * w + b.x * v + c.x * row.ankle) * EREN_TITAN_DETAIL,
      y: (a.y * w + b.y * v + c.y * row.ankle) * EREN_TITAN_DETAIL
    };
  }
  let left = vertex(mesh[0].left, mesh[0]), right = vertex(mesh[0].right, mesh[0]);
  for (let row = 1; row < mesh.length; row++) {
    const next = mesh[row];
    const nextLeft = vertex(next.left, next), nextRight = vertex(next.right, next);
    paintErenTitanTriangle(texture, erenTitanLegPixels, shade, left, right, nextLeft);
    paintErenTitanTriangle(texture, erenTitanLegPixels, shade, right, nextRight, nextLeft);
    left = nextLeft;
    right = nextRight;
  }
  erenTitanLegCanvas.getContext('2d').putImageData(erenTitanLegPixels, 0, 0);
  ctx.drawImage(erenTitanLegCanvas, 0, 0,
    erenTitanLegCanvas.width / EREN_TITAN_DETAIL, erenTitanLegCanvas.height / EREN_TITAN_DETAIL);
}

function paintErenTitanTriangle(source, output, shade, a, b, c) {
  const bx = b.x - a.x, by = b.y - a.y, cx = c.x - a.x, cy = c.y - a.y;
  const area = bx * cy - by * cx;
  if (Math.abs(area) < 0.01) return;
  const left = Math.max(0, Math.floor(Math.min(a.x, b.x, c.x)));
  const right = Math.min(output.width, Math.ceil(Math.max(a.x, b.x, c.x)));
  const top = Math.max(0, Math.floor(Math.min(a.y, b.y, c.y)));
  const bottom = Math.min(output.height, Math.ceil(Math.max(a.y, b.y, c.y)));
  for (let y = top; y < bottom; y++) {
    for (let x = left; x < right; x++) {
      const px = x + 0.5 - a.x, py = y + 0.5 - a.y;
      const wb = (px * cy - py * cx) / area, wc = (bx * py - by * px) / area;
      if (wb < -0.005 || wc < -0.005 || wb + wc > 1.005) continue;
      const u = Math.floor(a.u + (b.u - a.u) * wb + (c.u - a.u) * wc);
      const v = Math.floor(a.v + (b.v - a.v) * wb + (c.v - a.v) * wc);
      if (u < 0 || u >= source.width || v < 0 || v >= source.height) continue;
      const src = (v * source.width + u) * 4;
      if (!source.data[src + 3]) continue;
      const dst = (y * output.width + x) * 4;
      output.data[dst] = source.data[src] * shade;
      output.data[dst + 1] = source.data[src + 1] * shade;
      output.data[dst + 2] = source.data[src + 2] * shade;
      output.data[dst + 3] = source.data[src + 3];
    }
  }
}

function getErenTitanFootCycle(phase, travel, height) {
  const stance = 0.58;
  const reach = stance * travel / 2;
  if (phase <= stance) {
    const plant = phase / stance;
    const heel = Math.max(0, 1 - plant / 0.23);
    const toe = Math.max(0, (plant - 0.72) / 0.28);
    return { offset: phase * travel - reach, lift: 0, pitch: 0.32 * toe ** 2 - 0.18 * heel ** 2 };
  }
  const swing = (phase - stance) / (1 - stance);
  const smooth = swing * swing * (3 - 2 * swing);
  const lift = height * Math.sin(swing * Math.PI) ** 2;
  // The swing meets the speed of the planted foot at lift-off and landing.
  const offset = reach * (1 - 2 * smooth) + travel * (1 - stance) * swing * (1 - swing) * (1 - 2 * swing);
  return { offset, lift, pitch: 0.32 - 0.5 * smooth + 0.24 * Math.sin(swing * 2 * Math.PI) };
}

function drawErenTitanMuscleArm(ctx, shoulder, elbow, hand, opts = {}) {
  const { heavy = false, pillar = false, step = 0, thrust = 0, scale = 1 } = opts;
  drawErenLimb(ctx, shoulder, elbow, 10.5 * scale, 8.2 * scale, '#241613', '#b77e65', '#e4b093');
  drawErenLimb(ctx, elbow, hand, 8.8 * scale, 6.8 * scale, '#241613', '#c68d72', '#f0c5aa');
  // Seamless muscular shoulder cap (no dark 360° ring cutting across chest)
  ctx.save();
  ctx.translate(shoulder.x, shoulder.y);
  ctx.rotate(Math.atan2(elbow.y - shoulder.y, elbow.x - shoulder.x));
  ctx.fillStyle = '#c48a6f';
  ctx.beginPath();
  ctx.ellipse(0, 0, 6.2 * scale, 5.2 * scale, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8b89c';
  ctx.beginPath();
  ctx.ellipse(1.0, -1.2, 3.6 * scale, 2.4 * scale, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  const angle = Math.atan2(hand.y - elbow.y, hand.x - elbow.x);
  ctx.save();
  ctx.translate(hand.x, hand.y);
  ctx.rotate(angle);
  ctx.scale(scale, scale);
  pixelShape(ctx, '#241613', [-4,-5,5,-5,8,-1,8,3,4,5,-4,5]);
  pixelShape(ctx, '#c98f73', [-3,-4,4,-4,6,-1,6,2,3,4,-3,4]);
  pixelRect(ctx, '#f2cab0', -1, -3, 5, 2);
  if (thrust > 0.58 && !heavy && !pillar) {
    ctx.fillStyle = 'rgba(255, 241, 214, 0.8)';
    ctx.fillRect(7, -4, 4, 8);
  }
  ctx.restore();
  if (heavy) {
    drawErenHardening(ctx, elbow, hand, step, 1.9);
  } else if (pillar && step >= 3) {
    drawErenHardening(ctx, elbow, hand, Math.min(EREN_MOVES.heavy.impact + 2, step), 1.65);
  }
}

function drawErenTitan(direction, state, step) {
  const move = EREN_MOVES[state];
  const axis = getFacingAxis(direction);
  const { width, height } = EREN_TITAN_POSE;
  if (!move && state !== 'transform') return getErenTitanRestFrame(direction);

  if (!move) {
    const progress = Math.min(1, step / EREN_TRANSFORM);
    const src = progress < 0.65
      ? (erenTitanCombatSheet(direction, 4) || getErenTitanRestFrame(direction))
      : getErenTitanRestFrame(direction);
    if (!src) return null;
    const frame = makePixelCanvas(src.width, src.height);
    const ctx = frame.getContext('2d');
    ctx.scale(EREN_TITAN_DETAIL, EREN_TITAN_DETAIL);
    const dip = Math.max(0, EREN_TRANSFORM - step - 2) * 0.65;
    ctx.drawImage(src, 0, Math.round(dip), width, height - Math.round(dip));
    return frame;
  }

  const cols = EREN_TITAN_COMBAT_COLS[state] || EREN_TITAN_COMBAT_COLS.jab;
  const { thrust, pull } = getErenPunch(state, step);
  const inImpact = step >= move.impact - 1 && step < move.duration - 2;
  const col = inImpact ? cols.impact : cols.windup;
  const src = erenTitanCombatSheet(direction, col) || getErenTitanRestFrame(direction);
  if (!src) return null;

  const pillar = state === 'pillar', heavy = state === 'heavy';
  const shift = Math.round(axis.x * (inImpact ? (heavy ? 5 : pillar ? 2 : 3) * thrust : -2 * pull));
  const dip = Math.round(pillar && inImpact ? 3 * thrust : 0);

  const frame = makePixelCanvas(src.width, src.height);
  const ctx = frame.getContext('2d');
  ctx.scale(EREN_TITAN_DETAIL, EREN_TITAN_DETAIL);
  ctx.drawImage(src, shift, dip, width, height - dip);

  const fistX = (axis.x ? 56 + axis.x * (inImpact ? (heavy ? 40 : pillar ? 24 : 36) : 14) : 56 + move.side * 16) + shift;
  const fistY = pillar ? (inImpact ? 108 : 28) : (direction === 'up' ? 38 : direction === 'down' ? 76 : 62) + dip;
  EREN_FISTS.set(frame, { x: fistX * EREN_TITAN_DETAIL, y: fistY * EREN_TITAN_DETAIL });
  return frame;
}

function getErenTitanArmParts(base, direction, rig, handSide) {
  const key = direction + ':' + handSide;
  if (EREN_TITAN_ARM_PARTS.has(key)) return EREN_TITAN_ARM_PARTS.get(key);
  const { width, height } = EREN_TITAN_POSE;
  const mirror = handSide < 0 && !getFacingAxis(direction).x;
  const point = ([x, y]) => ({ x: mirror ? width - x : x, y });
  const shoulder = point(rig.shoulder), elbow = point(rig.elbow), hand = point(rig.hand);
  const cut = rig.cut.map((coordinate, i) => mirror && i % 2 === 0 ? width - coordinate : coordinate);
  const body = makePixelCanvas(base.width, base.height);
  const ctx = body.getContext('2d');
  ctx.scale(EREN_TITAN_DETAIL, EREN_TITAN_DETAIL);
  ctx.drawImage(base, 0, 0, width, height);
  ctx.globalCompositeOperation = 'destination-out';
  pixelShape(ctx, '#000', cut);
  ctx.globalCompositeOperation = 'source-over';
  if (rig.backfill) {
    clipErenTitanShape(ctx, rig.backfill);
    ctx.drawImage(base, direction === 'left' ? 4 : -4, 0, width, height);
  }
  const parts = {
    body, shoulder, elbow, hand,
    upper: makeErenTitanLayer(base, cut, 0, elbow.y + 3),
    lower: makeErenTitanLayer(base, cut, elbow.y - 3, height)
  };
  EREN_TITAN_ARM_PARTS.set(key, parts);
  return parts;
}

function makeErenTitanLayer(base, cut, top = 0, bottom = EREN_TITAN_POSE.height) {
  const { width, height } = EREN_TITAN_POSE;
  const canvas = makePixelCanvas(base.width, base.height);
  const ctx = canvas.getContext('2d');
  ctx.scale(EREN_TITAN_DETAIL, EREN_TITAN_DETAIL);
  clipErenTitanShape(ctx, cut);
  ctx.beginPath();
  ctx.rect(0, top, width, bottom - top);
  ctx.clip();
  ctx.drawImage(base, 0, 0, width, height);
  return canvas;
}

function clipErenTitanShape(ctx, path) {
  ctx.beginPath();
  ctx.moveTo(path[0], path[1]);
  for (let i = 2; i < path.length; i += 2) ctx.lineTo(path[i], path[i + 1]);
  ctx.closePath();
  ctx.clip();
}

function drawErenTitanPart(ctx, texture, from, to, root, joint) {
  const source = { x: to.x - from.x, y: to.y - from.y };
  const target = { x: joint.x - root.x, y: joint.y - root.y };
  const { width, height } = EREN_TITAN_POSE;
  ctx.save();
  ctx.translate(root.x, root.y);
  ctx.rotate(Math.atan2(target.y, target.x));
  ctx.scale(Math.hypot(target.x, target.y) / Math.hypot(source.x, source.y), 1);
  ctx.rotate(-Math.atan2(source.y, source.x));
  ctx.drawImage(texture, -from.x, -from.y, width, height);
  ctx.restore();
}

function drawErenEffect(ctx, effect) {
  const age = effect.maxLife - effect.life;
  const progress = age / effect.maxLife;
  ctx.save();
  ctx.translate(effect.x, effect.y);
  if (effect.type === 'eren_impact') {
    const axis = getFacingAxis(effect.direction);
    ctx.rotate(Math.atan2(axis.y, axis.x));
    const strength = (effect.titan ? 1.4 : 1) * (effect.heavy ? 1.4 : 1);
    ctx.scale(strength, strength);
    ctx.globalAlpha *= 1 - progress;
    if (age <= 4) pixelShape(ctx, '#fff1d6', [-5,0,-2,-2,1,-6,2,-2,7,0,2,2,0,6,-2,2]);
    for (let i = 0; i < (effect.heavy ? 11 : 6); i++) {
      const angle = (i % 5 - 2) * 0.48;
      const travel = 4 + progress * (11 + i % 4 * 5);
      const x = 3 + Math.cos(angle) * travel, y = Math.sin(angle) * travel;
      if (effect.heavy) {
        pixelShape(ctx, i % 3 === 0 ? '#f7f1de' : '#9ab0bc', [x-2,y+1,x,y-2,x+4,y-1,x+2,y+2]);
      } else {
        pixelRect(ctx, i % 3 === 0 ? '#fff1cf' : '#ba9a78', Math.round(x), Math.round(y), 1.5, 1.5);
      }
    }
    ctx.restore();
    return;
  }
  const releasing = effect.type === 'eren_steam';
  if (!releasing && age >= 3 && age <= 16) {
    const flash = Math.min(1, (age - 2) / 6, (17 - age) / 7);
    ctx.globalAlpha = flash;
    pixelShape(ctx, '#dd8b45', [-4,-78,13,-59,5,-48,12,-38,1,-25,4,-20,-2,1,-5,-21,-2,-33,-8,-46,0,-58]);
    pixelShape(ctx, '#fff6bf', [-1,-74,9,-59,2,-48,9,-39,-1,-24,1,-20,-2,-2,-3,-22,1,-34,-5,-47,3,-59]);
    pixelShape(ctx, '#ffe4a0', [5,-49,22,-41,22,-33,29,-26,19,-32,18,-40,3,-46]);
    pixelShape(ctx, '#ffe4a0', [-3,-35,-15,-26,-17,-18,-24,-12,-20,-20,-19,-27,-2,-38]);
  }
  ctx.globalAlpha = (1 - progress) * 0.78;
  const radius = 5 + progress * 51;
  ctx.strokeStyle = releasing ? '#ccc5b7' : '#f4c67d';
  ctx.lineWidth = 2.2 * (1 - progress) + 0.65;
  ctx.beginPath();
  ctx.ellipse(0, 1, radius, radius * 0.3, 0, 0, Math.PI * 2);
  ctx.stroke();
  for (let i = 0; i < 12; i++) {
    const angle = i * 2.399;
    const distance = 10 + progress * (30 + i % 4 * 5);
    const x = Math.cos(angle) * distance;
    const y = Math.sin(angle) * distance * 0.25 - progress * (9 + i % 5 * 6);
    const size = (4 + i % 4 * 2) * (0.5 + progress);
    ctx.globalAlpha = (1 - progress) * (i % 2 === 0 ? 0.42 : 0.57);
    pixelShape(ctx, i % 2 === 0 ? '#f0e6d9' : '#b5a08b',
      [x-size,y+2,x-size+1,y-2,x-2,y-size,x+3,y-size+1,x+size,y-1,x+size,y+3,x,y+5]);
  }
  ctx.restore();
}

function drawErenPillar(ctx, effect) {
  const age = effect.maxLife - effect.life;
  const warning = effect.type === 'eren_fissure';
  const size = effect.titan ? 1.52 : 1;
  const opacity = warning ? 0.3 + 0.6 * (age + 1) / effect.maxLife : Math.min(1, effect.life / 16);
  ctx.save();
  ctx.translate(Math.round(effect.x), Math.round(effect.y));
  ctx.scale(size, size);
  ctx.globalAlpha *= opacity;
  ctx.fillStyle = warning ? '#4f524b' : '#4b4e56';
  ctx.beginPath();
  ctx.ellipse(0, 1, warning ? 12 : 16, warning ? 4 : 6, 0, 0, Math.PI * 2);
  ctx.fill();
  const cracks = 0.55 + 0.45 * (warning ? (age + 1) / effect.maxLife : 1);
  ctx.save();
  ctx.scale(cracks, cracks);
  for (const sign of [-1, 1]) {
    ctx.save();
    ctx.scale(sign, 1);
    pixelShape(ctx, '#3c4546', [0,-2,5,-4,10,-3,16,-7,22,-6,17,-5,11,-1,7,-2,2,1,7,4,16,4,19,7,14,5,7,6,0,3]);
    pixelShape(ctx, '#eee9d7', [2,-1,6,-3,10,-2,14,-4,11,-1,7,-1,2,1]);
    ctx.restore();
  }
  ctx.restore();
  if (!warning) {
    const rise = 1 - (1 - Math.min(1, (age + 2) / 7)) ** 2;
    const erosion = 0.86 + 0.14 * Math.min(1, effect.life / 16);
    ctx.save();
    ctx.scale(erosion, rise * erosion);
    pixelShape(ctx, '#3a4755', [-15,3,-13,-9,-8,-17,-6,-30,-2,-38,3,-55,8,-44,9,-35,15,-24,12,-14,16,-6,14,3,3,7]);
    pixelShape(ctx, '#8c9eae', [-13,2,-11,-9,-7,-17,-4,-30,-1,-39,3,-52,7,-43,8,-35,13,-24,10,-14,14,-6,12,2,3,5]);
    pixelShape(ctx, '#eceded', [-7,-17,-4,-30,-1,-39,3,-52,6,-43,4,-35,7,-29,4,-19,1,-14,-2,-6,-10,-8]);
    pixelShape(ctx, '#c3cfd0', [-10,-8,-2,-6,1,-14,5,-11,7,-1,3,4,-5,4,-12,2]);
    pixelShape(ctx, '#637a91', [7,-30,13,-24,10,-14,14,-6,12,2,7,-1,5,-11,1,-14,4,-19]);
    pixelShape(ctx, '#faf7e8', [-1,-39,3,-50,4,-43,2,-34,4,-31,1,-22,-3,-19,-1,-29]);
    ctx.restore();
    if (age <= 19) {
      ctx.globalAlpha *= 1 - age / 20;
      for (let i = 0; i < 10; i++) {
        const x = (i % 2 ? 1 : -1) * (6 + (i % 3 + 1) * age * 0.83);
        const y = 3 - age * (0.7 + i % 4 * 0.22) + age * age * 0.063;
        pixelShape(ctx, i % 2 ? '#d1d9d7' : '#a89c89', [x-2,y+2,x-1,y-2,x+3,y-3,x+4,y+1]);
      }
    }
  }
  ctx.restore();
}
