// Chibi models for the two playable Travelers. All coordinates are native canvas pixels.
const TRAVELER_SPRITE_SIZE = { w: 32, h: 44 };
const TRAVELER_MODELS = {
  char_aether: {
    ink: '#302434', hair: '#e6ad58', hairLight: '#ffde91', hairBright: '#fff2bd', hairDark: '#a66b41',
    cloth: '#543b40', clothLight: '#7b5050', clothDark: '#3a2c3b', lining: '#f8e8c3',
    cape: '#ce894d', capeLight: '#edb466', capeDark: '#955748', trim: '#e8bd77',
    boot: '#3f2937', bootLight: '#725049', skin: '#ffd9ae', skinDark: '#dd9f82', eye: '#ad672e'
  },
  char_lumine: {
    ink: '#372e48', hair: '#eeca93', hairLight: '#ffe9bd', hairBright: '#fff6dc', hairDark: '#b78a6f',
    cloth: '#f4f2fb', clothLight: '#fffdfa', clothDark: '#8a9ac5', lining: '#d5e6ff',
    cape: '#9aaddb', capeLight: '#d7e4fd', capeDark: '#5f6e9c', trim: '#e4b578',
    boot: '#d9d8ea', bootLight: '#fff7f0', skin: '#ffdfbf', skinDark: '#eaae91', eye: '#bb7939'
  }
};

// One cycle has two planted steps. The other foot lifts as the cloth catches up.
const TRAVELER_GAIT = [
  [-2, 0, 2, 0, -1], [-1, 0, 2, 0, 0], [0, 0, 1, -1, 1], [2, 1, 0, 0, 2],
  [2, 2, 0, 0, 1], [1, 2, 0, 0, 0], [0, 1, 0, -1, -1], [-2, 0, 1, 0, -2]
];
const TRAVELER_VISUALS = new Map();
const TRAVELER_SHEET_SIZE = { w: 64, h: 88 };
const TRAVELER_SHEET_OPTIONS = { width: TRAVELER_SHEET_SIZE.w, height: TRAVELER_SHEET_SIZE.h };
const TRAVELER_SHEETS = {
  char_aether: {
    frame: loadDirectionalSheet('assets/sheets/aether.png?v=20261215n', false, {
      ...TRAVELER_SHEET_OPTIONS, rowMap: { down: 0, up: 1, left: 2, right: 3 }
    }),
    grip: { up: { x: 17, y: 56 }, down: { x: 45, y: 60 }, left: { x: 22, y: 59 }, right: { x: 42, y: 59 } }
  },
  char_lumine: {
    frame: loadDirectionalSheet('assets/sheets/lumine.png?v=20261215m', false, {
      ...TRAVELER_SHEET_OPTIONS, rowMap: { up: 0, down: 1, left: 2, right: 3 }
    }),
    grip: { up: { x: 49, y: 59 }, down: { x: 16, y: 62 }, left: { x: 14, y: 61 }, right: { x: 33, y: 66 } }
  }
};
const TRAVELER_STANCE_PIXELS = new WeakMap();
const TRAVELER_SHEET_VISUALS = new Map();

// Each row gives the frame, hand reach and height, shoulder lean, crouch,
// foot spread, cape swing, and blade rotation in degrees.
const TRAVELER_MOVES = {
  cut: { duration: 15, hits: [5], frames: [
    [0, 0, 0, 0, 0, 0, 0, 20], [3, -4, -5, -1, 1, 1, -1, -78],
    [5, 7, -2, 2, 0, 2, -2, 46], [8, 4, 2, 1, 1, 1, 2, 108],
    [15, 0, 0, 0, 0, 0, 0, 20]
  ] },
  returnCut: { duration: 15, hits: [5], frames: [
    [0, 2, 2, 0, 0, 1, 1, 102], [3, -3, 3, -1, 1, 1, 2, 134],
    [5, 7, -3, 2, 0, 2, -2, 24], [8, 3, -5, 1, 0, 1, -2, -42],
    [15, 0, 0, 0, 0, 0, 0, 20]
  ] },
  finisher: { duration: 18, hits: [7], frames: [
    [0, 2, -4, 0, 0, 0, 0, -28], [4, -5, -7, -2, 0, 2, -1, -115],
    [7, 7, 0, 2, 1, 3, -2, 54], [10, 4, 3, 1, 1, 3, 2, 112],
    [18, 0, 0, 0, 0, 0, 0, 20]
  ] },
  charged: { duration: 24, hits: [8, 13], frames: [
    [0, 0, 0, 0, 0, 0, 0, 20], [5, -5, -3, -2, 2, 2, -2, -95],
    [8, 7, 0, 2, 1, 3, -2, 30], [10, 4, 3, 1, 1, 3, 1, 121],
    [13, 7, -3, 2, 0, 3, 2, 35], [16, 3, -5, 1, 0, 2, -2, -54],
    [24, 0, 0, 0, 0, 0, 0, 20]
  ] },
  palm: { duration: 102, release: 90, frames: [
    [0, -2, 0, 0, 0, 0, 0, 20], [4, -4, -3, -1, 1, 1, -1, 20],
    [9, 5, -4, 1, 1, 2, -2, 20], [85, 5, -4, 1, 1, 2, -2, 20],
    [90, 7, -4, 2, 0, 2, 2, 20], [95, 4, -2, 1, 1, 1, 1, 20],
    [102, 0, 0, 0, 0, 0, 0, 20]
  ] },
  gust: { duration: 31, release: 12, frames: [
    [0, 0, 0, 0, 0, 0, 0, 20], [5, -4, -7, -2, 1, 2, -2, -65],
    [9, -3, -6, -1, 0, 2, -2, -32], [12, 7, -2, 2, 0, 3, 2, 39],
    [16, 5, 1, 2, 1, 3, 2, 86], [22, 2, 0, 1, 0, 1, -1, 49],
    [31, 0, 0, 0, 0, 0, 0, 20]
  ] }
};
const TRAVELER_COMBO = ['cut', 'returnCut', 'finisher'];

// Rig points are in the 64 × 88 atlas. The sleeve cut removes the arm in the walking
// frame. The small garment patch covers the shoulder or bodice revealed by that cut.
const TRAVELER_ARMS = {
  char_lumine: {
    down: { shoulder: [24, 49], side: -1, cut: [22,48,26,51,23,55,20,61,17,65,13,64,13,60,17,56,18,52],
      garment: [23,48,27,51,23,55,23,60,18,62,19,56] },
    up: { shoulder: [39, 47], side: 1, behind: true, cut: [41,49,45,49,49,56,51,59,49,62,45,59,42,54] },
    left: { shoulder: [24, 49], side: -1, behind: true, cut: [17,54,21,54,20,57,16,63,11,62,12,58] },
    right: { shoulder: [36, 48], side: 1, cut: [33,47,38,48,40,51,39,55,36,61,35,66,31,68,28,65,30,59,30,54],
      garment: [33,46,40,49,40,55,37,60,35,63,31,65,28,65,30,58] }
  },
  char_aether: {
    down: { shoulder: [24, 50], side: -1, cut: [22,48,26,50,24,55,21,60,16,64,13,62,14,57,18,53],
      garment: [23,48,26,50,23,55,23,60,18,62,20,54] },
    up: { shoulder: [40, 48], side: 1, behind: true, cut: [42,48,45,49,50,54,53,57,51,61,47,60,43,53] },
    left: { shoulder: [25, 50], side: -1, behind: true, cut: [21,52,25,53,24,57,20,62,17,62,17,57] },
    right: { shoulder: [35, 51], side: 1, cut: [31,49,37,49,39,52,37,56,33,60,30,64,25,65,24,61,27,56,28,53],
      garment: [33,48,38,48,40,52,39,57,35,62,32,65,28,64,29,58] }
  }
};
const TRAVELER_ARM_BASES = new WeakMap();

// Forward reach, lift, and outward sweep at each keyframe.
const TRAVELER_HAND_MOTIONS = {
  cut: [[0, 4, 13, 9], [3, -5, -7, 12], [5, 19, 1, 9], [8, 13, 10, 1], [15, 4, 13, 9]],
  returnCut: [[0, 9, 10, 4], [3, -5, 16, 12], [5, 18, -3, 7], [8, 13, -9, 10], [15, 4, 13, 9]],
  finisher: [[0, 5, 9, 8], [4, -4, -14, 8], [7, 20, 2, 12], [11, 12, 11, 1], [18, 4, 13, 9]],
  palm: [[0, 3, 13, 10], [4, -3, 4, 8], [10, 19, -2, 13], [86, 19, -2, 13],
    [90, 22, -3, 16], [96, 12, 4, 10], [102, 3, 13, 10]]
};

class TravelerCombat {
  constructor(world) {
    this.world = world;
    this.reset();
  }

  reset() {
    if (this.pose) this.world.player.attackTimer = 0;
    this.pose = null;
    this.combo = -1;
    this.comboUntil = 0;
  }

  get locksMovement() {
    if (!this.pose) return false;
    const { state, start } = this.pose;
    const frame = this.world.tick - start;
    if (state === 'palm' || state === 'gust') return frame < TRAVELER_MOVES[state].release + 3;
    return state === 'charged' && frame <= TRAVELER_MOVES.charged.hits[1];
  }

  start(action, ch) {
    const world = this.world;
    const p = world.player;
    const current = this.pose;
    if (current) {
      const frame = world.tick - current.start;
      const move = TRAVELER_MOVES[current.state];
      // Allow links during recovery, after the active part of the previous move.
      if (frame < (move.release ?? move.hits.at(-1)) + 4) return false;
    }
    if (action === 'charged' && p.stamina < 25) {
      world.addFloatingText(p.x, p.y - 24, world.engine.state.lang === 'vi' ? 'Hết thể lực!' : 'Out of Stamina!', '#ff9d2e');
      pixelAudio.playTone(180, 0.08, 'sawtooth', 0.04, 0);
      return false;
    }
    const aim = world.getAimAxis();
    world.faceVector(aim.x, aim.y);
    if (action === 'attack') {
      this.combo = world.tick <= this.comboUntil ? (this.combo + 1) % TRAVELER_COMBO.length : 0;
      this.comboUntil = world.tick + 42;
    } else {
      this.combo = -1;
    }
    const state = this.actionState(action, this.combo);
    const move = TRAVELER_MOVES[state];
    this.pose = { state, start: world.tick, direction: p.facingDir, axis: aim, ch, weaponId: world.getEquippedWeapon(ch).id };
    if (state === 'charged') {
      p.stamina -= 25;
      p.staminaRegenDelay = 45;
    } else if (state === 'palm' || state === 'gust') {
      p.targetX = p.targetY = null;
      pixelAudio.playTone(state === 'palm' ? 587 : 440, 0.15, 'sine', 0.065, 0);
    }
    p.attackTimer = move.duration;
    world.callbacks.onCoopAction?.(action, {
      x: p.x, y: p.y, facingLeft: p.facingLeft, facingDir: p.facingDir,
      charId: ch.id, combo: this.combo, weaponId: this.pose.weaponId, mapId: world.currentMapId
    });
    return true;
  }

  actionState(action, combo) {
    switch (action) {
      case 'attack': return TRAVELER_COMBO[combo] || TRAVELER_COMBO[0];
      case 'charged': return 'charged';
      case 'skillE': return 'palm';
      case 'burstQ': return 'gust';
      default: return null;
    }
  }

  receive(msg) {
    const world = this.world;
    const state = this.actionState(msg.action, msg.combo);
    const actor = world.remotePlayers.get(msg.senderId);
    if (!state || actor?.charId !== msg.charId || actor.mapId !== world.currentMapId) return;
    const direction = Object.hasOwn(FACING_AXES, msg.facingDir) ? msg.facingDir : msg.facingLeft ? 'left' : 'right';
    actor.travelerPose = {
      state, direction, ch: ITEMS[msg.charId], start: world.tick,
      weaponId: ITEMS[msg.weaponId]?.weaponType === 'sword' ? msg.weaponId : undefined
    };
  }

  update() {
    const world = this.world;
    if (this.pose && !this.advance(world.player, this.pose, false)) this.pose = null;
    for (const actor of world.remotePlayers.values()) {
      if (actor.travelerPose && (actor.mapId !== world.currentMapId ||
          !this.advance(actor, actor.travelerPose, true))) actor.travelerPose = null;
    }
  }

  advance(actor, pose, visualOnly) {
    const world = this.world;
    const frame = world.tick - pose.start;
    const { state, direction, ch } = pose;
    const move = TRAVELER_MOVES[state];
    if (frame >= move.duration) return false;
    const axis = pose.axis || getFacingAxis(direction);
    if (move.hits?.includes(frame)) {
      if (!visualOnly) this.strike(actor, pose, axis);
      return true;
    }
    if (state === 'palm' && frame >= 9 && frame <= move.release) {
      const orb = pose.axis
        ? { x: actor.x + axis.x * 24, y: actor.y - 12 + axis.y * 24 }
        : getTravelerPalmOrb(actor, getTravelerVisual(ch.sprite, direction, state, frame), direction);
      if (frame === move.release) {
        this.windImpact(orb.x, orb.y, 64);
        world.effects.push({ type: 'traveler_palm_release', x: orb.x, y: orb.y, direction, life: 16, maxLife: 16 });
        if (!visualOnly) {
          world.player.shakeTimer = 7;
          pixelAudio.playTone(784, 0.16, 'triangle', 0.07, 0);
          this.palmHit(orb, ch, true);
        }
      } else if ((frame - 9) % 18 === 0 && !visualOnly) {
        this.palmHit(orb, ch, false);
      }
    } else if (state === 'gust' && frame === move.release) {
      const visual = getTravelerVisual(ch.sprite, direction, state, frame);
      const tip = getTravelerBladeTip(getTravelerHand(actor, visual), direction, visual.swordAngle);
      const stats = visualOnly ? {} : world.engine.getCharacterStats(ch);
      const x = actor.x + axis.x * 18;
      const y = actor.y + axis.y * 18;
      world.effects.push({
        type: 'anemo_tornado', x, y, vx: axis.x * 0.95, vy: axis.y * 0.95,
        critRate: stats.critRate, critDmg: stats.critDmg, em: stats.em,
        visualOnly, life: 165, maxLife: 165
      });
      this.windImpact(tip.x, tip.y, 33);
      if (!visualOnly) {
        world.player.shakeTimer = 9;
        pixelAudio.playTone(587, 0.19, 'triangle', 0.07, 0);
        pixelAudio.playTone(1047, 0.16, 'sine', 0.05, 0.05);
      }
    }
    return true;
  }

  strike(actor, pose, axis) {
    const world = this.world;
    const charged = pose.state === 'charged';
    const finisher = pose.state === 'finisher';
    const range = world.getCharacterAttackRange(pose.ch);
    const step = charged ? 4 : 3;
    const x = actor.x + axis.x * step;
    const y = actor.y + axis.y * step;
    const domain = actor.infiniteVoidTimer > 0 ? actor.infiniteVoidDomain : null;
    if ((!domain || Math.hypot(x - domain.x, y - domain.y) <= domain.r - 6) && world.canStandAt(x, y)) {
      actor.x = x;
      actor.y = y;
    }
    const reach = charged ? 18 : 15;
    const hitX = actor.x + axis.x * reach;
    const hitY = actor.y + axis.y * reach;
    const stats = world.engine.getCharacterStats(pose.ch);
    const damage = (charged ? 11500 : finisher ? 12000 : 10000) * world.getFanfareMult();
    for (const enemy of world.enemies) {
      if (enemy.respawnTimer !== 0 || Math.hypot(enemy.x - hitX, enemy.y - hitY) > (charged ? 28 : 24) ||
          Math.hypot(enemy.x - actor.x, enemy.y - actor.y) > range + (charged ? 11 : 6) ||
          !world.isForwardStrikeReachable(enemy, actor.x, actor.y, axis)) continue;
      const critical = Math.random() * 100 < stats.critRate;
      world.damageEnemy(enemy, Math.round(damage * (critical ? 1 + stats.critDmg / 100 : 1)), 'phys', critical, false);
    }
    if (charged || finisher) world.player.shakeTimer = charged ? 5 : 3;
    pixelAudio.playTone(charged ? 420 : finisher ? 360 : 500, 0.07, 'triangle', 0.06, 0);
  }

  palmHit(center, ch, release) {
    const world = this.world;
    const stats = world.engine.getCharacterStats(ch);
    for (const enemy of world.enemies) {
      if (enemy.respawnTimer !== 0) continue;
      const distance = Math.hypot(enemy.x - center.x, enemy.y - center.y);
      if (distance > (release ? 70 : 68)) continue;
      if (!release && !enemy.isBoss && distance > 6) {
        const pull = Math.min(10, distance * 0.35) / distance;
        enemy.x += (center.x - enemy.x) * pull;
        enemy.y += (center.y - enemy.y) * pull;
      }
      const critical = Math.random() * 100 < stats.critRate;
      const damage = release ? 26000 + stats.em * 16 : 12500 + stats.em * 10;
      world.damageEnemy(enemy, Math.round(damage * (critical ? 1 + stats.critDmg / 100 : 1)), 'anemo', critical, false);
    }
  }

  windImpact(x, y, radius) {
    const world = this.world;
    world.effects.push(
      { type: 'ring', x, y, r: 6, maxR: radius, color: '#5cf2b8', life: 20, maxLife: 20 },
      { type: 'ring', x, y, r: 3, maxR: radius * 0.64, color: '#e0fff4', life: 14, maxLife: 14 }
    );
    world.spawnElementalBurst(x, y, 'anemo', 22);
  }

  drawEquipment(ctx, actor, visual, direction, pose) {
    const frame = pose ? this.world.tick - pose.start : 0;
    const hand = getTravelerHand(actor, visual);
    if (pose?.state === 'palm') {
      const release = TRAVELER_MOVES.palm.release;
      if (frame >= 8 && frame < release) {
        drawTravelerWind(ctx, getTravelerPalmOrb(actor, visual, direction), frame,
          Math.min(1, (frame - 7) / 15) * (1 + 0.18 * Math.max(0, (frame - 83) / 6)));
      }
      return;
    }
    const weapon = ITEMS[pose?.weaponId || actor.remote?.travelerWeapon] ||
      (actor.charItem ? this.world.getEquippedWeapon(actor.charItem) : ITEMS.favonius_sword);
    const sprite = getPixelSpriteCanvas(weapon.sprite, weapon);
    if (pose) drawTravelerSwordTrail(ctx, actor, pose, frame);
    drawTravelerSword(ctx, sprite, hand, direction, visual.swordAngle);
    if (pose?.state === 'gust' && frame >= 4 && frame <= TRAVELER_MOVES.gust.release) {
      const tip = getTravelerBladeTip(hand, direction, visual.swordAngle);
      drawTravelerGustCharge(ctx, hand, tip, frame);
    }
  }
}

function hasTravelerModel(sprite) {
  return Object.hasOwn(TRAVELER_MODELS, sprite);
}

function getTravelerHand(actor, visual) {
  return {
    x: Math.floor(actor.x - TRAVELER_SPRITE_SIZE.w / 2) + visual.gripX,
    y: Math.floor(actor.y - TRAVELER_SPRITE_SIZE.h + 2 + (actor.bob || 0)) + visual.gripY
  };
}

function getTravelerPalmOrb(actor, visual, direction) {
  const hand = getTravelerHand(actor, visual);
  const axis = getFacingAxis(direction);
  return { x: hand.x + axis.x * 6.5, y: hand.y + axis.y * 3 - 1.5 };
}

function getTravelerBladeTip(hand, direction, angle, length = 17) {
  const blade = angle - Math.PI / 4;
  return {
    x: hand.x + Math.cos(blade) * length * (direction === 'left' ? -1 : 1),
    y: hand.y + Math.sin(blade) * length
  };
}

function drawTravelerSword(ctx, sprite, hand, direction, angle) {
  ctx.save();
  ctx.translate(hand.x, hand.y);
  if (direction === 'left') ctx.scale(-1, 1);
  ctx.rotate(angle);
  ctx.drawImage(sprite, -4, -15, 19, 19);
  ctx.restore();
}

function drawTravelerSwordTrail(ctx, actor, pose, frame) {
  const { state, direction, ch } = pose;
  const move = TRAVELER_MOVES[state];
  const hit = (move.hits || [move.release]).findLast(contact => frame >= contact - 1);
  if (hit === undefined || frame > hit + 6) return;
  const width = state === 'charged' ? 7 : state === 'finisher' || state === 'gust' ? 6 : 4;
  const outer = [];
  const inner = [];
  for (let i = Math.max(hit - 2, frame - 4); i <= Math.min(frame, hit + 2); i++) {
    const sample = getTravelerVisual(ch.sprite, direction, state, i);
    const grip = getTravelerHand(actor, sample);
    outer.push(getTravelerBladeTip(grip, direction, sample.swordAngle, 20));
    const taper = Math.min(1, (i - hit + 3) * 0.3);
    inner.unshift(getTravelerBladeTip(grip, direction, sample.swordAngle, 20 - width * taper));
  }
  if (outer.length < 2) return;
  ctx.save();
  const opacity = ctx.globalAlpha * Math.min(1, (hit + 7 - frame) / 6);
  ctx.globalAlpha = opacity * 0.64;
  ctx.beginPath();
  ctx.moveTo(outer[0].x, outer[0].y);
  appendTravelerCurve(ctx, outer);
  ctx.lineTo(inner[0].x, inner[0].y);
  appendTravelerCurve(ctx, inner);
  ctx.closePath();
  ctx.fillStyle = state === 'gust' ? '#72f3c9' : ch.id === 'lumine' ? '#9fdfff' : '#f6ce8b';
  ctx.fill();
  ctx.globalAlpha = opacity;
  ctx.beginPath();
  ctx.moveTo(outer[0].x, outer[0].y);
  appendTravelerCurve(ctx, outer);
  ctx.strokeStyle = '#fffaf0';
  ctx.lineWidth = 1.25;
  ctx.stroke();
  ctx.restore();
}

function appendTravelerCurve(ctx, points) {
  for (let i = 1; i < points.length - 1; i++) {
    const from = points[i];
    const to = points[i + 1];
    ctx.quadraticCurveTo(from.x, from.y, (from.x + to.x) / 2, (from.y + to.y) / 2);
  }
  const end = points[points.length - 1];
  ctx.lineTo(end.x, end.y);
}

function drawTravelerWind(ctx, point, time, strength) {
  const spin = time * 0.28;
  const radius = 2 + (7.5 + Math.sin(spin) * 0.32) * strength;
  ctx.save();
  ctx.translate(point.x, point.y);
  const opacity = ctx.globalAlpha;
  const glow = ctx.createRadialGradient(-radius * 0.25, -radius * 0.28, 0, 0, 0, radius * 1.35);
  glow.addColorStop(0, '#f5fff7');
  glow.addColorStop(0.24, '#bdffe2');
  glow.addColorStop(0.56, '#39bc9b');
  glow.addColorStop(0.75, 'rgba(31, 115, 110, 0.82)');
  glow.addColorStop(1, 'rgba(102, 255, 202, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, 0, radius * 1.35, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#8ff7d6';
  ctx.lineWidth = 0.95;
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.81, spin * -0.7, spin * -0.7 + Math.PI * 1.45);
  ctx.stroke();
  for (let i = 0; i < 3; i++) {
    const angle = spin + i * 2.09;
    const orbit = radius + i * 1.3;
    ctx.lineWidth = i === 0 ? 1.5 : 0.95;
    ctx.strokeStyle = i === 0 ? '#f5fff2' : '#78e7c8';
    ctx.beginPath();
    ctx.ellipse(0, 0, orbit, orbit * 0.53, (i - 1) * 0.78, angle, angle + Math.PI * 0.85);
    ctx.stroke();
  }
  ctx.fillStyle = '#d8ffe9';
  for (let i = 0; i < 7; i++) {
    const angle = spin * 0.65 + i * 2.4;
    const progress = (time * 0.047 + i / 7) % 1;
    const distance = radius * (1 + progress * 1.1);
    const x = Math.cos(angle) * distance;
    const y = Math.sin(angle) * distance * 0.75;
    ctx.globalAlpha = opacity * (0.2 + (1 - progress) * 0.66);
    ctx.fillRect(Math.round(x), Math.round(y), (i % 3 === 0 ? 2 : 1), 1);
  }
  ctx.restore();
}

function drawTravelerGustCharge(ctx, hand, tip, frame) {
  ctx.save();
  ctx.translate(hand.x, hand.y);
  ctx.rotate(Math.atan2(tip.y - hand.y, tip.x - hand.x));
  ctx.globalAlpha *= Math.min(1, (frame - 3) / 7);
  for (let i = 0; i < 2; i++) {
    const sweep = Math.sin(frame * 0.8 + Math.PI * i) * 5;
    ctx.strokeStyle = i === 0 ? '#defff1' : '#58d9b2';
    ctx.lineWidth = i === 0 ? 1.6 : 1.1;
    ctx.beginPath();
    ctx.moveTo(3, -sweep * 0.22);
    ctx.bezierCurveTo(10, -sweep, 15, sweep, 20, sweep * 0.45);
    ctx.stroke();
  }
  ctx.restore();
}

function drawTravelerPalmRelease(ctx, effect) {
  const progress = 1 - effect.life / effect.maxLife;
  const axis = getFacingAxis(effect.direction);
  ctx.save();
  ctx.translate(effect.x + axis.x * progress * 14, effect.y + axis.y * progress * 14);
  ctx.rotate(Math.atan2(axis.y, axis.x));
  ctx.globalAlpha *= (1 - progress) ** 1.6;
  const width = 5 + progress * 19;
  for (let i = -1; i <= 1; i++) {
    ctx.strokeStyle = i === 0 ? '#edfff6' : '#55d8b0';
    ctx.lineWidth = i === 0 ? 2.5 : 1.25;
    ctx.beginPath();
    ctx.moveTo(-8 - progress * 9, i * width);
    ctx.quadraticCurveTo(15 + progress * 18, i * width, 8 + progress * 10, (i - 0.5) * width);
    ctx.stroke();
  }
  ctx.restore();
}

function drawTravelerTornado(ctx, effect) {
  const age = effect.maxLife - effect.life;
  const opening = Math.min(1, (age + 1) / 14);
  const fade = Math.min(1, effect.life / 25);
  const phase = age * 0.29;
  const lean = effect.vx * (6 + 3 * Math.sin(phase * 0.48));
  const height = 60;
  ctx.save();
  ctx.translate(effect.x, effect.y);
  ctx.scale(0.44 + opening * 0.56, 0.24 + opening * 0.76);
  ctx.globalAlpha *= fade * (0.62 + 0.38 * opening);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // A compressed ground ring makes the rotating column read against the map.
  ctx.fillStyle = 'rgba(39, 105, 101, 0.27)';
  ctx.beginPath();
  ctx.ellipse(0, 3, 22, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  for (let i = 0; i < 3; i++) {
    ctx.strokeStyle = i === 0 ? 'rgba(203, 255, 231, 0.88)' : 'rgba(67, 207, 174, 0.56)';
    ctx.lineWidth = i === 0 ? 2.1 : 1.15;
    ctx.beginPath();
    ctx.ellipse(0, 1, 14 + i * 6, 4 + i * 1.8, 0, phase * 1.6 + i * 2.2, phase * 1.6 + i * 2.2 + Math.PI * 1.1);
    ctx.stroke();
  }

  const mist = ctx.createLinearGradient(-26, 0, 25, -height);
  mist.addColorStop(0, 'rgba(24, 111, 108, 0.22)');
  mist.addColorStop(0.42, 'rgba(64, 198, 164, 0.55)');
  mist.addColorStop(0.66, 'rgba(176, 255, 220, 0.26)');
  mist.addColorStop(1, 'rgba(208, 255, 241, 0)');
  ctx.fillStyle = mist;
  ctx.beginPath();
  ctx.moveTo(-5, 1);
  ctx.bezierCurveTo(-8, -14, -10, -41, lean - 29, -height);
  ctx.quadraticCurveTo(lean, -height + 9, lean + 30, -height);
  ctx.bezierCurveTo(lean + 11, -42, 9, -15, 5, 1);
  ctx.closePath();
  ctx.fill();

  // The open mouth remains visible above the translucent column.
  ctx.strokeStyle = 'rgba(85, 225, 188, 0.52)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.ellipse(lean, -height + 2, 29, 6.3, 0.025, phase * 0.55, phase * 0.55 + Math.PI * 1.36);
  ctx.stroke();

  // Three helices share a tapered axis. The leading edges light up as they cross the front.
  for (let strand = 0; strand < 3; strand++) {
    const points = [];
    for (let step = 0; step <= 32; step++) {
      const rise = step / 32;
      const angle = rise * Math.PI * 4.7 - phase + strand * Math.PI * 2 / 3;
      points.push(travelerTornadoPoint(rise, angle, height, lean));
    }
    for (const front of [false, true]) {
      ctx.beginPath();
      let drawing = false;
      for (let i = 1; i < points.length; i++) {
        const last = points[i - 1];
        const point = points[i];
        const visible = (point.depth + last.depth > 0) === front;
        if (visible) {
          if (!drawing) ctx.moveTo(last.x, last.y);
          ctx.lineTo(point.x, point.y);
        }
        drawing = visible;
      }
      ctx.strokeStyle = front ? (strand === 0 ? '#e2fff1' : '#87efcf') : 'rgba(69, 191, 164, 0.5)';
      ctx.lineWidth = front ? (strand === 0 ? 3.15 : 2.2) : 1.2;
      ctx.stroke();
    }
  }

  const particleOpacity = ctx.globalAlpha;
  for (let i = 0; i < 15; i++) {
    const rise = (age * (0.012 + i % 3 * 0.002) + i * 0.073) % 1;
    const angle = phase * 1.85 + i * 2.4;
    const p = travelerTornadoPoint(rise, angle, height, lean, 1.2 + i % 3 * 0.12);
    ctx.globalAlpha = particleOpacity * Math.sin(rise * Math.PI) * (p.depth > 0 ? 1 : 0.58);
    ctx.fillStyle = i % 3 === 0 ? '#f3ffda' : i % 3 === 1 ? '#66d6ae' : '#a9f8e8';
    ctx.fillRect(Math.round(p.x), Math.round(p.y), i % 3 === 0 ? 2 : 3, 1.4);
  }
  ctx.restore();
}

function travelerTornadoPoint(rise, angle, height, lean, spread = 1) {
  const depth = Math.sin(angle);
  const width = 5 + 26 * rise ** 0.86;
  return {
    x: lean * rise ** 2 + Math.cos(angle) * width * spread,
    y: -height * rise + depth * (2 + width * 0.18),
    depth
  };
}

function sampleTravelerKeyframes(frames, frame) {
  const end = frames.findIndex(keyframe => keyframe[0] > frame);
  if (end < 0) return frames.at(-1).slice(1);
  const from = frames[end - 1];
  const to = frames[end];
  const t = (frame - from[0]) / (to[0] - from[0]);
  return from.slice(1).map((value, i) => Math.round(value + (to[i + 1] - value) * t));
}

function getTravelerPoseFrame(state, frame) {
  return sampleTravelerKeyframes(TRAVELER_MOVES[state].frames, frame);
}

function getTravelerSheetVisual(sprite, direction, state, index, move) {
  const sheet = TRAVELER_SHEETS[sprite];
  const moving = state === 'walk' || state === 'run';
  const base = sheet.frame(direction, moving ? index : 0);
  if (!base) return null;
  const frame = move ? getTravelerPoseFrame(state, index) : null;
  const palm = state === 'palm';
  const motion = palm || (sprite === 'char_lumine' && TRAVELER_COMBO.includes(state)) ? TRAVELER_HAND_MOTIONS[state] : null;
  const arm = motion ? TRAVELER_ARMS[sprite][direction] : null;
  const handFrame = motion ? sampleTravelerKeyframes(motion, index) : null;
  const key = `${sprite}:${direction}:${frame ? frame.join(',') : moving ? index : 'idle'}:${handFrame?.join(',') || ''}:${palm}`;
  if (TRAVELER_SHEET_VISUALS.has(key)) return TRAVELER_SHEET_VISUALS.get(key);

  const side = direction === 'left' || direction === 'right';
  const sign = direction === 'left' || direction === 'up' ? -1 : 1;
  const grip = sheet.grip[direction];
  let canvas = base;
  let x = grip.x;
  let y = grip.y;
  let behind = direction === 'up' || (sprite === 'char_lumine' && direction === 'left');
  let swordAngle = side ? 0.22 : direction === 'up' ? -0.42 : 0.48;
  if (frame) {
    const [reach, height, lean, crouch, spread, cape, angle] = frame;
    const pose = { direction, reach: arm ? 0 : reach, height: arm ? 0 : height, lean, crouch, spread, cape, grip };
    if (arm) {
      const colors = TRAVELER_MODELS[sprite];
      const shoulder = moveTravelerPoint(...arm.shoulder, pose);
      const joints = getTravelerArmJoints(shoulder, direction, arm, handFrame);
      const body = warpTravelerStance(getTravelerArmBase(base, arm, colors), pose);
      canvas = makePixelCanvas(TRAVELER_SHEET_SIZE.w, TRAVELER_SHEET_SIZE.h);
      const ctx = canvas.getContext('2d');
      behind = !!arm.behind;
      if (behind) drawTravelerSwingArm(ctx, joints, colors, sprite === 'char_lumine', palm);
      ctx.drawImage(body, 0, 0);
      if (!behind) drawTravelerSwingArm(ctx, joints, colors, sprite === 'char_lumine', palm);
      ({ x, y } = joints.hand);
    } else {
      canvas = warpTravelerStance(base, pose);
      ({ x, y } = moveTravelerPoint(grip.x, grip.y, pose));
    }
    swordAngle = (angle + (side ? 0 : direction === 'up' ? -72 : 75)) * Math.PI / 180;
  } else if (moving) {
    const [stride, , , bob] = TRAVELER_GAIT[index];
    x += sign * stride * (side ? 1.4 : 0.65);
    y += bob * 2 - Math.max(0, stride) * 0.6;
    swordAngle += stride * 0.06;
  }
  const visual = { canvas, gripX: x / 2, gripY: y / 2, swordAngle, behind };
  TRAVELER_SHEET_VISUALS.set(key, visual);
  return visual;
}

function getTravelerArmBase(base, arm, colors) {
  const existing = TRAVELER_ARM_BASES.get(arm);
  if (existing) return existing;
  const canvas = makePixelCanvas(base.width, base.height);
  const ctx = canvas.getContext('2d');
  ctx.drawImage(base, 0, 0);
  ctx.globalCompositeOperation = 'destination-out';
  pixelShape(ctx, '#000', arm.cut);
  ctx.globalCompositeOperation = 'source-over';
  if (arm.garment) {
    ctx.beginPath();
    ctx.moveTo(arm.cut[0], arm.cut[1]);
    for (let i = 2; i < arm.cut.length; i += 2) ctx.lineTo(arm.cut[i], arm.cut[i + 1]);
    ctx.closePath();
    ctx.clip();
    pixelShape(ctx, colors.cloth, arm.garment);
  }
  TRAVELER_ARM_BASES.set(arm, canvas);
  return canvas;
}

function getTravelerArmJoints(shoulder, direction, arm, [reach, lift, sweep]) {
  const axis = getFacingAxis(direction);
  const dx = axis.x ? axis.x * reach : arm.side * sweep;
  const dy = lift + axis.y * Math.max(0, reach) * 0.44;
  const distance = Math.hypot(dx, dy) || 1;
  const reachLength = Math.min(20, Math.max(7, distance));
  const bend = Math.sqrt(10.5 ** 2 - (reachLength * 0.5) ** 2) * (axis.x ? -axis.x : -arm.side);
  const ux = dx / distance;
  const uy = dy / distance;
  const hand = { x: shoulder.x + ux * reachLength, y: shoulder.y + uy * reachLength };
  const elbow = {
    x: (shoulder.x + hand.x) * 0.5 - uy * bend,
    y: (shoulder.y + hand.y) * 0.5 + ux * bend
  };
  return { shoulder, elbow, hand };
}

function drawTravelerSwingArm(ctx, { shoulder, elbow, hand }, c, lumine, palm) {
  const sleeve = lumine ? c.cloth : c.clothDark;
  drawTravelerArmLink(ctx, shoulder, elbow, 4, 3.2, c.ink);
  drawTravelerArmLink(ctx, elbow, hand, 3.4, 2.4, c.ink);
  drawTravelerArmLink(ctx, shoulder, elbow, 2.9, 2.3, lumine ? c.skinDark : c.clothLight);
  drawTravelerArmLink(ctx, elbow, hand, 2.4, 1.5, sleeve);
  drawTravelerArmLink(ctx, elbow, hand, 1.2, 0.8, lumine ? c.lining : c.clothLight);
  const { x, y } = hand;
  pixelShape(ctx, c.ink, [x-3,y-1,x-1,y-3,x+2,y-3,x+4,y-1,x+3,y+2,x,y+3,x-3,y+1]);
  pixelShape(ctx, palm ? c.skin : c.clothLight, [x-2,y-1,x,y-2,x+3,y-1,x+2,y+1,x,y+2,x-2,y+1]);
  pixelRect(ctx, c.trim, Math.round(x - 1), Math.round(y), 2, 1);
  if (palm) pixelRect(ctx, c.skin, Math.round(x + 1), Math.round(y - 3), 2, 1);
}

function drawTravelerArmLink(ctx, from, to, rootWidth, endWidth, color) {
  const length = Math.hypot(to.x - from.x, to.y - from.y) || 1;
  const nx = (to.y - from.y) / length;
  const ny = (from.x - to.x) / length;
  pixelShape(ctx, color, [
    from.x + nx * rootWidth, from.y + ny * rootWidth, to.x + nx * endWidth, to.y + ny * endWidth,
    to.x - nx * endWidth, to.y - ny * endWidth, from.x - nx * rootWidth, from.y - ny * rootWidth
  ]);
}

// Keep the soles planted while the torso leans.
function moveTravelerPoint(x, y, { direction, reach, height, lean, crouch, spread, cape, grip }) {
  const side = direction === 'left' || direction === 'right';
  const sign = direction === 'left' || direction === 'up' ? -1 : 1;
  const handSide = side ? sign : Math.sign(grip.x - TRAVELER_SHEET_SIZE.w / 2);
  const arm = Math.max(0, 1 - Math.abs(x - grip.x) / (side ? 23 : 15)) *
    Math.max(0, 1 - Math.abs(y - grip.y) / 17);
  const torso = Math.min(1, Math.max(0, (85 - y) / 40));
  const foot = Math.max(0, 1 - Math.abs(y - 82) / 8);
  const edge = Math.min(1, x / 8, (TRAVELER_SHEET_SIZE.w - x) / 8);
  const hem = Math.max(0, 1 - Math.abs(y - 69) / 14) * Math.min(1, Math.abs(x - 32) / 18) * (1 - arm);
  const armOffset = Math.max(4 - grip.x, Math.min(TRAVELER_SHEET_SIZE.w - 4 - grip.x,
    reach * handSide * (side ? 2.25 : 0.55)));
  return {
    x: x + edge * (torso * lean * (side ? sign * 1.5 : 0.55) +
      arm * armOffset + foot * Math.sign(x - 32) * spread * 0.8 +
      hem * cape * (side ? -sign : 1)),
    y: y + Math.min(1, y / 8) * torso * crouch * 1.35 +
      arm * (height * 1.25 + (side ? 0 : sign * Math.max(0, reach) * 0.75))
  };
}

function warpTravelerStance(base, pose) {
  const { w, h } = TRAVELER_SHEET_SIZE;
  let source = TRAVELER_STANCE_PIXELS.get(base);
  if (!source) {
    source = base.getContext('2d').getImageData(0, 0, w, h);
    TRAVELER_STANCE_PIXELS.set(base, source);
  }
  const canvas = makePixelCanvas(w, h);
  const ctx = canvas.getContext('2d');
  const target = ctx.createImageData(w, h);
  const wing = pose.direction === 'left' || pose.direction === 'right' ? 22 : 14;
  const xs = [0, Math.max(1, pose.grip.x - wing), pose.grip.x, Math.min(w - 1, pose.grip.x + wing), w];
  const ys = [0, 37, pose.grip.y - 10, pose.grip.y, pose.grip.y + 14, 82, h];
  const points = ys.map(y => xs.map(x => ({ sx: x, sy: y, ...moveTravelerPoint(x, y, pose) })));
  for (let row = 1; row < points.length; row++) {
    for (let col = 1; col < xs.length; col++) {
      const a = points[row - 1][col - 1];
      const b = points[row - 1][col];
      const c = points[row][col - 1];
      const d = points[row][col];
      copyTravelerTriangle(source, target, a, b, c);
      copyTravelerTriangle(source, target, b, d, c);
    }
  }
  ctx.putImageData(target, 0, 0);
  return canvas;
}

function copyTravelerTriangle(source, target, a, b, c) {
  const { width, height } = target;
  const bx = b.x - a.x, by = b.y - a.y;
  const cx = c.x - a.x, cy = c.y - a.y;
  const area = bx * cy - by * cx;
  if (Math.abs(area) < 0.001) return;
  const left = Math.max(0, Math.floor(Math.min(a.x, b.x, c.x)));
  const top = Math.max(0, Math.floor(Math.min(a.y, b.y, c.y)));
  const right = Math.min(width, Math.ceil(Math.max(a.x, b.x, c.x)));
  const bottom = Math.min(height, Math.ceil(Math.max(a.y, b.y, c.y)));
  for (let y = top; y < bottom; y++) {
    for (let x = left; x < right; x++) {
      const dx = x + 0.5 - a.x, dy = y + 0.5 - a.y;
      const u = (dx * cy - dy * cx) / area;
      const v = (bx * dy - by * dx) / area;
      if (u < -0.00001 || v < -0.00001 || u + v > 1.00001) continue;
      const sx = Math.max(0, Math.min(width - 1, Math.floor(a.sx + u * (b.sx - a.sx) + v * (c.sx - a.sx))));
      const sy = Math.max(0, Math.min(height - 1, Math.floor(a.sy + u * (b.sy - a.sy) + v * (c.sy - a.sy))));
      const from = (sy * width + sx) * 4;
      const to = (y * width + x) * 4;
      for (let channel = 0; channel < 4; channel++) target.data[to + channel] = source.data[from + channel];
    }
  }
}

function getTravelerVisual(sprite, direction = 'down', state = 'idle', tick = 0) {
  const facing = Object.hasOwn(FACING_AXES, direction) ? direction : 'down';
  const moving = state === 'walk' || state === 'run';
  const run = state === 'run';
  if (state === 'attack') {
    state = 'cut';
    tick *= TRAVELER_MOVES.cut.duration;
  }
  const move = Object.hasOwn(TRAVELER_MOVES, state) ? TRAVELER_MOVES[state] : null;
  const index = moving ? Math.floor(tick / (run ? 4 : 7)) % TRAVELER_GAIT.length
    : move ? Math.min(move.duration, Math.max(0, Math.floor(tick))) : Math.floor(tick / 24) % 2;
  if (hasTravelerModel(sprite)) {
    const visual = getTravelerSheetVisual(sprite, facing, state, index, move);
    if (visual) return visual;
  }
  const key = `${sprite}:${facing}:${state}:${index}`;
  if (TRAVELER_VISUALS.has(key)) return TRAVELER_VISUALS.get(key);

  const canvas = makePixelCanvas(TRAVELER_SPRITE_SIZE.w, TRAVELER_SPRITE_SIZE.h);
  const ctx = canvas.getContext('2d');
  const colors = TRAVELER_MODELS[sprite];
  const lumine = sprite === 'char_lumine';
  const back = facing === 'up';
  const side = facing === 'left' || facing === 'right';
  const mirror = facing === 'left' ? -1 : 1;
  const [reach, handHeight, lean, crouch, spread, cape, angle] = move
    ? getTravelerPoseFrame(state, index) : [0, 0, run ? 1 : 0, 0, 0, index, 20];
  const [stride, leftLift, rightLift, stepBob, flap] = moving ? TRAVELER_GAIT[index] : [0, 0, 0, crouch, cape];
  const bob = stepBob + (move && !side ? (back ? -1 : 1) * Math.sign(lean) : 0);
  const bodyLean = side ? lean : Math.sign(lean) * (back ? -1 : 1);
  const handSide = back ? -1 : 1;
  const nearHand = {
    x: bodyLean + (side ? 5 + stride + reach : handSide * (8 + Math.round(reach / 3))),
    y: 31 + bob + handHeight - Math.max(0, stride) +
      (side ? 0 : (back ? -1 : 1) * Math.round(Math.max(0, reach) / 2)) -
      (lumine && move && Math.abs(reach) >= 4 ? 1 : 0)
  };
  const farHand = {
    x: bodyLean + (side ? 2 - stride - Math.round(reach / 3) : -handSide * (8 + Math.sign(reach))),
    y: 31 + bob - Math.max(0, -stride) - Math.round(Math.abs(reach) / 3)
  };
  nearHand.x = Math.max(-14, Math.min(14, nearHand.x));

  ctx.translate(TRAVELER_SPRITE_SIZE.w / 2, 0);
  ctx.scale(mirror, 1);
  if (!back) drawTravelerCloth(ctx, colors, lumine, side, flap, bob);
  if (back) drawTravelerArm(ctx, colors, lumine, bodyLean - 6, 24 + bob, nearHand, false);
  drawTravelerArm(ctx, colors, lumine, bodyLean + (side ? 0 : -handSide * 6), 24 + bob, farHand, true);
  const crossing = lumine && moving && !side ? Math.round(stride / 2) : 0;
  drawTravelerBoot(ctx, colors, lumine, side ? -2 - stride - spread : -4 - spread + crossing, leftLift, side, true);
  drawTravelerBoot(ctx, colors, lumine, side ? 2 + stride + spread : 4 + spread + crossing, rightLift, side, false);
  ctx.save();
  ctx.translate(bodyLean, bob);
  drawTravelerBody(ctx, colors, lumine, side, back);
  ctx.restore();
  if (back) drawTravelerCloth(ctx, colors, lumine, false, flap, bob);
  if (!back) drawTravelerArm(ctx, colors, lumine, bodyLean + (side ? 2 : 6), 24 + bob, nearHand, false);
  ctx.translate(bodyLean, bob);
  drawTravelerHead(ctx, colors, lumine, side, back, facing === 'left', flap);

  const visual = {
    canvas,
    gripX: TRAVELER_SPRITE_SIZE.w / 2 + mirror * nearHand.x,
    gripY: nearHand.y,
    swordAngle: move ? (angle + (side ? 0 : back ? -72 : 75)) * Math.PI / 180
      : side ? 0.22 + stride * 0.06 : back ? -0.42 : 0.48
  };
  TRAVELER_VISUALS.set(key, visual);
  return visual;
}

function drawTravelerCloth(ctx, c, lumine, side, flap, bob) {
  ctx.save();
  ctx.translate(0, bob);
  if (lumine) {
    drawLumineRibbons(ctx, c, side, flap);
  } else if (side) {
    pixelShape(ctx, c.ink, [-5,20,1,22,-2,29,-8 + flap,37,-15 + flap,35,-11,29,-10,24]);
    pixelShape(ctx, c.capeDark, [-5,21,-1,23,-3,29,-8 + flap,36,-14 + flap,34,-10,29,-9,24]);
    pixelShape(ctx, c.cape, [-5,22,-2,23,-5,30,-10 + flap,34,-12 + flap,33,-9,28,-8,24]);
    pixelShape(ctx, c.capeLight, [-6,24,-4,24,-7,30,-11 + flap,33,-9,28]);
    pixelRect(ctx, c.trim, -12 + flap, 34, 2, 1);
  } else {
    const tail = 37;
    pixelShape(ctx, c.ink, [-7,21,6,21,9,27,11 + flap,tail - 3,7 + flap,tail,0,tail - 4,-7 + flap,tail,-11 + flap,tail - 3,-9,28]);
    pixelShape(ctx, c.capeDark, [-6,22,5,22,8,27,10 + flap,tail - 3,7 + flap,tail - 1,0,tail - 5,-7 + flap,tail - 1,-10 + flap,tail - 3,-8,28]);
    pixelShape(ctx, c.cape, [-6,23,5,23,7,27,8 + flap,tail - 3,3 + flap,tail - 3,0,tail - 6,-7 + flap,tail - 2,-9 + flap,tail - 3,-7,28]);
    pixelShape(ctx, c.capeLight, [-5,23,1,23,-1,27,-4 + flap,tail - 6,-7 + flap,tail - 4,-6,27]);
    pixelRect(ctx, c.lining, -7 + flap, tail - 3, 2, 1);
    pixelRect(ctx, c.trim, 6 + flap, tail - 3, 2, 1);
    pixelShape(ctx, c.trim, [1,26,3,28,1,30,-1,28]);
  }
  ctx.restore();
}

function drawLumineRibbons(ctx, c, side, flap) {
  ctx.save();
  // The blue scarf divides into two tails behind the shoulders.
  for (const sign of side ? [1] : [1, -1]) {
    ctx.save();
    ctx.scale(sign, 1);
    const end = -13 + Math.sign(flap * sign);
    const tipY = 37 - Math.abs(flap);
    pixelShape(ctx, c.ink, [-3,21,-1,23,-4,29,-9,31,end,tipY-2,end,tipY,end+3,tipY-1,-7,34,-2,31,0,26]);
    pixelShape(ctx, c.cape, [-3,22,-2,24,-5,29,-10,32,end+1,tipY-2,end+1,tipY-1,-8,34,-3,31,-1,26]);
    pixelShape(ctx, c.capeLight, [-4,24,-5,28,-10,31,end+1,tipY-2,end+2,tipY-2,-8,32,-3,28]);
    pixelRect(ctx, c.trim, end + 2, tipY - 2, 1, 1);
    if (side) {
      pixelShape(ctx, c.capeDark, [-5,26,-9,28,-14,29-flap,-15,31-flap,-11,31-flap,-6,29]);
      pixelShape(ctx, c.lining, [-6,26,-10,28,-14,29-flap,-13,30-flap,-9,29]);
    }
    ctx.restore();
  }
  ctx.restore();
}

function drawTravelerBoot(ctx, c, lumine, x, lift, side, far) {
  ctx.save();
  ctx.translate(x, 42 - lift);
  const toe = side ? 5 : 3;
  pixelShape(ctx, c.ink, [-3,-10,3,-10,3,-5,toe,-3,toe,0,-3,0,-4,-3]);
  pixelShape(ctx, lumine ? c.lining : c.clothDark, [-2,-9,2,-9,2,-5,-2,-4]);
  pixelShape(ctx, c.boot, [-2,-6,2,-6,2,-4,toe-1,-2,toe-1,-1,-2,-1,-3,-3]);
  if (!far) {
    pixelRect(ctx, c.bootLight, -2, -4, 4, 2);
    pixelRect(ctx, c.trim, -2, -6, 4, 1);
    pixelRect(ctx, c.capeDark, -1, -2, toe - 1, 1);
  }
  ctx.restore();
}

function drawTravelerArm(ctx, c, lumine, shoulderX, shoulderY, hand, far) {
  const midX = Math.round((shoulderX + hand.x) * 0.5);
  const midY = Math.round((shoulderY + hand.y) * 0.5);
  const sleeve = far ? c.clothDark : c.cloth;
  const link = (x1, y1, x2, y2, width, color) => {
    const length = Math.hypot(x2 - x1, y2 - y1) || 1;
    const nx = (y2 - y1) * width / length;
    const ny = (x1 - x2) * width / length;
    pixelShape(ctx, color, [x1+nx,y1+ny,x2+nx,y2+ny,x2-nx,y2-ny,x1-nx,y1-ny]);
  };
  pixelRect(ctx, c.ink, shoulderX-2, shoulderY-1, 4, 3);
  link(shoulderX, shoulderY, midX, midY, 2, c.ink);
  link(midX, midY, hand.x, hand.y, 2, c.ink);
  pixelRect(ctx, c.ink, hand.x-1, hand.y-1, 3, 3);
  link(shoulderX, shoulderY, midX, midY, 1, sleeve);
  link(midX, midY, hand.x, hand.y, 1, sleeve);
  if (!far) pixelRect(ctx, lumine ? c.lining : c.trim, midX-1, midY, 2, 1);
  pixelRect(ctx, far ? c.skinDark : c.skin, hand.x-1, hand.y, 2, 1);
}

function drawTravelerBody(ctx, c, lumine, side, back) {
  const left = side ? -4 : -7;
  const right = side ? 5 : 7;
  pixelShape(ctx, c.ink, [left,21,right,21,right+1,24,right-1,30,right+1,33,left-1,33,left+1,29,left-1,24]);
  pixelShape(ctx, c.cloth, [left+1,22,right-1,22,right,24,right-2,30,right-1,32,left+1,32,left+2,29,left,24]);
  if (lumine) {
    pixelShape(ctx, c.clothDark, [left+2,29,right-2,29,right+3,35,right,37,0,35,left,37,left-2,35]);
    pixelShape(ctx, c.cloth, [left+2,30,right-2,30,right+2,35,right,36,0,34,left+1,36,left-1,35]);
    pixelShape(ctx, c.lining, [left+2,30,left+4,31,0,34,left+1,36,left-1,35]);
    pixelShape(ctx, c.clothDark, [0,29,2,31,4,35,2,37,0,36,-2,37,-4,35,-2,31]);
    pixelShape(ctx, c.clothLight, [0,30,1,32,3,35,1,36,0,35,-1,36,-3,35,-1,32]);
    pixelRect(ctx, c.trim, right-3, 34, 2, 1);
    pixelRect(ctx, c.trim, -1, 34, 2, 1);
  } else {
    pixelRect(ctx, c.clothDark, left+1, 28, right-left-1, 4);
    pixelShape(ctx, c.clothLight, [left,24,left+3,22,right-1,23,right-3,27,left+1,28]);
    pixelRect(ctx, c.trim, left+1, 30, right-left-2, 1);
  }
  if (back) return;
  pixelShape(ctx, c.lining, [left,22,right-1,22,right-2,24,0,25,left+1,24]);
  pixelShape(ctx, c.trim, [1,23,3,24,3,26,1,27,-1,26,-1,24]);
  pixelRect(ctx, c.clothLight, 0, 24, 2, 2);
  pixelRect(ctx, c.trim, left+2, 29, 3, 1);
}

function drawTravelerHead(ctx, c, lumine, side, back, left, flap) {
  if (!lumine && (side || back)) {
    const braid = side ? -8 : 6;
    for (let i = 0; i < 4; i++) {
      const x = braid + (i > 1 ? (side ? -1 : 1) + Math.sign(flap) : 0);
      const y = 16 + i * 3;
      pixelShape(ctx, c.ink, [x-2,y,x+2,y-1,x+3,y+1,x+1,y+4,x-2,y+3]);
      pixelShape(ctx, i % 2 ? c.hairDark : c.hair, [x-1,y+1,x+1,y,x+2,y+1,x,y+3,x-1,y+2]);
    }
  }
  const faceLeft = side ? -4 : -8;
  const faceRight = side ? 10 : 8;
  if (!back) {
    pixelShape(ctx, c.ink, [faceLeft,10,faceRight-2,10,faceRight,14,faceRight,17,faceRight-2,20,2,22,-3,22,faceLeft,19,faceLeft-1,15]);
    pixelShape(ctx, c.skinDark, [faceLeft+1,11,faceRight-2,11,faceRight-1,14,faceRight-1,17,faceRight-3,20,2,21,-3,21,faceLeft+1,18]);
    pixelShape(ctx, c.skin, [faceLeft+2,12,faceRight-3,12,faceRight-1,15,faceRight-2,17,faceRight-3,19,-2,20,faceLeft+2,18]);
    for (const x of side ? [5] : [-5, 3]) {
      pixelRect(ctx, c.ink, x, 15, 3, 1);
      pixelRect(ctx, c.eye, x + 1, 16, 2, 2);
      pixelRect(ctx, '#fff8e6', x, 16, 1, 1);
    }
    pixelRect(ctx, c.skinDark, side ? 7 : 0, 19, 1, 1);
  }
  const crown = lumine ? 4 : 2;
  const leftHair = side ? -10 : -11;
  const bottom = back ? 20 : 14;
  pixelShape(ctx, c.ink, [leftHair,10,leftHair+3,5,-4,crown,3,crown+1,8,5,10,10,10,bottom-2,7,bottom,3,bottom-1,-2,bottom+1,-7,bottom+2,leftHair,bottom-1]);
  pixelShape(ctx, c.hairDark, [leftHair+1,10,leftHair+4,5,-4,crown+1,3,crown+2,7,5,9,10,9,bottom-2,7,bottom-1,3,bottom-2,-2,bottom,-7,bottom+1,leftHair+1,bottom-1]);
  pixelShape(ctx, c.hair, [leftHair+2,9,-5,crown+2,3,crown+2,7,6,9,10,7,bottom-3,3,bottom-4,-2,bottom-2,-6,bottom-1,leftHair+2,bottom-2]);
  pixelShape(ctx, c.hairLight, [-7,8,-4,crown+2,2,crown+2,6,6,3,7,0,8,-5,11,-7,11]);
  pixelShape(ctx, c.hairBright, [-6,7,-3,5,1,5,-1,7,-4,8]);

  if (back) {
    pixelShape(ctx, c.hair, [-7,10,0,9,6,10,4,17,1,19,-4,18,-7,16]);
    pixelShape(ctx, c.hairLight, [-6,10,-4,9,-1,11,-2,16,-4,17,-4,13]);
    pixelShape(ctx, c.hairDark, [2,12,6,11,7,14,4,17,2,17,4,14]);
    pixelRect(ctx, c.hairBright, -5, 10, 2, 1);
  } else {
    pixelShape(ctx, c.hairDark, [-6,10,4,8,8,10,8,14,5,13,3,15,0,13,-4,16,-7,17]);
    pixelShape(ctx, c.hairLight, [-6,9,3,8,6,10,6,12,2,12,0,13,-4,13,-6,15]);
    pixelShape(ctx, c.hair, [-7,10,-4,12,-6,16,-8,19,-9,16]);
    if (side) {
      pixelRect(ctx, c.ink, 5, 15, 4, 1);
      pixelRect(ctx, '#fff8e6', 5, 16, 1, 1);
      pixelRect(ctx, c.eye, 6, 16, 2, 2);
    }
  }
  if (lumine) {
    for (const x of side ? [-8] : [-8, 8]) {
      const swing = Math.sign(flap);
      pixelShape(ctx, c.ink, [x-2,13,x+2,13,x+2,17,x+swing+2,20,x+swing,23,x+swing-2,21,x-1,18]);
      pixelShape(ctx, c.hairDark, [x-1,14,x+1,14,x+1,17,x+swing+1,20,x+swing,22,x+swing-1,20,x,17]);
      pixelRect(ctx, c.hairLight, x, 15, 1, 3);
    }
    const pin = !side && back ? 7 : -7;
    pixelShape(ctx, c.capeDark, [pin,6,pin+2,7,pin+2,9,pin+4,10,pin+3,12,pin+1,12,pin,14,pin-2,13,pin-2,11,pin-4,10,pin-3,8,pin-1,8]);
    pixelShape(ctx, c.clothLight, [pin,7,pin+1,8,pin+1,10,pin+3,10,pin+2,11,pin,11,pin,13,pin-1,12,pin-1,10,pin-3,10,pin-2,9,pin,9]);
    pixelRect(ctx, c.trim, pin, 10, 1, 1);
    if (!side || left) pixelRect(ctx, c.lining, pin+1, 13, 1, 1);
  } else {
    pixelShape(ctx, c.ink, [-3,5,-4,2,-1,0,2,1,1,4]);
    pixelShape(ctx, c.hairLight, [-3,4,-3,2,-1,1,1,1,-1,4]);
  }
}
