// === BOSS: ILLFANG THE KOBOLD LORD (SWORD ART ONLINE - FLOOR 1 BOSS) ===
// Modular boss data, 4-direction walk + 16-pose combat animation, 5-stage skill state machine, and pixel-art VFX.

const ILLFANG_SPRITE_SIZE = { w: 46, h: 46 };

const ILLFANG_CONFIG = {
  id: 'adv_boss',
  nameVi: 'Lãnh Chúa Kobold Illfang (BOSS)',
  nameEn: 'Illfang the Kobold Lord (BOSS)',
  stats: {
    maxHp: 950000,
    defMitigation: 0.12,       // 12% base DEF mitigation
    staggerDamageMult: 1.25,   // +25% bonus damage while staggered
    staggerThreshold: 220000,  // Staggers every 220k damage dealt
    staggerDuration: 78,       // 1.3s stagger window
    chaseSpeed: 0.56,
    retreatSpeed: 0.42,
    returnSpeed: 0.50,
    attackRange: 34,
    arenaRadius: 78,
    reward: 500
  },
  skills: {
    basic: {
      nameVi: 'Trảm Phủ Thú Vương',
      nameEn: 'Beast Axe Cleave',
      prep: 20, cast: 4, exec: 8, recovery: 18,
      impactAt: 22,
      damage: 1450,
      range: 36,
      arc: 1.25,
      cooldown: 75
    },
    skill1: {
      nameVi: 'Búa Khiên Xung Kích',
      nameEn: 'Shield Bash & Slam',
      prep: 34, cast: 6, exec: 10, recovery: 28,
      impactAt: 38,
      lungeSpeed: 1.5,
      damage: 2400,
      range: 48,
      arc: 1.45,
      cooldown: 270,
      minDist: 0,
      maxDist: 56
    },
    skill2: {
      nameVi: 'Nguyệt Trảm Sóng Xung',
      nameEn: 'Crimson Crescent Wave',
      prep: 38, cast: 6, exec: 10, recovery: 26,
      impactAt: 42,
      damage: 2100,
      range: 125,
      waveCount: 3,
      spread: 0.28,
      speed: 2.9,
      hitRadius: 11,
      cooldown: 360,
      minDist: 42,
      maxDist: 115
    },
    skill3: {
      nameVi: 'Toàn Lực Bạo Trảm',
      nameEn: "Kobold Lord's Rampage",
      prep: 54, cast: 8, exec: 22, recovery: 46,
      impactTicks: [58, 68],
      damage: 2200,
      radius: 58,
      cooldown: 660,
      hpThreshold: 0.85
    }
  }
};

// === SPRITE SHEET LOADER (WALK 8x4 + COMBAT 4x4, 112x112 CELLS) ===
const ILLFANG_SHEETS = { walk: null, combat: null, walkReady: false, combatReady: false };
const ILLFANG_FRAME_CACHE = new Map();

function ensureIllfangSheets() {
  if (!ILLFANG_SHEETS.walk) {
    const img = new Image();
    img.onload = () => { ILLFANG_SHEETS.walkReady = true; ILLFANG_FRAME_CACHE.clear(); };
    img.src = 'assets/sheets/boss-illfang-walk.png?v=20261216e';
    ILLFANG_SHEETS.walk = img;
  }
  if (!ILLFANG_SHEETS.combat) {
    const img = new Image();
    img.onload = () => { ILLFANG_SHEETS.combatReady = true; ILLFANG_FRAME_CACHE.clear(); };
    img.src = 'assets/sheets/boss-illfang-combat.png?v=20261216e';
    ILLFANG_SHEETS.combat = img;
  }
}

function getIllfangSheetCell(kind, row, col, flipX = false) {
  ensureIllfangSheets();
  const ready = kind === 'walk' ? ILLFANG_SHEETS.walkReady : ILLFANG_SHEETS.combatReady;
  const img = kind === 'walk' ? ILLFANG_SHEETS.walk : ILLFANG_SHEETS.combat;
  if (!ready || !img) return null;
  const key = `${kind}:${row}:${col}:${flipX ? 1 : 0}`;
  if (ILLFANG_FRAME_CACHE.has(key)) return ILLFANG_FRAME_CACHE.get(key);
  const cell = 112;
  const c = makePixelCanvas(cell, cell);
  const ctx = c.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  if (flipX) {
    ctx.translate(cell, 0);
    ctx.scale(-1, 1);
  }
  ctx.drawImage(img, col * cell, row * cell, cell, cell, 0, 0, cell, cell);
  ILLFANG_FRAME_CACHE.set(key, c);
  return c;
}

function getIllfangFrame(boss, worldTick = 0) {
  ensureIllfangSheets();
  const dir = boss.facingDir || 'down';
  const dirRow = dir === 'down' ? 0 : dir === 'left' ? 1 : dir === 'up' ? 2 : 3;
  const flipCombat = boss.facingLeft === true;
  const st = boss.bossState || 'idle';
  const t = boss.stateTick || 0;

  if (st === 'spawn') {
    return getIllfangSheetCell('combat', 3, 0, false) || getIllfangSheetCell('walk', 0, 0, false);
  }
  if (st === 'death') {
    const col = t < 16 ? 2 : 3;
    return getIllfangSheetCell('combat', 3, col, flipCombat) || getIllfangSheetCell('walk', dirRow, 0, false);
  }
  if (st === 'stagger') {
    return getIllfangSheetCell('combat', 3, 2, flipCombat) || getIllfangSheetCell('walk', dirRow, 0, false);
  }
  if (st === 'hit') {
    return getIllfangSheetCell('combat', 3, 1, flipCombat) || getIllfangSheetCell('walk', dirRow, 0, false);
  }
  if (st === 'attack') {
    const s = ILLFANG_CONFIG.skills.basic;
    const col = t < 8 ? 0 : t < s.prep ? 1 : t < s.prep + s.cast + s.exec ? 2 : 3;
    return getIllfangSheetCell('combat', 0, col, flipCombat);
  }
  if (st === 'skill') {
    const sk = boss.activeSkill;
    if (sk === 'skill1') {
      const s = ILLFANG_CONFIG.skills.skill1;
      if (t < 16) return getIllfangSheetCell('combat', 1, 0, flipCombat);
      if (t < s.prep - 6) return getIllfangSheetCell('combat', 1, 1, flipCombat);
      if (t < s.impactAt) return getIllfangSheetCell('combat', 1, 2, flipCombat);
      if (t < s.prep + s.cast + s.exec + 6) return getIllfangSheetCell('combat', 1, 3, flipCombat);
      return getIllfangSheetCell('combat', 0, 3, flipCombat);
    }
    if (sk === 'skill2') {
      const s = ILLFANG_CONFIG.skills.skill2;
      if (t < s.prep) return getIllfangSheetCell('combat', 2, 0, flipCombat);
      if (t < s.prep + s.cast + s.exec) return getIllfangSheetCell('combat', 2, 1, flipCombat);
      return getIllfangSheetCell('combat', 2, 3, flipCombat);
    }
    if (sk === 'skill3') {
      const s = ILLFANG_CONFIG.skills.skill3;
      if (t < 24) return getIllfangSheetCell('combat', 3, 0, flipCombat);
      if (t < s.prep) return getIllfangSheetCell('combat', 2, 0, flipCombat);
      if (t < s.impactTicks[0] + 6) return getIllfangSheetCell('combat', 2, 2, flipCombat);
      if (t < s.prep + s.cast + s.exec) return getIllfangSheetCell('combat', 2, 1, flipCombat);
      return getIllfangSheetCell('combat', 2, 3, flipCombat);
    }
  }
  if (st === 'chase' || st === 'retreat' || st === 'return') {
    const walkCol = Math.floor((boss.walkDist || 0) * 0.22) % 8;
    return getIllfangSheetCell('walk', dirRow, walkCol, false);
  }
  // Idle: subtle animated breathing on walk row col 0 / col 4
  const idleCol = Math.floor(worldTick / 26) % 2 === 0 ? 0 : 4;
  return getIllfangSheetCell('walk', dirRow, idleCol, false);
}

// === FACTORY & AI STATE MACHINE ===
function createIllfangBossEntity(arena) {
  const st = ILLFANG_CONFIG.stats;
  return {
    id: ILLFANG_CONFIG.id,
    kind: 'boss',
    isIllfang: true,
    sprite: 'boss_illfang',
    nameVi: ILLFANG_CONFIG.nameVi,
    nameEn: ILLFANG_CONFIG.nameEn,
    elementAura: null,
    x: arena.x,
    y: arena.y,
    homeX: arena.x,
    homeY: arena.y,
    hp: st.maxHp,
    maxHp: st.maxHp,
    hitTimer: 0,
    blossomTimer: 0,
    respawnTimer: 0,
    reward: st.reward,
    aiTimer: 0,
    spinTimer: 0,
    facingDir: 'down',
    facingLeft: false,
    bossState: 'idle',
    stateTick: 0,
    activeSkill: null,
    aimAngle: Math.PI / 2,
    walkDist: 0,
    staggerAccum: 0,
    hitRecoilTimer: 0,
    comboCounter: 0,
    skillsUsed: 0,
    spawnedOnce: false,
    cds: { basic: 35, skill1: 110, skill2: 180, skill3: 320 }
  };
}

function setIllfangDirectionFromVec(boss, dx, dy) {
  if (Math.hypot(dx, dy) < 0.01) return;
  if (Math.abs(dx) >= Math.abs(dy)) {
    boss.facingDir = dx < 0 ? 'left' : 'right';
    boss.facingLeft = dx < 0;
  } else {
    boss.facingDir = dy < 0 ? 'up' : 'down';
    boss.facingLeft = dx < 0;
  }
}

function enterIllfangState(boss, nextState, skillKey = null) {
  boss.bossState = nextState;
  boss.stateTick = 0;
  boss.activeSkill = skillKey;
}

function onIllfangDamaged(world, boss, rawDmg) {
  if (!boss.isIllfang || boss.bossState === 'death') return rawDmg;
  const st = ILLFANG_CONFIG.stats;
  let dmg = rawDmg;
  if (boss.bossState === 'stagger') {
    dmg = Math.round(rawDmg * st.staggerDamageMult);
  } else {
    dmg = Math.round(rawDmg * (1 - st.defMitigation));
  }
  boss.staggerAccum = (boss.staggerAccum || 0) + dmg;
  // Brief hit recoil only when idle/chasing/retreating (never interrupts armored skill animations)
  if ((boss.bossState === 'idle' || boss.bossState === 'chase' || boss.bossState === 'retreat') && boss.hitRecoilTimer <= 0) {
    boss.hitRecoilTimer = 38;
    enterIllfangState(boss, 'hit');
  }
  // Trigger stagger threshold
  if (boss.staggerAccum >= st.staggerThreshold && boss.bossState !== 'stagger' && boss.hp - dmg > 0) {
    boss.staggerAccum = 0;
    enterIllfangState(boss, 'stagger');
    const lang = world.engine.state.lang;
    world.addFloatingText(boss.x, boss.y - 42, lang === 'vi' ? '✦ CHOÁNG! (+25% ST) ✦' : '✦ STAGGERED! (+25% DMG) ✦', '#7ee8ff');
    world.effects.push({ type: 'ring', x: boss.x, y: boss.y - 14, r: 8, maxR: 42, color: '#7ee8ff', life: 16, maxLife: 16 });
    pixelAudio.playTone(540, 0.12, 'triangle', 0.06, 0);
  }
  return Math.max(1, dmg);
}

function triggerIllfangDeath(world, boss) {
  boss.hp = 0;
  boss.blossomTimer = 0;
  boss.spinTimer = 0;
  boss.staggerAccum = 0;
  enterIllfangState(boss, 'death');
  const lang = world.engine.state.lang;
  world.addFloatingText(boss.x, boss.y - 44, lang === 'vi' ? '✦ LÃNH CHÚA KOBOLD ĐÃ BỊ HẠ GỤC! ✦' : '✦ ILLFANG DEFEATED! ✦', '#ffd87a');
  pixelAudio.playTone(180, 0.28, 'sawtooth', 0.07, 0);
  pixelAudio.playTone(120, 0.36, 'triangle', 0.07, 0.14);
}

function resetIllfangForRespawn(boss) {
  const st = ILLFANG_CONFIG.stats;
  boss.hp = st.maxHp;
  boss.x = boss.homeX;
  boss.y = boss.homeY;
  boss.facingDir = 'down';
  boss.facingLeft = false;
  boss.staggerAccum = 0;
  boss.comboCounter = 0;
  boss.skillsUsed = 0;
  boss.spawnedOnce = false;
  boss.cds = { basic: 35, skill1: 110, skill2: 180, skill3: 320 };
  enterIllfangState(boss, 'spawn');
}

function updateIllfangBoss(world, boss) {
  const st = ILLFANG_CONFIG.stats;
  const sk = ILLFANG_CONFIG.skills;
  const lang = world.engine.state.lang;

  // Tick cooldowns
  if (boss.cds) {
    for (const k of Object.keys(boss.cds)) {
      if (boss.cds[k] > 0) boss.cds[k]--;
    }
  }
  if (boss.hitRecoilTimer > 0) boss.hitRecoilTimer--;

  // === DEATH STATE (54-frame collapse animation -> spawn Mystic Boss Chest) ===
  if (boss.bossState === 'death') {
    boss.stateTick++;
    if (boss.stateTick % 5 === 0 && boss.stateTick < 46) {
      world.particles.push({
        x: boss.x + (Math.random() * 28 - 14),
        y: boss.y - 6 - Math.random() * 16,
        vx: (Math.random() - 0.5) * 0.7,
        vy: -0.9 - Math.random() * 0.8,
        color: boss.stateTick % 10 === 0 ? '#ffd87a' : '#ff4757',
        size: 2.2,
        life: 24
      });
    }
    if (boss.stateTick >= 54) {
      boss.respawnTimer = -1; // Wait for Boss Chest open -> 15s respawn
      boss.bossState = 'idle';
      world.spawnElementalBurst(boss.x, boss.y - 12, 'pyro', 28);
      if (!world.chests.some(ch => ch.isBossChest && ch.bossId === boss.id)) {
        world.chests.push({
          id: 'boss_chest_' + Date.now(),
          isBossChest: true,
          bossId: boss.id,
          tx: (boss.homeX / 16) - 0.5,
          ty: (boss.homeY / 16) - 0.5,
          opened: false,
          reward: 0
        });
      }
      world.addFloatingText(boss.homeX, boss.homeY - 36, lang === 'vi' ? '✦ RƯƠNG TÍM BOSS XUẤT HIỆN! ✦' : '✦ MYSTIC BOSS CHEST! ✦', '#d48cff');
      pixelAudio.chest();
    }
    return;
  }

  // Respect Gojo Infinite Void / freeze stun
  if (boss.freezeTimer > 0) {
    boss.freezeTimer--;
    return;
  }

  // === SPAWN STATE (42 frames dramatic summon entrance) ===
  if (boss.bossState === 'spawn') {
    if (boss.stateTick === 0) {
      world.effects.push({ type: 'illfang_spawn_pillar', x: boss.x, y: boss.y, life: 42, maxLife: 42 });
      world.addFloatingText(boss.x, boss.y - 44, lang === 'vi' ? 'LÃNH CHÚA KOBOLD XUẤT HIỆN!' : 'ILLFANG APPEARS!', '#ff7661');
      pixelAudio.playTone(190, 0.25, 'sawtooth', 0.06, 0);
    }
    boss.stateTick++;
    if (boss.stateTick === 22) {
      world.effects.push({ type: 'illfang_slam', x: boss.x, y: boss.y, radius: 42, life: 16, maxLife: 16 });
    }
    if (boss.stateTick >= 42) {
      boss.spawnedOnce = true;
      enterIllfangState(boss, 'idle');
    }
    return;
  }

  // === STAGGER STATE ===
  if (boss.bossState === 'stagger') {
    boss.stateTick++;
    if (boss.stateTick >= st.staggerDuration) {
      enterIllfangState(boss, 'idle');
    }
    return;
  }

  // === HIT RECOIL STATE ===
  if (boss.bossState === 'hit') {
    boss.stateTick++;
    if (boss.stateTick >= 8) {
      enterIllfangState(boss, 'chase');
    }
    return;
  }

  const inZone = world.isInBossZone(boss);
  const dxP = world.player.x - boss.x;
  const dyP = world.player.y - boss.y;
  const dist = Math.hypot(dxP, dyP);

  // Trigger dramatic Spawn roar the first time player enters Boss Zone
  if (inZone && !boss.spawnedOnce) {
    boss.spawnedOnce = true;
    enterIllfangState(boss, 'spawn');
    return;
  }

  // === OUTSIDE BOSS ZONE: RETURN HOME & REGEN ===
  if (!inZone) {
    if (boss.bossState !== 'return' && boss.bossState !== 'idle') {
      enterIllfangState(boss, 'return');
    }
    const hx = boss.homeX - boss.x;
    const hy = boss.homeY - boss.y;
    const homeDist = Math.hypot(hx, hy);
    if (homeDist > 2) {
      boss.bossState = 'return';
      setIllfangDirectionFromVec(boss, hx, hy);
      const rx = boss.x + (hx / homeDist) * st.returnSpeed;
      const ry = boss.y + (hy / homeDist) * st.returnSpeed;
      if (world.canStandAt(rx, boss.y)) boss.x = rx;
      if (world.canStandAt(boss.x, ry)) boss.y = ry;
      boss.walkDist += st.returnSpeed;
    } else {
      boss.bossState = 'idle';
      boss.facingDir = 'down';
    }
    if (boss.hp < boss.maxHp) {
      boss.outOfZoneTimer = (boss.outOfZoneTimer || 0) + 1;
      if (boss.outOfZoneTimer > 600 && boss.outOfZoneTimer % 60 === 0) {
        const healAmt = Math.round(boss.maxHp * 0.10);
        boss.hp = Math.min(boss.maxHp, boss.hp + healAmt);
        world.addFloatingText(boss.x, boss.y - 30, `+${healAmt.toLocaleString()} HP`, '#6ef29e');
      }
    } else {
      boss.outOfZoneTimer = 0;
    }
    return;
  }

  boss.outOfZoneTimer = 0;
  const enraged = boss.hp <= boss.maxHp * 0.5;
  const cdFactor = enraged ? 0.84 : 1.0;

  // === ACTIVE BASIC ATTACK ===
  if (boss.bossState === 'attack') {
    const s = sk.basic;
    const total = s.prep + s.cast + s.exec + s.recovery;
    if (boss.stateTick === 0) {
      boss.aimAngle = Math.atan2(dyP, dxP);
      setIllfangDirectionFromVec(boss, dxP, dyP);
      world.effects.push({
        type: 'illfang_telegraph_cone',
        x: boss.x, y: boss.y - 4,
        angle: boss.aimAngle, radius: s.range, arc: s.arc,
        life: s.prep, maxLife: s.prep, color: '#ff9642'
      });
    } else if (boss.stateTick < 10) {
      // Soft track during early wind-up, lock before execution
      boss.aimAngle = Math.atan2(dyP, dxP);
      setIllfangDirectionFromVec(boss, dxP, dyP);
    }
    boss.stateTick++;
    if (boss.stateTick === s.impactAt) {
      world.effects.push({
        type: 'illfang_cleave',
        x: boss.x, y: boss.y - 8,
        angle: boss.aimAngle, radius: s.range, arc: s.arc,
        color: '#ffe8c2', life: 12, maxLife: 12
      });
      pixelAudio.playTone(210, 0.09, 'sawtooth', 0.05, 0);
      if (isPointInCone(boss.x, boss.y, world.player.x, world.player.y, boss.aimAngle, s.range, s.arc)) {
        world.damagePlayer(s.damage);
        spawnIllfangHitSparks(world, world.player.x, world.player.y - 8, '#ff9642');
      }
      world.naruto.damageClonesNear(boss.x + Math.cos(boss.aimAngle) * 16, boss.y + Math.sin(boss.aimAngle) * 16, s.range * 0.8, s.damage);
    }
    if (boss.stateTick >= total) {
      boss.cds.basic = Math.round(s.cooldown * cdFactor);
      boss.comboCounter++;
      enterIllfangState(boss, boss.comboCounter >= 2 && dist < 30 ? 'retreat' : 'idle');
      if (boss.bossState === 'retreat') boss.comboCounter = 0;
    }
    return;
  }

  // === ACTIVE SKILL (5 STAGES: PREP -> CAST -> EXEC -> IMPACT -> RECOVERY) ===
  if (boss.bossState === 'skill') {
    const key = boss.activeSkill;
    const s = sk[key];
    const total = s.prep + s.cast + s.exec + s.recovery;

    if (key === 'skill1') {
      // SKILL 1: Shield Bash & Axe Slam (Melee telegraphed cone + lunge)
      if (boss.stateTick === 0) {
        boss.aimAngle = Math.atan2(dyP, dxP);
        setIllfangDirectionFromVec(boss, dxP, dyP);
        world.addFloatingText(boss.x, boss.y - 42, lang === 'vi' ? s.nameVi + '!' : s.nameEn + '!', '#ff9642');
        world.effects.push({
          type: 'illfang_telegraph_cone',
          x: boss.x, y: boss.y - 4,
          angle: boss.aimAngle, radius: s.range, arc: s.arc,
          life: s.prep, maxLife: s.prep, color: '#ff5238'
        });
        pixelAudio.playTone(280, 0.12, 'triangle', 0.05, 0);
      }
      boss.stateTick++;
      // Lunge forward during cast phase before slam
      if (boss.stateTick >= s.prep - 8 && boss.stateTick < s.impactAt) {
        const nx = boss.x + Math.cos(boss.aimAngle) * s.lungeSpeed;
        const ny = boss.y + Math.sin(boss.aimAngle) * s.lungeSpeed;
        if (Math.hypot(nx - boss.homeX, ny - boss.homeY) <= st.arenaRadius && world.canStandAt(nx, ny)) {
          boss.x = nx; boss.y = ny;
        }
      }
      if (boss.stateTick === s.impactAt) {
        const ix = boss.x + Math.cos(boss.aimAngle) * 18;
        const iy = boss.y + Math.sin(boss.aimAngle) * 18;
        world.effects.push({ type: 'illfang_slam', x: ix, y: iy, radius: s.range * 0.72, life: 18, maxLife: 18 });
        world.player.shakeTimer = Math.max(world.player.shakeTimer || 0, 7);
        pixelAudio.playTone(145, 0.18, 'sawtooth', 0.07, 0);
        if (isPointInCone(boss.x, boss.y, world.player.x, world.player.y, boss.aimAngle, s.range, s.arc)) {
          world.damagePlayer(s.damage);
          spawnIllfangHitSparks(world, world.player.x, world.player.y - 8, '#ff5238');
        }
        world.naruto.damageClonesNear(ix, iy, s.range * 0.75, s.damage);
      }
    } else if (key === 'skill2') {
      // SKILL 2: Crimson Crescent Wave (3 piercing pixel-art energy waves)
      if (boss.stateTick === 0) {
        boss.aimAngle = Math.atan2(dyP, dxP);
        setIllfangDirectionFromVec(boss, dxP, dyP);
        world.addFloatingText(boss.x, boss.y - 42, lang === 'vi' ? s.nameVi + '!' : s.nameEn + '!', '#ff4d6d');
        world.effects.push({
          type: 'illfang_telegraph_lines',
          x: boss.x, y: boss.y - 6,
          angle: boss.aimAngle, length: s.range, spread: s.spread,
          life: s.prep, maxLife: s.prep
        });
        pixelAudio.playTone(360, 0.14, 'sine', 0.05, 0);
      }
      boss.stateTick++;
      if (boss.stateTick === s.impactAt) {
        world.effects.push({
          type: 'illfang_cleave',
          x: boss.x, y: boss.y - 8,
          angle: boss.aimAngle, radius: 34, arc: 1.8,
          color: '#ff4d6d', life: 14, maxLife: 14
        });
        for (let i = -1; i <= 1; i++) {
          const ang = boss.aimAngle + i * s.spread;
          world.effects.push({
            type: 'illfang_crescent',
            x: boss.x + Math.cos(ang) * 14,
            y: boss.y - 8 + Math.sin(ang) * 14,
            vx: Math.cos(ang) * s.speed,
            vy: Math.sin(ang) * s.speed,
            angle: ang,
            damage: s.damage,
            hitRadius: s.hitRadius,
            hitPlayer: false,
            life: Math.round(s.range / s.speed),
            maxLife: Math.round(s.range / s.speed)
          });
        }
        pixelAudio.playTone(460, 0.14, 'sawtooth', 0.06, 0);
      }
    } else if (key === 'skill3') {
      // SKILL 3: Kobold Lord's Rampage (Signature Radial Crimson Tempest)
      if (boss.stateTick === 0) {
        setIllfangDirectionFromVec(boss, dxP, dyP);
        world.addFloatingText(boss.x, boss.y - 46, lang === 'vi' ? '✦ ' + s.nameVi.toUpperCase() + '! ✦' : '✦ ' + s.nameEn.toUpperCase() + '! ✦', '#ff3b5c');
        world.effects.push({
          type: 'illfang_telegraph_circle',
          x: boss.x, y: boss.y - 2,
          radius: s.radius,
          life: s.prep, maxLife: s.prep
        });
        pixelAudio.playTone(170, 0.24, 'sawtooth', 0.06, 0);
        pixelAudio.playTone(340, 0.2, 'triangle', 0.05, 0.12);
      }
      boss.stateTick++;
      // Swirling crimson charge particles during prep
      if (boss.stateTick < s.prep && boss.stateTick % 3 === 0) {
        const a = Math.random() * Math.PI * 2;
        const rad = 28 + Math.random() * 18;
        world.particles.push({
          x: boss.x + Math.cos(a) * rad,
          y: boss.y - 10 + Math.sin(a) * rad * 0.6,
          vx: -Math.cos(a) * 1.1,
          vy: -Math.sin(a) * 0.7 - 0.3,
          color: boss.stateTick % 6 === 0 ? '#ffd87a' : '#ff3b5c',
          size: 2.0,
          life: 16
        });
      }
      if (s.impactTicks.includes(boss.stateTick)) {
        const hitIdx = s.impactTicks.indexOf(boss.stateTick);
        world.effects.push({
          type: 'illfang_rampage',
          x: boss.x, y: boss.y - 6,
          radius: s.radius,
          phase: hitIdx,
          life: 16, maxLife: 16
        });
        world.player.shakeTimer = Math.max(world.player.shakeTimer || 0, 9);
        pixelAudio.playTone(hitIdx === 0 ? 220 : 155, 0.18, 'sawtooth', 0.075, 0);
        if (Math.hypot(world.player.x - boss.x, world.player.y - boss.y) <= s.radius) {
          world.damagePlayer(s.damage);
          spawnIllfangHitSparks(world, world.player.x, world.player.y - 8, '#ff3b5c');
        }
        world.naruto.damageClonesNear(boss.x, boss.y, s.radius, s.damage);
      }
    }

    if (boss.stateTick >= total) {
      boss.cds[key] = Math.round(s.cooldown * cdFactor);
      boss.skillsUsed++;
      enterIllfangState(boss, 'idle');
    }
    return;
  }

  // === RETREAT / TACTICAL REPOSITION STATE ===
  if (boss.bossState === 'retreat') {
    boss.stateTick++;
    const awayAng = Math.atan2(boss.y - world.player.y, boss.x - world.player.x) + 0.45;
    const rx = boss.x + Math.cos(awayAng) * st.retreatSpeed;
    const ry = boss.y + Math.sin(awayAng) * st.retreatSpeed;
    setIllfangDirectionFromVec(boss, rx - boss.x, ry - boss.y);
    if (Math.hypot(rx - boss.homeX, ry - boss.homeY) <= st.arenaRadius && world.canStandAt(rx, boss.y)) boss.x = rx;
    if (Math.hypot(boss.x - boss.homeX, ry - boss.homeY) <= st.arenaRadius && world.canStandAt(boss.x, ry)) boss.y = ry;
    boss.walkDist += st.retreatSpeed;
    if (boss.stateTick % 12 === 0) spawnIllfangDust(world, boss.x, boss.y);
    if (boss.stateTick >= 32 || dist > 56) {
      enterIllfangState(boss, 'idle');
    }
    return;
  }

  // === DECISION AI (IDLE / CHASE) ===
  boss.stateTick++;
  // Choose skill based on distance, cooldowns, and HP threshold
  const canSkill3 = boss.cds.skill3 <= 0 && (boss.hp <= boss.maxHp * sk.skill3.hpThreshold || boss.skillsUsed >= 2) && dist <= sk.skill3.radius + 10;
  const canSkill1 = boss.cds.skill1 <= 0 && dist <= sk.skill1.maxDist;
  const canSkill2 = boss.cds.skill2 <= 0 && dist >= sk.skill2.minDist && dist <= sk.skill2.maxDist;
  const canBasic = boss.cds.basic <= 0 && dist <= st.attackRange;

  if (canSkill3) {
    enterIllfangState(boss, 'skill', 'skill3');
    return;
  }
  if (canSkill1) {
    enterIllfangState(boss, 'skill', 'skill1');
    return;
  }
  if (canSkill2) {
    enterIllfangState(boss, 'skill', 'skill2');
    return;
  }
  if (canBasic) {
    enterIllfangState(boss, 'attack');
    return;
  }

  // Chase player if outside melee range, respecting walls and arena circle
  if (dist > st.attackRange - 6) {
    boss.bossState = 'chase';
    setIllfangDirectionFromVec(boss, dxP, dyP);
    const spd = enraged ? st.chaseSpeed * 1.12 : st.chaseSpeed;
    const nx = boss.x + (dxP / dist) * spd;
    const ny = boss.y + (dyP / dist) * spd;
    if (Math.hypot(nx - boss.homeX, boss.y - boss.homeY) <= st.arenaRadius && world.canStandAt(nx, boss.y)) boss.x = nx;
    if (Math.hypot(boss.x - boss.homeX, ny - boss.homeY) <= st.arenaRadius && world.canStandAt(boss.x, ny)) boss.y = ny;
    boss.walkDist += spd;
    if (Math.floor(boss.walkDist) % 10 === 0 && world.tick % 10 === 0) {
      spawnIllfangDust(world, boss.x, boss.y);
    }
  } else {
    boss.bossState = 'idle';
    setIllfangDirectionFromVec(boss, dxP, dyP);
  }
}

function isPointInCone(ox, oy, px, py, aimAngle, range, arc) {
  const dx = px - ox, dy = py - oy;
  const d = Math.hypot(dx, dy);
  if (d > range + 6) return false;
  if (d < 10) return true;
  let diff = Math.atan2(dy, dx) - aimAngle;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  return Math.abs(diff) <= arc * 0.5;
}

function spawnIllfangDust(world, x, y) {
  for (let i = 0; i < 2; i++) {
    world.particles.push({
      x: x + (Math.random() * 12 - 6),
      y: y - 1,
      vx: (Math.random() - 0.5) * 0.35,
      vy: -0.25 - Math.random() * 0.25,
      color: '#d8cbb8',
      size: 1.8,
      life: 14
    });
  }
}

function spawnIllfangHitSparks(world, x, y, color) {
  for (let i = 0; i < 7; i++) {
    const a = Math.random() * Math.PI * 2;
    const sp = 0.9 + Math.random() * 1.5;
    world.particles.push({
      x, y,
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp,
      color: i % 2 === 0 ? '#ffffff' : color,
      size: 2.0,
      life: 14
    });
  }
}

// === PIXEL-ART PROJECTILE UPDATE & VFX RENDERING ===
function updateIllfangEffect(world, ef) {
  if (ef.type !== 'illfang_crescent') return false;
  ef.x += ef.vx;
  ef.y += ef.vy;
  if (ef.life % 3 === 0) {
    world.particles.push({
      x: ef.x + (Math.random() * 6 - 3),
      y: ef.y + (Math.random() * 6 - 3),
      vx: -ef.vx * 0.15,
      vy: -ef.vy * 0.15,
      color: ef.life % 6 === 0 ? '#ffd87a' : '#ff4757',
      size: 1.8,
      life: 10
    });
  }
  if (!ef.hitPlayer && Math.hypot(world.player.x - ef.x, (world.player.y - 8) - ef.y) <= ef.hitRadius) {
    ef.hitPlayer = true;
    world.damagePlayer(ef.damage);
    spawnIllfangHitSparks(world, world.player.x, world.player.y - 8, '#ff4d6d');
    ef.life = Math.min(ef.life, 2);
  }
  world.naruto.damageClonesNear(ef.x, ef.y, ef.hitRadius, ef.damage);
  return true;
}

function drawIllfangEffect(ctx, ef) {
  const prog = (ef.maxLife - ef.life) / Math.max(1, ef.maxLife);
  ctx.save();
  if (ef.type === 'illfang_telegraph_cone') {
    const half = ef.arc * 0.5;
    ctx.fillStyle = ef.color || '#ff5238';
    ctx.globalAlpha = 0.16 + prog * 0.18;
    ctx.beginPath();
    ctx.moveTo(ef.x, ef.y);
    ctx.arc(ef.x, ef.y, ef.radius, ef.angle - half, ef.angle + half);
    ctx.closePath();
    ctx.fill();
    // Rising inner warning fill
    ctx.globalAlpha = 0.25 + prog * 0.25;
    ctx.beginPath();
    ctx.moveTo(ef.x, ef.y);
    ctx.arc(ef.x, ef.y, ef.radius * prog, ef.angle - half, ef.angle + half);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = 0.85;
    ctx.strokeStyle = '#ffd56b';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(ef.x, ef.y);
    ctx.arc(ef.x, ef.y, ef.radius, ef.angle - half, ef.angle + half);
    ctx.closePath();
    ctx.stroke();
  } else if (ef.type === 'illfang_telegraph_lines') {
    for (let i = -1; i <= 1; i++) {
      const a = ef.angle + i * ef.spread;
      const ex = ef.x + Math.cos(a) * ef.length;
      const ey = ef.y + Math.sin(a) * ef.length;
      ctx.strokeStyle = '#ff4d6d';
      ctx.globalAlpha = 0.28 + prog * 0.35;
      ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(ef.x, ef.y); ctx.lineTo(ex, ey); ctx.stroke();
      ctx.strokeStyle = '#ffd87a';
      ctx.globalAlpha = 0.8;
      ctx.lineWidth = 1.4;
      ctx.setLineDash([4, 3]);
      ctx.beginPath(); ctx.moveTo(ef.x, ef.y); ctx.lineTo(ex, ey); ctx.stroke();
      ctx.setLineDash([]);
    }
  } else if (ef.type === 'illfang_telegraph_circle') {
    ctx.globalAlpha = 0.14 + prog * 0.16;
    ctx.fillStyle = '#ff2e4c';
    ctx.beginPath(); ctx.arc(ef.x, ef.y, ef.radius, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 0.26 + prog * 0.24;
    ctx.beginPath(); ctx.arc(ef.x, ef.y, ef.radius * prog, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 0.9;
    ctx.strokeStyle = '#ffd87a';
    ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.arc(ef.x, ef.y, ef.radius, 0, Math.PI * 2); ctx.stroke();
  } else if (ef.type === 'illfang_cleave') {
    const fade = 1 - prog;
    const half = ef.arc * 0.5;
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = ef.color || '#ffe8c2';
    ctx.globalAlpha = fade * 0.9;
    ctx.lineWidth = 7 * fade + 1.5;
    ctx.beginPath();
    ctx.arc(ef.x, ef.y, ef.radius * (0.72 + prog * 0.28), ef.angle - half, ef.angle + half);
    ctx.stroke();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.2 * fade;
    ctx.beginPath();
    ctx.arc(ef.x, ef.y, ef.radius * (0.78 + prog * 0.22), ef.angle - half * 0.85, ef.angle + half * 0.85);
    ctx.stroke();
  } else if (ef.type === 'illfang_slam') {
    const fade = 1 - prog;
    const r = ef.radius * (0.3 + prog * 0.7);
    ctx.strokeStyle = '#ff6b3d';
    ctx.globalAlpha = fade * 0.9;
    ctx.lineWidth = 3.5 * fade + 1;
    ctx.beginPath(); ctx.ellipse(ef.x, ef.y, r, r * 0.55, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#ffd87a';
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + prog * 0.5;
      const px = Math.floor(ef.x + Math.cos(a) * r * 0.85);
      const py = Math.floor(ef.y + Math.sin(a) * r * 0.45 - fade * 6);
      ctx.fillRect(px - 1, py - 1, 3, 3);
    }
  } else if (ef.type === 'illfang_crescent') {
    ctx.translate(ef.x, ef.y);
    ctx.rotate(ef.angle);
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = '#ff2e4c';
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(-4, 0, 11, -1.05, 1.05); ctx.stroke();
    ctx.strokeStyle = '#ffd87a';
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(-3, 0, 10.5, -0.9, 0.9); ctx.stroke();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.arc(-2, 0, 10, -0.65, 0.65); ctx.stroke();
  } else if (ef.type === 'illfang_rampage') {
    const fade = 1 - prog;
    const r = ef.radius * (0.45 + prog * 0.55);
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = '#ff2e4c';
    ctx.globalAlpha = fade * 0.95;
    ctx.lineWidth = 8 * fade + 2;
    ctx.beginPath(); ctx.arc(ef.x, ef.y, r, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#ffd87a';
    ctx.lineWidth = 2.8 * fade + 1;
    ctx.beginPath(); ctx.arc(ef.x, ef.y, r * 0.78, prog * 4, prog * 4 + Math.PI * 1.4); ctx.stroke();
  } else if (ef.type === 'illfang_spawn_pillar') {
    const fade = 1 - prog;
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = '#ff3b5c';
    ctx.globalAlpha = fade * 0.45;
    const w = 24 * (1 - prog * 0.4);
    ctx.fillRect(Math.floor(ef.x - w / 2), Math.floor(ef.y - 110), Math.floor(w), 112);
    ctx.strokeStyle = '#ffd87a';
    ctx.globalAlpha = fade * 0.9;
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(ef.x, ef.y, 26 * (0.5 + prog * 0.7), 12 * (0.5 + prog * 0.7), 0, 0, Math.PI * 2); ctx.stroke();
  } else {
    ctx.restore();
    return false;
  }
  ctx.restore();
  return true;
}

function drawIllfangOverlay(ctx, boss, worldTick) {
  if (!boss.isIllfang) return;
  if (boss.bossState === 'stagger') {
    // Orbiting pixel-art dizzy stars above boss head
    ctx.save();
    for (let i = 0; i < 3; i++) {
      const a = worldTick * 0.14 + (i * Math.PI * 2) / 3;
      const sx = Math.floor(boss.x + Math.cos(a) * 14);
      const sy = Math.floor(boss.y - 44 + Math.sin(a) * 4);
      ctx.fillStyle = '#7ee8ff';
      ctx.fillRect(sx - 2, sy, 5, 1);
      ctx.fillRect(sx, sy - 2, 1, 5);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(sx, sy, 1, 1);
    }
    ctx.restore();
  }
}
