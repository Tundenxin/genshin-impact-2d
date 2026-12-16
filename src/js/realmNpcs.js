// === LIVING NPC SYSTEM WITH PATROL ROUTES, CHAT PAUSES & DAY/NIGHT SCHEDULES ===
// Townsfolk stroll streets, pause to chat at plazas, walk home at dusk, and rest indoors at night.
// Guards continue patrolling at night carrying warm lanterns.

const REALM_NPC_CACHE = new Map();

function createLivingNpc(def) {
  const x = (def.tx + 0.5) * 16;
  const y = (def.ty + 0.5) * 16;
  return {
    ...def,
    x, y,
    homeX: (def.homeTx !== undefined ? def.homeTx + 0.5 : def.tx + 0.5) * 16,
    homeY: (def.homeTy !== undefined ? def.homeTy + 0.5 : def.ty + 0.5) * 16,
    route: (def.route || [[def.tx, def.ty]]).map(([rx, ry]) => ({ x: (rx + 0.5) * 16, y: (ry + 0.5) * 16 })),
    routeIdx: 0,
    pauseTimer: Math.floor(Math.random() * 90),
    facingDir: 'down',
    facingLeft: false,
    moving: false,
    walkDist: 0,
    indoors: false,
    speed: def.role === 'guard' ? 0.34 : 0.28
  };
}

function updateLivingNpcs(world, dayState) {
  if (!world.npcs || !world.npcs.length) return;
  const px = world.player.x, py = world.player.y;
  const isNight = dayState?.isNight;
  const isDusk = dayState?.isDusk;

  for (const npc of world.npcs) {
    if (npc.x === undefined) {
      npc.x = (npc.tx + 0.5) * 16;
      npc.y = (npc.ty + 0.5) * 16;
    }
    // Sync tx/ty for interact() compatibility
    npc.tx = npc.x / 16 - 0.5;
    npc.ty = npc.y / 16 - 0.5;

    // Night schedule: non-guard townsfolk go indoors at night
    const isGuard = npc.role === 'guard' || npc.keepAtNight;
    if (isNight && !isGuard) {
      npc.indoors = true;
      npc.moving = false;
      continue;
    }
    npc.indoors = false;

    // Distance culling: skip movement AI if far from player (keeps FPS smooth)
    if (Math.hypot(npc.x - px, npc.y - py) > 300) {
      npc.moving = false;
      continue;
    }

    if (!npc.route || npc.route.length <= 1) {
      npc.moving = false;
      continue;
    }

    // At dusk, non-guards head toward their home door
    const target = (isDusk && !isGuard && npc.homeX !== undefined)
      ? { x: npc.homeX, y: npc.homeY }
      : npc.route[npc.routeIdx % npc.route.length];

    if (npc.pauseTimer > 0 && !(isDusk && !isGuard)) {
      npc.pauseTimer--;
      npc.moving = false;
      continue;
    }

    const dx = target.x - npc.x;
    const dy = target.y - npc.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 3) {
      npc.moving = false;
      if (!(isDusk && !isGuard)) {
        npc.routeIdx = (npc.routeIdx + 1) % npc.route.length;
        npc.pauseTimer = 70 + Math.floor(Math.random() * 110); // Pause to chat/browse
      }
      continue;
    }

    const spd = npc.speed || 0.28;
    const nx = npc.x + (dx / dist) * spd;
    const ny = npc.y + (dy / dist) * spd;
    let moved = false;
    if (world.canStandAt(nx, npc.y)) { npc.x = nx; moved = true; }
    if (world.canStandAt(npc.x, ny)) { npc.y = ny; moved = true; }
    if (moved) {
      npc.moving = true;
      npc.walkDist = (npc.walkDist || 0) + spd;
      if (Math.abs(dx) >= Math.abs(dy)) {
        npc.facingDir = dx < 0 ? 'left' : 'right';
        npc.facingLeft = dx < 0;
      } else {
        npc.facingDir = dy < 0 ? 'up' : 'down';
        npc.facingLeft = dx < 0;
      }
    } else {
      npc.moving = false;
      npc.routeIdx = (npc.routeIdx + 1) % npc.route.length;
      npc.pauseTimer = 45;
    }
  }
}

function getLivingNpcLights(npcs, lampsLit) {
  if (!lampsLit || !npcs) return [];
  const out = [];
  for (const npc of npcs) {
    if (!npc.indoors && npc.role === 'guard') {
      out.push({ x: npc.x, y: npc.y - 10, r: 34, flicker: true, color: 'rgba(255, 206, 115, 0.18)' });
    }
  }
  return out;
}
