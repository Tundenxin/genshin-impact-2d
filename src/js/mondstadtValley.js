const MONDSTADT_VALLEY_ROW = 55;
const MONDSTADT_VALLEY_HEIGHT = 87;

const MONDSTADT_VALLEY_PINES = [
  [3,56],[7,57],[12,55],[15,57],[19,56],[24,58],[33,56],[38,57],[41,55],[47,56],
  [3,60],[5,63],[13,58],[20,62],[22,60],[34,60],[45,60],[47,62],
  [3,67],[5,69],[8,71],[16,68],[18,69],[21,67],[23,68],[29,68],[32,67],[41,68],[46,66],
  [4,74],[6,76],[10,74],[16,74],[20,75],[22,74],[30,72],[35,69],[46,71],[47,73],
  [3,79],[5,81],[10,82],[14,80],[17,83],[20,81],[22,79],[23,83],
  [30,82],[33,80],[40,83],[43,82],[46,79],[44,85],[11,85],[21,85]
];

const MONDSTADT_VALLEY_CAMPS = [
  { x: 7, y: 60, color: '#cfa96d' },
  { x: 9, y: 68, color: '#7da4a0' }
];

const MONDSTADT_VALLEY_COLUMNS = [
  [5,78],[10,78],[5,81],[10,81],
  [33,71],[36,71],[41,71],[44,71],[34,74],[44,74],[33,80],[36,81],[41,81],[44,80]
];

const MONDSTADT_VALLEY_CHESTS = [
  { id: 'valley_camp', tier: 'wood', tx: 7, ty: 64 },
  { id: 'valley_lookout', tier: 'silver', tx: 7, ty: 79 },
  { id: 'valley_river', tier: 'wood', tx: 31, ty: 73 },
  { id: 'valley_ruins', tier: 'silver', tx: 42, ty: 79 }
];

const MONDSTADT_VALLEY_ENEMIES = [
  { id: 'valley_slime_h', tx: 32, ty: 61, kind: 'slime', sprite: 'slime_hydro', nameVi: 'Slime Thủy', nameEn: 'Hydro Slime', elementAura: 'hydro', hp: 65000, reward: 20 },
  { id: 'valley_slime_c', tx: 17, ty: 71, kind: 'slime', sprite: 'slime_cryo', nameVi: 'Slime Băng', nameEn: 'Cryo Slime', elementAura: 'cryo', hp: 65000, reward: 20 },
  { id: 'valley_hili_n', tx: 35, ty: 73, kind: 'mob', sprite: 'mob_hilichurl', nameVi: 'Hilichurl Canh Gác', nameEn: 'Hilichurl Sentry', hp: 75000, reward: 30 },
  { id: 'valley_hili_s', tx: 37, ty: 79, kind: 'mob', sprite: 'mob_hilichurl', nameVi: 'Hilichurl Canh Gác', nameEn: 'Hilichurl Sentry', hp: 75000, reward: 30 },
  { id: 'valley_abyss', tx: 41, ty: 77, kind: 'mob', sprite: 'mob_abyss_mage', nameVi: 'Pháp Sư Di Tích', nameEn: 'Abyss Mage of the Ruins', elementAura: 'hydro', hp: 110000, reward: 50 }
];

function paintMondstadtValley(paint) {
  const patch = ([x, y, w, h], tile) => {
    for (let row = 0; row < h; row++) {
      const offset = ((row + 0.5) / h) * 2 - 1;
      const inset = Math.round(w * (1 - Math.sqrt(1 - offset * offset)) / 2);
      paint(x + inset, y + row, w - inset * 2, 1, tile);
    }
  };
  // The old mainland road continues onto the west bank of the valley.
  paint(1, MONDSTADT_VALLEY_ROW, 48, 28, 'g');
  paint(3, 83, 44, 2, 'g');
  paint(7, 85, 38, 1, 'g');

  for (const area of [[2,56,12,6],[3,67,9,5],[15,68,9,8],[31,66,6,9],[43,66,6,13],[3,80,20,3],[29,82,18,2]]) {
    patch(area, 'G');
  }
  for (const area of [[6,58,7,2],[19,57,5,3],[4,72,9,5],[14,73,7,4],[29,60,8,3],[31,68,6,3],[43,76,4,4]]) {
    patch(area, 'v');
  }

  // Both banks join at the camp and the ruin court, using two independent bridges.
  for (const road of [[21,50,3,11],[15,59,9,2],[15,59,3,7],[8,63,34,3],
    [43,55,3,11],[39,63,7,3],[12,64,3,14],[8,77,8,2],[12,76,30,2],[38,65,3,13]]) {
    paint(...road, 'd');
  }

  for (const water of [[28,56,4,1],[26,57,7,3],[27,60,5,2],[27,62,3,3],
    [25,64,5,2],[25,66,3,5],[24,70,4,3],[24,73,6,2],[27,74,3,5],
    [25,78,5,2],[25,80,3,6]]) {
    paint(...water, '~');
  }
  paint(25, 64, 5, 2, 'b');
  paint(27, 76, 3, 2, 'S');

  paint(6, 62, 9, 5, 'd');
  paint(5, 78, 6, 4, 'p');
  paint(34, 72, 11, 9, 'a');
  paint(38, 70, 3, 5, 'p');
  paint(37, 75, 6, 5, 'q');
  paint(33, 71, 5, 1, 'r');
  paint(41, 71, 4, 1, 'r');
  paint(44, 74, 1, 3, 'r');
  paint(33, 80, 5, 1, 'r');
  paint(41, 80, 4, 1, 'r');
  for (const { x, y } of MONDSTADT_VALLEY_CAMPS) paint(x, y, 2, 2, 'k');
  paint(9, 64, 1, 1, 'k');
  paint(22, 66, 2, 2, 'k');
  for (const [x, y] of MONDSTADT_VALLEY_PINES) paint(x, y, 1, 1, 'n');
  for (const [x, y] of MONDSTADT_VALLEY_COLUMNS) paint(x, y, 1, 1, 'r');
}

function drawValleyPine(ctx, variant) {
  const height = [29, 35, 39][variant];
  pixelShape(ctx, 'rgba(22, 52, 46, .32)', [-12,1,-7,-2,9,-3,15,0,10,4,-9,4]);
  pixelRect(ctx, '#58493c', -2, -11, 4, 11);
  pixelRect(ctx, '#8c694c', -2, -10, 1, 8);
  for (const [level, radius] of [[0,13],[7,11],[14,8]]) {
    const bottom = -6 - level;
    const top = -height + (14 - level) / 2;
    pixelShape(ctx, '#254b44', [-radius,bottom,-radius+3,bottom-7,0,top,radius-2,bottom-6,radius,bottom,
      4,bottom+2,-3,bottom+1]);
    pixelShape(ctx, '#39705a', [-radius+2,bottom-2,-radius+5,bottom-8,0,top+1,0,bottom, -5,bottom-1]);
    pixelRect(ctx, '#68916a', -radius+4, bottom-3, 4, 1);
  }
}

function drawValleyTent(ctx, color) {
  pixelShape(ctx, 'rgba(43,48,38,.27)', [-18,1,14,1,20,4,-16,5]);
  pixelShape(ctx, '#574739', [-17,0,-10,-11,-6,-25,4,-25,14,-14,18,0]);
  pixelShape(ctx, color, [-16,-1,-8,-23,3,-23,15,-1]);
  pixelShape(ctx, 'rgba(52,53,47,.22)', [-2,-22,4,-22,15,-1,2,-1]);
  pixelShape(ctx, '#4c4037', [-7,-1,-2,-17,5,-1]);
  pixelRect(ctx, '#e8cca0', -9,-24,12,2);
  pixelRect(ctx, '#654d37', -18,-4,2,5);
  pixelRect(ctx, '#654d37', 16,-4,2,5);
  pixelRect(ctx, '#ddd1aa', -15,-3,6,1);
  pixelRect(ctx, '#ddd1aa', 8,-3,6,1);
}

function drawValleyCampfire(ctx, tick) {
  const height = 10 + Math.floor(tick / 4) % 4;
  pixelShape(ctx, 'rgba(247,168,70,.17)', [-14,0,-10,-5,10,-5,14,0,9,5,-9,5]);
  pixelShape(ctx, '#777362', [-7,0,-5,-4,5,-4,7,0,5,3,-5,3]);
  pixelShape(ctx, '#644633', [-5,0,-4,-2,5,0,3,2]);
  pixelShape(ctx, '#ec7e47', [-4,-1,-5,-6,-1,-8,1,-height,4,-5,5,-1]);
  pixelShape(ctx, '#ffd17a', [-3,-1,0,-height+4,3,-1]);
  pixelRect(ctx, '#ffe8a3', 1, -height-2-Math.floor(tick / 5)%4, 1, 2);
}

function drawValleySign(ctx) {
  pixelRect(ctx, '#5b4738', -1, -17, 3, 17);
  pixelShape(ctx, '#70533b', [-11,-15,7,-15,12,-11,7,-7,-11,-7]);
  pixelRect(ctx, '#d8b07e', -10, -14, 15, 1);
  pixelShape(ctx, '#f4d49c', [-5,-12,2,-12,2,-14,6,-11,2,-8,2,-10,-5,-10]);
}

function drawValleyWatermill(ctx, tick) {
  pixelShape(ctx, 'rgba(38,57,45,.25)', [-16,-1,19,-1,24,4,-11,4]);
  pixelRect(ctx, '#674d3c', -14, -17, 24, 17);
  pixelRect(ctx, '#c9b188', -12, -17, 20, 13);
  pixelRect(ctx, '#8b7258', -11, -10, 19, 2);
  pixelRect(ctx, '#5c493d', -9, -13, 6, 6);
  pixelRect(ctx, '#d9c787', -8, -12, 4, 4);
  pixelRect(ctx, '#735540', 1, -9, 5, 9);
  pixelShape(ctx, '#334f50', [-17,-16,-10,-28,9,-28,15,-16]);
  pixelShape(ctx, '#597877', [-16,-19,-10,-28,8,-28,11,-22,7,-19]);
  pixelRect(ctx, '#829689', -15, -19, 26, 1);

  ctx.save();
  ctx.translate(15, -7);
  ctx.rotate((tick % 240) * Math.PI / 120);
  for (let spoke = 0; spoke < 8; spoke++) {
    ctx.rotate(Math.PI / 4);
    pixelRect(ctx, '#54483c', -1, -9, 3, 10);
    pixelRect(ctx, '#a38359', 0, -9, 1, 8);
    pixelRect(ctx, '#98754f', -3, -9, 7, 3);
  }
  ctx.restore();
  pixelRect(ctx, '#e3bf7d', 14, -8, 3, 3);
  for (let i = 0; i < 3; i++) {
    const n = Math.floor((tick + i * 6) / 4) % 5;
    pixelRect(ctx, '#83b9b5', 19 + i * 3, 3 + n, 2, 1);
  }
}

function drawValleyRuinArch(ctx) {
  pixelShape(ctx, 'rgba(49,57,51,.25)', [-29,0,-22,-4,24,-3,30,2,17,4,-28,3]);
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.scale(side, 1);
    pixelShape(ctx, '#687769', [20,0,19,-19,11,-25,9,-29,14,-31,22,-27,28,-17,28,0]);
    pixelShape(ctx, '#a5ac96', [20,-2,19,-19,11,-25,9,-29,13,-29,21,-24,23,-17,23,-2]);
    pixelRect(ctx, '#c3c1aa', 19, -13, 9, 2);
    pixelRect(ctx, '#788560', 19, -21, 7, 2);
    pixelRect(ctx, '#b2ab91', 18, -3, 11, 3);
    ctx.restore();
  }
}
