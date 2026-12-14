// Native pixel frames, shaded from the upper left.
const PIXEL_INK = '#211d2c';
const PIXEL_RAMPS = {
  ink: ['#30283c', '#51415b', '#796482'],
  slate: ['#293f52', '#426579', '#7395a0'],
  blue: ['#25385d', '#406486', '#79b3c2'],
  violet: ['#44315e', '#725384', '#b18bb2'],
  jade: ['#284a46', '#477669', '#88b18a'],
  moss: ['#3c5037', '#668451', '#a4bb6e'],
  amber: ['#674833', '#a97148', '#e5bb73'],
  cream: ['#96765f', '#cca585', '#f7dca7'],
  silver: ['#63798a', '#9bacb6', '#e0ede2'],
  snow: ['#80768f', '#aca5bb', '#f0e2df'],
  rose: ['#683649', '#a35666', '#e78b83'],
  ember: ['#723d37', '#a95645', '#e3855a'],
  bronze: ['#463137', '#704b49', '#aa785f'],
  auburn: ['#562e33', '#984b42', '#d28360']
};

function makePixelCanvas(width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  canvas.getContext('2d').imageSmoothingEnabled = false;
  return canvas;
}

// Each walking sheet uses eight columns for front, left, back, and right.
const DIRECTIONAL_SHEET_ROWS = { down: 0, left: 1, up: 2, right: 3 };
const FACING_AXES = {
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  up: { x: 0, y: -1 },
  right: { x: 1, y: 0 }
};

function getFacingAxis(direction) {
  return Object.hasOwn(FACING_AXES, direction) ? FACING_AXES[direction] : FACING_AXES.down;
}

function loadDirectionalSheet(path, mirrorRight = false, opts = {}) {
  const atlas = new Image();
  const frames = new Map();
  const width = opts.width || 64;
  const height = opts.height || 96;
  const columns = opts.columns || 8;
  const rows = opts.rows || 4;
  const rowMap = opts.rowMap || DIRECTIONAL_SHEET_ROWS;
  const mirrorDir = opts.mirrorDir || 'right';
  atlas.src = path;
  return (direction, column) => {
    if (atlas.naturalWidth !== width * columns || atlas.naturalHeight !== height * rows) return null;
    const row = Object.hasOwn(rowMap, direction) ? rowMap[direction] : 0;
    const id = `${direction}_${column}`;
    if (!frames.has(id)) {
      const frame = makePixelCanvas(width, height);
      const ctx = frame.getContext('2d');
      if (mirrorRight && direction === mirrorDir) {
        ctx.translate(width, 0);
        ctx.scale(-1, 1);
      }
      ctx.drawImage(atlas, column * width, row * height, width, height, 0, 0, width, height);
      frames.set(id, frame);
    }
    return frames.get(id);
  };
}

function pixelRect(ctx, color, x, y, width, height) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, width, height);
}

// Snap polygon spans to the native grid so all outline pixels stay opaque.
const PIXEL_SHAPE_SPANS = new Map();

function pixelShape(ctx, color, points) {
  const key = points.join(',');
  let spans = PIXEL_SHAPE_SPANS.get(key);
  if (!spans) {
    spans = [];
    const ys = points.filter((_, index) => index % 2);
    const minY = Math.floor(Math.min(...ys));
    const maxY = Math.ceil(Math.max(...ys));
    for (let y = minY; y < maxY; y++) {
      const crossings = [];
      for (let i = 0, j = points.length - 2; i < points.length; j = i, i += 2) {
        const ay = points[j + 1];
        const by = points[i + 1];
        const row = y + 0.5;
        if ((ay > row) === (by > row)) continue;
        crossings.push(points[j] + (row - ay) * (points[i] - points[j]) / (by - ay));
      }
      crossings.sort((a, b) => a - b);
      for (let i = 0; i < crossings.length; i += 2) {
        const left = Math.round(crossings[i]);
        spans.push([left, y, Math.round(crossings[i + 1]) - left]);
      }
    }
    PIXEL_SHAPE_SPANS.set(key, spans);
  }
  ctx.fillStyle = color;
  for (const [left, y, width] of spans) ctx.fillRect(left, y, width, 1);
}

const CREATURE_SLIMES = {
  slime_hydro: 'blue', slime_cryo: 'silver', mob_slime_pyro: 'ember', mob_slime_electro: 'violet'
};
const CREATURE_PIXELS = new Set([
  ...Object.keys(CREATURE_SLIMES), 'dummy_target', 'mob_hilichurl', 'mob_abyss_mage',
  'boss_ruin_guard', 'boss_geovishap', 'boo_tao', 'salon_crab', 'salon_octopus',
  'salon_seahorse', 'singer_of_waters'
]);

function buildCreaturePixelCanvas(key) {
  const monster = makePixelCanvas(24, 24);
  const ctx = monster.getContext('2d');
  const slime = CREATURE_SLIMES[key];
  if (slime) {
    const colors = PIXEL_RAMPS[slime];
    pixelShape(ctx, PIXEL_INK, [1,19, 2,14, 7,9, 11,7, 16,8, 21,12, 23,17, 21,22, 17,23, 6,23]);
    pixelShape(ctx, colors[0], [2,19, 3,14, 8,10, 11,8, 16,9, 20,12, 22,17, 20,21, 17,22, 6,22]);
    pixelShape(ctx, colors[1], [3,17, 5,13, 10,9, 15,9, 20,13, 21,17, 17,20, 7,21]);
    pixelShape(ctx, colors[2], [5,14, 8,11, 14,10, 17,12, 12,13, 8,16]);
    pixelRect(ctx, PIXEL_INK, 10, 16, 2, 3);
    pixelRect(ctx, PIXEL_INK, 16, 15, 2, 3);
    pixelRect(ctx, '#f7e6b9', 10, 16, 1, 1);
    pixelRect(ctx, '#f7e6b9', 16, 15, 1, 1);
    return monster;
  }

  if (key === 'boss_ruin_guard' || key === 'boss_geovishap') {
    const automaton = key === 'boss_ruin_guard';
    const rock = PIXEL_RAMPS[automaton ? 'bronze' : 'slate'];
    const mineral = PIXEL_RAMPS[automaton ? 'amber' : 'jade'];
    pixelShape(ctx, PIXEL_INK, [0,14, 3,8, 6,8, 8,4, 16,4, 19,8, 23,12, 24,18, 21,21, 17,21, 16,24, 11,24, 10,20, 8,24, 3,24, 2,20, 0,19]);
    pixelShape(ctx, rock[0], [1,15, 4,9, 7,9, 9,5, 15,5, 18,9, 22,13, 23,18, 21,20, 17,20, 15,23, 12,23, 10,19, 7,23, 4,23, 3,19, 1,18]);
    pixelShape(ctx, rock[1], [2,15, 4,10, 9,10, 10,15, 7,18, 4,19]);
    pixelShape(ctx, rock[1], [15,10, 19,10, 22,14, 22,18, 18,18, 16,16]);
    pixelShape(ctx, rock[2], [7,9, 9,6, 14,6, 18,10, 17,13, 8,13]);
    pixelRect(ctx, mineral[1], 9, 14, 7, 4);
    pixelRect(ctx, mineral[2], 11, 14, 3, 2);
    if (automaton) {
      pixelRect(ctx, PIXEL_INK, 10, 8, 6, 2);
      pixelRect(ctx, mineral[2], 12, 8, 2, 2);
    } else {
      pixelShape(ctx, mineral[1], [4,11, 5,3, 8,0, 11,6, 9,11]);
      pixelShape(ctx, mineral[2], [5,8, 5,4, 8,1, 8,6, 7,9]);
      pixelShape(ctx, mineral[1], [16,10, 19,3, 22,6, 21,12]);
      pixelRect(ctx, '#f7dca7', 11, 10, 2, 1);
    }
    return monster;
  }

  if (key === 'dummy_target') {
    pixelRect(ctx, PIXEL_INK, 10, 5, 4, 19);
    pixelRect(ctx, PIXEL_RAMPS.amber[0], 11, 5, 2, 18);
    pixelShape(ctx, PIXEL_INK, [2,8, 7,5, 15,5, 21,8, 21,14, 17,17, 7,17, 2,14]);
    pixelShape(ctx, '#cc9b67', [3,9, 7,6, 15,6, 20,9, 20,13, 16,16, 7,16, 3,13]);
    pixelShape(ctx, '#864b50', [7,9, 14,7, 17,10, 16,14, 9,15, 7,13]);
    pixelRect(ctx, '#f3d7a8', 11, 10, 3, 3);
    return monster;
  }

  if (key === 'boo_tao') {
    pixelShape(ctx, '#5c2630', [0,14, 4,12, 4,8, 7,4, 11,3, 15,1, 16,5, 20,8, 20,12, 24,14, 21,17, 16,18, 13,20, 13,23, 9,23, 6,20, 5,17, 2,17]);
    pixelShape(ctx, '#eb7853', [1,14, 5,13, 5,8, 7,5, 11,4, 14,3, 15,6, 19,8, 19,13, 22,14, 20,16, 16,17, 11,20, 11,22, 9,21, 7,18, 6,16, 3,16]);
    pixelShape(ctx, '#fdd6a7', [3,14, 6,13, 6,8, 8,6, 12,5, 15,5, 18,9, 18,13, 20,14, 17,16, 12,17, 10,20, 8,18, 7,15, 4,15]);
    pixelShape(ctx, '#fff2d8', [7,9, 9,6, 14,5, 17,8, 17,12, 14,15, 8,14]);
    pixelRect(ctx, '#602b37', 9, 10, 2, 3);
    pixelRect(ctx, '#602b37', 14, 9, 2, 3);
    pixelRect(ctx, '#d65549', 12, 13, 2, 1);
    return monster;
  }

  const spirit = key === 'singer_of_waters' || key.startsWith('salon_');
  const cloak = PIXEL_RAMPS[key === 'mob_hilichurl' ? 'moss' : key === 'mob_abyss_mage' ? 'violet' : 'blue'];
  const accent = PIXEL_RAMPS[key === 'mob_hilichurl' ? 'cream' : 'silver'];
  pixelShape(ctx, PIXEL_INK, [3,17, 5,10, 4,6, 8,5, 12,2, 17,4, 21,7, 19,11, 22,19, 19,22, 6,22]);
  pixelShape(ctx, cloak[0], [4,17, 6,10, 6,6, 9,6, 12,3, 16,5, 20,7, 18,11, 21,19, 18,21, 6,21]);
  pixelShape(ctx, cloak[1], [5,17, 7,11, 11,9, 15,12, 17,20, 7,21]);
  pixelShape(ctx, accent[1], [6,7, 11,5, 15,5, 18,7, 16,11, 12,13, 8,11]);
  pixelRect(ctx, accent[2], 8, 7, 5, 1);
  pixelRect(ctx, PIXEL_INK, 9, 9, 2, 2);
  pixelRect(ctx, PIXEL_INK, 14, 8, 2, 2);
  if (spirit) {
    pixelRect(ctx, cloak[2], 7, 17, 8, 1);
    if (key === 'salon_crab') {
      pixelRect(ctx, accent[1], 1, 13, 4, 4);
      pixelRect(ctx, accent[1], 20, 13, 4, 4);
    } else if (key === 'salon_octopus') {
      for (const x of [5, 9, 14, 18]) pixelRect(ctx, cloak[1], x, 20, 2, 3);
    } else if (key === 'salon_seahorse') {
      pixelRect(ctx, accent[0], 7, 11, 11, 3);
      pixelRect(ctx, accent[2], 7, 11, 8, 1);
    } else {
      pixelRect(ctx, accent[2], 10, 2, 5, 1);
    }
  } else {
    pixelRect(ctx, PIXEL_INK, 7, 21, 4, 3);
    pixelRect(ctx, PIXEL_INK, 14, 21, 4, 3);
    pixelRect(ctx, accent[2], 10, 15, 4, 1);
  }
  return monster;
}

const HUD_PIXEL_MASKS = {
  hud_wish: [
    '.....W.....', '.....W.....', '....WWW....', '....WGW....', '..WWGGGWW..',
    'WWWGGLGGWWW', '..WWGGGWW..', '....WGW....', '....WWW....', '.....W.....', '.....W.....'
  ],
  hud_coop: [
    '...TTTTT...', '..T..L..T..', '.T..L.L..T.', 'T...L.L...T', 'T.TTTTTTT.T',
    'T..L...L..T', 'T..L...L..T', 'T.TTTTTTT.T', '.T..L.L..T.', '..T..L..T..', '...TTTTT...'
  ],
  hud_party: [
    '...........', '..TT..GG...', '.TLLTGWWG..', '.TLLTGWWG..', '..TT..GG...',
    '.TTTT.GGG..', '.TLTTGGGGG.', 'TLLTTGWWGGG','TTTTTGGGGGG','TTTTTGGGGGG','...........'
  ],
  hud_guide: [
    '...........', '.GGG...GGG.', '.GWWG.GWWG.', '.GWLGGLWG.', '.GWWGLGWWG.',
    '.GWLGLLWWG.', '.GWWGLLWWG.', '.GWLGLLWWG.', '.GGGGGGGGG.', '..GG...GG..', '...........'
  ],
  hud_profile: [
    '...........', '....TTT....', '...TLLLT...', '...TLLLT...', '...TLLLT...',
    '....TTT....', '...TTTTT...', '..TTLLTTT..', '..TTLLTTT..', '..TTTTTTT..', '...........'
  ],
  hud_fullscreen: [
    '...........', '.LLLL.LLLL.', '.LT.....TL.', '.L.......L.', '.L.......L.',
    '...........', '.L.......L.', '.L.......L.', '.LT.....TL.', '.LLLL.LLLL.', '...........'
  ],
  art_flower: [
    '...........', '...PP.PP...', '..PRPRPRP..', '..PPPRPPP..', '...PGGGP...', '..PRGGRRP..',
    '..PPRPRPP..', '...PP.PP...', '.....T.T...', '.....TT....', '.....T.....'
  ],
  art_plume: [
    '.........LL', '.......LLT.', '......LTTT.', '.....LTTTL.', '....LTTLL..', '...LTTLL...',
    '..LTTLL....', '..TTLL.....', '..GL.......', '.G.........', 'G..........'
  ],
  art_sands: [
    '...........', '..GGGGGGG..', '..GLLLLLG..', '...LWWWL...', '....LGL....', '.....G.....',
    '....LGL....', '...LGGGL...', '..LGGGGGL..', '..GGGGGGG..', '...........'
  ],
  art_goblet: [
    '...........', '..GGGGGGG..', '.GLWWWWLG..', '.GLWWWGLG..', '..GWWGLG...', '...GGGG....',
    '....GG.....', '....GG.....', '...GGGG....', '..GGGGGG...', '...........'
  ],
  art_circlet: [
    '...........', 'G....P....G', 'GG..PGP..GG', 'GWG..G..GWG', '.GWG.G.GWG.',
    '.GWWGGGWWG.', '..GWWGWWG..', '..GGGWGGG..', '..GGGGGGG..', '...........', '...........'
  ]
};

function buildHudPixelCanvas(key) {
  return compilePixelGrid(HUD_PIXEL_MASKS[key], {
    W: '#f9e4ba', G: '#d7a965', L: '#eff7ec', T: '#79b9b2', P: '#883f59', R: '#e78b83'
  });
}

function drawPixelLandscape(canvas, colors, hillShift = 0) {
  const ctx = canvas.getContext('2d');
  const { width, height } = canvas;
  const horizon = Math.floor(height * 0.73);
  const ground = Math.floor(height * 0.86);
  const cloud = colors.cloud;
  for (let band = 0; band < 4; band++) {
    const y = Math.floor(band * horizon / 4);
    pixelRect(ctx, colors.sky[band], 0, y, width, height - y);
  }
  for (let i = 0; i < 38; i++) {
    const x = (i * 37 + 23) % width;
    const y = (i * i * 11 + (i % 7) * 3) % (horizon - 5) + 2;
    pixelRect(ctx, i % 5 === 0 ? colors.light : cloud, x, y, i % 9 === 0 ? 2 : 1, 1);
  }
  const moonX = Math.floor(width * 0.72);
  const moonY = Math.floor(height * 0.23);
  pixelShape(ctx, colors.light, [
    moonX, moonY - 8, moonX - 6, moonY - 8, moonX - 9, moonY - 4, moonX - 9, moonY + 4,
    moonX - 5, moonY + 8, moonX + 3, moonY + 8, moonX + 7, moonY + 4, moonX + 8, moonY,
    moonX + 4, moonY + 4, moonX, moonY + 4, moonX - 4, moonY + 1, moonX - 4, moonY - 3
  ]);
  for (const [x, y, w] of [[10, 22, 23], [38, 34, 28], [116, 38, 31], [155, 18, 17]]) {
    pixelRect(ctx, cloud, x, y, w, 1);
    pixelRect(ctx, cloud, x + 7, y - 1, w - 14, 1);
  }
  for (let x = 0; x < width; x += 3) {
    const peak = Math.floor((Math.sin((x + hillShift) * 0.11) * 5 + Math.sin(x * 0.042) * 9) / 2) * 2;
    const ridge = horizon - 8 + peak;
    pixelRect(ctx, colors.far, x, ridge, 3, height - ridge);
    if (x % 4 === 0) pixelRect(ctx, cloud, x, ridge + 4, 1, 2);
  }
  for (const [fx, size] of [[0.08, 17], [0.19, 24], [0.77, 23], [0.91, 17]]) {
    const x = Math.floor(width * fx);
    const y = ground - size;
    pixelRect(ctx, colors.near, x, y + 6, 9, size);
    pixelShape(ctx, colors.near, [x-2,y+6, x+4,y-3, x+11,y+6]);
    pixelRect(ctx, cloud, x + 2, y + 7, 1, 5);
    pixelRect(ctx, colors.light, x + 5, y + 11, 1, 2);
    pixelRect(ctx, colors.near, x + 9, ground - 10, 14, 10);
    for (let block = x + 9; block < x + 22; block += 4) pixelRect(ctx, colors.near, block, ground - 11, 2, 2);
  }
  pixelRect(ctx, colors.water, 0, ground, width, height - ground);
  for (let i = 0; i < 23; i++) {
    const x = (i * 43 + 11) % width;
    const y = ground + (i * 7 % 13) + 1;
    pixelRect(ctx, i % 4 === 0 ? cloud : colors.far, x, y, 3 + i % 6, 1);
  }
  pixelRect(ctx, colors.near, 0, height - 2, width, 2);
}

const TITLE_PIXEL_COLORS = {
  sky: ['#21243e', '#2e3756', '#3e526a', '#55717a'],
  cloud: '#6e8590', light: '#f7dca7', far: '#3a4c62', near: '#1b2d3a', water: '#293f52'
};
