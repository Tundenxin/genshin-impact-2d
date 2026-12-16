// === 100% REDESIGNED 3-REALM PIXEL ART FANTASY WORLD ===
// Expansive 84x72 organic maps for Aetheria, Frostvale, and Ashenveil with pseudo-3D pixel art architecture,
// natural boundaries (mountains, rivers, lakes, cliffs, lava), chunk-cached rendering, and explicit resource disposal.

const REALM_TILE = 16;
const REALM_CHUNK_TILES = 8;
const REALM_CHUNK_SIZE = REALM_CHUNK_TILES * REALM_TILE;
const REALM_W = 84;
const REALM_H = 72;

const REALM_META = {
  mondstadt: {
    id: 'mondstadt',
    realmKey: 'aetheria',
    order: 1,
    titleEn: 'AETHERIA',
    subtitleEn: 'The Kingdom of Nature',
    titleVi: 'AETHERIA',
    subtitleVi: 'Vương Quốc Thiên Nhiên & Tàn Tích Cổ',
    theme: 'aetheria',
    accent: '#6ef29e',
    cityNameVi: 'Thành Aetheria',
    cityNameEn: 'Aetheria Citadel',
    bossNameVi: 'Đền Cổ Kobold (Illfang)',
    bossNameEn: 'Ancient Kobold Temple (Illfang)'
  },
  frostvale: {
    id: 'frostvale',
    realmKey: 'frostvale',
    order: 2,
    titleEn: 'FROSTVALE',
    subtitleEn: 'The Frozen Frontier',
    titleVi: 'FROSTVALE',
    subtitleVi: 'Vùng Đất Băng Giá & Đỉnh Tuyết',
    theme: 'frostvale',
    accent: '#7ee8ff',
    cityNameVi: 'Thị Trấn Sương Băng',
    cityNameEn: 'Frostvale Hearth',
    bossNameVi: 'Băng Điện Cổ (Băng Hoàng)',
    bossNameEn: 'Glacial Sanctum (Frost Sovereign)'
  },
  ashenveil: {
    id: 'ashenveil',
    realmKey: 'ashenveil',
    order: 3,
    titleEn: 'ASHENVEIL',
    subtitleEn: 'The Land of Ruins',
    titleVi: 'ASHENVEIL',
    subtitleVi: 'Vùng Đất Hoang Tàn & Núi Lửa',
    theme: 'ashenveil',
    accent: '#ff7043',
    cityNameVi: 'Thành Đá Tro Tàn',
    cityNameEn: 'Ashenveil Bastion',
    bossNameVi: 'Đại Điện Núi Lửa (Chúa Tể Tro Tàn)',
    bossNameEn: 'Volcanic Sanctum (Ashen Overlord)'
  }
};

function getRealmMeta(mapId) {
  return REALM_META[mapId] || null;
}

// Helper for organic map sculpting
function createGrid(fill) {
  return Array.from({ length: REALM_H }, () => Array(REALM_W).fill(fill));
}
function gPaint(g, x, y, w, h, t) {
  for (let r = Math.max(0, y); r < Math.min(REALM_H, y + h); r++) {
    for (let c = Math.max(0, x); c < Math.min(REALM_W, x + w); c++) g[r][c] = t;
  }
}
function gEllipse(g, cx, cy, rx, ry, t) {
  for (let r = Math.max(0, Math.floor(cy - ry)); r <= Math.min(REALM_H - 1, Math.ceil(cy + ry)); r++) {
    for (let c = Math.max(0, Math.floor(cx - rx)); c <= Math.min(REALM_W - 1, Math.ceil(cx + rx)); c++) {
      const nx = (c - cx) / rx, ny = (r - cy) / ry;
      if (nx * nx + ny * ny <= 1) g[r][c] = t;
    }
  }
}

// =========================================================================
// MAP 1: AETHERIA (84x72 — 100% NEW NATURE KINGDOM, MEDIEVAL CITY, WOODS, RUINS & BOSS TEMPLE)
// =========================================================================
const AETHERIA_SOLIDS = new Set(['M', 'W', 'H', 'C', 'T', 'R', 'K']);
const AETHERIA_MINIMAP = {
  M: '#4e6353', W: '#3887a8', g: '#6c9c5e', f: '#7eb366', p: '#cbbba0', d: '#b5976d',
  b: '#9c7248', a: '#968b76', H: '#b85d43', C: '#5d7391', T: '#2d5e3f', R: '#6b7068', K: '#9a7a4f'
};
const AETHERIA_SPAWN = { x: 24.5 * 16, y: 31.5 * 16 };
const AETHERIA_ARENA = { x: 66.5 * 16, y: 52.5 * 16, radius: 86 };
const AETHERIA_DOMAIN_EXIT = { x: 52.5 * 16, y: 18.5 * 16 };

const AETHERIA_BUILDINGS = [
  { type: 'aeth_cathedral', x: 21, y: 21, w: 6, h: 3 },
  { type: 'aeth_inn', x: 14, y: 24, w: 4, h: 2, roof: 'red' },
  { type: 'aeth_house', x: 14, y: 29, w: 3, h: 2, roof: 'blue' },
  { type: 'aeth_house', x: 14, y: 34, w: 3, h: 2, roof: 'copper' },
  { type: 'aeth_shop', x: 29, y: 24, w: 4, h: 2, roof: 'blue' },
  { type: 'aeth_house', x: 30, y: 29, w: 3, h: 2, roof: 'red' },
  { type: 'aeth_warehouse', x: 29, y: 34, w: 4, h: 2, roof: 'copper' },
  { type: 'aeth_tower', x: 11, y: 21, w: 2, h: 2 },
  { type: 'aeth_tower', x: 34, y: 21, w: 2, h: 2 },
  { type: 'aeth_tower', x: 11, y: 37, w: 2, h: 2 },
  { type: 'aeth_tower', x: 34, y: 37, w: 2, h: 2 },
  { type: 'aeth_stall', x: 20, y: 29, w: 2, h: 1, roof: 'red' },
  { type: 'aeth_stall', x: 26, y: 29, w: 2, h: 1, roof: 'blue' },
  { type: 'aeth_fountain', x: 23, y: 32, w: 2, h: 1 },
  // Southern Hamlet cottages
  { type: 'aeth_house', x: 16, y: 52, w: 3, h: 2, roof: 'copper' },
  { type: 'aeth_house', x: 24, y: 54, w: 3, h: 2, roof: 'red' }
];

const AETHERIA_TREES = [
  [8, 16], [11, 14], [16, 12], [23, 11], [31, 12], [38, 14], [43, 16], [48, 12],
  [8, 43], [11, 47], [13, 56], [20, 59], [29, 58], [34, 52], [39, 46], [43, 40],
  [48, 35], [51, 27], [58, 24], [64, 21], [70, 24], [61, 34], [55, 42], [49, 49],
  [45, 57], [53, 59], [74, 34], [76, 42], [72, 14], [64, 11], [38, 25], [40, 32]
];
const AETHERIA_RUINS = [[50, 14], [56, 14], [50, 20], [56, 20], [60, 46], [72, 46], [60, 58], [72, 58]];
const AETHERIA_LAMPS = [
  [19, 27], [28, 27], [19, 34], [28, 34], [24, 39], [37, 30], [45, 30], [54, 30], [64, 30], [66, 42], [22, 48]
];

const AETHERIA_GRID = (() => {
  const g = createGrid('M');
  // Organic continental landmass with peninsulas, river valley & northern waterfall glade
  gEllipse(g, 24, 31, 20, 18, 'g');
  gEllipse(g, 23, 53, 15, 11, 'g');  // Southern Emerald Woods & Village
  gEllipse(g, 52, 24, 16, 14, 'g');  // Northeastern Ancient Ruins Plateau
  gEllipse(g, 66, 20, 14, 11, 'g');  // Far-Northeast Portal Sanctuary Ridge
  gEllipse(g, 54, 46, 16, 15, 'g');  // Southeastern Forest & Trail
  gEllipse(g, 66, 52, 11, 9, 'a');   // Separate Ancient Kobold Boss Temple

  // Sparkling River & Northern Waterfall Lake dividing West City from East Wilds
  gEllipse(g, 41, 13, 6, 5, 'W');    // Northern Waterfall Lake
  gPaint(g, 40, 17, 3, 44, 'W');     // Winding North-South River
  gEllipse(g, 39, 60, 7, 4, 'W');    // Southern Lake

  // Two Stone/Timber Bridges crossing the river
  gPaint(g, 39, 29, 5, 3, 'b');      // Main Royal Bridge (City -> East Wilds)
  gPaint(g, 39, 49, 5, 2, 'b');      // Southern Village Timber Bridge

  // Aetheria Medieval City Plaza & Cobblestone Streets
  gPaint(g, 15, 24, 18, 14, 'p');
  gPaint(g, 22, 16, 4, 40, 'd');     // North-South Kingdom Road (Waterfall -> City -> Hamlet)
  gPaint(g, 13, 30, 56, 2, 'd');     // Main East-West Highway (City -> River Bridge -> Portal Ridge)
  gPaint(g, 52, 15, 3, 17, 'd');     // Branch to Ancient Ruins & Artifact Domain
  gPaint(g, 65, 16, 3, 28, 'd');     // Far-East Path: North to Frostvale Portal, South to Boss Temple
  gPaint(g, 64, 43, 5, 3, 'a');      // Boss Temple grand entrance stairs

  // Flower meadows for lush color variety
  gEllipse(g, 17, 17, 4, 3, 'f');
  gEllipse(g, 30, 45, 5, 3, 'f');
  gEllipse(g, 57, 37, 4, 3, 'f');

  for (const b of AETHERIA_BUILDINGS) {
    const t = b.type === 'aeth_tower' || b.type === 'aeth_cathedral' ? 'C' : b.type === 'aeth_fountain' ? 'W' : 'H';
    gPaint(g, b.x, b.y, b.w, b.h, t);
  }
  for (const [tx, ty] of AETHERIA_TREES) if (g[ty]?.[tx] === 'g' || g[ty]?.[tx] === 'f') g[ty][tx] = 'T';
  for (const [rx, ry] of AETHERIA_RUINS) if (g[ry]?.[rx] && g[ry][rx] !== 'W') g[ry][rx] = 'R';
  return g.map(r => r.join(''));
})();

// =========================================================================
// MAP 2: FROSTVALE (84x72 — 100% NEW ALPINE VALLEYS, PINE FORESTS, FROZEN LAKES & GLACIAL SANCTUM)
// =========================================================================
const FROSTVALE_SOLIDS = new Set(['M', 'W', 'H', 'C', 'T', 'I', 'R']);
const FROSTVALE_MINIMAP = {
  M: '#5c728c', W: '#3c7ca8', s: '#dceaf5', f: '#b6d6ed', p: '#92a8bf', d: '#8c7a6b',
  b: '#875c3e', a: '#7a9ab8', H: '#6e5244', C: '#4f647d', T: '#24524a', I: '#7ee8ff', R: '#596a7d'
};
const FROSTVALE_SPAWN = { x: 14.5 * 16, y: 56.5 * 16 };
const FROSTVALE_ARENA = { x: 42.5 * 16, y: 14.5 * 16, radius: 86 };

const FROSTVALE_BUILDINGS = [
  { type: 'snow_hall', x: 32, y: 31, w: 6, h: 3 },
  { type: 'snow_inn', x: 24, y: 34, w: 4, h: 2, roof: 'pine' },
  { type: 'snow_house', x: 24, y: 39, w: 3, h: 2, roof: 'slate' },
  { type: 'snow_house', x: 24, y: 44, w: 3, h: 2, roof: 'pine' },
  { type: 'snow_shop', x: 40, y: 34, w: 4, h: 2, roof: 'slate' },
  { type: 'snow_house', x: 41, y: 39, w: 3, h: 2, roof: 'pine' },
  { type: 'snow_house', x: 41, y: 44, w: 3, h: 2, roof: 'slate' },
  { type: 'snow_tower', x: 21, y: 31, w: 2, h: 2 },
  { type: 'snow_tower', x: 46, y: 31, w: 2, h: 2 },
  { type: 'snow_stall', x: 30, y: 39, w: 2, h: 1 },
  { type: 'snow_stall', x: 37, y: 39, w: 2, h: 1 },
  { type: 'brazier', x: 34, y: 41, w: 1, h: 1 },
  { type: 'snow_cabin', x: 15, y: 48, w: 3, h: 2 },
  { type: 'snow_cabin', x: 61, y: 44, w: 3, h: 2 }
];
const FROSTVALE_TREES = [
  [10, 44], [13, 39], [18, 35], [16, 26], [22, 22], [28, 19], [52, 20], [58, 24],
  [64, 28], [68, 34], [66, 40], [58, 49], [50, 54], [42, 56], [32, 57], [22, 54],
  [19, 44], [52, 34], [56, 39], [63, 19], [72, 22], [74, 30], [26, 27], [48, 27]
];
const FROSTVALE_PILLARS = [[35, 10], [49, 10], [33, 15], [51, 15], [35, 20], [49, 20]];
const FROSTVALE_LAMPS = [
  [30, 37], [39, 37], [30, 43], [39, 43], [34, 48], [22, 52], [49, 40], [58, 36], [68, 25], [42, 24]
];

const FROSTVALE_GRID = (() => {
  const g = createGrid('M');
  // Organic snow valley + mountain passes
  gEllipse(g, 35, 41, 22, 18, 's');  // Central Frostvale Valley
  gEllipse(g, 16, 53, 11, 9, 's');   // South-West Arrival Pass (from Aetheria)
  gEllipse(g, 62, 38, 15, 14, 's');  // Eastern Snowpine Woods
  gEllipse(g, 70, 23, 10, 9, 's');   // Far-Northeast Glacial Rift (Portal -> Ashenveil)
  gEllipse(g, 42, 15, 11, 7.5, 'a'); // Northern Ice Cavern Boss Sanctum

  // Frozen Lakes with timber bridges
  gEllipse(g, 54, 41, 5, 8, 'W');
  gEllipse(g, 16, 31, 6, 6, 'W');
  gPaint(g, 50, 39, 9, 3, 'b');      // Timber Bridge across Eastern Frozen Lake

  // Frostvale Hearth City Plaza & Alpine Roads
  gPaint(g, 26, 34, 17, 12, 'p');
  gPaint(g, 14, 52, 22, 3, 'd');     // Arrival Pass -> City South
  gPaint(g, 33, 21, 4, 34, 'd');     // South -> City -> Northern Ice Cavern
  gPaint(g, 40, 21, 5, 5, 'd');      // Boss Sanctum Pass
  gPaint(g, 26, 39, 46, 3, 'd');     // East-West Alpine Highway -> Eastern Woods
  gPaint(g, 68, 22, 4, 19, 'd');     // Ascent to Far-Northeast Ashenveil Portal

  // Walkable glossy ice sheets
  gEllipse(g, 24, 52, 4, 2.5, 'f');
  gEllipse(g, 63, 47, 4.5, 3, 'f');

  for (const b of FROSTVALE_BUILDINGS) {
    const t = b.type === 'snow_tower' || b.type === 'snow_hall' ? 'C' : b.type === 'brazier' ? 'R' : 'H';
    gPaint(g, b.x, b.y, b.w, b.h, t);
  }
  for (const [tx, ty] of FROSTVALE_TREES) if (g[ty]?.[tx] === 's') g[ty][tx] = 'T';
  for (const [px, py] of FROSTVALE_PILLARS) if (g[py]?.[px]) g[py][px] = 'I';
  return g.map(r => r.join(''));
})();

// =========================================================================
// MAP 3: ASHENVEIL (84x72 — 100% NEW VOLCANIC PLATEAU, LAVA CHASM, CITADEL & CRATER SANCTUM)
// =========================================================================
const ASHENVEIL_SOLIDS = new Set(['V', 'L', 'H', 'C', 'T', 'X', 'R']);
const ASHENVEIL_MINIMAP = {
  V: '#33242b', L: '#ff521b', e: '#524349', c: '#6b5860', p: '#7a6c76', d: '#634d46',
  b: '#877876', a: '#493546', H: '#5b4752', C: '#46354a', T: '#382b29', X: '#a855f7', R: '#47363e'
};
const ASHENVEIL_SPAWN = { x: 11.5 * 16, y: 36.5 * 16 };
const ASHENVEIL_ARENA = { x: 67.5 * 16, y: 36.5 * 16, radius: 86 };

const ASHENVEIL_BUILDINGS = [
  { type: 'ash_citadel', x: 26, y: 27, w: 6, h: 3 },
  { type: 'ash_house', x: 20, y: 31, w: 4, h: 2 },
  { type: 'ash_house', x: 20, y: 39, w: 4, h: 2 },
  { type: 'ash_house', x: 34, y: 31, w: 4, h: 2 },
  { type: 'ash_house', x: 34, y: 39, w: 4, h: 2 },
  { type: 'ash_tower', x: 17, y: 27, w: 2, h: 2 },
  { type: 'ash_tower', x: 39, y: 27, w: 2, h: 2 },
  { type: 'ash_tower', x: 17, y: 42, w: 2, h: 2 },
  { type: 'ash_tower', x: 39, y: 42, w: 2, h: 2 },
  { type: 'ash_stall', x: 25, y: 34, w: 2, h: 1 },
  { type: 'ash_stall', x: 31, y: 34, w: 2, h: 1 },
  { type: 'lava_brazier', x: 28, y: 36, w: 1, h: 1 }
];
const ASHENVEIL_TREES = [
  [12, 26], [15, 20], [22, 17], [30, 16], [38, 18], [45, 22], [13, 47], [20, 52],
  [28, 55], [37, 54], [44, 50], [49, 44], [48, 28], [26, 60], [36, 61]
];
const ASHENVEIL_CRYSTALS = [
  [24, 21], [34, 20], [22, 49], [36, 50], [46, 16], [49, 55],
  [60, 29], [74, 29], [60, 43], [74, 43], [67, 26], [67, 46]
];
const ASHENVEIL_LAMPS = [
  [24, 33], [33, 33], [24, 39], [33, 39], [16, 36], [42, 36], [51, 36], [29, 24], [29, 46]
];

const ASHENVEIL_GRID = (() => {
  const g = createGrid('V');
  // Organic volcanic highland + magma chasm + eastern Boss Crater
  gEllipse(g, 29, 36, 22, 22, 'e');  // Western Obsidian Citadel Highland
  gEllipse(g, 12, 36, 8, 9, 'e');    // West Arrival Pass (from Frostvale)
  gEllipse(g, 44, 18, 10, 8, 'e');   // North Arcane Crystal Ruins
  gEllipse(g, 44, 54, 11, 9, 'e');   // South Scorched Vault

  // Glowing Lava River dividing West Plateau from East Volcanic Crater
  gPaint(g, 51, 14, 5, 46, 'L');
  gEllipse(g, 67, 36, 13, 14, 'L');  // Lava moat around crater
  gEllipse(g, 67, 36, 10, 10.5, 'a');// Vast Volcanic Boss Sanctum Floor

  // Ancient Stone Bridge crossing the magma chasm into the Boss Crater
  gPaint(g, 49, 35, 9, 3, 'b');

  // Ashenveil Stone Citadel Plaza & Scorched Highways
  gPaint(g, 22, 31, 15, 11, 'p');
  gPaint(g, 9, 35, 42, 3, 'd');      // West Pass -> Citadel -> Magma Bridge
  gPaint(g, 27, 17, 4, 38, 'd');     // North Ruins -> Citadel -> South Vault
  gPaint(g, 28, 17, 18, 2, 'd');     // Branch to North Crystal Ruins
  gPaint(g, 28, 53, 18, 2, 'd');     // Branch to South Scorched Vault

  gEllipse(g, 20, 22, 4, 3, 'c');
  gEllipse(g, 38, 49, 4, 3, 'c');

  for (const b of ASHENVEIL_BUILDINGS) {
    const t = b.type === 'ash_tower' || b.type === 'ash_citadel' ? 'C' : b.type === 'lava_brazier' ? 'R' : 'H';
    gPaint(g, b.x, b.y, b.w, b.h, t);
  }
  for (const [tx, ty] of ASHENVEIL_TREES) if (g[ty]?.[tx] === 'e') g[ty][tx] = 'T';
  for (const [cx, cy] of ASHENVEIL_CRYSTALS) if (g[cy]?.[cx] && g[cy][cx] !== 'L' && g[cy][cx] !== 'V') g[cy][cx] = 'X';
  return g.map(r => r.join(''));
})();

// =========================================================================
// PSEUDO-3D PIXEL ART CHUNK SCENERY RENDERER (FOR ALL 3 REALMS)
// =========================================================================
class RealmScenery {
  constructor(realmId, grid) {
    this.realmId = realmId;
    this.grid = grid;
    this.rows = grid.length;
    this.cols = grid[0].length;
    this.chunks = new Map();
    this.objects = this.buildObjects();
    this.staticLights = this.buildLights();
  }

  dispose() {
    this.chunks.clear();
  }

  buildObjects() {
    const objs = [];
    if (this.realmId === 'mondstadt') {
      AETHERIA_BUILDINGS.forEach((b, i) => objs.push({ kind: b.type, x: b.x * 16, y: (b.y + b.h) * 16, w: b.w * 16, h: b.h * 16, roof: b.roof, order: i }));
      AETHERIA_TREES.forEach(([tx, ty], i) => objs.push({ kind: 'aeth_tree', x: (tx + 0.5) * 16, y: (ty + 0.9) * 16, variant: i % 3, order: 200 + i }));
      AETHERIA_RUINS.forEach(([tx, ty], i) => objs.push({ kind: 'aeth_ruin', x: (tx + 0.5) * 16, y: (ty + 0.9) * 16, order: 400 + i }));
      AETHERIA_LAMPS.forEach(([tx, ty], i) => objs.push({ kind: 'aeth_lamp', x: tx * 16, y: ty * 16, order: 500 + i }));
      // City barrels, crates, carts & ancient lore stele
      [[18, 26], [30, 27], [17, 35], [32, 36]].forEach(([tx, ty], i) => objs.push({ kind: 'prop_crates', x: tx * 16, y: ty * 16, order: 550 + i }));
      objs.push({ kind: 'prop_cart', x: 20 * 16, y: 36 * 16, order: 560 });
      objs.push({ kind: 'aeth_waterfall', x: 40.5 * 16, y: 18 * 16, order: 570 });
    } else if (this.realmId === 'frostvale') {
      FROSTVALE_BUILDINGS.forEach((b, i) => objs.push({ kind: b.type, x: b.x * 16, y: (b.y + b.h) * 16, w: b.w * 16, h: b.h * 16, roof: b.roof, order: i }));
      FROSTVALE_TREES.forEach(([tx, ty], i) => objs.push({ kind: 'snow_pine', x: (tx + 0.5) * 16, y: (ty + 0.9) * 16, variant: i % 2, order: 200 + i }));
      FROSTVALE_PILLARS.forEach(([tx, ty], i) => objs.push({ kind: 'ice_pillar', x: (tx + 0.5) * 16, y: (ty + 0.9) * 16, order: 400 + i }));
      FROSTVALE_LAMPS.forEach(([tx, ty], i) => objs.push({ kind: 'snow_lamp', x: tx * 16, y: ty * 16, order: 500 + i }));
      [[27, 36], [39, 36], [28, 44], [38, 44]].forEach(([tx, ty], i) => objs.push({ kind: 'prop_crates', x: tx * 16, y: ty * 16, snow: true, order: 550 + i }));
    } else if (this.realmId === 'ashenveil') {
      ASHENVEIL_BUILDINGS.forEach((b, i) => objs.push({ kind: b.type, x: b.x * 16, y: (b.y + b.h) * 16, w: b.w * 16, h: b.h * 16, order: i }));
      ASHENVEIL_TREES.forEach(([tx, ty], i) => objs.push({ kind: 'dead_tree', x: (tx + 0.5) * 16, y: (ty + 0.9) * 16, order: 200 + i }));
      ASHENVEIL_CRYSTALS.forEach(([tx, ty], i) => objs.push({ kind: 'arcane_crystal', x: (tx + 0.5) * 16, y: (ty + 0.9) * 16, order: 400 + i }));
      ASHENVEIL_LAMPS.forEach(([tx, ty], i) => objs.push({ kind: 'ash_lamp', x: tx * 16, y: ty * 16, order: 500 + i }));
      [[24, 34], [33, 38], [26, 41]].forEach(([tx, ty], i) => objs.push({ kind: 'prop_crates', x: tx * 16, y: ty * 16, order: 550 + i }));
    }
    return objs;
  }

  buildLights() {
    const lights = [];
    const lamps = this.realmId === 'mondstadt' ? AETHERIA_LAMPS : this.realmId === 'frostvale' ? FROSTVALE_LAMPS : ASHENVEIL_LAMPS;
    for (const [tx, ty] of lamps) {
      lights.push({ x: tx * 16, y: ty * 16 - 10, r: 42, flicker: true, color: this.realmId === 'ashenveil' ? 'rgba(255,120,60,0.22)' : 'rgba(255,212,120,0.18)' });
    }
    const blds = this.realmId === 'mondstadt' ? AETHERIA_BUILDINGS : this.realmId === 'frostvale' ? FROSTVALE_BUILDINGS : ASHENVEIL_BUILDINGS;
    for (const b of blds) {
      lights.push({ x: (b.x + b.w * 0.5) * 16, y: (b.y + b.h * 0.6) * 16, r: 34, flicker: b.type.includes('brazier'), color: 'rgba(255,198,105,0.14)' });
    }
    if (this.realmId === 'ashenveil') {
      for (const [cx, cy] of ASHENVEIL_CRYSTALS) {
        lights.push({ x: (cx + 0.5) * 16, y: cy * 16, r: 36, flicker: true, color: 'rgba(180,100,255,0.22)' });
      }
    }
    return lights;
  }

  getLights(lampsLit) {
    if (this.realmId === 'ashenveil') return this.staticLights;
    return lampsLit ? this.staticLights : [];
  }

  getChunk(cx, cy) {
    const key = `${cx}:${cy}`;
    if (this.chunks.has(key)) return this.chunks.get(key);
    const canvas = makePixelCanvas(REALM_CHUNK_SIZE, REALM_CHUNK_SIZE);
    const ctx = canvas.getContext('2d');
    const sx = cx * REALM_CHUNK_TILES, sy = cy * REALM_CHUNK_TILES;
    for (let r = 0; r < REALM_CHUNK_TILES; r++) {
      const ty = sy + r;
      if (ty >= this.rows) break;
      for (let c = 0; c < REALM_CHUNK_TILES; c++) {
        const tx = sx + c;
        if (tx >= this.cols) break;
        this.drawTile(ctx, this.grid[ty][tx], c * 16, r * 16, tx, ty);
      }
    }
    this.chunks.set(key, canvas);
    return canvas;
  }

  drawTile(ctx, ch, px, py, tx, ty) {
    const h = ((tx * 73856093) ^ (ty * 19349663)) & 255;
    if (this.realmId === 'mondstadt') {
      if (ch === 'M') {
        ctx.fillStyle = '#3d5243'; ctx.fillRect(px, py, 16, 16);
        ctx.fillStyle = '#536e58'; ctx.fillRect(px, py, 16, 9);
        ctx.fillStyle = '#738f70'; ctx.fillRect(px + 2, py + 1, 12, 4);
        ctx.fillStyle = '#2a382e'; ctx.fillRect(px, py + 13, 16, 3);
      } else if (ch === 'W') {
        ctx.fillStyle = '#2d7699'; ctx.fillRect(px, py, 16, 16);
        ctx.fillStyle = '#479bbd'; ctx.fillRect(px + (h % 6), py + 4, 7, 2);
        ctx.fillStyle = '#8ad8f0'; ctx.fillRect(px + 2, py + 10, 5, 1);
      } else if (ch === 'p') {
        ctx.fillStyle = '#c2b398'; ctx.fillRect(px, py, 16, 16);
        ctx.fillStyle = '#d4c6ab'; ctx.fillRect(px + 1, py + 1, 6, 6); ctx.fillRect(px + 9, py + 9, 6, 6);
        ctx.fillStyle = '#9e8f75'; ctx.fillRect(px, py + 7, 16, 1); ctx.fillRect(px + 7, py, 1, 16);
      } else if (ch === 'd') {
        ctx.fillStyle = '#b3946c'; ctx.fillRect(px, py, 16, 16);
        ctx.fillStyle = '#c9ab81'; ctx.fillRect(px + (h % 10), py + ((h >> 3) % 10), 4, 3);
        ctx.fillStyle = '#8f7451'; ctx.fillRect(px + ((h >> 1) % 11), py + 12, 3, 2);
      } else if (ch === 'b') {
        ctx.fillStyle = '#2d7699'; ctx.fillRect(px, py, 16, 16);
        ctx.fillStyle = '#8a623c'; ctx.fillRect(px, py + 1, 16, 14);
        ctx.fillStyle = '#ab7d50'; ctx.fillRect(px + 1, py + 2, 14, 3); ctx.fillRect(px + 1, py + 7, 14, 3); ctx.fillRect(px + 1, py + 11, 14, 3);
      } else if (ch === 'a') {
        ctx.fillStyle = '#8a7f6a'; ctx.fillRect(px, py, 16, 16);
        ctx.fillStyle = '#a39780'; ctx.fillRect(px + 1, py + 1, 14, 14);
        if (h % 6 === 0) { ctx.fillStyle = '#6c9c5e'; ctx.fillRect(px + 2, py + 2, 3, 2); }
      } else {
        ctx.fillStyle = ch === 'f' ? '#77ab60' : '#68995b'; ctx.fillRect(px, py, 16, 16);
        ctx.fillStyle = '#5a874f'; ctx.fillRect(px + (h % 12), py + ((h >> 2) % 12), 3, 2);
        if (ch === 'f' && h % 3 === 0) {
          ctx.fillStyle = h % 2 === 0 ? '#ffe57f' : '#ff99b8';
          ctx.fillRect(px + (h % 11) + 2, py + ((h >> 3) % 11) + 2, 2, 2);
        }
      }
    } else if (this.realmId === 'frostvale') {
      if (ch === 'M') {
        ctx.fillStyle = '#4e637d'; ctx.fillRect(px, py, 16, 16);
        ctx.fillStyle = '#738ca8'; ctx.fillRect(px, py, 16, 9);
        ctx.fillStyle = '#eaf4fc'; ctx.fillRect(px + 2, py + 1, 12, 5);
        ctx.fillStyle = '#36465c'; ctx.fillRect(px, py + 13, 16, 3);
      } else if (ch === 'W') {
        ctx.fillStyle = '#2e6794'; ctx.fillRect(px, py, 16, 16);
        ctx.fillStyle = '#4a8bbd'; ctx.fillRect(px + (h % 6), py + 4, 7, 2);
        ctx.fillStyle = '#9be0ff'; ctx.fillRect(px + 3, py + 10, 5, 1);
      } else if (ch === 'f') {
        ctx.fillStyle = '#b2d5ed'; ctx.fillRect(px, py, 16, 16);
        ctx.fillStyle = '#dbf0ff'; ctx.fillRect(px + 2, py + 2, 10, 2);
        ctx.fillStyle = '#85b3d4'; ctx.fillRect(px + 5, py + 9, 8, 1);
      } else if (ch === 'p') {
        ctx.fillStyle = '#8ca2ba'; ctx.fillRect(px, py, 16, 16);
        ctx.fillStyle = '#a4b9cf'; ctx.fillRect(px + 1, py + 1, 6, 6); ctx.fillRect(px + 9, py + 9, 6, 6);
        ctx.fillStyle = '#6e8299'; ctx.fillRect(px, py + 7, 16, 1); ctx.fillRect(px + 7, py, 1, 16);
      } else if (ch === 'd') {
        ctx.fillStyle = '#87766a'; ctx.fillRect(px, py, 16, 16);
        ctx.fillStyle = '#a39285'; ctx.fillRect(px + (h % 10), py + ((h >> 3) % 10), 4, 3);
        ctx.fillStyle = '#d4e6f5'; ctx.fillRect(px, py, 16, 2);
      } else if (ch === 'b') {
        ctx.fillStyle = '#2e6794'; ctx.fillRect(px, py, 16, 16);
        ctx.fillStyle = '#784f33'; ctx.fillRect(px, py + 1, 16, 14);
        ctx.fillStyle = '#966745'; ctx.fillRect(px + 1, py + 2, 14, 3); ctx.fillRect(px + 1, py + 7, 14, 3); ctx.fillRect(px + 1, py + 11, 14, 3);
      } else if (ch === 'a') {
        ctx.fillStyle = '#7596b3'; ctx.fillRect(px, py, 16, 16);
        ctx.fillStyle = '#8fb4d4'; ctx.fillRect(px + 1, py + 1, 14, 14);
        if (h % 6 === 0) { ctx.fillStyle = '#c7eeff'; ctx.fillRect(px + 4, py + 5, 6, 1); }
      } else {
        ctx.fillStyle = '#dceaf5'; ctx.fillRect(px, py, 16, 16);
        ctx.fillStyle = '#c4daed'; ctx.fillRect(px + (h % 11), py + ((h >> 2) % 11), 4, 2);
      }
    } else {
      if (ch === 'V') {
        ctx.fillStyle = '#261b21'; ctx.fillRect(px, py, 16, 16);
        ctx.fillStyle = '#3d2c36'; ctx.fillRect(px + 1, py + 1, 14, 8);
        ctx.fillStyle = '#170f14'; ctx.fillRect(px, py + 12, 16, 4);
      } else if (ch === 'L') {
        ctx.fillStyle = '#d43511'; ctx.fillRect(px, py, 16, 16);
        ctx.fillStyle = '#ff6d24'; ctx.fillRect(px + (h % 6), py + 3, 8, 4);
        ctx.fillStyle = '#ffd152'; ctx.fillRect(px + ((h >> 2) % 8), py + 9, 5, 2);
      } else if (ch === 'p') {
        ctx.fillStyle = '#695c66'; ctx.fillRect(px, py, 16, 16);
        ctx.fillStyle = '#7e707c'; ctx.fillRect(px + 1, py + 1, 6, 6); ctx.fillRect(px + 9, py + 9, 6, 6);
        ctx.fillStyle = '#423842'; ctx.fillRect(px, py + 7, 16, 1); ctx.fillRect(px + 7, py, 1, 16);
      } else if (ch === 'd') {
        ctx.fillStyle = '#594640'; ctx.fillRect(px, py, 16, 16);
        ctx.fillStyle = '#705951'; ctx.fillRect(px + (h % 9), py + ((h >> 3) % 9), 5, 3);
      } else if (ch === 'b') {
        ctx.fillStyle = '#d43511'; ctx.fillRect(px, py, 16, 16);
        ctx.fillStyle = '#6b5f65'; ctx.fillRect(px, py + 1, 16, 14);
        ctx.fillStyle = '#877980'; ctx.fillRect(px + 2, py + 2, 12, 12);
        ctx.fillStyle = '#382f34'; ctx.fillRect(px, py + 1, 16, 2); ctx.fillRect(px, py + 13, 16, 2);
      } else if (ch === 'a') {
        ctx.fillStyle = '#423040'; ctx.fillRect(px, py, 16, 16);
        ctx.fillStyle = '#543d52'; ctx.fillRect(px + 1, py + 1, 14, 14);
        if (h % 6 === 0) { ctx.fillStyle = '#9333ea'; ctx.fillRect(px + 6, py + 6, 3, 2); }
      } else if (ch === 'c') {
        ctx.fillStyle = '#5e4e54'; ctx.fillRect(px, py, 16, 16);
        ctx.fillStyle = '#3d3136'; ctx.fillRect(px + 3, py + 7, 9, 1);
      } else {
        ctx.fillStyle = '#4c3e43'; ctx.fillRect(px, py, 16, 16);
        ctx.fillStyle = '#3b2f34'; ctx.fillRect(px + (h % 11), py + ((h >> 2) % 11), 4, 2);
        if (h % 11 === 0) { ctx.fillStyle = '#ff6d24'; ctx.fillRect(px + 4, py + 10, 2, 1); }
      }
    }
  }

  drawTerrain(ctx, view, tick = 0) {
    const minCx = Math.max(0, Math.floor(view.left / REALM_CHUNK_SIZE));
    const maxCx = Math.min(Math.ceil(this.cols / REALM_CHUNK_TILES) - 1, Math.floor(view.right / REALM_CHUNK_SIZE));
    const minCy = Math.max(0, Math.floor(view.top / REALM_CHUNK_SIZE));
    const maxCy = Math.min(Math.ceil(this.rows / REALM_CHUNK_TILES) - 1, Math.floor(view.bottom / REALM_CHUNK_SIZE));
    for (let cy = minCy; cy <= maxCy; cy++) {
      for (let cx = minCx; cx <= maxCx; cx++) {
        ctx.drawImage(this.getChunk(cx, cy), cx * REALM_CHUNK_SIZE, cy * REALM_CHUNK_SIZE);
      }
    }
    if (this.realmId === 'ashenveil') {
      const glow = 0.14 + Math.sin(tick * 0.08) * 0.08;
      ctx.save();
      ctx.fillStyle = `rgba(255, 196, 82, ${glow})`;
      const r0 = Math.max(0, Math.floor(view.top / 16)), r1 = Math.min(this.rows - 1, Math.ceil(view.bottom / 16));
      const c0 = Math.max(0, Math.floor(view.left / 16)), c1 = Math.min(this.cols - 1, Math.ceil(view.right / 16));
      for (let r = r0; r <= r1; r++) {
        for (let c = c0; c <= c1; c++) {
          if (this.grid[r][c] === 'L' && (r + c) % 2 === 0) {
            ctx.fillRect(c * 16 + 3, r * 16 + 5 + Math.round(Math.sin(tick * 0.06 + c) * 2), 10, 3);
          }
        }
      }
      ctx.restore();
    }
  }

  getVisibleObjects(view) {
    return this.objects.filter(o =>
      o.x + (o.w || 36) >= view.left - 48 && o.x - 48 <= view.right + 48 &&
      o.y + 24 >= view.top - 72 && o.y - (o.h || 64) <= view.bottom + 48
    );
  }

  // Pseudo-3D Pixel Art Building helper: pitched roof with eaves, front + shaded side wall, foundation, door, glowing windows & shadow
  drawPseudo3DBuilding(ctx, x, bottomY, w, h, opts) {
    const roofH = opts.roofH || 20;
    const wallH = h + 8;
    const topY = bottomY - wallH - roofH + 6;
    const sideW = Math.max(8, Math.round(w * 0.22));
    const frontW = w - sideW;

    // Ground drop shadow
    ctx.fillStyle = 'rgba(12, 16, 26, 0.36)';
    ctx.fillRect(x + 4, bottomY - 4, w + 4, 7);

    // Stone foundation plinth
    ctx.fillStyle = opts.baseCol || '#5c6066';
    ctx.fillRect(x, bottomY - 6, w, 6);

    // Front facade + darker pseudo-3D right side wall
    ctx.fillStyle = opts.wallFront;
    ctx.fillRect(x, bottomY - wallH, frontW, wallH - 5);
    ctx.fillStyle = opts.wallSide;
    ctx.fillRect(x + frontW, bottomY - wallH, sideW, wallH - 5);

    // Timber framing / pilasters
    ctx.fillStyle = opts.trimCol || '#3d2a1e';
    ctx.fillRect(x, bottomY - wallH, 2, wallH);
    ctx.fillRect(x + frontW - 1, bottomY - wallH, 2, wallH);
    ctx.fillRect(x + w - 2, bottomY - wallH, 2, wallH);
    ctx.fillRect(x, bottomY - Math.round(wallH * 0.55), frontW, 2);

    // Arched/framed door
    const dw = 10, dh = 13;
    const dx = x + Math.floor(frontW * 0.5) - 5;
    ctx.fillStyle = '#241812'; ctx.fillRect(dx - 1, bottomY - dh - 1, dw + 2, dh + 1);
    ctx.fillStyle = opts.doorCol || '#63412b'; ctx.fillRect(dx, bottomY - dh, dw, dh);
    ctx.fillStyle = '#e6c26e'; ctx.fillRect(dx + dw - 3, bottomY - 6, 2, 2);

    // Recessed glowing windows with cross-pane muntins
    ctx.fillStyle = '#2b2320';
    ctx.fillRect(x + 5, bottomY - wallH + 6, 8, 8);
    if (frontW >= 44) ctx.fillRect(x + frontW - 13, bottomY - wallH + 6, 8, 8);
    ctx.fillStyle = opts.winCol || '#ffd978';
    ctx.fillRect(x + 6, bottomY - wallH + 7, 6, 6);
    ctx.fillStyle = '#2b2320';
    ctx.fillRect(x + 8, bottomY - wallH + 7, 1, 6); ctx.fillRect(x + 6, bottomY - wallH + 9, 6, 1);
    if (frontW >= 44) {
      ctx.fillStyle = opts.winCol || '#ffd978';
      ctx.fillRect(x + frontW - 12, bottomY - wallH + 7, 6, 6);
      ctx.fillStyle = '#2b2320';
      ctx.fillRect(x + frontW - 10, bottomY - wallH + 7, 1, 6); ctx.fillRect(x + frontW - 12, bottomY - wallH + 9, 6, 1);
    }
    // Side window + hanging porch lantern beside door
    ctx.fillStyle = opts.winCol || '#e8b954';
    ctx.fillRect(x + frontW + 3, bottomY - wallH + 8, Math.min(5, sideW - 5), 6);
    ctx.fillStyle = '#ffe58f';
    ctx.fillRect(dx + dw + 2, bottomY - dh + 2, 3, 4);

    // Optional stone chimney with gentle pixel smoke
    if (opts.chimney) {
      const cx = x + frontW - 9;
      ctx.fillStyle = '#4e5259'; ctx.fillRect(cx, topY - 4, 6, 12);
      ctx.fillStyle = '#717780'; ctx.fillRect(cx + 1, topY - 3, 3, 10);
      const sm = Math.floor((opts.tick || 0) * 0.12) % 8;
      ctx.fillStyle = 'rgba(225,232,240,0.45)';
      ctx.fillRect(cx + 1 + (sm > 4 ? 1 : 0), topY - 7 - sm, 3, 2);
    }

    // Optional wooden pixel signboard (INN / SHOP / PUB)
    if (opts.sign) {
      ctx.fillStyle = '#3b2518'; ctx.fillRect(x + 4, bottomY - 12, 16, 7);
      ctx.fillStyle = '#f2d388'; ctx.fillRect(x + 5, bottomY - 11, 14, 5);
      ctx.fillStyle = '#3b2518'; ctx.fillRect(x + 7, bottomY - 9, 10, 1);
    }

    // Pitched pseudo-3D roof (front lit slope + side shaded slope + ridge + snow/eaves)
    ctx.fillStyle = opts.roofDark;
    ctx.beginPath();
    ctx.moveTo(x - 4, bottomY - wallH + 2);
    ctx.lineTo(x + Math.floor(frontW * 0.5), topY);
    ctx.lineTo(x + w + 3, bottomY - wallH + 2);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = opts.roofMain;
    ctx.beginPath();
    ctx.moveTo(x - 3, bottomY - wallH + 1);
    ctx.lineTo(x + Math.floor(frontW * 0.5), topY + 2);
    ctx.lineTo(x + frontW + 1, bottomY - wallH + 1);
    ctx.closePath();
    ctx.fill();

    // Roof highlight / snow cap / rune ridge
    ctx.fillStyle = opts.roofTop;
    ctx.fillRect(x + Math.floor(frontW * 0.25), topY + 2, Math.floor(w * 0.5), 4);
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.fillRect(x, bottomY - wallH, w, 3); // Under-eave cast shadow
  }

  drawObject(ctx, o, tick = 0) {
    ctx.save();
    if (o.kind.startsWith('aeth_')) {
      if (o.kind === 'aeth_cathedral') {
        this.drawPseudo3DBuilding(ctx, o.x, o.y, o.w, o.h + 12, { roofH: 28, wallFront: '#e6dbc6', wallSide: '#b8ac96', roofMain: '#476b8c', roofDark: '#2f4963', roofTop: '#7ea8cc', winCol: '#9be8ff', trimCol: '#696259' });
      } else if (o.kind === 'aeth_house' || o.kind === 'aeth_inn' || o.kind === 'aeth_shop' || o.kind === 'aeth_warehouse') {
        const rm = o.roof === 'blue' ? '#496e94' : o.roof === 'copper' ? '#4a8576' : '#b34b3c';
        const rd = o.roof === 'blue' ? '#324d6b' : o.roof === 'copper' ? '#325e53' : '#7d3025';
        const rt = o.roof === 'blue' ? '#7ea4cc' : o.roof === 'copper' ? '#76b8a7' : '#de7564';
        this.drawPseudo3DBuilding(ctx, o.x, o.y, o.w, o.h, {
          roofH: o.kind === 'aeth_inn' ? 22 : 18, wallFront: '#ebe0cc', wallSide: '#bfb29b',
          roofMain: rm, roofDark: rd, roofTop: rt,
          chimney: o.kind === 'aeth_inn' || o.kind === 'aeth_house',
          sign: o.kind === 'aeth_inn' || o.kind === 'aeth_shop', tick
        });
      } else if (o.kind === 'aeth_tower') {
        this.drawPseudo3DBuilding(ctx, o.x, o.y, o.w, o.h + 18, { roofH: 18, wallFront: '#c7c2b6', wallSide: '#948f84', roofMain: '#496e94', roofDark: '#2e4661', roofTop: '#85add6', trimCol: '#545049' });
      } else if (o.kind === 'aeth_stall') {
        const x = o.x, y = o.y - 20;
        ctx.fillStyle = '#6e4c32'; ctx.fillRect(x + 2, y + 10, 28, 10);
        ctx.fillStyle = o.roof === 'blue' ? '#3e73a3' : '#b84239'; ctx.fillRect(x, y, 32, 10);
        ctx.fillStyle = '#f5ead6'; ctx.fillRect(x + 4, y, 6, 10); ctx.fillRect(x + 18, y, 6, 10);
      } else if (o.kind === 'aeth_fountain') {
        const cx = o.x + 16, cy = o.y - 6;
        ctx.fillStyle = '#9e9788'; ctx.beginPath(); ctx.ellipse(cx, cy, 15, 8, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#56b4d3'; ctx.beginPath(); ctx.ellipse(cx, cy - 1, 12, 6, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#d6f6ff'; ctx.fillRect(cx - 2, cy - 12 - Math.round(Math.sin(tick * 0.2) * 2), 4, 11);
      } else if (o.kind === 'aeth_tree') {
        const x = Math.floor(o.x), y = Math.floor(o.y), big = o.variant === 0 ? 3 : 0;
        ctx.fillStyle = 'rgba(18,32,22,0.34)'; ctx.beginPath(); ctx.ellipse(x + 2, y, 12 + big, 4.5, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#5c3c24'; ctx.fillRect(x - 3, y - 13, 6, 13);
        ctx.fillStyle = '#255438'; ctx.beginPath(); ctx.arc(x, y - 20 - big, 13 + big, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#40824f'; ctx.beginPath(); ctx.arc(x - 2, y - 23 - big, 10 + big, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#74b86a'; ctx.beginPath(); ctx.arc(x - 4, y - 26 - big, 6 + big * 0.5, 0, Math.PI * 2); ctx.fill();
      } else if (o.kind === 'aeth_ruin') {
        const x = Math.floor(o.x), y = Math.floor(o.y);
        ctx.fillStyle = '#686e65'; ctx.fillRect(x - 6, y - 28, 12, 28);
        ctx.fillStyle = '#9ca396'; ctx.fillRect(x - 5, y - 27, 6, 26);
        ctx.fillStyle = '#568a52'; ctx.fillRect(x - 6, y - 28, 9, 4);
      } else if (o.kind === 'aeth_lamp') {
        const x = Math.floor(o.x), y = Math.floor(o.y);
        ctx.fillStyle = '#332f38'; ctx.fillRect(x - 1, y - 16, 2, 16);
        ctx.fillStyle = '#ffe082'; ctx.fillRect(x - 2, y - 19, 4, 4);
      } else if (o.kind === 'aeth_waterfall') {
        const x = Math.floor(o.x), y = Math.floor(o.y);
        const shift = Math.floor(tick * 0.4) % 6;
        ctx.fillStyle = '#3899c4'; ctx.fillRect(x - 8, y - 24, 24, 24);
        ctx.fillStyle = '#9be8ff';
        for (let i = 0; i < 4; i++) ctx.fillRect(x - 6 + i * 6, y - 24 + ((shift + i * 2) % 18), 2, 7);
        ctx.fillStyle = '#eafaff';
        ctx.fillRect(x - 9, y - 3, 26, 4); // foam splash
      }
    } else if (o.kind === 'prop_crates') {
      const x = Math.floor(o.x), y = Math.floor(o.y);
      ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(x - 6, y - 2, 16, 4);
      ctx.fillStyle = '#5c3d24'; ctx.fillRect(x - 6, y - 10, 8, 9);
      ctx.fillStyle = '#8a603b'; ctx.fillRect(x - 5, y - 9, 6, 7);
      ctx.fillStyle = '#4f3520'; ctx.fillRect(x + 3, y - 8, 6, 7); // barrel
      ctx.fillStyle = '#755032'; ctx.fillRect(x + 4, y - 7, 4, 5);
      if (o.snow) { ctx.fillStyle = '#eef7ff'; ctx.fillRect(x - 6, y - 10, 8, 2); ctx.fillRect(x + 3, y - 8, 6, 2); }
    } else if (o.kind === 'prop_cart') {
      const x = Math.floor(o.x), y = Math.floor(o.y);
      ctx.fillStyle = 'rgba(0,0,0,0.32)'; ctx.fillRect(x - 10, y - 2, 22, 4);
      ctx.fillStyle = '#6b472b'; ctx.fillRect(x - 10, y - 10, 18, 7);
      ctx.fillStyle = '#996a42'; ctx.fillRect(x - 9, y - 9, 16, 5);
      ctx.fillStyle = '#362315'; ctx.fillRect(x - 7, y - 4, 4, 4); ctx.fillRect(x + 2, y - 4, 4, 4);
    } else if (this.realmId === 'frostvale') {
      if (o.kind === 'snow_hall' || o.kind === 'snow_inn' || o.kind === 'snow_house' || o.kind === 'snow_shop' || o.kind === 'snow_cabin') {
        this.drawPseudo3DBuilding(ctx, o.x, o.y, o.w, o.h + (o.kind === 'snow_hall' ? 10 : 0), {
          roofH: o.kind === 'snow_hall' ? 24 : 18,
          wallFront: '#8c6d56', wallSide: '#634a38',
          roofMain: o.roof === 'pine' ? '#2c5452' : '#4a607a', roofDark: '#233447', roofTop: '#eef7ff',
          winCol: '#ffd573', baseCol: '#697c91',
          chimney: true, sign: o.kind === 'snow_inn' || o.kind === 'snow_shop', tick
        });
      } else if (o.kind === 'snow_tower') {
        this.drawPseudo3DBuilding(ctx, o.x, o.y, o.w, o.h + 18, { roofH: 18, wallFront: '#8fa4ba', wallSide: '#64778c', roofMain: '#3c526b', roofDark: '#26364a', roofTop: '#eef7ff', winCol: '#ffd573' });
      } else if (o.kind === 'snow_stall') {
        const x = o.x, y = o.y - 18;
        ctx.fillStyle = '#734d33'; ctx.fillRect(x + 2, y + 8, 28, 10);
        ctx.fillStyle = '#3d7da8'; ctx.fillRect(x, y, 32, 9);
        ctx.fillStyle = '#eef7ff'; ctx.fillRect(x, y, 32, 3);
      } else if (o.kind === 'brazier') {
        const x = o.x + 8, y = o.y - 6, fl = 1 + Math.sin(tick * 0.25) * 0.2;
        ctx.fillStyle = '#3a343d'; ctx.fillRect(x - 5, y - 4, 10, 8);
        ctx.fillStyle = '#ff7b29'; ctx.fillRect(x - 3, y - Math.round(9 * fl), 6, 6);
        ctx.fillStyle = '#ffe58f'; ctx.fillRect(x - 1, y - Math.round(8 * fl), 3, 4);
      } else if (o.kind === 'snow_pine') {
        const x = Math.floor(o.x), y = Math.floor(o.y);
        ctx.fillStyle = 'rgba(18,28,44,0.35)'; ctx.beginPath(); ctx.ellipse(x + 2, y, 10, 3.8, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#4d3527'; ctx.fillRect(x - 2, y - 9, 4, 9);
        ctx.fillStyle = '#1c4740'; ctx.fillRect(x - 10, y - 16, 20, 9); ctx.fillRect(x - 7, y - 24, 14, 9); ctx.fillRect(x - 4, y - 31, 8, 8);
        ctx.fillStyle = '#eaf5ff'; ctx.fillRect(x - 9, y - 16, 18, 3); ctx.fillRect(x - 6, y - 24, 12, 3); ctx.fillRect(x - 3, y - 31, 6, 3);
      } else if (o.kind === 'ice_pillar') {
        const x = Math.floor(o.x), y = Math.floor(o.y);
        ctx.fillStyle = '#4eaee0'; ctx.fillRect(x - 6, y - 30, 12, 30);
        ctx.fillStyle = '#a8e8ff'; ctx.fillRect(x - 4, y - 28, 5, 26);
        ctx.fillStyle = '#ffffff'; ctx.fillRect(x - 3, y - 26, 2, 11);
      } else if (o.kind === 'snow_lamp') {
        const x = Math.floor(o.x), y = Math.floor(o.y);
        ctx.fillStyle = '#2d2933'; ctx.fillRect(x - 1, y - 16, 2, 16);
        ctx.fillStyle = '#ffd778'; ctx.fillRect(x - 2, y - 19, 4, 4);
      }
    } else {
      if (o.kind === 'ash_citadel' || o.kind === 'ash_house' || o.kind === 'ash_tower') {
        this.drawPseudo3DBuilding(ctx, o.x, o.y, o.w, o.h + (o.kind === 'ash_tower' ? 18 : o.kind === 'ash_citadel' ? 12 : 0), {
          roofH: o.kind === 'ash_citadel' ? 24 : 16,
          wallFront: '#5c4b57', wallSide: '#3a2d36',
          roofMain: '#382938', roofDark: '#211724', roofTop: '#9333ea',
          winCol: '#ff7043', trimCol: '#241a21', baseCol: '#382f36'
        });
      } else if (o.kind === 'ash_stall') {
        const x = o.x, y = o.y - 18;
        ctx.fillStyle = '#52424a'; ctx.fillRect(x + 2, y + 8, 28, 10);
        ctx.fillStyle = '#a83244'; ctx.fillRect(x, y, 32, 9);
        ctx.fillStyle = '#ffd87a'; ctx.fillRect(x, y, 32, 2);
      } else if (o.kind === 'lava_brazier') {
        const x = o.x + 8, y = o.y - 6, fl = 1 + Math.sin(tick * 0.25) * 0.2;
        ctx.fillStyle = '#2b2229'; ctx.fillRect(x - 5, y - 4, 10, 8);
        ctx.fillStyle = '#ff5722'; ctx.fillRect(x - 3, y - Math.round(10 * fl), 6, 7);
        ctx.fillStyle = '#ffe58f'; ctx.fillRect(x - 1, y - Math.round(8 * fl), 3, 4);
      } else if (o.kind === 'dead_tree') {
        const x = Math.floor(o.x), y = Math.floor(o.y);
        ctx.fillStyle = '#2b2120'; ctx.fillRect(x - 2, y - 18, 4, 18);
        ctx.fillRect(x - 9, y - 20, 7, 2); ctx.fillRect(x + 2, y - 22, 8, 2);
        ctx.fillRect(x - 11, y - 25, 2, 5); ctx.fillRect(x + 9, y - 27, 2, 5);
      } else if (o.kind === 'arcane_crystal') {
        const x = Math.floor(o.x), y = Math.floor(o.y);
        ctx.fillStyle = '#6d28d9'; ctx.fillRect(x - 5, y - 20, 10, 20);
        ctx.fillStyle = '#c084fc'; ctx.fillRect(x - 3, y - 24, 6, 22);
        ctx.fillStyle = '#ffffff'; ctx.fillRect(x - 1, y - 20, 2, 10);
      } else if (o.kind === 'ash_lamp') {
        const x = Math.floor(o.x), y = Math.floor(o.y);
        ctx.fillStyle = '#261e26'; ctx.fillRect(x - 1, y - 16, 2, 16);
        ctx.fillStyle = '#ff6b3d'; ctx.fillRect(x - 2, y - 19, 4, 4);
      }
    }
    ctx.restore();
  }
}

// === GRAND INTER-REALM PORTAL & BOSS ARENA SEAL ===
function drawRealmPortal(ctx, p, player, tick) {
  const dist = Math.hypot(player.x - p.x, player.y - p.y);
  const near = dist < 46;
  const col = p.targetMap === 'frostvale' ? '#7ee8ff' : p.targetMap === 'ashenveil' ? '#ff6b3d' : '#6ef29e';
  const core = p.targetMap === 'frostvale' ? '#d8f8ff' : p.targetMap === 'ashenveil' ? '#ffd166' : '#d6ffe6';
  const pulse = 0.75 + Math.sin(tick * 0.12) * 0.25;
  ctx.save();
  ctx.fillStyle = 'rgba(10, 8, 18, 0.5)';
  ctx.beginPath(); ctx.ellipse(p.x, p.y + 4, 19, 6.5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = col;
  ctx.globalAlpha = near ? 0.92 : 0.48;
  ctx.lineWidth = near ? 2.2 : 1.2;
  ctx.beginPath(); ctx.ellipse(p.x, p.y + 2, 18 + (near ? Math.sin(tick * 0.2) * 2 : 0), 6.5, 0, 0, Math.PI * 2); ctx.stroke();

  ctx.globalAlpha = 1;
  ctx.fillStyle = '#2d2838';
  ctx.fillRect(Math.floor(p.x - 17), Math.floor(p.y - 36), 6, 38);
  ctx.fillRect(Math.floor(p.x + 11), Math.floor(p.y - 36), 6, 38);
  ctx.fillRect(Math.floor(p.x - 19), Math.floor(p.y - 40), 38, 7);
  ctx.fillStyle = '#5d556e';
  ctx.fillRect(Math.floor(p.x - 16), Math.floor(p.y - 35), 4, 36);
  ctx.fillRect(Math.floor(p.x + 12), Math.floor(p.y - 35), 4, 36);
  ctx.fillRect(Math.floor(p.x - 17), Math.floor(p.y - 39), 34, 4);
  ctx.fillStyle = col;
  ctx.fillRect(Math.floor(p.x - 2), Math.floor(p.y - 39), 4, 4);

  ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = col;
  ctx.globalAlpha = (near ? 0.68 : 0.42) * pulse;
  ctx.beginPath(); ctx.ellipse(p.x, p.y - 17, 11, 16, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = core;
  ctx.globalAlpha = (near ? 0.88 : 0.56) * pulse;
  ctx.beginPath(); ctx.ellipse(p.x, p.y - 17, 5.5 + Math.sin(tick * 0.16) * 1.5, 10, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawBossArenaSeal(ctx, arena, realmId, tick) {
  if (!arena) return;
  const col = realmId === 'frostvale' ? '#7ee8ff' : realmId === 'ashenveil' ? '#ff5722' : '#ff9d2e';
  const r = arena.radius || 86;
  ctx.save();
  ctx.strokeStyle = col;
  ctx.lineWidth = 2.2;
  ctx.globalAlpha = 0.65 + Math.sin(tick * 0.14) * 0.25;
  ctx.setLineDash([6, 4]);
  ctx.lineDashOffset = -tick * 0.5;
  ctx.beginPath(); ctx.arc(arena.x, arena.y, r, 0, Math.PI * 2); ctx.stroke();
  ctx.setLineDash([]);
  ctx.globalAlpha = 0.22;
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(arena.x, arena.y, r - 2, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
}
