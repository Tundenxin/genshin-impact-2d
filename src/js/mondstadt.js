// Original island layout. Coordinates are in 16px tiles.
const MONDSTADT_TILE = 16;
const MONDSTADT_SPAWN = { x: 26.5 * MONDSTADT_TILE, y: 15.5 * MONDSTADT_TILE };
const MONDSTADT_LANDING = { x: 33.5 * MONDSTADT_TILE, y: 37.5 * MONDSTADT_TILE };
const MONDSTADT_DOMAIN_EXIT = { x: 12.5 * MONDSTADT_TILE, y: 45.5 * MONDSTADT_TILE };
const MONDSTADT_ARENA = { x: 37.5 * MONDSTADT_TILE, y: 47.5 * MONDSTADT_TILE };
const MONDSTADT_SOUTH_SHORE = 36 * MONDSTADT_TILE;
const MONDSTADT_SOLIDS = new Set(['~', '#', 'H', 'C', 'M', 'F', 'O', 'K', 'T', 'r']);
const MONDSTADT_MINIMAP = {
  '~': '#368eae', '#': '#a8ab9d', H: '#b46346', C: '#607593', M: '#825c44',
  F: '#59b6bd', O: '#c4b68c', K: '#bb8354', T: '#35704d', r: '#626c65',
  p: '#d0c1a5', q: '#d9caab', d: '#bba17d', S: '#dbc4a1', b: '#bf986c',
  f: '#8aa569', a: '#8c826b'
};

// The rampart follows the island's stepped shoreline and turns inland at the quay.
const MONDSTADT_RAMPART_ROUTE = [
  [10, 4], [39, 4], [39, 6], [41, 6], [41, 8], [43, 8], [43, 17],
  [41, 17], [41, 28], [39, 28], [39, 29], [10, 29], [10, 28],
  [7, 28], [7, 26], [5, 26], [5, 8], [7, 8], [7, 6], [10, 6], [10, 4]
];
const MONDSTADT_WALL_PASSAGES = [
  { tx: 18, ty: 4, span: 2, tile: '~' },
  { tx: 5, ty: 17, span: 2, tile: '~', vertical: true },
  { tx: 41, ty: 19, span: 3, tile: 'p', vertical: true },
  { tx: 11, ty: 29, span: 2, tile: 'b' },
  { tx: 31, ty: 29, span: 5, tile: 'S', main: true }
];

const MONDSTADT_BUILDINGS = [
  { type: 'mill', x: 10, y: 8, w: 2, h: 2 },
  { type: 'mill', x: 14, y: 11, w: 2, h: 2 },
  { type: 'chapel', x: 34, y: 7, w: 6, h: 3 },
  { type: 'house', x: 23, y: 7, w: 3, h: 2, roof: 'copper' },
  { type: 'house', x: 28, y: 8, w: 3, h: 2, roof: 'blue' },
  { type: 'house', x: 22, y: 11, w: 3, h: 2, roof: 'red' },
  { type: 'house', x: 27, y: 11, w: 3, h: 2, roof: 'copper' },
  { type: 'house', x: 38, y: 13, w: 3, h: 2, roof: 'red' },
  { type: 'house', x: 34, y: 14, w: 3, h: 2, roof: 'blue' },
  { type: 'house', x: 15, y: 20, w: 4, h: 2, roof: 'blue' },
  { type: 'house', x: 19, y: 23, w: 3, h: 2, roof: 'red' },
  { type: 'house', x: 23, y: 24, w: 3, h: 2, roof: 'copper' },
  { type: 'house', x: 37, y: 23, w: 3, h: 2, roof: 'red' },
  { type: 'stall', x: 22, y: 17, w: 2, h: 1, roof: 'red' },
  { type: 'stall', x: 27, y: 18, w: 2, h: 1, roof: 'blue' },
  { type: 'stall', x: 38, y: 18, w: 2, h: 1, roof: 'copper' },
  { type: 'fountain', x: 30, y: 15, w: 1, h: 1 },
  { type: 'monument', x: 35, y: 11, w: 1, h: 1 }
];

const MONDSTADT_TREES = [
  [9, 7], [12, 7], [7, 10], [8, 13], [13, 14], [17, 11], [17, 15],
  [24, 6], [31, 6], [41, 9], [39, 11], [32, 19], [7, 21], [12, 21],
  [9, 26], [14, 27], [17, 26], [27, 27], [29, 23], [37, 27], [40, 26],
  [3, 40], [6, 39], [8, 38], [10, 39], [16, 39], [20, 37], [25, 38],
  [29, 39], [43, 38], [45, 40], [47, 42], [5, 44], [18, 44], [21, 45],
  [48, 46], [5, 49], [7, 50], [15, 50], [19, 52], [25, 53], [29, 51],
  [32, 54], [38, 54], [44, 52], [47, 51], [46, 54], [6, 53], [11, 53]
];

const MONDSTADT_LAMPS = [
  [20.5, 14], [25, 14], [32, 13.5], [37.5, 12], [26, 20.5],
  [20, 19.5], [12.5, 22], [31, 24], [36, 26.5], [42.5, 20],
  [33.5, 36.5], [30, 38.5], [15.5, 44]
];
const MONDSTADT_RUIN_COLUMNS = [[7, 41], [17, 41], [7, 47], [17, 47], [30, 40], [43, 40], [30, 53], [43, 53]];

const MONDSTADT_GRID = (() => {
  const width = 50;
  const height = 56;
  const grid = Array.from({ length: height }, () => Array(width).fill('~'));
  const paint = (x, y, w, h, tile) => {
    for (let row = y; row < y + h; row++) grid[row].fill(tile, x, x + w);
  };
  const outline = (x, y, w, h, tile) => {
    paint(x, y, w, 1, tile);
    paint(x, y + h - 1, w, 1, tile);
    paint(x, y + 1, 1, h - 2, tile);
    paint(x + w - 1, y + 1, 1, h - 2, tile);
  };

  // Island shoreline and the lower mainland.
  paint(10, 4, 30, 2, '.');
  paint(7, 6, 35, 2, '.');
  paint(5, 8, 39, 18, '.');
  paint(7, 26, 35, 2, '.');
  paint(10, 28, 30, 2, '.');
  paint(8, 36, 34, 1, '.');
  paint(4, 37, 43, 1, '.');
  paint(2, 38, 46, 2, '.');
  paint(1, 40, 48, 15, '.');

  // Market loop, mill lanes, south gate, and harbor quays.
  paint(20, 13, 21, 2, 'p');
  paint(24, 14, 8, 7, 'q');
  paint(20, 15, 4, 6, 'q');
  paint(21, 21, 12, 2, 'p');
  paint(31, 14, 2, 15, 'p');
  paint(32, 11, 8, 2, 'p');
  paint(32, 19, 12, 3, 'p');
  paint(42, 18, 2, 7, 'p');
  paint(44, 19, 3, 1, 'b');
  paint(44, 22, 4, 1, 'b');
  paint(30, 25, 7, 4, 'p');
  paint(8, 10, 11, 1, 'd');
  paint(11, 9, 2, 8, 'd');
  paint(11, 14, 9, 2, 'd');
  paint(7, 22, 9, 4, 'd');
  paint(11, 19, 2, 4, 'd');
  paint(15, 21, 6, 2, 'p');

  // An L-shaped canal separates the mill quarter. Two footbridges close the loop.
  paint(5, 17, 15, 2, '~');
  paint(18, 4, 2, 13, '~');
  paint(18, 9, 2, 2, 'b');
  paint(11, 17, 2, 2, 'b');

  // The broad south causeway and the old timber crossing leave the island by different routes.
  paint(31, 28, 5, 9, 'S');
  paint(11, 29, 2, 8, 'b');
  paint(29, 37, 9, 2, 'p');
  paint(30, 39, 5, 2, 'd');
  paint(11, 37, 2, 5, 'd');
  paint(12, 40, 21, 2, 'd');
  paint(22, 42, 2, 7, 'd');
  paint(23, 47, 8, 2, 'd');
  paint(31, 40, 12, 14, 'a');
  outline(30, 40, 14, 14, 'r');
  paint(33, 40, 3, 1, 'a');
  paint(30, 47, 1, 2, 'a');
  paint(34, 44, 7, 7, 'q');
  paint(8, 42, 9, 6, 'p');
  outline(7, 41, 11, 7, 'r');
  paint(11, 41, 3, 1, 'p');
  paint(12, 47, 2, 1, 'p');
  paint(17, 44, 1, 2, 'p');

  for (const [x, y, w, h] of [[7, 11, 3, 2], [14, 7, 3, 2], [15, 15, 3, 2], [33, 10, 1, 3], [38, 10, 1, 3], [7, 20, 3, 1], [16, 26, 4, 1], [24, 27, 2, 1], [36, 26, 3, 1], [6, 46, 1, 3], [19, 43, 2, 1], [26, 51, 2, 2], [44, 48, 2, 3]]) {
    paint(x, y, w, h, 'f');
  }

  const footprints = { house: 'H', chapel: 'C', mill: 'M', fountain: 'F', monument: 'O', stall: 'K' };
  for (const { type, x, y, w, h } of MONDSTADT_BUILDINGS) paint(x, y, w, h, footprints[type]);
  for (const [x, y] of MONDSTADT_TREES) paint(x, y, 1, 1, 'T');

  for (let i = 1; i < MONDSTADT_RAMPART_ROUTE.length; i++) {
    const [x1, y1] = MONDSTADT_RAMPART_ROUTE[i - 1];
    const [x2, y2] = MONDSTADT_RAMPART_ROUTE[i];
    paint(Math.min(x1, x2), Math.min(y1, y2), Math.abs(x2 - x1) + 1, Math.abs(y2 - y1) + 1, '#');
  }
  for (const { tx, ty, span, vertical, tile } of MONDSTADT_WALL_PASSAGES) {
    paint(tx, ty, vertical ? 1 : span, vertical ? span : 1, tile);
  }
  return grid.map(row => row.join(''));
})();

const MONDSTADT_ROOFS = {
  red: ['#683649', '#a95645', '#d8785a', '#f2a77b'],
  copper: ['#284a46', '#477669', '#69a189', '#a1c49a'],
  blue: ['#25385d', '#426579', '#6488a0', '#90b4ba']
};

function createMondstadtTerrain() {
  const canvas = document.createElement('canvas');
  canvas.width = MONDSTADT_GRID[0].length * MONDSTADT_TILE;
  canvas.height = MONDSTADT_GRID.length * MONDSTADT_TILE;
  const ctx = canvas.getContext('2d');
  const land = (x, y) => !['~', 'S', 'b'].includes(MONDSTADT_GRID[y]?.[x] ?? '~');
  const paved = { p: '#c3b6a0', q: '#dbcaab', d: '#bba071', a: '#958e76' };

  for (let ty = 0; ty < MONDSTADT_GRID.length; ty++) {
    for (let tx = 0; tx < MONDSTADT_GRID[ty].length; tx++) {
      const x = tx * MONDSTADT_TILE;
      const y = ty * MONDSTADT_TILE;
      const tile = MONDSTADT_GRID[ty][tx];
      const seed = ((tx * 73856093) ^ (ty * 19349663)) >>> 0;
      const rect = (color, dx, dy, w, h) => {
        ctx.fillStyle = color;
        ctx.fillRect(x + dx, y + dy, w, h);
      };

      if (tile === '~') {
        const near = land(tx, ty - 1) || land(tx, ty + 1) || land(tx - 1, ty) || land(tx + 1, ty);
        rect(near ? '#468c8d' : '#386f87', 0, 0, 16, 16);
        if (land(tx, ty - 1)) {
          rect('#325f69', 0, 0, 16, 3);
          rect('#71b9b8', 0, 3, 16, 1);
        }
        if (land(tx, ty + 1)) rect('#7abeba', 0, 15, 16, 1);
        if (land(tx - 1, ty)) rect('#6aabaa', 0, 0, 1, 16);
        if (land(tx + 1, ty)) rect('#6aabaa', 15, 0, 1, 16);
        if (seed % 5 < 2) {
          const rippleY = 5 + (seed % 8);
          rect('#4e8f9f', seed % 7, rippleY, 5 + (seed % 4), 1);
          rect('#4e8f9f', 9 + seed % 4, rippleY + 2, 2, 1);
        }
        continue;
      }

      if (tile === 'b' || tile === 'S') {
        const wood = tile === 'b';
        rect(wood ? '#9e754f' : '#aaa18e', 0, 0, 16, 16);
        for (let i = 0; i < 16; i += 4) {
          rect(wood ? '#c8a275' : '#ccbfa6', 0, i, 16, wood ? 2 : 3);
          if (!wood) rect('#8e887a', (i % 8) + 4, i, 1, 3);
        }
        for (const [dx, dy] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
          if (MONDSTADT_GRID[ty + dy]?.[tx + dx] !== '~') continue;
          const left = dx < 0 ? 0 : dx > 0 ? 14 : 0;
          const top = dy < 0 ? 0 : dy > 0 ? 14 : 0;
          rect(wood ? '#644a39' : '#706a61', left, top, dx ? 2 : 16, dy ? 2 : 16);
          rect(wood ? '#e0bb83' : '#ded1b3', left, top, dx ? 2 : 3, dy ? 2 : 3);
        }
        continue;
      }

      if (tile === '#') {
        rect('#7e8576', 0, 0, 16, 16);
        continue;
      }

      if (tile === 'r') {
        const front = MONDSTADT_GRID[ty + 1]?.[tx] !== tile;
        rect('#72766b', 0, 0, 16, 16);
        rect('#a2a28a', 0, 0, 16, front ? 6 : 11);
        rect('#666e68', 0, 6, 16, 1);
        rect('#6d756e', 0, 12, 16, 1);
        rect('#6d756e', 7 - seed % 4, 7, 1, 5);
        rect('#8f9c66', seed % 10, 2, 5, 2);
        continue;
      }

      if (paved[tile]) {
        rect(paved[tile], 0, 0, 16, 16);
        if (tile === 'd') {
          rect('#c8ad7a', seed % 8, 3 + seed % 8, 5, 2);
          rect('#967f5d', 8 + seed % 3, 12, 2, 1);
        } else {
          const light = tile === 'q' ? '#e7d9bb' : tile === 'a' ? '#aba28a' : '#d2c6ae';
          const dark = tile === 'a' ? '#797760' : '#afa28c';
          rect(light, 1, 0, 6, 1);
          rect(light, 9, 8, 6, 1);
          rect(dark, 0, 7, 16, 1);
          rect(dark, 0, 15, 16, 1);
          rect(dark, 7, 0, 1, 7);
          rect(dark, 3, 8, 1, 7);
          if (seed % 7 === 0) rect('#8c9561', 2, 12, 3, 1);
        }
        continue;
      }

      const foundation = tile === 'H' || tile === 'C' || tile === 'O' || tile === 'F' || tile === 'K';
      const grasses = ['#77915f', '#7c9865', '#809966', '#75935f'];
      rect(foundation ? '#c3b6a0' : grasses[seed % 4], 0, 0, 16, 16);
      if (foundation) continue;
      if (!land(tx, ty + 1)) {
        rect('#ad9c70', 0, 12, 16, 4);
        rect('#d0bc89', 0, 15, 16, 1);
      }
      rect('#688b56', 2 + seed % 9, 3 + seed % 9, 3, 1);
      rect('#9bb77b', 2 + seed % 9, 2 + seed % 9, 1, 1);
      if (seed % 4 === 0) {
        rect('#8ea46e', 1 + seed % 7, 10, 5, 2);
        rect('#658155', 2 + seed % 7, 12, 4, 1);
      }
      if (tile === 'f' || seed % 13 === 0) {
        const bloom = seed % 2 ? '#e5bb73' : '#e78b83';
        rect('#557d50', 4, 5, 1, 5);
        rect(bloom, 3, 3, 3, 3);
        rect('#f7dca7', 4, 4, 1, 1);
        rect('#557d50', 11, 9, 1, 5);
        rect('#f7dca7', 10, 8, 3, 2);
      }
    }
  }

  // Inlaid stones distinguish the market square and the circular ruin court.
  for (let i = 0; i < 8; i++) {
    for (const y of [14 * 16 + 3, 20 * 16 + 10]) {
      const x = (24 + i) * 16 + 8;
      pixelShape(ctx, '#baa58a', [x - 4, y, x, y - 2, x + 4, y, x, y + 2]);
    }
  }
  for (let i = 0; i < 24; i++) {
    const angle = i * Math.PI / 12;
    const x = Math.round(MONDSTADT_ARENA.x + Math.cos(angle) * 40);
    const y = Math.round(MONDSTADT_ARENA.y + Math.sin(angle) * 40);
    pixelShape(ctx, '#b3a28a', [x - 3, y, x, y - 3, x + 3, y, x, y + 3]);
  }
  return canvas;
}

class MondstadtScenery {
  constructor() {
    this.terrain = createMondstadtTerrain();
    this.objects = MONDSTADT_BUILDINGS.map(({ type, x, y, w, h, roof }) => ({
      type, x: (x + w / 2) * 16, y: (y + h) * 16 - 2, w: w * 16 - 4, depth: h * 16, roof
    }));
    for (const [x, y] of MONDSTADT_TREES) this.objects.push({ type: 'tree', x: x * 16 + 8, y: y * 16 + 13 });
    for (const [x, y] of MONDSTADT_LAMPS) this.objects.push({ type: 'lamp', x: x * 16, y: y * 16 });
    for (const [x, y] of MONDSTADT_RUIN_COLUMNS) this.objects.push({ type: 'column', x: x * 16 + 8, y: y * 16 + 14 });

    for (const [ty, row] of MONDSTADT_GRID.entries()) {
      for (let tx = 0; tx < row.length; tx++) {
        if (row[tx] === '#') this.objects.push({ type: 'wall', x: tx * 16 + 8, y: (ty + 1) * 16, tx, ty });
      }
    }
    for (const { tx, ty, span, tile, vertical, main } of MONDSTADT_WALL_PASSAGES) {
      this.objects.push({
        type: main ? 'gate' : 'wallArch',
        x: (tx + (vertical ? 0.5 : span / 2)) * 16,
        y: (ty + (vertical ? span : 1)) * 16,
        w: span * 16,
        vertical,
        overWater: tile === '~'
      });
    }
    this.objects.push(
      { type: 'boat', x: 46 * 16, y: 21.5 * 16 },
      { type: 'boat', x: 47 * 16, y: 24.3 * 16 },
      { type: 'bird', x: 32.6 * 16, y: 32.4 * 16 },
      { type: 'bird', x: 33.2 * 16, y: 33.1 * 16 },
      { type: 'bird', x: 34.3 * 16, y: 33.5 * 16 }
    );
  }

  drawTerrain(ctx, camX, camY, width, height, tick) {
    ctx.drawImage(this.terrain, camX, camY, width, height, camX, camY, width, height);
    const firstX = Math.floor(camX / 16);
    const firstY = Math.floor(camY / 16);
    for (let y = firstY; y < (camY + height) / 16; y++) {
      for (let x = firstX; x < (camX + width) / 16; x++) {
        if (MONDSTADT_GRID[y]?.[x] !== '~' || (x * 7 + y * 11) % 13 > 3) continue;
        const phase = (tick + x * 19 + y * 13) % 100;
        if (phase > 70) continue;
        ctx.fillStyle = phase < 35 ? '#62a9b6' : '#4c99ab';
        ctx.fillRect(x * 16 + phase % 4, y * 16 + 4 + (x + y) % 8, 4 + (x + y) % 5, 1);
      }
    }
  }

  drawObject(ctx, object, tick) {
    ctx.save();
    ctx.translate(object.x, object.y);
    switch (object.type) {
      case 'house': this.drawHouse(ctx, object); break;
      case 'chapel': this.drawChapel(ctx, object); break;
      case 'mill': this.drawMill(ctx, object, tick); break;
      case 'stall': this.drawStall(ctx, object); break;
      case 'fountain': this.drawFountain(ctx, tick); break;
      case 'monument': this.drawMonument(ctx); break;
      case 'wall': this.drawWall(ctx, object); break;
      case 'wallArch': this.drawWallArch(ctx, object); break;
      case 'gate': this.drawGate(ctx, object, tick); break;
      case 'tree': this.drawTree(ctx, object); break;
      case 'column': {
        const height = object.x % 3 === 0 ? 24 : 17;
        pixelShape(ctx, '#616961', [-7, 0, -7, -height + 3, -2, -height, 4, -height + 2, 7, -height + 1, 7, 0]);
        pixelShape(ctx, '#a2a38e', [-7, -2, -7, -height + 3, -2, -height, 1, -height + 1, 1, -2]);
        ctx.fillStyle = '#7f876a';
        ctx.fillRect(-5, -6, 4, 3);
        ctx.fillStyle = '#c0b8a0';
        ctx.fillRect(-8, -3, 15, 3);
        break;
      }
      case 'bird': {
        const hop = Math.sin(tick * 0.07 + object.x) > 0.88 ? 1 : 0;
        ctx.fillStyle = '#7e827e';
        ctx.fillRect(-2, -2 - hop, 5, 2);
        ctx.fillStyle = '#e0ded0';
        ctx.fillRect(-1, -3 - hop, 4, 2);
        ctx.fillRect(2, -4 - hop, 2, 2);
        ctx.fillStyle = '#b89061';
        ctx.fillRect(4, -3 - hop, 1, 1);
        break;
      }
      case 'lamp':
        ctx.fillStyle = '#46524b';
        ctx.fillRect(-1, -17, 2, 17);
        ctx.fillRect(-3, -20, 6, 8);
        ctx.fillStyle = '#ffe4a3';
        ctx.fillRect(-2, -18, 4, 4);
        ctx.fillStyle = '#aa925d';
        ctx.fillRect(-4, -21, 8, 1);
        break;
      case 'boat': {
        const bob = Math.round(Math.sin(tick * 0.06 + object.x));
        ctx.translate(0, bob);
        pixelShape(ctx, '#624d42', [-17, -3, 12, -3, 18, -8, 14, 0, 9, 3, -12, 3]);
        pixelShape(ctx, '#c89663', [-17, -4, -10, -9, 12, -9, 18, -8, 11, -3, -10, -2]);
        ctx.fillStyle = '#805c42';
        ctx.fillRect(-9, -7, 19, 3);
        ctx.fillStyle = '#dfb580';
        ctx.fillRect(-6, -8, 2, 5);
        ctx.fillRect(6, -8, 2, 5);
        break;
      }
    }
    ctx.restore();
  }

  drawHouse(ctx, { w, roof }) {
    const [shade, color, light, ridge] = MONDSTADT_ROOFS[roof];
    const l = -w / 2;
    const r = w / 2;
    pixelShape(ctx, 'rgba(51, 45, 44, .24)', [l, -6, r, -6, r + 7, 1, l + 6, 3]);
    ctx.fillStyle = '#d7bea0';
    ctx.fillRect(l, -23, w, 23);
    ctx.fillStyle = '#b59c80';
    ctx.fillRect(r - 7, -23, 7, 23);
    ctx.fillStyle = '#887f70';
    ctx.fillRect(l, -4, w, 4);
    pixelShape(ctx, '#e6cfad', [l, -23, l + 13, -37, l + 25, -23]);
    ctx.strokeStyle = '#795845';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(l, -23);
    ctx.lineTo(l + 13, -37);
    ctx.lineTo(l + 25, -23);
    ctx.stroke();
    ctx.fillStyle = '#745341';
    ctx.fillRect(l, -23, w, 2);
    ctx.fillRect(l, -14, w, 2);
    for (let x = l + 2; x < r - 1; x += 13) ctx.fillRect(x, -22, 2, 19);
    for (let x = l + 6; x < r - 8; x += 13) {
      ctx.fillStyle = '#42474a';
      ctx.fillRect(x, -19, 6, 6);
      ctx.fillStyle = '#f6d091';
      ctx.fillRect(x + 1, -18, 2, 4);
      ctx.fillRect(x + 4, -18, 1, 4);
    }
    const door = r - 13;
    ctx.fillStyle = '#654d40';
    ctx.fillRect(door, -12, 8, 12);
    ctx.fillStyle = '#a97f59';
    ctx.fillRect(door + 1, -10, 6, 9);
    ctx.fillStyle = '#e4bb78';
    ctx.fillRect(door + 5, -5, 1, 1);

    pixelShape(ctx, shade, [l - 4, -24, l + 12, -47, r - 8, -47, r + 4, -24, l + 24, -24, l + 13, -38, l, -23]);
    pixelShape(ctx, color, [l + 13, -44, r - 9, -44, r + 1, -26, l + 25, -26]);
    pixelShape(ctx, light, [l + 12, -46, r - 8, -46, r - 6, -42, l + 15, -42]);
    ctx.fillStyle = ridge;
    ctx.fillRect(l + 13, -47, w - 20, 1);
    for (let i = 0; i < 3; i++) {
      const y = -40 + 5 * i;
      for (let x = l + 19 + 3 * i; x < r - 8 + 2 * i; x += 8) {
        ctx.fillStyle = light;
        ctx.fillRect(x, y, 4, 1);
        ctx.fillStyle = shade;
        ctx.fillRect(x + 4, y + 1, 1, 2);
      }
    }
    ctx.fillStyle = '#866b59';
    ctx.fillRect(r - 14, -47, 5, 10);
    ctx.fillStyle = '#a3876d';
    ctx.fillRect(r - 15, -49, 7, 3);
  }

  drawChapel(ctx, { w }) {
    const l = -w / 2;
    const r = w / 2;
    pixelShape(ctx, 'rgba(48, 48, 48, .24)', [l, -10, r, -10, r + 9, 3, l + 9, 4]);
    ctx.fillStyle = '#c6c1ac';
    ctx.fillRect(l, -36, w, 36);
    ctx.fillStyle = '#e2d9c3';
    ctx.fillRect(l, -34, w - 12, 29);
    pixelShape(ctx, '#3a536c', [l - 3, -34, l + 11, -65, r - 11, -65, r + 3, -34]);
    pixelShape(ctx, '#597790', [l - 1, -37, l + 12, -62, r - 13, -62, r - 3, -37]);
    ctx.fillStyle = '#7394a7';
    for (let i = 0; i < 5; i++) ctx.fillRect(l + 13 - i, -61 + i * 5, w - 28 + i * 2, 1);
    for (const x of [l + 13, l + 29, r - 14]) {
      pixelShape(ctx, '#4c586d', [x - 4, -10, x - 4, -24, x, -30, x + 4, -24, x + 4, -10]);
      ctx.fillStyle = '#8dbabd';
      ctx.fillRect(x - 2, -23, 4, 11);
      ctx.fillStyle = '#e6d1a6';
      ctx.fillRect(x, -24, 1, 12);
      ctx.fillRect(x - 2, -17, 4, 1);
    }
    ctx.fillStyle = '#a5a493';
    ctx.fillRect(2, -56, 20, 56);
    ctx.fillStyle = '#e5deca';
    ctx.fillRect(3, -56, 15, 51);
    pixelShape(ctx, '#2d5161', [-2, -55, 11, -87, 25, -55]);
    pixelShape(ctx, '#548591', [-2, -55, 11, -87, 11, -55]);
    ctx.fillStyle = '#7e9d9e';
    ctx.fillRect(1, -56, 20, 2);
    ctx.fillStyle = '#ece2b0';
    ctx.fillRect(10, -90, 2, 5);
    ctx.fillStyle = '#5a5360';
    ctx.fillRect(7, -22, 10, 22);
    ctx.fillRect(8, -45, 7, 12);
    ctx.fillStyle = '#ce9e59';
    ctx.fillRect(10, -43, 3, 6);
    ctx.fillRect(9, -38, 5, 2);
    ctx.fillStyle = '#b3aa96';
    ctx.fillRect(l, -6, w, 2);
    ctx.fillRect(l + 3, -31, 3, 24);
    ctx.fillRect(r - 6, -31, 3, 24);
    ctx.fillStyle = '#eae1cb';
    ctx.fillRect(l + 2, -32, 5, 2);
    ctx.fillRect(r - 7, -32, 5, 2);
    ctx.fillRect(6, -23, 12, 2);
  }

  drawMill(ctx, { depth, x }, tick) {
    const hub = -depth - 7;
    pixelShape(ctx, 'rgba(48, 48, 48, .25)', [-12, -4, 13, -4, 18, 0, 12, 4, -9, 4]);
    pixelShape(ctx, '#ac967d', [-13, 0, -10, hub - 3, 9, hub - 3, 13, 0]);
    pixelShape(ctx, '#e3d0ae', [-12, -2, -9, hub - 3, 3, hub - 3, 6, -2]);
    pixelShape(ctx, '#694637', [-13, hub, -6, hub - 13, 7, hub - 13, 14, hub]);
    pixelShape(ctx, '#a26649', [-13, hub, -6, hub - 13, 4, hub - 13, 9, hub]);
    ctx.fillStyle = '#9d8269';
    ctx.fillRect(-10, -18, 20, 2);
    ctx.fillStyle = '#6a5140';
    ctx.fillRect(-4, -13, 8, 13);
    ctx.fillStyle = '#c99b66';
    ctx.fillRect(1, -7, 1, 1);
    ctx.translate(0, hub + 5);
    ctx.rotate(tick * 0.012 + x / 40);
    for (let i = 0; i < 4; i++) {
      ctx.rotate(Math.PI / 2);
      ctx.fillStyle = '#654c3c';
      ctx.fillRect(-1, -27, 2, 27);
      ctx.fillRect(0, -26, 8, 19);
      ctx.fillStyle = '#e7d7b4';
      ctx.fillRect(1, -25, 6, 16);
      ctx.fillStyle = '#bda887';
      for (let y = -23; y < -10; y += 4) ctx.fillRect(1, y, 6, 1);
    }
    ctx.fillStyle = '#b18756';
    ctx.fillRect(-3, -3, 6, 6);
  }

  drawStall(ctx, { w, roof }) {
    const [shade, color, light] = MONDSTADT_ROOFS[roof];
    const l = -w / 2;
    ctx.fillStyle = '#6d5140';
    ctx.fillRect(l + 2, -18, 2, 18);
    ctx.fillRect(-l - 4, -18, 2, 18);
    ctx.fillRect(l + 2, -7, w - 4, 6);
    ctx.fillStyle = '#ae855d';
    ctx.fillRect(l + 2, -8, w - 4, 2);
    for (let x = l + 4; x < -l - 3; x += 5) {
      ctx.fillStyle = x % 2 ? '#d7a15c' : '#a6aa60';
      ctx.fillRect(x, -11, 3, 3);
    }
    pixelShape(ctx, color, [l, -15, l + 4, -25, -l - 4, -25, -l, -15]);
    for (let x = l + 5; x < -l - 4; x += 7) {
      pixelShape(ctx, '#ead9b9', [x, -25, x + 3, -25, x + 2, -15, x - 2, -15]);
    }
    ctx.fillStyle = shade;
    ctx.fillRect(l, -15, w, 3);
    ctx.fillStyle = light;
    ctx.fillRect(l + 1, -15, w - 2, 1);
  }

  drawFountain(ctx, tick) {
    pixelShape(ctx, '#8f8a79', [-13, -6, -8, -11, 8, -11, 13, -6, 13, -1, 8, 3, -8, 3, -13, -1]);
    pixelShape(ctx, '#ece0c3', [-13, -7, -8, -12, 8, -12, 13, -7, 8, -2, -8, -2]);
    pixelShape(ctx, '#559fa8', [-10, -7, -7, -10, 7, -10, 10, -7, 7, -4, -7, -4]);
    ctx.fillStyle = '#bac3ad';
    ctx.fillRect(-2, -15, 4, 10);
    ctx.fillRect(-4, -13, 8, 2);
    ctx.fillStyle = '#c7eded';
    ctx.fillRect(-1, -19 + Math.round(Math.sin(tick * 0.16)), 2, 5);
    ctx.fillRect(4 + Math.round(Math.sin(tick * 0.09) * 2), -8, 3, 1);
  }

  drawMonument(ctx) {
    ctx.fillStyle = '#838b82';
    ctx.fillRect(-8, -5, 16, 5);
    ctx.fillStyle = '#cec7b0';
    ctx.fillRect(-7, -7, 14, 3);
    ctx.fillRect(-4, -22, 8, 15);
    pixelShape(ctx, '#3f766d', [-7, -26, 1, -31, 3, -28, 9, -31, 5, -24, 1, -22, -2, -17, -3, -24]);
    ctx.fillStyle = '#acbb92';
    ctx.fillRect(3, -27, 2, 1);
  }

  drawWall(ctx, { tx, ty }) {
    const row = MONDSTADT_GRID[ty];
    const west = row[tx - 1] === '#';
    const east = row[tx + 1] === '#';
    const north = MONDSTADT_GRID[ty - 1]?.[tx] === '#';
    const south = MONDSTADT_GRID[ty + 1]?.[tx] === '#';
    const vertical = north || south;
    const topDepth = south ? 16 : 8;
    const seed = tx * 17 + ty * 23;

    ctx.fillStyle = 'rgba(42, 58, 51, .22)';
    ctx.fillRect(-8, -1, 18, 4);
    ctx.fillStyle = '#777f75';
    ctx.fillRect(-8, -27, 16, 27);
    ctx.fillStyle = '#a9aa97';
    ctx.fillRect(-8, -27, 16, topDepth);

    if (!south) {
      ctx.fillStyle = '#5c6861';
      ctx.fillRect(-8, -19, 16, 2);
      for (let course = 0; course < 3; course++) {
        const y = -16 + course * 5;
        const joint = (course % 2) * 4;
        ctx.fillStyle = course % 2 ? '#92988a' : '#9fa391';
        ctx.fillRect(-8, y, 16, 4);
        ctx.fillStyle = '#69736b';
        ctx.fillRect(-8, y + 4, 16, 1);
        ctx.fillRect(-8 + joint, y + 1, 1, 4);
        ctx.fillRect(joint, y + 1, 1, 4);
        ctx.fillStyle = '#b4b4a0';
        ctx.fillRect(-6 + joint, y, 4, 1);
        ctx.fillRect(2 + joint, y, 2, 1);
      }
      ctx.fillStyle = '#6a7964';
      ctx.fillRect(seed % 8 - 7, -3, 6, 2);
      ctx.fillStyle = '#7f8e6a';
      ctx.fillRect(seed % 8 - 6, -3, 3, 1);
      if (tx % 4 === 0 && (east || west)) {
        ctx.fillStyle = '#727b70';
        ctx.fillRect(-1, -17, 4, 16);
        ctx.fillStyle = '#acaf9c';
        ctx.fillRect(-2, -17, 2, 15);
      }
    }

    if (west || east || !vertical) {
      ctx.fillStyle = '#d0cbbb';
      ctx.fillRect(-8, -27, 16, 2);
      ctx.fillStyle = '#8d9487';
      ctx.fillRect(-8, -25, 16, 1);
      for (const x of [-7, 1]) {
        ctx.fillStyle = '#a4aa9a';
        ctx.fillRect(x, -31, 6, 6);
        ctx.fillStyle = '#e0d9c5';
        ctx.fillRect(x, -31, 6, 2);
        ctx.fillStyle = '#737d71';
        ctx.fillRect(x, -27, 6, 1);
      }
    }
    if (vertical) {
      for (const x of [-8, 5]) {
        if ((x < 0 && west) || (x > 0 && east)) continue;
        ctx.fillStyle = x < 0 ? '#c4c3ae' : '#858f81';
        ctx.fillRect(x, -27, 3, topDepth);
        ctx.fillStyle = x < 0 ? '#e0d9c5' : '#b5b6a3';
        ctx.fillRect(x, -26, 3, 5);
        if (south) ctx.fillRect(x, -18, 3, 5);
      }
      if (south) {
        ctx.fillStyle = '#929989';
        ctx.fillRect(-4, -22, 8, 1);
        ctx.fillRect(-3, -14, 6, 1);
      }
    }
  }

  drawWallArch(ctx, { w, vertical, overWater }) {
    const half = w / 2;
    if (vertical) {
      // The elevated wall walk joins both ends while the opening runs underneath it.
      ctx.fillStyle = '#596862';
      ctx.fillRect(-8, -w - 27, 16, w + 16);
      ctx.fillStyle = '#afb29f';
      ctx.fillRect(-8, -w - 27, 12, w + 16);
      ctx.fillStyle = '#d1cdba';
      ctx.fillRect(-8, -w - 27, 3, w + 16);
      for (let y = -w - 26; y <= -16; y += 8) {
        ctx.fillStyle = '#e0d9c5';
        ctx.fillRect(-8, y, 3, 5);
        ctx.fillStyle = '#9aa396';
        ctx.fillRect(4, y, 4, 5);
      }
      ctx.fillStyle = overWater ? '#54776f' : '#718677';
      ctx.fillRect(4, -w - 10, 4, w - 8);
      if (!overWater) {
        for (const y of [-w, 0]) {
          ctx.fillStyle = '#777f75';
          ctx.fillRect(-9, y - 32, 18, 32);
          ctx.fillStyle = '#b5b6a3';
          ctx.fillRect(-9, y - 31, 13, 29);
          ctx.fillStyle = '#e0d9c5';
          ctx.fillRect(-10, y - 35, 20, 4);
          ctx.fillStyle = '#487b7c';
          ctx.fillRect(-4, y - 27, 8, 13);
          ctx.fillStyle = '#e6d49d';
          ctx.fillRect(-1, y - 24, 2, 5);
          ctx.fillStyle = '#8b9486';
          ctx.fillRect(-9, y - 4, 18, 4);
        }
      }
      return;
    }

    pixelShape(ctx, '#68746a', [-half, -30, half, -30, half, -6, half - 5, -6, half - 5, -15, half - 10, -21, -half + 10, -21, -half + 5, -15, -half + 5, -6, -half, -6]);
    ctx.fillStyle = '#adb19e';
    ctx.fillRect(-half, -30, w, 7);
    ctx.fillStyle = '#d0cbbb';
    ctx.fillRect(-half, -29, w, 2);
    for (let x = -half + 1; x < half; x += 8) {
      ctx.fillStyle = '#a4aa9a';
      ctx.fillRect(x, -32, 6, 5);
      ctx.fillStyle = '#e0d9c5';
      ctx.fillRect(x, -32, 6, 2);
    }
    for (const x of [-half + 1, half - 4]) {
      ctx.fillStyle = '#b6b6a1';
      ctx.fillRect(x, -18, 3, 11);
      ctx.fillStyle = '#889384';
      ctx.fillRect(x, -12, 3, 1);
    }
    if (!overWater) {
      ctx.fillStyle = '#447a76';
      ctx.fillRect(-3, -25, 6, 7);
      ctx.fillStyle = '#e0ca91';
      ctx.fillRect(-1, -23, 2, 3);
    }
  }

  drawGate(ctx, { w }, tick) {
    const edge = w / 2;
    for (const x of [-edge - 6, edge + 6]) {
      ctx.fillStyle = '#777f75';
      ctx.fillRect(x - 8, -36, 16, 36);
      ctx.fillStyle = '#b4b4a0';
      ctx.fillRect(x - 8, -35, 11, 34);
      ctx.fillStyle = '#d7cdb1';
      ctx.fillRect(x - 9, -39, 18, 5);
      pixelShape(ctx, '#426878', [x - 11, -39, x, -56, x + 11, -39]);
      pixelShape(ctx, '#618696', [x - 11, -39, x, -56, x - 2, -39]);
      ctx.fillStyle = '#476772';
      ctx.fillRect(x - 3, -27, 6, 13);
      ctx.fillStyle = '#cfc289';
      ctx.fillRect(x - 1, -24, 2, 2);
    }
    pixelShape(ctx, '#68746a', [-edge, -17, -edge, -35, edge, -35, edge, -17, edge - 10, -26, -edge + 10, -26]);
    ctx.fillStyle = '#d0cbbb';
    ctx.fillRect(-edge, -35, w, 3);
    ctx.fillStyle = '#a9aa97';
    ctx.fillRect(-edge, -30, w, 2);
    const lean = Math.round(Math.sin(tick * 0.07) * 2);
    pixelShape(ctx, '#467f7a', [-6, -34, 6, -34, 6 + lean, -21, lean, -24, -6 + lean, -21]);
    ctx.fillStyle = '#e8d8a6';
    ctx.fillRect(-1, -31, 2, 5);
  }

  drawTree(ctx, { x, y }) {
    const light = (x + y) % 3 ? '#8ea463' : '#afba78';
    pixelShape(ctx, 'rgba(42, 63, 43, .23)', [-7, -1, 10, -2, 14, 1, 7, 4, -7, 3]);
    ctx.fillStyle = '#765743';
    ctx.fillRect(-2, -15, 4, 15);
    ctx.fillStyle = '#a77e53';
    ctx.fillRect(-2, -12, 1, 11);
    pixelShape(ctx, '#355247', [-14, -15, -12, -24, -7, -28, 2, -30, 11, -25, 14, -18, 12, -11, 6, -8, -6, -9, -11, -11]);
    pixelShape(ctx, '#587956', [-13, -17, -9, -25, -5, -28, 3, -29, 10, -24, 12, -17, 8, -13, 3, -11, -7, -12]);
    pixelShape(ctx, light, [-10, -21, -7, -26, -1, -28, 4, -26, 6, -23, 4, -20, -1, -19, -5, -16, -9, -18]);
    pixelShape(ctx, '#71915e', [0, -20, 5, -23, 10, -21, 10, -17, 7, -15, 2, -16]);
    ctx.fillStyle = '#bece83';
    ctx.fillRect(-5, -26, 4, 1);
    ctx.fillRect(1, -23, 3, 1);
  }
}
