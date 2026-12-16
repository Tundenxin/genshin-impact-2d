// === UNIQUE PIXEL-ART MONSTERS FOR ALL 3 REALMS + DAY/NIGHT ACTIVITY ===
// Each realm has distinct custom-drawn pixel art species (never simple recolors of one sprite),
// with walk/idle/attack animations, aggro/chase/attack AI, HP/ATK/DEF stats, and day/night scaling.

const REALM_MOB_CACHE = new Map();

const REALM_MOB_SPECS = {
  // === AETHERIA MONSTERS ===
  mob_treant: {
    realm: 'mondstadt', nameVi: 'Mộc Linh Rừng', nameEn: 'Forest Treant',
    hp: 62000, atk: 780, def: 0.08, speed: 0.42, range: 22, aggro: 82, cd: 95, reward: 32, element: 'dendro',
    size: { w: 24, h: 26 }, nocturnal: false
  },
  mob_boar: {
    realm: 'mondstadt', nameVi: 'Heo Rừng Đồng Cỏ', nameEn: 'Meadow Boar',
    hp: 54000, atk: 860, def: 0.05, speed: 0.62, range: 20, aggro: 92, cd: 85, reward: 28, element: null,
    size: { w: 22, h: 18 }, nocturnal: false
  },
  mob_wisp: {
    realm: 'mondstadt', nameVi: 'Tinh Linh Ma Pháp', nameEn: 'Arcane Wisp',
    hp: 48000, atk: 920, def: 0.04, speed: 0.50, range: 64, aggro: 98, cd: 110, reward: 36, element: 'anemo',
    size: { w: 18, h: 20 }, ranged: true, projColor: '#7ef5c4', nocturnal: false
  },
  mob_ruin_sentinel: {
    realm: 'mondstadt', nameVi: 'Vệ Binh Tàn Tích', nameEn: 'Ruins Sentinel',
    hp: 96000, atk: 1120, def: 0.14, speed: 0.38, range: 26, aggro: 88, cd: 105, reward: 52, element: 'geo',
    size: { w: 26, h: 28 }, nocturnal: false
  },
  mob_night_stalker: {
    realm: 'mondstadt', nameVi: 'Bóng Đêm Rừng Sâu', nameEn: 'Forest Nightstalker',
    hp: 84000, atk: 1180, def: 0.08, speed: 0.68, range: 24, aggro: 105, cd: 78, reward: 58, element: 'electro',
    size: { w: 22, h: 24 }, nocturnal: true
  },

  // === FROSTVALE MONSTERS ===
  mob_snow_wolf: {
    realm: 'frostvale', nameVi: 'Sói Tuyết', nameEn: 'Snow Wolf',
    hp: 78000, atk: 1050, def: 0.08, speed: 0.72, range: 22, aggro: 105, cd: 76, reward: 42, element: 'cryo',
    size: { w: 24, h: 20 }, nocturnal: false
  },
  mob_ice_golem: {
    realm: 'frostvale', nameVi: 'Người Đá Băng', nameEn: 'Ice Golem',
    hp: 128000, atk: 1320, def: 0.18, speed: 0.36, range: 26, aggro: 85, cd: 115, reward: 64, element: 'cryo',
    size: { w: 28, h: 30 }, nocturnal: false
  },
  mob_frost_yeti: {
    realm: 'frostvale', nameVi: 'Quái Tuyết Hang Băng', nameEn: 'Cavern Yeti',
    hp: 112000, atk: 1240, def: 0.12, speed: 0.50, range: 25, aggro: 92, cd: 95, reward: 58, element: 'cryo',
    size: { w: 26, h: 28 }, nocturnal: false
  },
  mob_glacier_wraith: {
    realm: 'frostvale', nameVi: 'Hồn Băng Đêm', nameEn: 'Glacier Wraith',
    hp: 94000, atk: 1360, def: 0.06, speed: 0.58, range: 72, aggro: 110, cd: 100, reward: 68, element: 'cryo',
    size: { w: 22, h: 26 }, ranged: true, projColor: '#8eeeff', nocturnal: true
  },

  // === ASHENVEIL MONSTERS ===
  mob_magma_hound: {
    realm: 'ashenveil', nameVi: 'Chó Săn Dung Nham', nameEn: 'Magma Hound',
    hp: 96000, atk: 1280, def: 0.10, speed: 0.74, range: 22, aggro: 108, cd: 74, reward: 52, element: 'pyro',
    size: { w: 24, h: 20 }, nocturnal: false
  },
  mob_obsidian_golem: {
    realm: 'ashenveil', nameVi: 'Cự Nhân Hắc Diện', nameEn: 'Obsidian Golem',
    hp: 158000, atk: 1520, def: 0.22, speed: 0.35, range: 28, aggro: 88, cd: 118, reward: 78, element: 'geo',
    size: { w: 30, h: 32 }, nocturnal: false
  },
  mob_ember_imp: {
    realm: 'ashenveil', nameVi: 'Tiểu Quỷ Tro Tàn', nameEn: 'Ember Imp',
    hp: 82000, atk: 1340, def: 0.06, speed: 0.60, range: 74, aggro: 105, cd: 96, reward: 56, element: 'pyro',
    size: { w: 20, h: 22 }, ranged: true, projColor: '#ff7043', nocturnal: false
  },
  mob_void_cultist: {
    realm: 'ashenveil', nameVi: 'Tà Thuật Sư Tàn Tích', nameEn: 'Void Cultist',
    hp: 118000, atk: 1580, def: 0.10, speed: 0.52, range: 78, aggro: 112, cd: 98, reward: 82, element: 'electro',
    size: { w: 22, h: 26 }, ranged: true, projColor: '#c084fc', nocturnal: true
  }
};

function isRealmMob(spriteKey) {
  return Object.hasOwn(REALM_MOB_SPECS, spriteKey);
}

function createRealmMob(id, spriteKey, tx, ty) {
  const sp = REALM_MOB_SPECS[spriteKey];
  const x = (tx + 0.5) * 16;
  const y = (ty + 0.5) * 16;
  return {
    id,
    kind: 'mob',
    isRealmMob: true,
    sprite: spriteKey,
    nameVi: sp.nameVi,
    nameEn: sp.nameEn,
    elementAura: sp.element,
    x, y, homeX: x, homeY: y,
    hp: sp.hp, maxHp: sp.hp,
    atk: sp.atk, def: sp.def,
    hitTimer: 0, blossomTimer: 0, respawnTimer: 0,
    reward: sp.reward,
    aiTimer: Math.floor(Math.random() * 60),
    atkCd: 30,
    atkAnim: 0,
    walkDist: 0,
    facingLeft: false,
    nocturnal: !!sp.nocturnal
  };
}

function getRealmMobFrame(spriteKey, phase = 0, attacking = false) {
  const key = `${spriteKey}:${phase}:${attacking ? 1 : 0}`;
  if (REALM_MOB_CACHE.has(key)) return REALM_MOB_CACHE.get(key);
  const c = makePixelCanvas(32, 32);
  const ctx = c.getContext('2d');
  const bob = phase % 2 === 1 ? -1 : 0;
  const lunge = attacking ? 3 : 0;

  if (spriteKey === 'mob_treant') {
    // Living mossy oak treant with leaf crown & glowing amber eyes
    ctx.fillStyle = '#3b2416'; ctx.fillRect(10, 12 + bob, 12, 16);
    ctx.fillStyle = '#5c3a24'; ctx.fillRect(11, 13 + bob, 10, 14);
    ctx.fillStyle = '#3b2416'; ctx.fillRect(8, 25, 5, 5); ctx.fillRect(19, 25, 5, 5); // roots
    ctx.fillStyle = '#2d6a4f'; ctx.fillRect(6, 4 + bob, 20, 11);
    ctx.fillStyle = '#52b788'; ctx.fillRect(8, 5 + bob, 16, 7);
    ctx.fillStyle = '#95d5b2'; ctx.fillRect(10, 6 + bob, 8, 3);
    ctx.fillStyle = '#ffd166'; ctx.fillRect(12, 16 + bob, 2, 2); ctx.fillRect(18, 16 + bob, 2, 2);
    ctx.fillStyle = '#4d2f1c'; ctx.fillRect(21 + lunge, 16 + bob, 6, 3); // branch arm
  } else if (spriteKey === 'mob_boar') {
    // Sturdy meadow boar with tusks & bristled ridge
    ctx.fillStyle = '#4a3126'; ctx.fillRect(7 + lunge, 14 + bob, 18, 11);
    ctx.fillStyle = '#734d3c'; ctx.fillRect(8 + lunge, 15 + bob, 16, 8);
    ctx.fillStyle = '#3b231b'; ctx.fillRect(10 + lunge, 12 + bob, 12, 3); // bristles
    ctx.fillStyle = '#f5ede0'; ctx.fillRect(23 + lunge, 19 + bob, 4, 2); // tusk
    ctx.fillStyle = '#ff6b6b'; ctx.fillRect(21 + lunge, 17 + bob, 2, 2);
    ctx.fillStyle = '#2b1a14'; ctx.fillRect(9 + lunge, 24, 3, 5); ctx.fillRect(20 + lunge, 24, 3, 5);
  } else if (spriteKey === 'mob_wisp') {
    // Floating emerald arcane lantern wisp with orbiting runic rings
    ctx.fillStyle = 'rgba(92,242,184,0.35)'; ctx.beginPath(); ctx.arc(16, 15 + bob * 2, 10, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#2ec4b6'; ctx.fillRect(11, 10 + bob * 2, 10, 10);
    ctx.fillStyle = '#b8f7e4'; ctx.fillRect(13, 12 + bob * 2, 6, 6);
    ctx.fillStyle = '#ffffff'; ctx.fillRect(15, 14 + bob * 2, 2, 2);
  } else if (spriteKey === 'mob_ruin_sentinel') {
    // Ancient mossy stone sentinel with glowing rune core
    ctx.fillStyle = '#4a5550'; ctx.fillRect(8, 8 + bob, 16, 18);
    ctx.fillStyle = '#718078'; ctx.fillRect(10, 10 + bob, 12, 14);
    ctx.fillStyle = '#4f7a5a'; ctx.fillRect(9, 8 + bob, 8, 3); // moss
    ctx.fillStyle = '#ffd166'; ctx.fillRect(14, 14 + bob, 4, 4); // rune eye
    ctx.fillStyle = '#363d3a'; ctx.fillRect(10, 26, 4, 5); ctx.fillRect(18, 26, 4, 5);
    ctx.fillStyle = '#8b9990'; ctx.fillRect(23 + lunge, 12 + bob, 5, 11);
  } else if (spriteKey === 'mob_night_stalker') {
    // Hooded shadow forest phantom with violet eyes
    ctx.fillStyle = '#1b1429'; ctx.fillRect(9, 6 + bob, 14, 22);
    ctx.fillStyle = '#362354'; ctx.fillRect(11, 8 + bob, 10, 16);
    ctx.fillStyle = '#e0aaff'; ctx.fillRect(12, 12 + bob, 2, 2); ctx.fillRect(18, 12 + bob, 2, 2);
    ctx.fillStyle = '#c77dff'; ctx.fillRect(22 + lunge, 15 + bob, 6, 2); // shadow claw
  } else if (spriteKey === 'mob_snow_wolf') {
    // White-silver alpine wolf with icy mane
    ctx.fillStyle = '#8aa8c2'; ctx.fillRect(6 + lunge, 14 + bob, 19, 10);
    ctx.fillStyle = '#e2f1fc'; ctx.fillRect(8 + lunge, 14 + bob, 16, 7);
    ctx.fillStyle = '#e2f1fc'; ctx.fillRect(19 + lunge, 10 + bob, 8, 7); // head
    ctx.fillStyle = '#ffffff'; ctx.fillRect(20 + lunge, 7 + bob, 2, 3); ctx.fillRect(24 + lunge, 7 + bob, 2, 3); // ears
    ctx.fillStyle = '#38bdf8'; ctx.fillRect(24 + lunge, 12 + bob, 2, 2); // icy eyes
    ctx.fillStyle = '#5c7894'; ctx.fillRect(8 + lunge, 24, 3, 5); ctx.fillRect(19 + lunge, 24, 3, 5);
  } else if (spriteKey === 'mob_ice_golem') {
    // Heavy crystalline glacier golem
    ctx.fillStyle = '#2d6a9f'; ctx.fillRect(6, 6 + bob, 20, 20);
    ctx.fillStyle = '#6ec6f5'; ctx.fillRect(8, 8 + bob, 16, 15);
    ctx.fillStyle = '#d8f6ff'; ctx.fillRect(10, 9 + bob, 6, 6);
    ctx.fillStyle = '#ffffff'; ctx.fillRect(13, 13 + bob, 2, 2); ctx.fillRect(18, 13 + bob, 2, 2);
    ctx.fillStyle = '#1e4b73'; ctx.fillRect(9, 26, 5, 5); ctx.fillRect(18, 26, 5, 5);
    ctx.fillStyle = '#8eeeff'; ctx.fillRect(24 + lunge, 11 + bob, 6, 12);
  } else if (spriteKey === 'mob_frost_yeti') {
    // Broad white-furred cavern yeti with blue horns
    ctx.fillStyle = '#a8c2d9'; ctx.fillRect(7, 7 + bob, 18, 19);
    ctx.fillStyle = '#eaf4fc'; ctx.fillRect(9, 9 + bob, 14, 15);
    ctx.fillStyle = '#4a85b5'; ctx.fillRect(8, 4 + bob, 3, 4); ctx.fillRect(21, 4 + bob, 3, 4); // horns
    ctx.fillStyle = '#ff6b6b'; ctx.fillRect(12, 13 + bob, 2, 2); ctx.fillRect(18, 13 + bob, 2, 2);
    ctx.fillStyle = '#6b859e'; ctx.fillRect(9, 26, 5, 5); ctx.fillRect(18, 26, 5, 5);
  } else if (spriteKey === 'mob_glacier_wraith') {
    // Floating translucent frost specter
    ctx.fillStyle = '#38bdf8'; ctx.fillRect(10, 6 + bob * 2, 12, 18);
    ctx.fillStyle = '#bae6fd'; ctx.fillRect(12, 8 + bob * 2, 8, 13);
    ctx.fillStyle = '#ffffff'; ctx.fillRect(13, 12 + bob * 2, 2, 2); ctx.fillRect(17, 12 + bob * 2, 2, 2);
  } else if (spriteKey === 'mob_magma_hound') {
    // Charred volcanic hound with glowing magma cracks
    ctx.fillStyle = '#2b1b1d'; ctx.fillRect(6 + lunge, 14 + bob, 19, 10);
    ctx.fillStyle = '#ff5722'; ctx.fillRect(9 + lunge, 16 + bob, 12, 3);
    ctx.fillStyle = '#3d2428'; ctx.fillRect(19 + lunge, 10 + bob, 8, 7);
    ctx.fillStyle = '#ffd166'; ctx.fillRect(24 + lunge, 12 + bob, 2, 2);
    ctx.fillStyle = '#1a0f12'; ctx.fillRect(8 + lunge, 24, 3, 5); ctx.fillRect(19 + lunge, 24, 3, 5);
  } else if (spriteKey === 'mob_obsidian_golem') {
    // Hulking obsidian titan with glowing violet-orange magma core
    ctx.fillStyle = '#1f1624'; ctx.fillRect(5, 5 + bob, 22, 21);
    ctx.fillStyle = '#3d2b45'; ctx.fillRect(7, 7 + bob, 18, 17);
    ctx.fillStyle = '#ff5722'; ctx.fillRect(13, 13 + bob, 6, 5);
    ctx.fillStyle = '#ffd166'; ctx.fillRect(15, 14 + bob, 2, 3);
    ctx.fillStyle = '#a855f7'; ctx.fillRect(11, 8 + bob, 2, 2); ctx.fillRect(19, 8 + bob, 2, 2);
    ctx.fillStyle = '#140e18'; ctx.fillRect(8, 26, 5, 5); ctx.fillRect(19, 26, 5, 5);
  } else if (spriteKey === 'mob_ember_imp') {
    // Winged fiery imp with horned silhouette
    ctx.fillStyle = '#7f1d1d'; ctx.fillRect(11, 9 + bob * 2, 10, 14);
    ctx.fillStyle = '#ef4444'; ctx.fillRect(12, 10 + bob * 2, 8, 10);
    ctx.fillStyle = '#450a0a'; ctx.fillRect(5, 11 + bob * 2, 6, 5); ctx.fillRect(21, 11 + bob * 2, 6, 5); // wings
    ctx.fillStyle = '#fde047'; ctx.fillRect(13, 13 + bob * 2, 2, 2); ctx.fillRect(17, 13 + bob * 2, 2, 2);
  } else {
    // mob_void_cultist: hooded dark-violet mage holding arcane orb
    ctx.fillStyle = '#241433'; ctx.fillRect(9, 6 + bob, 14, 22);
    ctx.fillStyle = '#4c1d95'; ctx.fillRect(11, 9 + bob, 10, 17);
    ctx.fillStyle = '#e879f9'; ctx.fillRect(13, 11 + bob, 2, 2); ctx.fillRect(17, 11 + bob, 2, 2);
    ctx.fillStyle = '#c084fc'; ctx.beginPath(); ctx.arc(25 + lunge, 15 + bob, 3, 0, Math.PI * 2); ctx.fill();
  }
  REALM_MOB_CACHE.set(key, c);
  return c;
}

function updateRealmMobAI(world, en, isNight) {
  const sp = REALM_MOB_SPECS[en.sprite];
  if (!sp) return;
  // Nocturnal mobs sleep/hide during bright day and emerge at dusk/night!
  if (sp.nocturnal && !isNight) {
    en.hiddenByDay = true;
    return;
  }
  en.hiddenByDay = false;
  if (en.atkCd > 0) en.atkCd--;
  if (en.atkAnim > 0) en.atkAnim--;

  const dx = world.player.x - en.x;
  const dy = world.player.y - en.y;
  const dist = Math.hypot(dx, dy);
  const homeDist = Math.hypot(en.x - en.homeX, en.y - en.homeY);

  // Distance culling: far mobs idle gently without full pathing
  if (dist > 220) return;

  const nightBoost = isNight ? 1.12 : 1.0;
  if (dist <= sp.aggro && homeDist < 120) {
    en.facingLeft = dx < 0;
    if (dist <= sp.range) {
      if (en.atkCd <= 0) {
        en.atkCd = Math.round(sp.cd / nightBoost);
        en.atkAnim = 14;
        const dmg = Math.round(sp.atk * nightBoost);
        if (sp.ranged) {
          world.effects.push({
            type: 'ruin_missile',
            x: en.x, y: en.y - 10,
            tx: world.player.x, ty: world.player.y - 6,
            life: 20, maxLife: 20
          });
        } else {
          world.damagePlayer(dmg);
          world.naruto.damageClonesNear(en.x, en.y, sp.range + 6, dmg);
          world.effects.push({ type: 'ring', x: world.player.x, y: world.player.y - 6, r: 3, maxR: 16, color: sp.projColor || '#ff9d2e', life: 10, maxLife: 10 });
        }
      }
    } else {
      const spd = sp.speed * nightBoost;
      const nx = en.x + (dx / dist) * spd;
      const ny = en.y + (dy / dist) * spd;
      if (world.canStandAt(nx, en.y)) en.x = nx;
      if (world.canStandAt(en.x, ny)) en.y = ny;
      en.walkDist += spd;
    }
  } else {
    // Gentle patrol near home
    en.aiTimer = (en.aiTimer || 0) + 1;
    const tx = en.homeX + Math.sin(en.aiTimer * 0.018) * 18;
    const ty = en.homeY + Math.cos(en.aiTimer * 0.015) * 12;
    const pdx = tx - en.x, pdy = ty - en.y;
    const pd = Math.hypot(pdx, pdy);
    if (pd > 1.5) {
      en.facingLeft = pdx < 0;
      const nx = en.x + (pdx / pd) * (sp.speed * 0.45);
      const ny = en.y + (pdy / pd) * (sp.speed * 0.45);
      if (world.canStandAt(nx, en.y)) en.x = nx;
      if (world.canStandAt(en.x, ny)) en.y = ny;
      en.walkDist += sp.speed * 0.45;
    }
  }
}
