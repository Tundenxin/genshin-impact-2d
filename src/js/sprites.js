// Shared sprite registry for the world, inventory, and Wish screens.

const SpriteCache = new Map();

function compilePixelGrid(grid, palette) {
  const h = grid.length;
  const w = grid[0].length;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;

  for (let y = 0; y < h; y++) {
    const row = grid[y];
    for (let x = 0; x < row.length; x++) {
      const ch = row[x];
      if (ch === '.' || ch === ' ') continue;
      const color = palette[ch];
      if (!color) continue;
      ctx.fillStyle = color;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  return canvas;
}

// === UI & ELEMENT PIXEL ART (16x16) ===
const UI_SPRITES = {
  primogem: {
    palette: {
      'O': '#2a2a4a',
      'L': '#e8fbff',
      'C': '#96e4ff',
      'B': '#63b8f2',
      'P': '#d9b5ff',
      'W': '#ffffff'
    },
    grid: [
      '.......OO.......',
      '......OLLO......',
      '.....OLWWLO.....',
      '.....OLCCLO.....',
      '....OLCBBCLO....',
      '..OOOCCBBBCOOO..',
      '.OLWWCCBBBCCPLO.',
      'OLWCCCCBBBCCPPLO',
      'OLCCCCBBBBCCPPPO',
      '.OLCCCBBBBCCPPO.',
      '..OOOCBBBBCOOO..',
      '....OCBBBBCO....',
      '.....OCBBCO.....',
      '.....OCPPCO.....',
      '......OPPO......',
      '.......OO.......'
    ]
  },
  intertwined: {
    palette: {
      'O': '#241c38',
      'P': '#ff9ce6',
      'M': '#d866c4',
      'C': '#88e8ff',
      'B': '#4ca4e8',
      'W': '#ffffff',
      'G': '#ffe28a'
    },
    grid: [
      '......OOOO......',
      '....OOPPPPOO....',
      '...OPWWPPCCPO...',
      '..OPWPPPPPCCBO..',
      '.OPPPPPGGCCCBO..',
      '.OPPMMPGGCCBBBO.',
      'OPPMMMGGGGCCBBBO',
      'OPMMMWGGGGWBBBOO',
      'OPMMGGGGGGGBBBOO',
      '.OMMMGGPPGGGBBO.',
      '.OMMMPPPPPBBBBO.',
      '..OMMPPPPPBBBO..',
      '...OMMPPPBBBO...',
      '....OOMMMBOO....',
      '......OOOO......',
      '................'
    ]
  },
  acquaint: {
    palette: {
      'O': '#1b2b44',
      'L': '#e6fbff',
      'C': '#84dcff',
      'B': '#4298df',
      'D': '#2864a8',
      'W': '#ffffff',
      'G': '#fff0a8'
    },
    grid: [
      '......OOOO......',
      '....OOLLLLOO....',
      '...OLWWLLCCLO...',
      '..OLWLLCCCCBBO..',
      '.OLLLCGGGGCCBBO.',
      '.OLCCGGWWGGCBBO.',
      'OLCCCGGGGGGCBDBO',
      'OLCCGGWWWWGGCBDO',
      'OLCCCGGGGGGCBBDO',
      '.OCCCGGWWGGCBDO.',
      '.OBCCCGGGGCBDBO.',
      '..OBBCCCCCCDBO..',
      '...OBBBCCBBDO...',
      '....OOBBBDOO....',
      '......OOOO......',
      '................'
    ]
  },
  starglitter: {
    palette: {
      'O': '#3d2410',
      'G': '#ffe76b',
      'A': '#f2a830',
      'P': '#d966c8',
      'W': '#ffffff'
    },
    grid: [
      '.......OO.......',
      '......OGGO......',
      '.....OGWWGO.....',
      '.....OGGGGO.....',
      '....OAGGGGPO....',
      '..OOAAGGGGAPOO..',
      '.OGWWGGGGGGAPGO.',
      'OGWGGGGGGGGGGPGO',
      'OGGGGGGGGGGGPPGO',
      '.OGGGGGGGGPAPGO.',
      '..OOAAGGGGAPOO..',
      '....OAAGGGPO....',
      '.....OAGGPO.....',
      '.....OAGGAO.....',
      '......OAAO......',
      '.......OO.......'
    ]
  },
  stardust: {
    palette: {
      'O': '#1e2040',
      'L': '#b4e4ff',
      'B': '#5a94e8',
      'P': '#9c6be8',
      'W': '#ffffff'
    },
    grid: [
      '.......OO.......',
      '......OLLO......',
      '.....OLWWLO.....',
      '....OLLBBLLO....',
      '...OLBBBBPPLO...',
      '..OLBBPPPPBBLO..',
      '.OLBBPWWWWPBBLO.',
      'OLBBPPWWWWPPBBLO',
      '.OBBPPWWWWPPBBO.',
      '..OBBPPPPPPBBO..',
      '...OBBBBBPPBO...',
      '....OBBBBBBO....',
      '.....OBBBBO.....',
      '......OBBO......',
      '.......OO.......',
      '................'
    ]
  },
  chest: {
    palette: {
      'O': '#2a1810',
      'W': '#ffe885',
      'G': '#e5a42e',
      'B': '#9e532b',
      'D': '#6b3216',
      'C': '#66e4ff'
    },
    grid: [
      '................',
      '..OOOOOOOOOOOO..',
      '.OGGGGGGGGGGGGO.',
      '.OGBBBBBBBBBBGO.',
      'OOGBBBBWWBBBBGOO',
      'OGBBBBWCCWBBBBGO',
      'OGGGGGGGGGGGGGGO',
      'OOGGGGWWWWGGGGOO',
      'ODDDDWWCCWWDDDDO',
      'ODGGGGWWWWGGGGDO',
      'ODBBBBBBBBBBBBDO',
      'ODBBBBBBBBBBBBDO',
      'ODGGGGGGGGGGGGDO',
      '.OOOOOOOOOOOOOO.',
      '................',
      '................'
    ]
  },
  chest_wood: {
    palette: {
      'O': '#26140c',
      'W': '#b8834d',
      'G': '#78502c',
      'B': '#8f552d',
      'D': '#593118',
      'C': '#d4b475'
    },
    grid: [
      '................',
      '..OOOOOOOOOOOO..',
      '.OGGGGGGGGGGGGO.',
      '.OGBBBBBBBBBBGO.',
      'OOGBBBBWWBBBBGOO',
      'OGBBBBWCCWBBBBGO',
      'OGGGGGGGGGGGGGGO',
      'OOGGGGWWWWGGGGOO',
      'ODDDDWWCCWWDDDDO',
      'ODGGGGWWWWGGGGDO',
      'ODBBBBBBBBBBBBDO',
      'ODBBBBBBBBBBBBDO',
      'ODGGGGGGGGGGGGDO',
      '.OOOOOOOOOOOOOO.',
      '................',
      '................'
    ]
  },
  chest_silver: {
    palette: {
      'O': '#182438',
      'W': '#ffffff',
      'G': '#c8d6eb',
      'B': '#7d92b5',
      'D': '#4e6080',
      'C': '#7ce8ff'
    },
    grid: [
      '................',
      '..OOOOOOOOOOOO..',
      '.OGGGGGGGGGGGGO.',
      '.OGBBBBBBBBBBGO.',
      'OOGBBBBWWBBBBGOO',
      'OGBBBBWCCWBBBBGO',
      'OGGGGGGGGGGGGGGO',
      'OOGGGGWWWWGGGGOO',
      'ODDDDWWCCWWDDDDO',
      'ODGGGGWWWWGGGGDO',
      'ODBBBBBBBBBBBBDO',
      'ODBBBBBBBBBBBBDO',
      'ODGGGGGGGGGGGGDO',
      '.OOOOOOOOOOOOOO.',
      '................',
      '................'
    ]
  },
  chest_purple: {
    palette: {
      'O': '#1f0c36',
      'W': '#ffe885',
      'G': '#b86bff',
      'B': '#5b2896',
      'D': '#381563',
      'C': '#ff85e8'
    },
    grid: [
      '................',
      '..OOOOOOOOOOOO..',
      '.OGGGGGGGGGGGGO.',
      '.OGBBBBBBBBBBGO.',
      'OOGBBBBWWBBBBGOO',
      'OGBBBBWCCWBBBBGO',
      'OGGGGGGGGGGGGGGO',
      'OOGGGGWWWWGGGGOO',
      'ODDDDWWCCWWDDDDO',
      'ODGGGGWWWWGGGGDO',
      'ODBBBBBBBBBBBBDO',
      'ODBBBBBBBBBBBBDO',
      'ODGGGGGGGGGGGGDO',
      '.OOOOOOOOOOOOOO.',
      '................',
      '................'
    ]
  },
  elem_pyro: {
    palette: { 'O': '#33100a', 'R': '#ff4d2e', 'Y': '#ffb84d', 'W': '#fff0b3' },
    grid: [
      '.......OO.......',
      '......ORRO......',
      '.....ORRRO......',
      '....ORRYRRO.....',
      '....ORYWRRO.....',
      '...ORRYWRRRO....',
      '..ORRRYYRRRRO...',
      '..ORRYWWYRRRO...',
      '.ORRRWWWWWRRRO..',
      '.ORRWWYYWWWRRO..',
      '.ORRWWYYWWWRRO..',
      '..ORRYYYYRRRO...',
      '..OORRRRRRROO...',
      '...OORRRRROO....',
      '.....OOOOOO.....',
      '................'
    ]
  },
  elem_hydro: {
    palette: { 'O': '#0a223a', 'B': '#2d9cff', 'C': '#78e2ff', 'W': '#e8fbff' },
    grid: [
      '.......OO.......',
      '......OBBO......',
      '.....OBCCBO.....',
      '....OBCWWCBO....',
      '....OBCCCCBO....',
      '...OBCCBBCCBO...',
      '..OBCBBBBBCBO...',
      '..OBCBBBBBCBO...',
      '.OBCCBBBBBBCBO..',
      '.OBCBBWWWWBCBO..',
      '.OBCBBWWWWBCBO..',
      '..OBCBBBBBCBO...',
      '..OOBBBBBBBBO...',
      '...OOBBBBBBOO...',
      '.....OOOOOO.....',
      '................'
    ]
  },
  elem_electro: {
    palette: { 'O': '#220e3d', 'P': '#a855f7', 'L': '#e2b3ff', 'W': '#ffffff' },
    grid: [
      '......OOOOO.....',
      '.....OPLLLPO....',
      '....OPLWWLPO....',
      '....OPLLPO......',
      '...OPLLLPO......',
      '..OPLWWLPOOOO...',
      '..OPLLLLLLLLPO..',
      '...OOOOPPLWLLPO.',
      '......OPLWWLPO..',
      '.....OPLLWWPO...',
      '....OPLLPPPO....',
      '....OPLLPO......',
      '...OPLLPO.......',
      '...OPLPO........',
      '....OOO.........',
      '................'
    ]
  },
  elem_cryo: {
    palette: { 'O': '#0f2d3a', 'C': '#64d8ff', 'L': '#c4f5ff', 'W': '#ffffff' },
    grid: [
      '.......OO.......',
      '......OWWO......',
      '..OO..OCCO..OO..',
      '..OCOOOCCOOOCO..',
      '...OCCLLLLCCO...',
      '....OCLWWLCO....',
      '.OO.OCWWWWCO.OO.',
      'OWWCCWWWWWWCCWWO',
      '.OO.OCWWWWCO.OO.',
      '....OCLWWLCO....',
      '...OCCLLLLCCO...',
      '..OCOOOCCOOOCO..',
      '..OO..OCCO..OO..',
      '......OWWO......',
      '.......OO.......',
      '................'
    ]
  },
  elem_anemo: {
    palette: { 'O': '#0a3328', 'G': '#38e8aa', 'L': '#a6ffdf', 'W': '#ffffff' },
    grid: [
      '.....OOOOOO.....',
      '...OOGGGGGGOO...',
      '..OGGLLLLLLGGO..',
      '.OGLWWWWWWWWLGO.',
      '.OGWGGGGGGOOWGO.',
      '.OGWGGOOO...OGO.',
      '..OOGGO...OOGGO.',
      '....OGG..OGWLLGO',
      '.....OGG.OGWWLGO',
      '..OO..OGG.OOGGO.',
      '.OGG...OGGO.....',
      '.OGWGOOOGGGOO...',
      '..OGLWWWWWWLGO..',
      '...OOGGGGGGOO...',
      '.....OOOOOO.....',
      '................'
    ]
  },
  elem_geo: {
    palette: { 'O': '#332208', 'Y': '#f5b82e', 'L': '#ffe885', 'W': '#ffffff' },
    grid: [
      '.......OO.......',
      '......OYYO......',
      '.....OYLLYO.....',
      '....OYLWWLYO....',
      '...OYYLLLLYYO...',
      '..OYLYYYYYYLYO..',
      '.OYYLYYWWYYLYYO.',
      'OYYLYYWWWWYYLYYO',
      '.OYYLYYWWYYLYYO.',
      '..OYLYYYYYYLYO..',
      '...OYYLLLLYYO...',
      '....OYLWWLYO....',
      '.....OYLLYO.....',
      '......OYYO......',
      '.......OO.......',
      '................'
    ]
  },
  elem_dendro: {
    palette: { 'O': '#18330c', 'G': '#78d936', 'L': '#c6ff80', 'W': '#ffffff' },
    grid: [
      '.......OO.......',
      '......OGGO......',
      '.....OGLLGO.....',
      '....OGLLLLGO....',
      '...OGLLWWLLGO...',
      '..OGGLWWWWLGGO..',
      '.OGGGLWWWWLGGGO.',
      '.OGGGLLWWLLGGGO.',
      '.OGGGGGWWGGGGGO.',
      '..OGGGGWWGGGGO..',
      '..OOGGGWWGGGOO..',
      '...OOGGWWGGOO...',
      '....OOOWWOOO....',
      '.......OO.......',
      '................',
      '................'
    ]
  },
  map_compass: {
    palette: { 'O': '#1e1726', 'G': '#ffd452', 'A': '#c78c28', 'B': '#3a86ff', 'R': '#ff4d4d', 'W': '#ffffff' },
    grid: [
      '......OOOO......',
      '.....OGGGGO.....',
      '....OGWWWWGO....',
      '..OOOGGGGGGOOO..',
      '.OGGGGGWWGGGGGO.',
      '.OGGGBBWWBBBGO..',
      'OGGGBBRWWRBBBGO.',
      'OGGGBBWWWWBBBGO.',
      'OGGGWWRWWGGWWGO.',
      'OGGGBBWWWWBBBGO.',
      '.OGGBBWWWWBBGO..',
      '.OGGGGGWWGGGGGO.',
      '..OOOGGGGGGOOO..',
      '....OOGGGGOO....',
      '......OOOO......',
      '................'
    ]
  },
  butterfly_pyro: {
    palette: { 'O': '#330d0a', 'R': '#ff452b', 'Y': '#ffc247', 'W': '#fff5b8' },
    grid: [
      '................',
      '..OOO......OOO..',
      '.ORRYO....OYRRO.',
      'ORRYWRO..ORWYRRO',
      'ORRYWROOORRWYRRO',
      '.ORRRROOORRRRRO.',
      '..OORROWWORROO..',
      '...ORROYYORRO...',
      '..ORRROYYORRRO..',
      '..ORRO....ORRO..',
      '...OO......OO...',
      '................',
      '................',
      '................',
      '................',
      '................'
    ]
  },
  wpn_homa: {
    palette: { 'O': '#24080d', 'R': '#ff3829', 'F': '#ff8c38', 'Y': '#fff5ba', 'G': '#e0a938', 'L': '#ffe680', 'D': '#8c1922', 'S': '#4a0f18' },
    grid: [
      '..................OOOO..',
      '.................ORFYRO.',
      '................ORFFYYRO',
      '...............ORFYFYRO.',
      '.............OOORFFRRO..',
      '............OGLORFFROO..',
      '...........OGGLORRRGGGO.',
      '...........OGDOORDRLGGO.',
      '..........OOGGDDDDRGGO..',
      '..........ORRGDDDDGGO...',
      '.........ORFYRGGGOO.....',
      '.........OORROSDGO......',
      '..........OOOSDSO.......',
      '...........OSDSO........',
      '..........OSGSO.........',
      '.........OSDSO..........',
      '........OSDSO...........',
      '.......OSGSO............',
      '......OSDSO.............',
      '.....OSDSO..............',
      '....OGGSO...............',
      '...OGLO.................',
      '...OOO..................',
      '........................'
    ]
  },
  wpn_engulfing: {
    palette: { 'O': '#1c082e', 'W': '#ffffff', 'S': '#e4ccff', 'P': '#b45aff', 'V': '#6822a6', 'G': '#f0be42', 'L': '#fff099', 'H': '#3c155e' },
    grid: [
      '..................OOOOO.',
      '................OOWWWWWO',
      '..............OOWWSSSWWO',
      '.............OWWSSPPSSO.',
      '............OWWSPPPSSO..',
      '...........OWWSPPVSSO...',
      '..........OWWSPPVSSO....',
      '.........OWWSPPVVSO.....',
      '........OOGGPVVVSO......',
      '.......OGGLGGVVOO.......',
      '......OGGPHGGGO.........',
      '.....OGGPHHHGLGO........',
      '....OOGHHHHOPPPPO.......',
      '....OHHHHO..OPVVPO......',
      '....OHHHO....OPVO.......',
      '...OHGHO......OO........',
      '..OHHHO.................',
      '.OHHHO..................',
      'OHGHO...................',
      'OGGHO...................',
      'OGLO....................',
      'OOO.....................',
      '........................',
      '........................'
    ]
  },
  wpn_splendor: {
    palette: { 'O': '#0e1d36', 'W': '#ffffff', 'L': '#80e5ff', 'B': '#2d7be0', 'G': '#f5cf5b', 'Y': '#fff5b8', 'D': '#193b6e' },
    grid: [
      '........................',
      '...................OOOO.',
      '..................OWWWO.',
      '.................OWLLWO.',
      '................OWLBWO..',
      '...............OWLBWO...',
      '..............OWLBWO....',
      '.............OWLBWO.....',
      '............OWLBWO......',
      '...........OWLBWO.......',
      '..........OWLBWO........',
      '.........OWLBWO.........',
      '........OWLBWO..........',
      '......OOGLLGOO..........',
      '.....OGGLLLLGGO.........',
      '....OGGYWLLWYGO.........',
      '.....OOGGBBGGO..........',
      '......OODDOO............',
      '.....ODDDO..............',
      '....ODGDO...............',
      '...OGGYO................',
      '...OOOO.................',
      '........................',
      '........................'
    ]
  },
  wpn_wgs: {
    palette: { 'O': '#1a0c0e', 'R': '#c92e2e', 'L': '#ff6b57', 'D': '#4a2b2e', 'G': '#6e5252', 'S': '#2e1b1d', 'W': '#ffb8a8' },
    grid: [
      '........................',
      '.................OOOOO..',
      '................ORLLLRO.',
      '...............ORLLWRRO.',
      '..............ORLRRROO..',
      '.............ORLRRRO....',
      '............ORLRRRO.....',
      '...........ORLRRRO......',
      '..........ORLRRRO.......',
      '.........ORLRRRO........',
      '........ORLRRRO.........',
      '.......ORLRRRO..........',
      '......ORLRRRO...........',
      '....OOORLRRO............',
      '...OGGGRRGOO............',
      '..OGGDDDDGGGO...........',
      '...OOOSSSOOO............',
      '.....OSSSO..............',
      '....OSSSO...............',
      '...OSSSO................',
      '..OGGGO.................',
      '..OOOO..................',
      '........................',
      '........................'
    ]
  },
  wpn_floating_dreams: {
    palette: { 'O': '#1a2e22', 'G': '#d9b55b', 'Y': '#fff2a6', 'E': '#42e388', 'L': '#a6ff85', 'W': '#f5f8ff', 'S': '#c4d4f0' },
    grid: [
      '........................',
      '...........OO...........',
      '..........OLLO..........',
      '.........OELLO....OO....',
      '.........OGGGO...OLLO...',
      '........OOWWWO..OELOO...',
      '.......OOGGGGGOOELO.....',
      '..OOOO..OWEEEEEOO.......',
      '.OWSSOOWWGGGGGGGOOOO....',
      '..OOWSWGEEEEEEEWGOLLO...',
      '...OOWSWGEEEEEWGGO.OLO..',
      '....OOWSSGGGGGWGO..OLO..',
      '.....OOWSSSSWWGO..OELO..',
      '......OOWSSSSGOOOELLO...',
      '.......OOGEEGGGOOOO.....',
      '........OOGGGO..........',
      '.........OGEO...........',
      '.......OOOGGOOO.........',
      '......OGGGGGGGGO........',
      '......OOOOOOOOOO........',
      '........................',
      '........................',
      '........................',
      '........................'
    ]
  },
  wpn_six_eyes: {
    palette: { 'O': '#0f162b', 'B': '#3498ff', 'C': '#7ce8ff', 'W': '#ffffff', 'D': '#1b3d7a', 'P': '#b88cff' },
    grid: [
      '........................',
      '........................',
      '........................',
      '........................',
      '......OOOO....OOOO......',
      '....OOBBBBO..OBBBBOO....',
      '...OBCCCCCCBOCCCCCCBO...',
      '..OBCCWWWWCCWWCCWWWWBO..',
      '..OBCCWDDWCCWWCCWDDWBO..',
      '..OBCCWDPWCCWWCCWPDWBO..',
      '..OBCCWWWWCCWWCCWWWWBO..',
      '...OBCCCCCCBOCCCCCCBO...',
      '....OOBBBBO..OBBBBOO....',
      '......OOOO....OOOO......',
      '........................',
      '........................',
      '.....O..O......O..O.....',
      '......CC........CC......',
      '........................',
      '........................',
      '........................',
      '........................',
      '........................',
      '........................'
    ]
  },
  petrified_tree: {
    palette: {
      'C': 'rgba(130, 224, 255, 0.72)',
      'L': 'rgba(205, 245, 255, 0.86)',
      'W': 'rgba(255, 255, 255, 0.94)',
      'B': 'rgba(72, 168, 235, 0.65)',
      'S': 'rgba(180, 215, 245, 0.55)',
      'G': 'rgba(255, 220, 120, 0.9)'
    },
    grid: [
      '........LLLLLLLL........',
      '......LLWWWWWWWWLL......',
      '....LLWWCCCCCCCCWWLL....',
      '...LWWCCLLLLLLLLCCWWL...',
      '..LWCLLWWWWWWWWWWLLCWL..',
      '..LWCLWWCCCCCCCCWWLCWL..',
      '.LWCLLWCCLLLLLLCCWLLCWL.',
      '.LCCCLWCLWWGGWWLCWLCCCL.',
      '.BCCCLCCLWWGGWWLCCLCCCB.',
      '..BCCCLCCLLLLLLCCLCCCB..',
      '..BBCCCCLLLLLLLLCCCCBB..',
      '...BBBCCCCCCCCCCCCBBB...',
      '.....BBBCLLLLLLCBBB.....',
      '.......BBCWWWWCBB.......',
      '........BCWWWWCB........',
      '........BCLLLLCB........',
      '........BCLLLLCB........',
      '.......BBCWWWWCBB.......',
      '.......BBCWWWWCBB.......',
      '......BBCCWWWWCCBB......',
      '......BBCCLLLLCCBB......',
      '.....BBBCCWWWWCCBBB.....',
      '....SSSSBCWWWWCBSSSS....',
      '...SSSSSBCLLLLCBSSSSS...',
      '..SSSSSSBBBBBBBBSSSSSS..',
      '...SSSSSSSSSSSSSSSSSS...',
      '....SSSSSSSSSSSSSSSS....',
      '........................'
    ]
  },
  domain_gate: {
    palette: { 'O': '#161b2e', 'S': '#6d7999', 'L': '#a6b5db', 'D': '#3a4361', 'B': '#3b8eff', 'C': '#8ce8ff', 'W': '#ffffff' },
    grid: [
      '......OOOOOOOOOOOO......',
      '....OOLLLLLLLLLLLLOO....',
      '...OLSSSSSSSSSSSSSSLO...',
      '..OLSDDDDDDDDDDDDDDSLO..',
      '..OLSDDBBBBBBBBBBDDDSO..',
      '.OLSDDBCCCCCCCCCCBBDDSO.',
      '.OLSDDBCWWWWWWWWCBBDDSO.',
      '.OLSDDBCWCCCCCCWCBBDDSO.',
      '.OLSDDBCWCCWWCCWCBBDDSO.',
      '.OLSDDBCWCCWWCCWCBBDDSO.',
      '.OLSDDBCWCCCCCCWCBBDDSO.',
      '.OLSDDBCWWWWWWWWCBBDDSO.',
      '.OLSDDBCCCCCCCCCCBBDDSO.',
      '.OLSDDDBBBBBBBBBBDDDDSO.',
      '.OLSDDDDDDDDDDDDDDDDDSO.',
      '.OLSDDDCCCCCCCCCCDDDDSO.',
      '.OLSDDDCWWWWWWWWCDDDDSO.',
      '.OLSDDDCCCCCCCCCCDDDDSO.',
      '.OLSDDDDDDDDDDDDDDDDDSO.',
      '.OLSSSSSSSSSSSSSSSSSSLO.',
      '..OOOOOOOOOOOOOOOOOOOO..',
      '........................',
      '........................',
      '........................'
    ]
  },
  bag_icon: {
    palette: { 'O': '#241610', 'B': '#9e5c34', 'L': '#cfa06e', 'D': '#6b381b', 'G': '#ffd452', 'W': '#fff5c0' },
    grid: [
      '.....OOOOOO.....',
      '....OBBBBBBO....',
      '....OB....BO....',
      '..OOOBBBBBBOOO..',
      '.OBLLLLLLLLLLBO.',
      '.OBBBBBBBBBBBBO.',
      '.OBBGGGGGGGGBBO.',
      '.OBBGWWWWWWGBBO.',
      '.ODDDGGGGGGDDDO.',
      '.ODBBBBBBBBBBDO.',
      '.ODBBDDDDDDBBDO.',
      '.ODBBBBBBBBBBDO.',
      '.ODDDDDDDDDDDDO.',
      '..OOOOOOOOOOOO..',
      '................',
      '................'
    ]
  },
  mat_ore: {
    palette: { 'O': '#181430', 'P': '#b86bff', 'L': '#e6b8ff', 'W': '#ffffff', 'B': '#5294ff' },
    grid: [
      '.......OO.......',
      '......OLLO......',
      '.....OLWWLO.....',
      '....OLPWWPLO....',
      '...OOBPPPPBOO...',
      '..OBBLPPPPPLBO..',
      '.OBWWLPPPPPPBBO.',
      '.OBBBPPPPPPPPOO.',
      '..OOBBPPPPPPBO..',
      '...OBBPPPPBBO...',
      '....OBPPPPBO....',
      '.....OBPPBO.....',
      '......OBBO......',
      '.......OO.......',
      '................',
      '................'
    ]
  },
  mat_mask: {
    palette: { 'O': '#1c1518', 'W': '#f2ede4', 'D': '#c4b8a8', 'R': '#d93829' },
    grid: [
      '..OO........OO..',
      '.OWWO......OWWO.',
      '..OWWOOOOOOWWO..',
      '...OWWWWWWWWO...',
      '..OWWDDDDDDWWO..',
      '..OWDOOWWODWWO..',
      '..OWWWWWWWWWWO..',
      '...OOWWRRWWOO...',
      '....OWWWWWWO....',
      '.....OOWWOO.....',
      '......OOOO......',
      '................',
      '................',
      '................',
      '................',
      '................'
    ]
  },
  mat_slime: {
    palette: { 'O': '#142640', 'C': '#7ce8ff', 'L': '#d4fbff', 'W': '#ffffff', 'B': '#3a86ff' },
    grid: [
      '......OOOO......',
      '.....OCCCCO.....',
      '....OCLLLLCO....',
      '...OCCWWWWCCO...',
      '..OBCCCCCCCCBO..',
      '..OBCCLLLLCCBO..',
      '..OBCCCCCCCCBO..',
      '.OBBCCCCCCCCBBO.',
      '.OBBBBBBBBBBBBO.',
      '..OOBBBBBBBBOO..',
      '....OOOOOOOO....',
      '................',
      '................',
      '................',
      '................',
      '................'
    ]
  },
  mat_core: {
    palette: { 'O': '#241812', 'G': '#ff9d2e', 'Y': '#ffd452', 'W': '#ffffff', 'D': '#6e523a' },
    grid: [
      '....OOOOOOOO....',
      '..OODDDDDDDDOO..',
      '.ODDDGGGGGGDDDO.',
      '.ODGGYYYYYYGGDO.',
      'ODGGYYWWWWYYGGDO',
      'ODGYYWWWWWWYYGDO',
      'ODGGYYWWWWYYGGDO',
      '.ODGGYYYYYYGGDO.',
      '.ODDDGGGGGGDDDO.',
      '..OODDDDDDDDOO..',
      '....OOOOOOOO....',
      '................',
      '................',
      '................',
      '................',
      '................'
    ]
  },
  mat_branch: {
    palette: { 'O': '#1c120d', 'B': '#6e4226', 'L': '#a86b3e', 'C': '#7ce8ff', 'G': '#78d936' },
    grid: [
      '..........OOO...',
      '.........OCCO...',
      '........OBBO....',
      '...OO..OBLO.....',
      '..OGGOOBLO......',
      '...OOBBLOO......',
      '....OBLO..OOO...',
      '...OBLO..OCCO...',
      '..OBBO..OBBO....',
      '..OBO..OBLO.....',
      '..OO..OBLO......',
      '.....OBBO.......',
      '....OBBO........',
      '....OOO.........',
      '................',
      '................'
    ]
  },
  mat_mora: {
    palette: { 'O': '#332008', 'G': '#ffd452', 'A': '#d99624', 'W': '#fff7c2' },
    grid: [
      '....OOOOOOOO....',
      '..OOGGGGGGGGOO..',
      '.OGGWWWWWWWWGGO.',
      '.OGWWGGGGGGWWGO.',
      'OGWGGAAAAAAAGGWO',
      'OGWGAAWWWWAAAGWO',
      'OGWGAAWWWWAAAGWO',
      'OGWGGAAAAAAAGGWO',
      '.OGWWGGGGGGWWGO.',
      '.OGGAAAAAAAAAGO.',
      '..OOAAAAAAAAOO..',
      '....OOOOOOOO....',
      '................',
      '................',
      '................',
      '................'
    ]
  },
};

// === WEAPON PIXEL ART (16x16) ===

// === CHARACTER PIXEL ART GENERATOR (20x24 Chibi Pixel Sprites) ===
// Generates distinct 20x24 pixel-art chibi sprites with custom hat, hair, eyes, outfit & accent!
const CHAR_DESIGNS = {
  char_hutao:      { hair: '#4a2b26', hairHi: '#78463e', skin: '#ffe0cc', eye: '#ff5252', outfit: '#331c20', trim: '#d93829', hat: 'hutao', twinTail: true, aura: '#ff6b4a' },
  char_furina:     { hair: '#d8e6f5', hairHi: '#ffffff', skin: '#ffe4d6', eye: '#3b82f6', outfit: '#1b356e', trim: '#60c4ff', hat: 'tophat', bob: true, aura: '#4cc2ff' },
  char_raiden:     { hair: '#5b3a82', hairHi: '#8d62bd', skin: '#ffe0d4', eye: '#b466ff', outfit: '#432266', trim: '#e6b8ff', hat: 'hairpin', longHair: true, aura: '#c47dff' },
  char_nahida:     { hair: '#f0f5ea', hairHi: '#b6e68a', skin: '#ffe6d8', eye: '#73d94e', outfit: '#ffffff', trim: '#68c942', hat: 'leafcrown', sideTail: true, aura: '#96e64a' },
  char_zhongli:    { hair: '#422d22', hairHi: '#e6a03c', skin: '#ffdcc8', eye: '#f5b82e', outfit: '#3b2b20', trim: '#ffd059', hat: 'none', shortHair: true, aura: '#ffc64a' },
  char_kazuha:     { hair: '#f0ebe1', hairHi: '#e64d3d', skin: '#ffe2d0', eye: '#e05b47', outfit: '#2b2224', trim: '#ff7052', hat: 'ahoge', shortHair: true, aura: '#5cf2b8' },
  char_ayaka:      { hair: '#b8d8f0', hairHi: '#e8f6ff', skin: '#ffe6de', eye: '#68a8e8', outfit: '#2b3e6b', trim: '#9ce0ff', hat: 'hairpin', longHair: true, aura: '#8ce8ff' },
  char_arlecchino: { hair: '#e8edf2', hairHi: '#242730', skin: '#fce4e0', eye: '#ff3333', outfit: '#1c1b24', trim: '#cc2936', hat: 'none', longHair: true, aura: '#ff4d3b' },

  char_diluc:      { hair: '#c92626', hairHi: '#ff5247', skin: '#ffe0cc', eye: '#e03131', outfit: '#221f26', trim: '#c93434', hat: 'none', longHair: true, aura: '#ff6b4a' },
  char_keqing:     { hair: '#9a7ec9', hairHi: '#cdb5ff', skin: '#ffe2d4', eye: '#a66eff', outfit: '#3f2e63', trim: '#d9b5ff', hat: 'catbuns', twinTail: true, aura: '#c47dff' },
  char_mona:       { hair: '#382a59', hairHi: '#6b4ca3', skin: '#ffe2d8', eye: '#66d4a8', outfit: '#29224d', trim: '#ffd257', hat: 'witch', twinTail: true, aura: '#4cc2ff' },
  char_qiqi:       { hair: '#9a8cc2', hairHi: '#c4b8eb', skin: '#e8ebf5', eye: '#d973a6', outfit: '#333b66', trim: '#e07a9c', hat: 'talisman', longHair: true, aura: '#8ce8ff' },
  char_jean:       { hair: '#f0cf6e', hairHi: '#fff0ad', skin: '#ffe2d0', eye: '#4a9ec7', outfit: '#2d4b7a', trim: '#f2cc59', hat: 'ribbon', ponytail: true, aura: '#5cf2b8' },
  char_tighnari:   { hair: '#1c2b26', hairHi: '#42b87a', skin: '#ffe0c8', eye: '#99d452', outfit: '#264d36', trim: '#f2b844', hat: 'foxears', bob: true, aura: '#96e64a' },
  char_dehya:      { hair: '#2b2024', hairHi: '#7a4a3a', skin: '#ebbc98', eye: '#57b8ff', outfit: '#3d1d1f', trim: '#f0b844', hat: 'catbuns', longHair: true, aura: '#ff6b4a' },

  char_bennett:    { hair: '#e8e8ee', hairHi: '#ffffff', skin: '#ffdac2', eye: '#60cf64', outfit: '#63422b', trim: '#e65539', hat: 'goggles', shortHair: true, aura: '#ff6b4a' },
  char_xingqiu:    { hair: '#203b6b', hairHi: '#4776c7', skin: '#ffe2d0', eye: '#f2b84b', outfit: '#1f4e8c', trim: '#f2cb57', hat: 'none', bob: true, aura: '#4cc2ff' },
  char_xiangling:  { hair: '#242b47', hairHi: '#4b598a', skin: '#ffe0cc', eye: '#e89638', outfit: '#b83526', trim: '#ffcf40', hat: 'buns', shortHair: true, aura: '#ff6b4a' },
  char_fischl:     { hair: '#f5d472', hairHi: '#fff2b8', skin: '#ffe4d8', eye: '#42db8a', outfit: '#2c1f40', trim: '#b366ff', hat: 'eyepatch', twinTail: true, aura: '#c47dff' },
  char_sucrose:    { hair: '#7edbb8', hairHi: '#b8ffdf', skin: '#ffe4d6', eye: '#f2b84b', outfit: '#2b4f6e', trim: '#e8f0f5', hat: 'cap', bob: true, aura: '#5cf2b8' },
  char_sara:       { hair: '#222138', hairHi: '#504b7a', skin: '#ffe0d4', eye: '#f2b84b', outfit: '#2b243d', trim: '#d64545', hat: 'tengu', shortHair: true, aura: '#c47dff' },
  char_kuki:       { hair: '#8be06e', hairHi: '#c4ff9e', skin: '#ffe0d0', eye: '#b873ff', outfit: '#3d2459', trim: '#d9b34a', hat: 'mask', ponytail: true, aura: '#c47dff' },
  char_noelle:     { hair: '#dcdce6', hairHi: '#ffffff', skin: '#ffe4d8', eye: '#6be09a', outfit: '#2b2a33', trim: '#d44c5a', hat: 'maid', bob: true, aura: '#ffc64a' },
  char_rosaria:    { hair: '#7d2942', hairHi: '#b54566', skin: '#e8dce6', eye: '#d9647a', outfit: '#331c2e', trim: '#d4af37', hat: 'veil', shortHair: true, aura: '#8ce8ff' },
  char_collei:     { hair: '#7ae08c', hairHi: '#b8ffbd', skin: '#ffe0cc', eye: '#b86be0', outfit: '#383028', trim: '#52c44d', hat: 'ribbon', bob: true, aura: '#96e64a' },
  char_chevreuse:  { hair: '#b88ae6', hairHi: '#e2c9ff', skin: '#ffe2d6', eye: '#8a5cf6', outfit: '#38223d', trim: '#eb4d4b', hat: 'cap', longHair: true, aura: '#ff6b4a' },
  char_charlotte:  { hair: '#f5cc70', hairHi: '#fff0bd', skin: '#ffe4d8', eye: '#60a8ff', outfit: '#5c2633', trim: '#f2f2f2', hat: 'beret', bob: true, aura: '#8ce8ff' },
  char_traveler:   { hair: '#f5d466', hairHi: '#fff4b3', skin: '#ffe2d0', eye: '#f2c144', outfit: '#2b2838', trim: '#5cf2b8', hat: 'ahoge', shortHair: true, aura: '#5cf2b8' },
  npc_katheryne:   { hair: '#2e2438', hairHi: '#564766', skin: '#ffe2d4', eye: '#4cb87a', outfit: '#1c5c43', trim: '#f2d479', hat: 'ribbon', bob: true, aura: '#5cf2b8' },
  npc_paimon:      { hair: '#f4f6ff', hairHi: '#ffffff', skin: '#ffe6de', eye: '#4c7cff', outfit: '#f0f2ff', trim: '#ffd452', hat: 'hairpin', bob: true, aura: '#ffd452' },
  npc_venti:       { hair: '#1d2b3a', hairHi: '#48e0b8', skin: '#ffe4d6', eye: '#4ae3a8', outfit: '#287a5b', trim: '#ffffff', hat: 'beret', bob: true, aura: '#5cf2b8' },
  npc_timmie:      { hair: '#9c7853', hairHi: '#c49d72', skin: '#ffe0cc', eye: '#5988b8', outfit: '#4e5b73', trim: '#d4a652', hat: 'none', shortHair: true, aura: '#ffd452' }
};

function shadeHex(hex, delta) {
  if (!hex || hex[0] !== '#' || (hex.length !== 7 && hex.length !== 4)) return hex || '#888888';
  let r, g, b;
  if (hex.length === 4) {
    r = parseInt(hex[1] + hex[1], 16);
    g = parseInt(hex[2] + hex[2], 16);
    b = parseInt(hex[3] + hex[3], 16);
  } else {
    r = parseInt(hex.slice(1, 3), 16);
    g = parseInt(hex.slice(3, 5), 16);
    b = parseInt(hex.slice(5, 7), 16);
  }
  const clamp = (v) => Math.max(0, Math.min(255, Math.round(v)));
  r = clamp(r + delta);
  g = clamp(g + delta);
  b = clamp(b + delta);
  return '#' + [r, g, b].map(v => v.toString(16).padStart(2, '0')).join('');
}

function buildCustomPixelSprite(rows, palette) {
  const h = rows.length;
  const w = rows[0].length;
  // 2x HD Pixel Art buffer with subtle directional pixel shading & corner smoothing
  const canvas = document.createElement('canvas');
  canvas.width = w * 2;
  canvas.height = h * 2;
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;

  const colAt = (x, y) => {
    if (x < 0 || x >= w || y < 0 || y >= h) return null;
    return palette[rows[y][x]] || null;
  };

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const col = colAt(x, y);
      if (!col) continue;
      const sx = x * 2;
      const sy = y * 2;
      const up = colAt(x, y - 1);
      const down = colAt(x, y + 1);
      const left = colAt(x - 1, y);
      const right = colAt(x + 1, y);

      // Base 2x2 pixel block
      ctx.fillStyle = col;
      ctx.fillRect(sx, sy, 2, 2);

      // Skip shading on dark outlines & delicate skin/face pixels so features stay crisp
      if (col === '#12121a' || col === '#181424' || col === '#151624' || col === '#1c172b' || col === '#0f1018' || col === '#191229' || col === '#181014' || col === '#ffe0cc' || col === '#ffe4d6' || col === '#ffe8de' || col === '#ffe8dc' || col === '#f7f2ff') continue;

      // Top-left rim highlight & bottom-right pixel shading
      if (!up && col !== '#ffffff') {
        ctx.fillStyle = shadeHex(col, 16);
        ctx.fillRect(sx, sy, 2, 1);
      } else if (!down || (down === '#12121a' || down === '#181424')) {
        ctx.fillStyle = shadeHex(col, -20);
        ctx.fillRect(sx, sy + 1, 2, 1);
      }
      if (!right || (right === '#12121a' || right === '#181424')) {
        ctx.fillStyle = shadeHex(col, -14);
        ctx.fillRect(sx + 1, sy, 1, 2);
      }
      if (!left && up && up !== col) {
        ctx.fillStyle = shadeHex(col, 10);
        ctx.fillRect(sx, sy, 1, 1);
      }
    }
  }
  return canvas;
}

const CUSTOM_CHAR_SPRITES = {
  char_gojo: {
    palette: {
      O: '#0f1018', // crisp black outline
      W: '#f4f6ff', // snow white spiky hair
      H: '#d8dcf0', // silver hair midtone
      D: '#b2b8d4', // hair shadow
      B: '#2d2f3b', // blindfold fabric highlight
      K: '#1a1b24', // blindfold dark fold & shoes
      S: '#ffe0cc', // face & hands skin
      P: '#d99f8c', // ear shade & mouth
      N: '#262b4f', // Jujutsu uniform dark navy
      M: '#1b1f3b', // uniform shadow & collar fold
    },
    rows: [
      '.........OO.........',
      '........OWWO........',
      '....OO.OWWWWO.OO....',
      '...OWWOOWWWWOWWWO...',
      '...OWWWWWWWWWWWWO...',
      '.OOOWWWWWWWWWWWWOO..',
      'OWWWWWWHWWWHWWWHWWO.',
      '.OWWHWHWHHWHWHWHWO..',
      '.OHHHDDHHHHHDDHHDO..',
      '..OOKKKKKKKKKKKOO...',
      '..OKBBBBBBBBBBBKO...',
      '..OSOKKKKKKKKOSOO...',
      '..OSOOSSSSSSSOOSO...',
      '...OOSSSSSSSSSSOO...',
      '...OOSSSSPPSSSSOO...',
      '....OOSSSSSSSSOO....',
      '....OOMMMMMMMMOO....',
      '...OMNNNNMMNNNNMO...',
      '...OMNNNNMMNNNNMO...',
      '..ONNNNNNMMNNNNNNO..',
      '..ONNOONNMMNNOONNO..',
      '..ONNOONNMMNNOONNO..',
      '..ONNOONNNNNNOONNO..',
      '..OSOOONNNNNNOOOSO..',
      '...OO..OMMMMO..OO...',
      '.......ONNNNO.......',
      '......ONNOONNO......',
      '......ONNOONNO......',
      '......OKKOOKKO......',
      '......OOOO.OOO......'
    ]
  },
  char_gojo_attack: {
    palette: {
      O: '#0f1018', // crisp black outline
      W: '#f4f6ff', // snow white spiky hair
      H: '#d8dcf0', // silver hair midtone
      D: '#b2b8d4', // hair shadow
      B: '#2d2f3b', // blindfold fabric highlight
      K: '#1a1b24', // blindfold dark fold & shoes
      S: '#ffe0cc', // face & hands skin
      P: '#d99f8c', // ear shade & mouth
      N: '#262b4f', // Jujutsu uniform dark navy
      M: '#1b1f3b', // uniform shadow & collar fold
    },
    rows: [
      '.........OO.........',
      '........OWWO........',
      '....OO.OWWWWO.OO....',
      '...OWWOOWWWWOWWWO...',
      '...OWWWWWWWWWWWWO...',
      '.OOOWWWWWWWWWWWWOO..',
      'OWWWWWWHWWWHWWWHWWO.',
      '.OWWHWHWHHWHWHWHWO..',
      '.OHHHDDHHHHHDDHHDO..',
      '..OOKKKKKKKKKKKOO...',
      '..OKBBBBBBBBBBBKO...',
      '..OSOKKKKKKKKOSOO...',
      '..OSOOSSSSSSSOOSO...',
      '...OOSSSSSSSSSSOO...',
      '...OOSSSSPPSSSSOO...',
      '....OOSSSSSSSSOO....',
      '....OOMMMMMMMMOO....',
      '...OMNNNNMMNNNNMO...',
      '...OMNNNNMMNNNNMO...',
      '....ONNNNMMNNNNO....',
      '....ONNNNMMNNNNO....',
      '....ONNNNMMNNNNO....',
      '....ONNNNNNNNNNO....',
      '....ONNNNNNNNNNO....',
      '.....OOMMMMMMOO.....',
      '.......ONNNNO.......',
      '......ONNOONNO......',
      '......ONNOONNO......',
      '......OKKOOKKO......',
      '......OOOO.OOO......'
    ]
  },
  char_gojo_unmasked: {
    palette: {
      O: '#0f1018', // crisp black outline
      W: '#f4f6ff', // snow white spiky hair
      H: '#d8dcf0', // silver hair midtone
      D: '#b2b8d4', // hair shadow
      K: '#1a1b24', // shoes
      S: '#ffe0cc', // face & hands skin
      P: '#b07266', // serious firm mouth & ear shade
      N: '#262b4f', // Jujutsu uniform dark navy
      M: '#1b1f3b', // uniform shadow & collar fold
      E: '#4cc2ff', // Six Eyes sky-blue iris
      B: '#102854', // deep cobalt upper lid & pupil
      C: '#ffffff', // Six Eyes bright highlight
    },
    rows: [
      '.........OO.........',
      '........OWWO........',
      '....OO.OWWWWO.OO....',
      '...OWWOOWWWWOWWWO...',
      '...OWWWWWWWWWWWWO...',
      '.OOOWWWWWWWWWWWWOO..',
      'OWWWWWWHWWWHWWWHWWO.',
      '.OWWHWHWHHWHWHWHWO..',
      '.OHHHDDHHSHHDDHHDO..',
      '..OOHHOOSSSSOOHHOO..',
      '..OSOSBCSSSSCBOSOO..',
      '..OSOSEESSSSEESOSO..',
      '...OOSSSSSSSSSSOO...',
      '...OOSSSSSSSPSSOO...',
      '...OOSSSPPPSSSSOO...',
      '....OOSSSSSSSSOO....',
      '....OOMMMMMMMMOO....',
      '...OMNNNNMMNNNNMO...',
      '...OMNNNNMMNNNNMO...',
      '..ONNNNNNMMNNNNNNO..',
      '..ONNOONNMMNNOONNO..',
      '..ONNOONNMMNNOONNO..',
      '..ONNOONNNNNNOONNO..',
      '..OSOOONNNNNNOOOSO..',
      '...OO..OMMMMO..OO...',
      '.......ONNNNO.......',
      '......ONNOONNO......',
      '......ONNOONNO......',
      '......OKKOOKKO......',
      '......OOOO.OOO......'
    ]
  },
  char_gojo_unmasked_attack: {
    palette: {
      O: '#0f1018',
      W: '#f4f6ff',
      H: '#d8dcf0',
      D: '#b2b8d4',
      K: '#1a1b24',
      S: '#ffe0cc',
      P: '#b07266',
      N: '#262b4f',
      M: '#1b1f3b',
      E: '#4cc2ff',
      B: '#102854',
      C: '#ffffff',
    },
    rows: [
      '.........OO.........',
      '........OWWO........',
      '....OO.OWWWWO.OO....',
      '...OWWOOWWWWOWWWO...',
      '...OWWWWWWWWWWWWO...',
      '.OOOWWWWWWWWWWWWOO..',
      'OWWWWWWHWWWHWWWHWWO.',
      '.OWWHWHWHHWHWHWHWO..',
      '.OHHHDDHHSHHDDHHDO..',
      '..OOHHOOSSSSOOHHOO..',
      '..OSOSBCSSSSCBOSOO..',
      '..OSOSEESSSSEESOSO..',
      '...OOSSSSSSSSSSOO...',
      '...OOSSSSSSSPSSOO...',
      '...OOSSSPPPSSSSOO...',
      '....OOSSSSSSSSOO....',
      '....OOMMMMMMMMOO....',
      '...OMNNNNMMNNNNMO...',
      '...OMNNNNMMNNNNMO...',
      '....ONNNNMMNNNNO....',
      '....ONNNNMMNNNNO....',
      '....ONNNNMMNNNNO....',
      '....ONNNNNNNNNNO....',
      '....ONNNNNNNNNNO....',
      '.....OOMMMMMMOO.....',
      '.......ONNNNO.......',
      '......ONNOONNO......',
      '......ONNOONNO......',
      '......OKKOOKKO......',
      '......OOOO.OOO......'
    ]
  },
  char_hutao: {
    palette: {
      O: '#181014', // deep dark outline
      M: '#2e1d22', // hat dark brown
      B: '#472c32', // hat highlight
      R: '#e03a32', // crimson plum blossom & red trim
      U: '#3a4d82', // blue ribbon under flower
      G: '#edd493', // central talisman & gold embroidery
      H: '#593832', // chestnut brown hair
      L: '#7d4c42', // warm reddish-brown hair tip
      D: '#38211d', // deep hair shadow
      S: '#ffe8dc', // pale skin
      P: '#f29e9a', // blush
      E: '#d92626', // deep crimson iris
      W: '#ffffff', // eye shine & white socks
      C: '#24171c', // funeral coat
    },
    rows: [
      '..........OO............',
      '.......OOOGGOOO.........',
      '.....OOMMOGGOOMMO.......',
      '....OMMBBOGGOORRRMO.....',
      '...OMMMMMOGGOURRGROO....',
      '...OMMMMMMMMMUUUBMMO....',
      '..OOOHHHHHHHHUUUHOOO....',
      '..OHHHHOHHHHHHHOHHHO....',
      '..OHHHOSSSSSSSSOHHHO....',
      '.OHHHOSOOSSSSOOSOHHHO...',
      '.OHDHOSWESSSSWESOHHDO...',
      '.OHDHOSEESSSSEESOHHDO...',
      '.OHDO.OSPSSSSPSO.ODHO...',
      '.OHDO..OSSSSSSO..ODHO...',
      '.ODHO..ORRRRRRO..ODHO...',
      '.ODHO.OCCCGCCGCCOODHO...',
      '..OLOOSCCCCCCCCSOOLO....',
      '..OLO.OCCGGGGCCO.OLO....',
      '..OO..OCCGGGGCCO..OO....',
      '......OCCC..CCCO........',
      '.......OSS..SSO.........',
      '.......ORR..RRO.........',
      '.......OWW..WWO.........',
      '.......OCC..CCO.........',
      '.......OOO..OOO.........',
      '........................'
    ]
  },
  char_raiden: {
    palette: {
      O: '#191229', // deep plum-black outline
      H: '#3c2463', // deep violet hair
      L: '#593b8a', // soft violet hair highlight
      D: '#271645', // deep hair shadow
      G: '#f2cc72', // gold fan hairpin & waist cord
      F: '#b894ff', // light violet hair flower
      W: '#f7f2ff', // crisp white collar & flower center
      S: '#ffe8de', // pale skin
      P: '#f2a8b8', // soft blush
      E: '#a65eff', // electro violet iris
      K: '#b896e8', // kimono lavender
      M: '#7249a8', // kimono sleeve shade
      B: '#1d1430', // dark thigh-high boots
      R: '#8f1f42', // crimson obi sash
    },
    rows: [
      '..........................',
      '......OOO.OOOOOO..........',
      '.....OGGGOHHHHHHHO........',
      '....OGGGOHHLLLLHHHO.......',
      '...OGFFOHHHHHHHHHHHO......',
      '..OFFWFOHHHHHHHHHHHHO.....',
      '..OFFGOHHHHDDDDHHHHHO.....',
      '..OHHHHHHHDHHHHDDHHHO.....',
      '.OHHHHHHOHHSSSSOHHHHHO....',
      '.OHHHHHOSSSSSSSSSSOHHHO...',
      '.OHHHHOSOOSSSSOOSOHHHO....',
      '.ODHHHOSWESSSSWESOHHHDO...',
      '.ODHHHOSEESSSSEESOHHHDO...',
      '..OHHHOSPSSSSSSPSOHHHDO...',
      '..OHH..OSSSSSSSSO.OHLHO...',
      '...O.OGGOOWMMWWO..OHHDO...',
      '....OGMKMWWKKWWMO.OHLHO...',
      '....OMWKKKKKKWWMO.OHHDO...',
      '...OSMORRRRRRRROMOOHHDO...',
      '...OGWORRRGRRRROMSOOGHO...',
      '....OOOWMWKKKWMWO..OHDO...',
      '.....OMWKKKKKKWMO..OGHO...',
      '.....OMWOOSSSOOWMO.OHDO...',
      '.....OO.OSSKSSO.OO..OO....',
      '........OBBOOBBO..........',
      '........OBBOOBBO..........',
      '........OBBOOBBO..........',
      '........OBFOOBBO..........',
      '........OBBOOBBO..........',
      '........OKKOOKKO..........',
      '.........OO..OO...........',
      '..........................'
    ]
  },
  char_nahida: {
    palette: {
      O: '#181c17', // crisp dark outline
      W: '#ffffff', // pure white hair & eye shine
      H: '#e6f0e0', // soft white-sage hair midtone
      D: '#bfd1b4', // hair shadow
      G: '#5ce043', // vivid dendro green leaf/tip
      L: '#b8ff96', // bright leaf highlight
      T: '#247539', // deep emerald collar & trim
      Y: '#ebd059', // warm gold jewel & flower center
      S: '#ffe8dc', // bright skin
      P: '#f5a6a6', // soft cheek blush
      E: '#2eb834', // rich emerald eye
    },
    rows: [
      '......OOOOOOO...........',
      '....OOWWWWWWWOO..OO.....',
      '...OWWWWWWWWWWWOOGGO....',
      '..OWWWWWWWWWWWOGGYGGO...',
      '..OWWWHHHHHHHWOOGGOOWO..',
      '.OWWHWWHHHWWHWWOOGOWWWO.',
      '.OWWHOSSSSSSOHWO..OWWWO.',
      '.OWHOSSEWSSEWOHWO.OWWWO.',
      '.OHWOSEEGSEEGOHWO.OHHHO.',
      '..OHOSSPSSSPSSOHO.OGGHO.',
      '..OH.OSSSSSSSO.HO.OGGO..',
      '...O..OOTTYTOO.O...OO...',
      '.....OTTTTTTTTO.........',
      '....OWWWWWWWWWWO........',
      '...OWWWWWWWWWWWWO.......',
      '...OWSOWWYYWWWSWO.......',
      '...OSOWWWWWWWWOSO.......',
      '....O.OWWWWWWWOO........',
      '.....OWGWGGWGWWO........',
      '......OOTTTTOO..........',
      '.......OSSOSSO..........',
      '.......OSS.SSO..........',
      '.......OGY.GYO..........',
      '.......OTG.GTO..........',
      '.......OOO.OOO..........',
      '........................'
    ]
  }
};

// === FURINA HD PIXEL ART RPG ANIMATION SYSTEM (44x52, 6 States) ===
const FURINA_FRAME_CACHE = {};

const FURINA_BASE_GRID = [
  '............OO..........',
  '...........OGGO.........',
  '...........OGGO.OO......',
  '..........OOGGOGGO......',
  '......OOOOOONGNGGO.OO...',
  '.....OWWWWNNCNNCGOGGO...',
  '....OWWOOONNNNNNNGGGO...',
  '....OWO..OWWWNNNCBBGO...',
  '.....OO.OWWWWWWWNBBO....',
  '.......OWWWCCWWWWNNO....',
  '......OWWWWWHCWWWWDO....',
  '.....OCCWWWWHHCWWWDO....',
  '....OWWWWWWHWWCHWWWO....',
  '.....OWWWHWSSWWCHWO.....',
  '.....OWWHOESSEOCHWO.....',
  '......OWHOESSESOHWO.....',
  '......OWHCSSSSCHWDO.....',
  '.......OOWOONNOOODO.....',
  '......ONNCOOCNNO........',
  '.....ONGNNCCCCNNO.......',
  '....ONGNNOONNOOGNO......',
  '...OOSONNOGCONNOOSO.....',
  '...OO.ONOYGYONNO.OO.....',
  '......ONNGYGNWNO........',
  '......OOKKKKKBNO........',
  '......O.OSS.SSOO........',
  '........OWW.WWO.........',
  '........OBB.BBO.........',
  '........OKK.KKO.........',
  '........OOO.OOO.........'
];

const FURINA_PALETTE = {
  O: '#101018', // crisp black outline
  G: '#dec06b', // crown & Vision gold
  N: '#1c2659', // deep navy hat & coat
  C: '#4cc6ff', // hydro cyan gem & hair streak
  B: '#254ec7', // royal blue ribbon & shoes
  W: '#f2f6ff', // snow white hair & socks
  H: '#d6dff2', // light silver-blue hair shade
  D: '#6a6cb8', // periwinkle hair/ribbon shade
  S: '#ffe8dc', // skin
  E: '#2252b8', // hydro iris
  Y: '#ffd85c', // bright Vision core
  K: '#22222c', // black shorts & boot sole
};

function buildFurinaRefFrame(state, frameIdx) {
  const gw = 24;
  const gh = 30;
  const canvas = document.createElement('canvas');
  canvas.width = gw * 2;
  canvas.height = gh * 2;
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;

  const isWalk = state === 'walk';
  const isRun = state === 'run';
  const isAtk = state === 'attack';
  const isSkill = state === 'skill';
  const isHit = state === 'hit';

  const bobY = state === 'idle' ? (frameIdx % 2 === 1 ? 1 : 0)
    : isWalk ? (frameIdx % 2 === 1 ? -1 : 0)
    : isRun ? (frameIdx % 2 === 1 ? -2 : 0)
    : isSkill ? -1
    : isHit ? 1 : 0;
  const leanX = isRun ? 2 : isAtk ? 2 : isHit ? -2 : 0;

  const drawPix = (x, y, col, w = 2, h = 2) => {
    if (!col) return;
    ctx.fillStyle = col;
    ctx.fillRect(Math.round(x), Math.round(y), w, h);
  };

  for (let gy = 0; gy < gh; gy++) {
    const row = FURINA_BASE_GRID[gy];
    for (let gx = 0; gx < gw; gx++) {
      const ch = row[gx];
      let col = FURINA_PALETTE[ch];
      if (!col) continue;

      let sx = gx * 2 + leanX;
      let sy = gy * 2 + bobY;

      if (gy <= 7 && gx <= 7 && (isWalk || isRun) && frameIdx % 2 === 1) sy += 1;
      if (isHit && gy >= 14 && gy <= 15 && (gx === 10 || gx === 14)) col = FURINA_PALETTE.O;
      else if (isAtk && frameIdx === 1 && gy === 14 && gx === 10) col = FURINA_PALETTE.S;

      if (gy >= 25) {
        const isLeftLeg = gx < 12;
        if (isWalk) {
          if (frameIdx === 0 && isLeftLeg) { sx -= 2; sy -= 2; }
          if (frameIdx === 2 && !isLeftLeg) { sx += 2; sy -= 2; }
        } else if (isRun) {
          if (frameIdx === 0) { sx += isLeftLeg ? -4 : 3; if (isLeftLeg) sy -= 3; }
          else if (frameIdx === 1) { sx += isLeftLeg ? -2 : 1; }
          else if (frameIdx === 2) { sx += isLeftLeg ? 3 : -4; if (!isLeftLeg) sy -= 3; }
          else { sx += isLeftLeg ? 1 : -2; }
        } else if (isAtk) {
          sx += isLeftLeg ? -2 : 3;
        } else if (isHit) {
          sx += isLeftLeg ? -2 : 2;
        }
      }

      if (gy >= 20 && gy <= 22 && (gx <= 4 || gx >= 19)) {
        const isRightArm = gx >= 19;
        if (isSkill && isRightArm) { sy -= 8; sx += 2; }
        else if (isAtk && isRightArm) { sx += 4; sy -= 2; }
        else if (isRun) {
          const swing = frameIdx % 2 === 0 ? 2 : -2;
          sy += isRightArm ? -swing : swing;
        }
      }

      drawPix(sx, sy, col, 2, 2);
    }
  }

  if (isSkill) {
    const sp = frameIdx % 3;
    drawPix(40, 26 - sp * 2, FURINA_PALETTE.C, 4, 4);
    drawPix(41, 27 - sp * 2, FURINA_PALETTE.W, 2, 2);
    drawPix(4, 24 + sp * 2, FURINA_PALETTE.B, 2, 2);
  }
  if (isHit && frameIdx === 0) {
    drawPix(10, 20, FURINA_PALETTE.W, 2, 2);
    drawPix(36, 20, FURINA_PALETTE.W, 2, 2);
  }

  return canvas;
}

function getFurinaAnimFrame(state = 'idle', tick = 0) {
  const counts = { idle: 2, walk: 4, run: 4, attack: 3, skill: 3, hit: 2 };
  const speeds = { idle: 24, walk: 9, run: 6, attack: 4, skill: 7, hit: 6 };
  const s = counts[state] ? state : 'idle';
  const idx = Math.floor(tick / speeds[s]) % counts[s];
  const key = `ref_${s}_${idx}`;
  if (!FURINA_FRAME_CACHE[key]) {
    FURINA_FRAME_CACHE[key] = buildFurinaRefFrame(s, idx);
  }
  return FURINA_FRAME_CACHE[key];
}

function buildCharacterCanvas(spriteKey) {
  if (spriteKey === 'char_furina') {
    return getFurinaAnimFrame('idle', 0);
  }
  if (CUSTOM_CHAR_SPRITES[spriteKey]) {
    const spec = CUSTOM_CHAR_SPRITES[spriteKey];
    return buildCustomPixelSprite(spec.rows, spec.palette);
  }
  const d = CHAR_DESIGNS[spriteKey] || CHAR_DESIGNS.char_bennett;
  // Modern 16-bit HD Pixel Art (40x48 resolution with 4-tone Pixel Shading)
  const w = 40;
  const h = 48;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;

  const px = (x, y, c) => {
    if (x < 0 || x >= w || y < 0 || y >= h || !c) return;
    ctx.fillStyle = c;
    ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
  };
  const rect = (x, y, rw, rh, c) => {
    if (!c || rw <= 0 || rh <= 0) return;
    ctx.fillStyle = c;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(rw), Math.round(rh));
  };

  const O = '#1c172b'; // Eastward deep indigo-plum outline
  const hairHi = d.hairHi || shadeHex(d.hair, 42);
  const hair = d.hair;
  const hairSh = shadeHex(d.hair, -38);
  const hairDeep = shadeHex(d.hair, -62);

  const skinHi = shadeHex(d.skin, 12);
  const skin = d.skin;
  const skinSh = shadeHex(d.skin, -24);
  const blush = '#f09c96';

  const eyeHi = shadeHex(d.eye, 48);
  const eye = d.eye;
  const eyeSh = shadeHex(d.eye, -36);

  const outHi = shadeHex(d.outfit, 22);
  const out = d.outfit;
  const outSh = shadeHex(d.outfit, -28);
  const outDeep = shadeHex(d.outfit, -46);

  const trimHi = shadeHex(d.trim, 26);
  const trim = d.trim;
  const trimSh = shadeHex(d.trim, -28);

  // 1. Back Hair Layers with Pixel Shading
  if (d.longHair) {
    rect(8, 14, 24, 26, O);
    rect(10, 15, 20, 23, hairSh);
    rect(10, 15, 16, 21, hair);
    rect(12, 17, 3, 16, hairHi);
    rect(25, 17, 3, 18, hairDeep);
    rect(10, 35, 20, 3, hairSh);
  } else if (d.twinTail) {
    rect(4, 15, 7, 23, O);
    rect(5, 16, 5, 20, hair);
    rect(6, 17, 2, 14, hairHi);
    rect(8, 17, 2, 18, hairSh);
    rect(29, 15, 7, 23, O);
    rect(30, 16, 5, 20, hair);
    rect(31, 17, 2, 14, hairHi);
    rect(33, 17, 2, 18, hairSh);
  } else if (d.ponytail) {
    rect(26, 12, 8, 19, O);
    rect(27, 13, 6, 16, hair);
    rect(28, 14, 2, 12, hairHi);
    rect(31, 15, 2, 13, hairSh);
  } else if (d.braid) {
    rect(3, 17, 7, 21, O);
    rect(4, 18, 5, 18, hair);
    px(5, 21, hairHi); px(5, 27, hairHi); px(6, 33, '#e8e0c8');
  } else if (d.sideTail) {
    rect(6, 16, 5, 18, O); rect(7, 17, 3, 15, hair); rect(7, 18, 1, 12, hairHi);
    rect(29, 16, 5, 18, O); rect(30, 17, 3, 15, hair); rect(32, 18, 1, 12, hairSh);
  }

  // 2. Rounded HD Head Silhouette & Hair Dome
  rect(11, 5, 18, 2, O);
  rect(9, 7, 22, 3, O);
  rect(8, 10, 24, 13, O);
  rect(10, 23, 20, 3, O);
  rect(13, 25, 14, 2, O);

  // Hair Crown Shading
  rect(12, 6, 16, 2, hair);
  rect(10, 8, 20, 8, hair);
  rect(9, 11, 22, 6, hair);
  // Top-left luminous hair highlight arc
  rect(12, 7, 12, 2, hairHi);
  rect(11, 9, 8, 3, hairHi);
  rect(23, 9, 5, 2, hairHi);
  // Right & lower hair depth shadow
  rect(27, 10, 4, 7, hairSh);
  rect(9, 14, 3, 5, hairSh);

  // 3. Face Skin with Chin & Bangs Drop Shadow
  rect(11, 15, 18, 9, skin);
  rect(13, 23, 14, 2, skin);
  rect(12, 15, 16, 2, skinSh); // shadow cast by bangs
  rect(13, 23, 14, 1, skinSh); // chin shadow
  rect(26, 17, 3, 6, skinSh);  // right cheek ambient shade
  px(12, 17, skinHi); px(13, 17, skinHi); // forehead highlight
  // Soft blush
  rect(12, 21, 2, 1, blush);
  rect(26, 21, 2, 1, blush);

  // Detailed Bangs Strands
  rect(10, 14, 4, 4, hair); rect(11, 17, 2, 2, hairSh);
  rect(15, 14, 3, 3, hair); px(16, 17, hairSh);
  rect(19, 13, 3, 4, hair); px(20, 17, hairSh);
  rect(23, 14, 3, 3, hair); px(24, 17, hairSh);
  rect(27, 14, 4, 4, hairSh); rect(28, 17, 2, 2, hairDeep);

  // 4. Expressive 16-bit Anime Eyes (4x4 with eyelash, iris gradient & catchlight)
  // Left eye
  rect(13, 18, 4, 1, '#141224'); // upper lash
  rect(14, 19, 3, 3, eye);
  rect(14, 21, 3, 1, eyeSh);
  px(14, 19, '#ffffff'); px(15, 20, eyeHi); // catchlight + iris shine
  // Right eye
  rect(23, 18, 4, 1, '#141224');
  rect(23, 19, 3, 3, eye);
  rect(23, 21, 3, 1, eyeSh);
  px(23, 19, '#ffffff'); px(24, 20, eyeHi);

  if (d.hat === 'eyepatch') {
    rect(12, 17, 6, 5, '#1b1326');
    rect(13, 18, 4, 3, '#2d2040');
    px(11, 17, '#d4af37');
  }
  if (d.hat === 'mask') {
    rect(13, 21, 14, 4, '#36234d');
    rect(14, 22, 12, 2, '#4d336e');
  }

  // 5. Detailed Hats & Head Accessories (HD Pixel Art)
  if (d.hat === 'hutao') {
    rect(7, 5, 26, 5, O);
    rect(8, 6, 24, 3, '#2e1e22');
    rect(12, 2, 16, 5, O);
    rect(13, 3, 14, 4, '#3d282e');
    rect(14, 3, 9, 2, '#543840'); // hat crown highlight
    rect(8, 8, 24, 1, '#8c2620'); // red band
    // Plum blossom & gold crest
    rect(25, 5, 4, 3, '#ff4d4d'); px(26, 6, '#ffd66b'); px(28, 4, '#ffd66b');
  } else if (d.hat === 'tophat') {
    rect(7, 6, 26, 4, O);
    rect(11, 0, 18, 7, O);
    rect(12, 1, 16, 6, '#1b356e');
    rect(13, 2, 10, 4, '#294d99');
    rect(8, 7, 24, 2, '#162a57');
    rect(11, 6, 18, 2, '#60c4ff');
    px(24, 5, '#ffffff');
  } else if (d.hat === 'witch') {
    rect(4, 7, 32, 4, O);
    rect(5, 8, 30, 2, '#29224d');
    rect(11, 1, 18, 7, O);
    rect(12, 2, 16, 5, '#352b63');
    rect(16, 0, 8, 3, '#ffd257');
    rect(12, 6, 16, 1, '#ffd257');
  } else if (d.hat === 'talisman') {
    rect(7, 4, 26, 6, O);
    rect(8, 5, 24, 4, '#293259');
    rect(12, 3, 16, 2, '#3c487d');
    rect(18, 9, 4, 8, '#fff2b3');
    rect(19, 11, 2, 4, '#d9483b');
  } else if (d.hat === 'foxears') {
    rect(9, 0, 5, 8, O); rect(10, 1, 3, 6, hair); rect(11, 2, 1, 4, hairHi);
    rect(26, 0, 5, 8, O); rect(27, 1, 3, 6, hair); rect(28, 2, 1, 4, hairSh);
  } else if (d.hat === 'catbuns') {
    rect(9, 3, 6, 6, O); rect(10, 4, 4, 4, hair); rect(11, 4, 2, 2, hairHi);
    rect(25, 3, 6, 6, O); rect(26, 4, 4, 4, hair); rect(27, 4, 2, 2, hairHi);
  } else if (d.hat === 'buns') {
    rect(7, 3, 6, 6, O); rect(8, 4, 4, 4, '#e6b839'); rect(9, 5, 2, 2, hair);
    rect(27, 3, 6, 6, O); rect(28, 4, 4, 4, '#e6b839'); rect(29, 5, 2, 2, hair);
  } else if (d.hat === 'goggles') {
    rect(11, 7, 7, 4, O); rect(12, 8, 5, 2, '#4cc2ff'); px(13, 8, '#ffffff');
    rect(22, 7, 7, 4, O); rect(23, 8, 5, 2, '#4cc2ff'); px(24, 8, '#ffffff');
    rect(18, 8, 4, 2, '#9e6238');
  } else if (d.hat === 'leafcrown') {
    rect(15, 3, 4, 3, '#73d94e'); rect(16, 3, 2, 2, '#b8ff99');
    rect(20, 4, 4, 3, '#52b835'); px(21, 4, '#b8ff99');
  } else if (d.hat === 'tengu') {
    rect(26, 4, 6, 5, O); rect(27, 5, 4, 3, '#e63946'); px(28, 6, '#ffffff');
  } else if (d.hat === 'maid') {
    rect(11, 3, 18, 4, O); rect(12, 4, 16, 2, '#ffffff'); rect(18, 4, 4, 2, '#d44c5a');
  } else if (d.hat === 'beret' || d.hat === 'cap') {
    rect(9, 4, 22, 5, O); rect(10, 5, 20, 3, trim);
    rect(13, 2, 14, 3, trimHi);
  } else if (d.hat === 'hairpin') {
    rect(26, 7, 4, 3, trimHi); px(28, 8, '#ffd700');
  } else if (d.hat === 'veil') {
    rect(8, 6, 24, 5, '#2b1826');
    rect(27, 10, 4, 17, '#3d2236');
  } else if (d.hat === 'ahoge') {
    rect(19, 2, 3, 3, hair); px(21, 1, hairHi);
  }

  // 6. Body & Outfit with Pixel Shading & Folds
  rect(10, 26, 20, 14, O);
  rect(11, 27, 18, 12, out);
  rect(12, 27, 8, 10, outHi);  // left-side light
  rect(24, 27, 5, 11, outSh);  // right-side ambient shadow
  rect(11, 37, 18, 2, outDeep); // hem shadow

  // Collar, Trim & Glowing Vision Gem
  rect(15, 27, 10, 4, trim);
  rect(16, 27, 5, 2, trimHi);
  rect(21, 28, 4, 2, trimSh);
  // Belt / Waistline
  rect(11, 35, 18, 2, outDeep);
  rect(18, 35, 4, 2, '#ffd452');
  // Vision Gem on chest
  rect(18, 31, 4, 3, '#1a1529');
  rect(19, 31, 2, 2, d.aura || '#ffd452');
  px(19, 31, '#ffffff');

  // 7. Articulated Sleeves & Hands
  rect(7, 27, 4, 9, O);
  rect(8, 28, 2, 5, outHi);
  rect(8, 33, 2, 2, skin);
  rect(29, 27, 4, 9, O);
  rect(30, 28, 2, 5, outSh);
  rect(30, 33, 2, 2, skinSh);

  // 8. Legs & Shaded Boots
  // Left Leg
  rect(12, 39, 6, 9, O);
  rect(13, 39, 4, 5, skin);
  px(13, 39, skinSh); // skirt/coat shadow on thigh
  rect(13, 44, 4, 3, out);
  rect(13, 44, 2, 2, outHi);
  rect(13, 47, 4, 1, outDeep);
  // Right Leg
  rect(22, 39, 6, 9, O);
  rect(23, 39, 4, 5, skinSh);
  rect(23, 44, 4, 3, outSh);
  rect(23, 47, 4, 1, outDeep);

  return canvas;
}

// === UNIFIED 3-DIRECTION (DOWN / SIDE / UP) 6-FRAME CHARACTER ANIMATOR ===
const CHAR_DIR_CACHE = {};
const CHAR_STYLE_META = {
  char_gojo:                 { hair: '#f4f6ff', hairSh: '#b2b8d4', coat: '#262b4f', blindfold: '#1a1b24', hatTop: 0.34, faceTop: 0.34, faceBot: 0.54 },
  char_gojo_attack:          { hair: '#f4f6ff', hairSh: '#b2b8d4', coat: '#262b4f', blindfold: '#1a1b24', hatTop: 0.34, faceTop: 0.34, faceBot: 0.54 },
  char_gojo_unmasked:        { hair: '#f4f6ff', hairSh: '#b2b8d4', coat: '#262b4f', hatTop: 0.34, faceTop: 0.34, faceBot: 0.54 },
  char_gojo_unmasked_attack: { hair: '#f4f6ff', hairSh: '#b2b8d4', coat: '#262b4f', hatTop: 0.34, faceTop: 0.34, faceBot: 0.54 },
  char_furina: { hair: '#f2f6ff', hairSh: '#d6dff2', coat: '#1c2659', hatTop: 0.30, faceTop: 0.42, faceBot: 0.58 },
  char_hutao:  { hair: '#593832', hairSh: '#38211d', coat: '#24171c', hatTop: 0.25, faceTop: 0.32, faceBot: 0.50 },
  char_raiden: { hair: '#3c2463', hairSh: '#271645', coat: '#7249a8', hatTop: 0.14, faceTop: 0.25, faceBot: 0.45 },
  char_nahida: { hair: '#f7fcf2', hairSh: '#dcead4', coat: '#237538', hatTop: 0.16, faceTop: 0.25, faceBot: 0.44 },
};

function getCharMeta(spriteKey) {
  if (CHAR_STYLE_META[spriteKey]) return CHAR_STYLE_META[spriteKey];
  const d = CHAR_DESIGNS[spriteKey];
  if (d) {
    return {
      hair: d.hair || '#4a3530',
      hairSh: shadeHex(d.hair || '#4a3530', -28),
      coat: d.outfit || '#2d354f',
      hatTop: 0.20,
      faceTop: 0.30,
      faceBot: 0.50
    };
  }
  return { hair: '#4a3530', hairSh: '#2e1f1b', coat: '#2d354f', hatTop: 0.20, faceTop: 0.30, faceBot: 0.50 };
}

function buildDirectionalCharFrame(spriteKey, dir, state, frameIdx) {
  const base = spriteKey === 'char_furina'
    ? getFurinaAnimFrame(state === 'hit' || state === 'skill' || state === 'attack' ? state : 'idle', frameIdx * 6)
    : getSpriteCanvas(spriteKey);
  const w = base.width;
  const h = base.height;
  const out = document.createElement('canvas');
  out.width = w;
  out.height = h;
  const ctx = out.getContext('2d');
  ctx.imageSmoothingEnabled = false;

  const isMove = state === 'walk' || state === 'run';
  const isRun = state === 'run';
  const meta = getCharMeta(spriteKey);

  // 6-frame gait tables matching 2D RPG sprite sheets (hip-pivoted stride + natural vertical bounce)
  const bobTable = isMove ? [0, -1, 0, 0, -1, 0] : [0, 0, 1, 0, 0, 1];
  const legLiftL = isMove ? [0, 2, 1, 0, 0, 0] : [0, 0, 0, 0, 0, 0];
  const legLiftR = isMove ? [0, 0, 0, 0, 2, 1] : [0, 0, 0, 0, 0, 0];
  const angleTable = isMove ? (isRun ? [0.34, 0.44, 0.16, -0.34, -0.44, -0.16] : [0.24, 0.32, 0.10, -0.24, -0.32, -0.10]) : [0, 0, 0, 0, 0, 0];
  const strideTable = isMove ? (isRun ? [2, 3, 1, -2, -3, -1] : [1.5, 2, 0.5, -1.5, -2, -0.5]) : [0, 0, 0, 0, 0, 0];

  const fi = frameIdx % 6;
  const bob = Math.round(bobTable[fi] * (h / 48));
  const splitY = Math.floor(h * 0.76);
  const overlap = Math.max(3, Math.ceil(h * 0.08)); // 3-4px hip overlap prevents any gap between torso & legs
  const legSrcY = splitY - overlap;
  const legH = h - legSrcY;
  const halfW = Math.floor(w / 2);

  if (dir === 'up') {
    // 1. Draw back-view legs first with hip overlap so torso seals the joint seamlessly
    const lUp = Math.round(legLiftL[fi] * (h / 48));
    const rUp = Math.round(legLiftR[fi] * (h / 48));
    ctx.drawImage(base, 0, legSrcY, halfW, legH, 0, legSrcY + bob - lUp, halfW, legH);
    ctx.drawImage(base, halfW, legSrcY, w - halfW, legH, halfW, legSrcY + bob - rUp, w - halfW, legH);

    // 2. Draw upper body + head over leg tops
    ctx.drawImage(base, 0, 0, w, splitY + 1, 0, bob, w, splitY + 1);

    // Paint back of head over face area (keep hat/crown intact)
    const fY0 = Math.floor(h * meta.faceTop) + bob;
    const fY1 = Math.floor(h * meta.faceBot) + bob;
    const fX0 = Math.floor(w * 0.25);
    const fW = Math.floor(w * 0.50);
    ctx.fillStyle = meta.hair;
    ctx.fillRect(fX0, fY0, fW, Math.max(2, fY1 - fY0));
    ctx.fillStyle = meta.hairSh;
    ctx.fillRect(fX0, Math.floor((fY0 + fY1) * 0.55), fW, Math.max(2, Math.floor((fY1 - fY0) * 0.45)));
    if (meta.blindfold) {
      ctx.fillStyle = meta.blindfold;
      ctx.fillRect(fX0, fY0, fW, Math.max(2, Math.floor((fY1 - fY0) * 0.45)));
    }
    ctx.fillStyle = shadeHex(meta.coat, -22);
    ctx.fillRect(Math.floor(w * 0.48), Math.floor(h * 0.56) + bob, Math.max(1, Math.floor(w * 0.04)), Math.floor(h * 0.18));
    if (spriteKey === 'char_raiden') {
      // Gold kanzashi fan & violet flower visible from behind on upper-left hair
      ctx.fillStyle = '#f2cc72';
      ctx.fillRect(Math.floor(w * 0.16), Math.floor(h * 0.08) + bob, 4, 4);
      ctx.fillStyle = '#c9a6ff';
      ctx.fillRect(Math.floor(w * 0.14), Math.floor(h * 0.14) + bob, 4, 4);
      // Crimson obi back bow above the braid
      const bowX = Math.floor(w * 0.34);
      const bowY = Math.floor(h * 0.56) + bob;
      ctx.fillStyle = '#191229';
      ctx.fillRect(bowX - 1, bowY - 1, Math.floor(w * 0.32) + 2, 6);
      ctx.fillStyle = '#8b1e48';
      ctx.fillRect(bowX, bowY, Math.floor(w * 0.32), 4);
      ctx.fillStyle = '#f2cc72';
      ctx.fillRect(Math.floor(w * 0.47), bowY, 3, 4);
      // Iconic thick 3-tone back braid cascading diagonally down with gold hair tie
      const bx0 = Math.floor(w * 0.44);
      const by0 = Math.floor(h * 0.44) + bob;
      for (let seg = 0; seg < 6; seg++) {
        const sx = bx0 + Math.floor(seg * (w * 0.032));
        const sy = by0 + Math.floor(seg * (h * 0.065));
        ctx.fillStyle = '#191229';
        ctx.fillRect(sx - 1, sy - 1, 6, 6);
        ctx.fillStyle = seg % 2 === 0 ? '#3c2463' : (seg % 3 === 0 ? '#7957b8' : '#593b8a');
        ctx.fillRect(sx, sy, 4, 4);
      }
      ctx.fillStyle = '#f2cc72';
      ctx.fillRect(bx0 + Math.floor(w * 0.16), by0 + Math.floor(h * 0.34), 4, 2);
    }
    return out;
  }

  if (dir === 'side') {
    const stride = Math.round(strideTable[fi] * (w / 40));
    const ang = angleTable[fi];
    const hipX = Math.floor(w * 0.48);
    const hipY = legSrcY + bob;
    const drawLegPivot = (srcX, angleRad, xShift, alpha) => {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(hipX + xShift, hipY);
      ctx.rotate(angleRad);
      ctx.drawImage(base, srcX, legSrcY, Math.floor(w * 0.34), legH, -Math.floor(w * 0.17), 0, Math.floor(w * 0.34), legH);
      ctx.restore();
    };

    // Hip-pivoted back & front legs kicking naturally forward/backward
    drawLegPivot(halfW - Math.floor(w * 0.18), -ang, -stride * 0.4, 0.85);
    drawLegPivot(Math.floor(w * 0.22), ang, stride * 0.4, 1);

    // Side-profile upper body
    const lean = isRun ? Math.max(1, Math.floor(w * 0.05)) : 0;
    const bodyX = Math.floor(w * 0.10) + lean;
    const bodyW = Math.floor(w * 0.80);
    ctx.drawImage(base, Math.floor(w * 0.06), 0, Math.floor(w * 0.88), splitY + 1, bodyX, bob, bodyW, splitY + 1);

    // Swinging side arm at hip level
    const armY = Math.floor(h * 0.56) + bob;
    const armH = Math.floor(h * 0.16);
    const armW = Math.max(3, Math.floor(w * 0.14));
    const armX = Math.floor(w * 0.43) - Math.round(stride * 0.8) + lean;
    ctx.fillStyle = '#181424';
    ctx.fillRect(armX - 1, armY - 1, armW + 2, armH + 2);
    ctx.fillStyle = meta.coat;
    ctx.fillRect(armX, armY, armW, armH - 2);
    ctx.fillStyle = '#ffe0cc';
    ctx.fillRect(armX, armY + armH - 2, armW, 2);
    return out;
  }

  // DOWN (FRONT) VIEW: legs first with hip overlap, then seamless upper body + subtle arm sway
  const lUp = Math.round(legLiftL[fi] * (h / 48));
  const rUp = Math.round(legLiftR[fi] * (h / 48));
  ctx.drawImage(base, 0, legSrcY, halfW, legH, 0, legSrcY + bob - lUp, halfW, legH);
  ctx.drawImage(base, halfW, legSrcY, w - halfW, legH, halfW, legSrcY + bob - rUp, w - halfW, legH);

  ctx.drawImage(base, 0, 0, w, splitY + 1, 0, bob, w, splitY + 1);
  return out;
}

const suppliedPortraits = new Map();
for (const id of ['raiden', 'nahida', 'furina', 'gojo', 'hutao', 'naruto', 'broly', 'sukuna', 'sasuke', 'emilia', 'frieren']) {
  const image = new Image();
  image.src = `assets/sheets/${id}-portrait.png${id === 'frieren' ? '?v=20261215c' : ''}`;
  suppliedPortraits.set(`char_${id}`, image);
}
const gojoOpenPortrait = new Image();
gojoOpenPortrait.src = 'assets/sheets/gojo-open-portrait.png';
suppliedPortraits.set('char_gojo_unmasked', gojoOpenPortrait);
const narutoSagePortrait = new Image();
narutoSagePortrait.src = 'assets/sheets/naruto-sage-portrait.png?v=20261214g';
suppliedPortraits.set('char_naruto_sage', narutoSagePortrait);
const brolySuperPortrait = new Image();
brolySuperPortrait.src = 'assets/sheets/broly-super-portrait.png';
suppliedPortraits.set('char_broly_super', brolySuperPortrait);
const susanooPortrait = new Image();
susanooPortrait.src = 'assets/sheets/sasuke-susanoo-portrait.png?v=20261214m';
suppliedPortraits.set('char_sasuke_susanoo', susanooPortrait);

// The supplied sheets face left in both side rows. Mirror the last row for the right-facing gait.
const raidenSheet = loadDirectionalSheet('assets/sheets/raiden.png', true);
const nahidaSheet = loadDirectionalSheet('assets/sheets/nahida.png', true);
const furinaSheet = loadDirectionalSheet('assets/sheets/furina.png', true);
const huTaoSheet = loadDirectionalSheet('assets/sheets/hutao.png', true);
const gojoSheet = loadDirectionalSheet('assets/sheets/gojo-masked.png', true);
const gojoUnmaskedSheet = loadDirectionalSheet('assets/sheets/gojo-open.png', true);
const narutoSheet = loadDirectionalSheet('assets/sheets/naruto.png');
const narutoSageSheet = loadDirectionalSheet('assets/sheets/naruto-sage.png?v=20261214g');
const brolySheet = loadDirectionalSheet('assets/sheets/broly.png');
const brolySuperSheet = loadDirectionalSheet('assets/sheets/broly-super.png');
const sukunaSheet = loadDirectionalSheet('assets/sheets/sukuna.png');
const sasukeSheet = loadDirectionalSheet('assets/sheets/sasuke.png');
const susanooSheet = loadDirectionalSheet('assets/sheets/sasuke-susanoo.png?v=20261214m', false, { width: 88 });
const emiliaSheet = loadDirectionalSheet('assets/sheets/emilia.png');
const frierenSheet = loadDirectionalSheet('assets/sheets/frieren.png?v=20261215c', false, { width: 76 });
const FRIEREN_SPRITE_SIZE = { w: 30, h: 38 };

// Eren Yeager (Season 4) procedural 4-direction 8-frame HD pixel art sheet (64x96 per frame)
const erenSheet = (() => {
  const cache = new Map();
  const P = {
    out: '#16131c',
    hairD: '#241916',
    hair: '#3a2822',
    hairHi: '#563c33',
    skin: '#f0c4a3',
    skinSh: '#cf9877',
    eye: '#4b8f7a',
    eyeW: '#f7f9fc',
    shirt: '#c7cad1',
    shirtSh: '#9499a6',
    shirtHi: '#e3e6ed',
    coatD: '#191c26',
    coat: '#262b38',
    coatHi: '#394054',
    pants: '#181b24',
    boot: '#101218'
  };
  const gaitBob = [0, -1, -2, -1, 0, -1, -2, -1];
  const legL = [0, 3, 5, 3, 0, -3, -5, -3];
  const legR = [0, -3, -5, -3, 0, 3, 5, 3];

  const drawFrame = (dir, col) => {
    const c = makePixelCanvas(64, 96);
    const ctx = c.getContext('2d');
    const bob = gaitBob[col % 8];
    const lOff = legL[col % 8];
    const rOff = legR[col % 8];
    const isSide = dir === 'left' || dir === 'right';
    const flip = dir === 'left';

    ctx.save();
    if (flip) {
      ctx.translate(64, 0);
      ctx.scale(-1, 1);
    }

    const r = (x, y, w, h, fill) => {
      ctx.fillStyle = fill;
      ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
    };

    if (!isSide) {
      const isBack = dir === 'up';
      // Legs & Boots (walking stride)
      const ly = 66 + bob + Math.min(0, -Math.abs(lOff) * 0.4);
      const ry = 66 + bob + Math.min(0, -Math.abs(rOff) * 0.4);
      r(22, ly, 7, 15, P.out); r(23, ly + 1, 5, 10, P.pants); r(23, ly + 11, 5, 4, P.boot);
      r(35, ry, 7, 15, P.out); r(36, ry + 1, 5, 10, P.pants); r(36, ry + 11, 5, 4, P.boot);

      // Long black hooded coat back/flaps & torso
      r(17, 44 + bob, 30, 26, P.out);
      r(18, 45 + bob, 28, 24, P.coat);
      r(19, 46 + bob, 4, 21, P.coatHi);
      r(41, 46 + bob, 4, 21, P.coatD);

      if (!isBack) {
        // Light gray lace-up V-neck shirt
        r(25, 45 + bob, 14, 19, P.shirt);
        r(26, 46 + bob, 12, 16, P.shirtHi);
        r(25, 59 + bob, 14, 5, P.shirtSh);
        // V-neck skin & laces
        r(29, 45 + bob, 6, 6, P.skin);
        r(30, 47 + bob, 4, 1, P.out);
        r(30, 49 + bob, 4, 1, P.out);
      } else {
        // Hood fold on back
        r(21, 45 + bob, 22, 7, P.coatD);
        r(23, 46 + bob, 18, 4, P.coatHi);
      }

      // Arms swinging
      const armLY = 46 + bob + Math.round(rOff * 0.5);
      const armRY = 46 + bob + Math.round(lOff * 0.5);
      r(13, armLY, 6, 16, P.out); r(14, armLY + 1, 4, 11, P.coat); r(14, armLY + 12, 4, 3, P.skin);
      r(45, armRY, 6, 16, P.out); r(46, armRY + 1, 4, 11, P.coatD); r(46, armRY + 12, 4, 3, P.skin);

      // Neck
      r(28, 39 + bob, 8, 6, P.out);
      r(29, 40 + bob, 6, 5, P.skinSh);

      // Head
      r(17, 13 + bob, 30, 27, P.out);
      r(18, 14 + bob, 28, 25, isBack ? P.hair : P.skin);

      if (!isBack) {
        // Jaw shadow & serious eyes
        r(19, 35 + bob, 26, 4, P.skinSh);
        // Hair crown & framing side locks
        r(16, 10 + bob, 32, 11, P.out);
        r(17, 11 + bob, 30, 9, P.hair);
        r(20, 12 + bob, 18, 3, P.hairHi);
        // Messy front bangs
        r(17, 19 + bob, 4, 12, P.hair);
        r(43, 19 + bob, 4, 12, P.hair);
        r(23, 18 + bob, 3, 6, P.hairD);
        r(31, 18 + bob, 2, 7, P.hairD);
        r(38, 18 + bob, 3, 6, P.hairD);
        // Serious brows & green-gray eyes
        r(21, 24 + bob, 6, 2, P.out);
        r(37, 24 + bob, 6, 2, P.out);
        r(22, 26 + bob, 5, 4, P.eyeW);
        r(37, 26 + bob, 5, 4, P.eyeW);
        r(23, 26 + bob, 3, 4, P.eye);
        r(38, 26 + bob, 3, 4, P.eye);
        r(24, 27 + bob, 2, 2, P.out);
        r(39, 27 + bob, 2, 2, P.out);
        // Serious mouth
        r(29, 34 + bob, 6, 2, P.skinSh);
        r(30, 34 + bob, 4, 1, P.out);
      } else {
        // Back hair & iconic Season 4 man-bun!
        r(16, 10 + bob, 32, 29, P.out);
        r(17, 11 + bob, 30, 27, P.hair);
        r(20, 13 + bob, 20, 6, P.hairHi);
        r(18, 30 + bob, 28, 8, P.hairD);
        // Man-bun tied at back
        r(26, 20 + bob, 12, 10, P.out);
        r(27, 21 + bob, 10, 8, P.hairHi);
        r(29, 23 + bob, 6, 4, P.hairD);
      }
    } else {
      // Side profile (facing right; flipped for left)
      // Back & front legs striding horizontally
      r(28 - lOff, 66 + bob, 8, 15, P.out);
      r(29 - lOff, 67 + bob, 6, 10, P.pants);
      r(29 - lOff, 77 + bob, 7, 4, P.boot);

      r(28 + rOff, 66 + bob, 8, 15, P.out);
      r(29 + rOff, 67 + bob, 6, 10, P.pants);
      r(29 + rOff, 77 + bob, 7, 4, P.boot);

      // Coat & gray shirt edge
      r(21, 44 + bob, 22, 26, P.out);
      r(22, 45 + bob, 20, 24, P.coat);
      r(23, 46 + bob, 11, 21, P.coatHi);
      r(38, 46 + bob, 4, 16, P.shirt);
      // Hood draped at back of shoulders
      r(19, 44 + bob, 8, 8, P.out);
      r(20, 45 + bob, 6, 6, P.coatD);

      // Swinging side arm
      const armX = 29 + Math.round(lOff * 0.7);
      r(armX, 47 + bob, 7, 16, P.out);
      r(armX + 1, 48 + bob, 5, 11, P.coatHi);
      r(armX + 1, 59 + bob, 5, 3, P.skin);

      // Neck & Head
      r(27, 39 + bob, 8, 6, P.out);
      r(28, 40 + bob, 6, 5, P.skinSh);
      r(20, 13 + bob, 25, 27, P.out);
      r(21, 14 + bob, 23, 25, P.skin);
      // Hair & side man-bun
      r(17, 10 + bob, 27, 12, P.out);
      r(18, 11 + bob, 25, 10, P.hair);
      r(21, 12 + bob, 14, 4, P.hairHi);
      r(18, 20 + bob, 12, 16, P.hair);
      // Man-bun at back of head
      r(13, 18 + bob, 7, 9, P.out);
      r(14, 19 + bob, 5, 7, P.hairHi);
      // Bangs & side eye
      r(37, 18 + bob, 4, 8, P.hairD);
      r(36, 24 + bob, 6, 2, P.out);
      r(37, 26 + bob, 5, 4, P.eyeW);
      r(39, 26 + bob, 3, 4, P.eye);
      r(40, 27 + bob, 2, 2, P.out);
      r(38, 34 + bob, 4, 1, P.out);
    }
    ctx.restore();
    return c;
  };

  return (direction = 'down', col = 0) => {
    const key = `${direction}_${col % 8}`;
    if (!cache.has(key)) cache.set(key, drawFrame(direction, col % 8));
    return cache.get(key);
  };
})();
const EREN_SPRITE_SIZE = { w: 28, h: 38 };
// Gojo's source has seven masked poses in the front and first profile row, and three open poses.
// The back and second profile rows contain five poses per form.
const GOJO_GAITS = {
  down: {
    masked: { idle: 0, steps: [0, 1, 2, 3, 4, 5, 6], gestures: [1, 3, 4] },
    open: { idle: 2, steps: [2, 0, 2, 1], gestures: [0, 1, 0] }
  },
  left: {
    masked: { idle: 0, steps: [0, 1, 2, 3, 4, 5, 6], gestures: [2, 3, 4] },
    open: { idle: 2, steps: [2, 0, 1, 0], gestures: [0, 1, 2] }
  },
  up: {
    masked: { idle: 0, steps: [0, 1, 2, 3, 4], gestures: [1, 3, 4] },
    open: { idle: 4, steps: [4, 0, 1, 2, 3], gestures: [0, 2, 3] }
  },
  right: {
    masked: { idle: 0, steps: [0, 1, 2, 3, 4], gestures: [1, 2, 4] },
    open: { idle: 1, steps: [1, 2, 3, 4, 0], gestures: [0, 3, 4] }
  }
};
const GOJO_POSES = {
  attack: [0, 1],
  charged: [0, 2, 1],
  skill: [1, 2, 0],
  burst: [2, 1, 0],
  hit: [2]
};
const RAIDEN_POSES = {
  attack: [6, 1, 5, 0],
  charged: [3, 4, 7, 0],
  skill: [2, 5, 0],
  burst: [4, 2, 6, 0],
  hit: [7]
};
const NAHIDA_POSES = {
  attack: [2, 3, 5, 0],
  charged: [4, 3, 6, 0],
  aim: [3],
  skill: [3, 5, 1, 0],
  burst: [4, 6, 5, 1, 0],
  hit: [7]
};
const FURINA_POSES = {
  attack: [1, 3, 5, 0],
  charged: [3, 5, 6, 0],
  skill: [2, 5, 7, 0],
  burst: [1, 4, 6, 7, 0],
  hit: [7]
};
const FURINA_PNEUMA_FRAMES = new WeakMap();
const HU_TAO_POSES = {
  attack: [2, 5, 6, 0],
  charged: [1, 3, 6, 0],
  skill: [3, 1, 5, 0],
  burst: [4, 2, 5, 6, 0],
  hit: [7]
};
const NARUTO_POSES = {
  attack: [1, 3, 6, 0],
  charged: [2, 5, 3, 0],
  skill: [4, 2, 5, 6, 0],
  burst: [1, 3, 4, 6, 2, 0],
  hit: [7]
};
const NARUTO_LIMB_POSES = {
  jab: { leg: false, side: -1, reach: 17, impact: 4, recover: 12, frame: 3 },
  hook: { leg: false, side: 1, reach: 19, impact: 6, recover: 14, frame: 2, hook: true },
  kick: { leg: false, side: 1, reach: 21, impact: 6, recover: 15, frame: 5 },
  roundhouse: { leg: false, side: -1, reach: 22, impact: 7, recover: 18, frame: 6, both: true },
  rasengan: { leg: false, side: 1, reach: 19, impact: 6, recover: 25, frame: 3, holdUntil: 21 }
};
const NARUTO_STRIKE_FRAMES = new Map();
const BROLY_POSES = {
  attack: [2, 4, 5, 0],
  charged: [1, 3, 6, 0],
  skill: [2, 5, 6, 4, 0],
  burst: [1, 3, 5, 6, 2, 0],
  hit: [7]
};
const SUKUNA_POSES = {
  attack: [2, 3, 5, 0],
  charged: [5, 3, 2, 0],
  skill: [1, 4, 3, 0],
  burst: [0, 4, 4, 6, 1, 0],
  hit: [7]
};
const SASUKE_POSES = {
  attack: [0, 3, 5, 0],
  charged: [1, 4, 5, 0],
  skill: [0, 4, 2, 6, 0],
  fireBreath: [0, 3, 0, 0, 5, 0],
  burst: [0, 2, 3, 1, 5, 0],
  hit: [6]
};
const SASUKE_LIMB_POSES = {
  uchihaJab: { leg: false, side: -1, reach: 16, impact: 4, recover: 12, frame: 3 },
  uchihaHook: { leg: false, side: 1, reach: 19, impact: 6, recover: 14, frame: 6, hook: true },
  uchihaKick: { leg: false, side: -1, reach: 21, impact: 7, recover: 18, frame: 2, hook: true },
  chidori: { leg: false, side: 1, reach: 20, impact: 7, recover: 26, frame: 4, holdUntil: 22 }
};
const SASUKE_ATTACK_FRAMES = new Map();
const EMILIA_POSES = {
  attack: [1, 3, 6, 0],
  charged: [2, 3, 5, 6, 0],
  skill: [0, 4, 6, 2, 0],
  burst: [1, 4, 5, 7, 3, 0],
  hit: [7]
};

function getSheetCharacterFrame(sheet, poses, direction, state, tick) {
  if (state === 'walk' || state === 'run') {
    return sheet(direction, Math.floor(tick / (state === 'run' ? 4 : 7)) % 8);
  }
  const frames = poses?.[state];
  return sheet(direction, frames ? frames[Math.min(frames.length - 1, Math.floor(tick / 4))] : 0);
}

function getRaidenFrame(direction = 'down', state = 'idle', tick = 0) {
  return getSheetCharacterFrame(raidenSheet, RAIDEN_POSES, direction, state, tick);
}

function getNahidaFrame(direction = 'down', state = 'idle', tick = 0) {
  return getSheetCharacterFrame(nahidaSheet, NAHIDA_POSES, direction, state, tick);
}

function getHuTaoFrame(direction = 'down', state = 'idle', tick = 0) {
  return getSheetCharacterFrame(huTaoSheet, HU_TAO_POSES, direction, state, tick);
}

function getNarutoFrame(direction = 'down', state = 'idle', tick = 0, sage = false) {
  const sheet = sage ? narutoSageSheet : narutoSheet;
  const pose = NARUTO_LIMB_POSES[state];
  if (!pose) return getSheetCharacterFrame(sheet, NARUTO_POSES, direction, state, tick);
  const step = Math.min(pose.recover, Math.max(0, Math.floor(tick / 2) * 2));
  const key = `${direction}:${state}:${step}:${sage}`;
  if (NARUTO_STRIKE_FRAMES.has(key)) return NARUTO_STRIKE_FRAMES.get(key);
  const base = sheet(direction, step >= pose.impact - 2 && step < pose.recover - 3 ? pose.frame : 0);
  if (!base) return null;
  const frame = drawTaijutsuPose(base, direction, pose, step, sage ? 'sage' : 'naruto', state === 'hook' || state === 'roundhouse');
  NARUTO_STRIKE_FRAMES.set(key, frame);
  return frame;
}

function drawTaijutsuPose(base, direction, pose, step, palette, hook) {
  const frame = makePixelCanvas(64, 96);
  const ctx = frame.getContext('2d');
  const horizontal = direction === 'left' || direction === 'right';
  const dir = direction === 'left' || direction === 'up' ? -1 : 1;
  const sage = palette === 'sage';
  const sasuke = palette === 'sasuke';
  const recoverStart = pose.holdUntil ?? pose.impact + 2;
  const push = Math.min(1, step / pose.impact, (pose.recover - step) / (pose.recover - recoverStart));
  const lean = Math.round(push * 2);
  const rear = direction === 'up';
  if (!rear) ctx.drawImage(base, horizontal ? dir * lean : 0, pose.leg ? -lean : 0);
  if (push > 0.1) {
    const { leg, side, reach } = pose;
    const drawLimb = (limbSide, scale = 1) => {
      const sx = horizontal ? 32 + dir * 4 : 32 + limbSide * (leg ? 6 : 11);
      const sy = leg ? 72 : 61;
      const r = reach * scale;
      const ex = horizontal ? sx + dir * (4 + r * push)
        : sx + limbSide * (4 + r * push * (hook ? 0.69 : 0.31));
      const ey = horizontal ? sy + (leg ? 4 - push * (hook ? 14 : 10) : 4 - push * (hook ? 10 : 5))
        : sy + dir * (5 + r * push * (leg ? 0.68 : 0.56));
      const mx = (sx + ex) / 2;
      const my = (sy + ey) / 2 + (leg ? 4 : hook ? -5 : 4) * (1 - push * 0.48);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(mx, my);
      ctx.lineTo(ex, ey);
      ctx.lineWidth = leg ? 11 : 8;
      ctx.strokeStyle = sage ? '#391b20' : '#121c35';
      ctx.stroke();
      ctx.strokeStyle = sage ? (leg ? '#63402d' : '#dc741e')
        : sasuke ? (leg ? '#334772' : '#b5bfd7') : (leg ? '#d57745' : '#30476e');
      ctx.lineWidth -= 3;
      ctx.stroke();
      ctx.save();
      ctx.translate(Math.round(ex), Math.round(ey));
      ctx.rotate(Math.atan2(ey - my, ex - mx));
      if (leg) {
        pixelShape(ctx, sage ? '#4a281e' : '#17213f', [-4,-5,3,-5,8,-2,8,4,-4,4]);
        pixelShape(ctx, sage ? '#ffb342' : '#486391', [-3,-3,5,-3,6,0,0,1,-3,1]);
        pixelRect(ctx, sage ? '#ffde87' : '#f2a883', 3, -1, 3, 2);
      } else {
        pixelShape(ctx, sage ? '#822f18' : '#52323a', [-3,-4,5,-4,7,0,5,4,-3,4]);
        pixelShape(ctx, sage ? '#ffc34b' : '#ffc29c', [-2,-3,4,-3,6,0,3,2,-2,2]);
        pixelRect(ctx, sage ? '#fff1a0' : '#ffe7c6', 0, -2, 3, 1);
      }
      ctx.restore();
    };
    drawLimb(side, 1);
    if (pose.both) drawLimb(-side, 0.88);
  }
  if (rear) ctx.drawImage(base, 0, pose.leg ? -lean : 0);
  return frame;
}

function getBrolyFrame(direction = 'down', state = 'idle', tick = 0, superMode = false) {
  const sheet = superMode ? brolySuperSheet : brolySheet;
  return Object.hasOwn(BROLY_MOVES, state)
    ? getBrolyAttackFrame(sheet, direction, state, tick, superMode)
    : getSheetCharacterFrame(sheet, BROLY_POSES, direction, state, tick);
}

function getSukunaFrame(direction = 'down', state = 'idle', tick = 0) {
  if (!Object.hasOwn(FACING_AXES, direction)) direction = 'down';
  const timing = SUKUNA_POSE_TIMINGS[state];
  if (!timing) return getSheetCharacterFrame(sukunaSheet, SUKUNA_POSES, direction, state, tick);
  const age = Math.min(timing.duration, Math.max(0, Math.floor(tick)));
  return getSukunaCombatFrame(sukunaSheet(direction, 0), direction, state, age);
}

function getSasukeFrame(direction = 'down', state = 'idle', tick = 0, susanoo = false) {
  const limb = !susanoo && SASUKE_LIMB_POSES[state];
  const weapon = susanoo && (state.startsWith('blade') || state === 'bow');
  const sheet = susanoo ? susanooSheet : sasukeSheet;
  if (weapon) return getSusanooCombatFrame(direction, state, tick);
  if (!limb) return getSheetCharacterFrame(sheet, SASUKE_POSES, direction, state, tick);
  const step = Math.min(limb.recover, Math.max(0, Math.floor(tick / 2) * 2));
  const key = `${direction}:${state}:${step}`;
  if (SASUKE_ATTACK_FRAMES.has(key)) return SASUKE_ATTACK_FRAMES.get(key);
  const base = sheet(direction, step >= limb.impact - 2 && step < limb.recover - 3 ? limb.frame : 0);
  if (!base) return null;
  const art = drawTaijutsuPose(base, direction, limb, step, 'sasuke', !!limb.sweep);
  SASUKE_ATTACK_FRAMES.set(key, art);
  return art;
}

const SUSANOO_SWORD_MASK = {
  down: [0,68,16,70,27,63,28,69,21,85,0,94],
  left: [0,74,27,69,34,68,39,69,44,72,42,76,39,81,35,86,31,93,0,96],
  up: [56,64,69,70,88,78,88,93,64,83,57,73],
  right: [49,63,88,75,88,90,49,75]
};
const SUSANOO_COMBAT_FRAMES = new Map();

function getSusanooCombatFrame(direction, state, tick) {
  const axis = getFacingAxis(direction);
  const contact = state === 'bladeCrush' || state === 'bladeWave' ? 11 : 8;
  const step = Math.max(0, Math.floor(tick / 2) * 2);
  const lean = state === 'bow' ? -Math.round(Math.min(2, step / 4)) : Math.round(4 * Math.max(0, 1 - Math.abs(step - contact) / 8));
  const key = `${direction}:${lean}`;
  if (SUSANOO_COMBAT_FRAMES.has(key)) return SUSANOO_COMBAT_FRAMES.get(key);
  const bodyKey = `${direction}:0`;
  let body = SUSANOO_COMBAT_FRAMES.get(bodyKey);
  if (!body) {
    const base = susanooSheet(direction, 0);
    if (!base) return null;
    body = makePixelCanvas(base.width, base.height);
    const bodyCtx = body.getContext('2d');
    bodyCtx.drawImage(base, 0, 0);
    bodyCtx.globalCompositeOperation = 'destination-out';
    pixelShape(bodyCtx, '#000', SUSANOO_SWORD_MASK[direction] ?? SUSANOO_SWORD_MASK.down);
    SUSANOO_COMBAT_FRAMES.set(bodyKey, body);
  }
  if (!lean) return body;
  const frame = makePixelCanvas(body.width, body.height);
  const ctx = frame.getContext('2d');
  ctx.drawImage(body, axis.x * lean, axis.y * Math.round(lean / 2));
  SUSANOO_COMBAT_FRAMES.set(key, frame);
  return frame;
}

function getEmiliaFrame(direction = 'down', state = 'idle', tick = 0) {
  return Object.hasOwn(EMILIA_POSE_TIMINGS, state)
    ? getEmiliaCombatFrame(emiliaSheet, direction, state, tick)
    : getSheetCharacterFrame(emiliaSheet, EMILIA_POSES, direction, state, tick);
}

function getFurinaFrame(direction = 'down', state = 'idle', tick = 0, pneuma = false) {
  const source = getSheetCharacterFrame(furinaSheet, FURINA_POSES, direction, state, tick);
  if (!source || !pneuma) return source;
  if (!FURINA_PNEUMA_FRAMES.has(source)) {
    const frame = makePixelCanvas(source.width, source.height);
    const ctx = frame.getContext('2d');
    ctx.drawImage(source, 0, 0);
    const image = ctx.getImageData(0, 0, frame.width, frame.height);
    const p = image.data;
    for (let i = 0; i < p.length; i += 4) {
      const r = p[i];
      const g = p[i + 1];
      const b = p[i + 2];
      const y = Math.floor(i / (frame.width * 4));
      const isBlueFabric = (y <= 29 || y >= 61) && b > 48 && b - g > 18 && g - r > 4 && r < 103;
      if (!p[i + 3] || !isBlueFabric) continue;
      p[i] = Math.min(235, 105 + r);
      p[i + 1] = Math.min(240, 114 + g);
      p[i + 2] = Math.min(248, 115 + Math.round(b * 0.64));
    }
    ctx.putImageData(image, 0, 0);
    FURINA_PNEUMA_FRAMES.set(source, frame);
  }
  return FURINA_PNEUMA_FRAMES.get(source);
}

function getGojoFrame(direction = 'down', state = 'idle', tick = 0, unmasked = false) {
  const sheet = unmasked ? gojoUnmaskedSheet : gojoSheet;
  if (!Object.hasOwn(GOJO_GAITS, direction)) direction = 'down';
  const profiles = GOJO_GAITS[direction];
  const gait = unmasked ? profiles.open : profiles.masked;
  if (Object.hasOwn(GOJO_MOVES, state)) {
    const age = Math.max(0, Math.min(GOJO_MOVES[state].duration, Math.floor(tick)));
    return getGojoCombatFrame(sheet(direction, gait.idle), direction, state, age, unmasked);
  }
  if (state === 'walk' || state === 'run') {
    const rate = state === 'run' ? 4 : 7;
    return sheet(direction, gait.steps[Math.floor(tick / rate) % gait.steps.length]);
  }
  const poses = GOJO_POSES[state];
  const gesture = poses?.[Math.floor(tick / 4)];
  return sheet(direction, gesture == null ? gait.idle : gait.gestures[gesture]);
}

function getDirectionalCharFrame(spriteKey, dir = 'down', state = 'idle', tick = 0, pneuma = false) {
  if (hasTravelerModel(spriteKey)) return getTravelerVisual(spriteKey, dir, state, tick).canvas;
  if (spriteKey === 'char_kakashi') return getKakashiFrame(dir, state, tick) || getSpriteCanvas('char_traveler');
  if (spriteKey === 'char_frieren') return getSheetCharacterFrame(frierenSheet, null, dir, state, tick) || getSpriteCanvas('char_traveler');
  if (spriteKey === 'char_eren') return getSheetCharacterFrame(erenSheet, null, dir, state, tick) || getSpriteCanvas('char_traveler');
  if (spriteKey === 'char_emilia') {
    const frame = getEmiliaFrame(dir, state, tick);
    if (frame) return frame;
  }
  if (spriteKey === 'char_sasuke' || spriteKey === 'char_sasuke_susanoo') {
    const frame = getSasukeFrame(dir, state, tick, spriteKey === 'char_sasuke_susanoo');
    if (frame) return frame;
  }
  if (spriteKey === 'char_sukuna') {
    const frame = getSukunaFrame(dir, state, tick);
    if (frame) return frame;
  }
  if (spriteKey === 'char_broly' || spriteKey === 'char_broly_super') {
    const frame = getBrolyFrame(dir, state, tick, spriteKey === 'char_broly_super');
    if (frame) return frame;
  }
  if (spriteKey === 'char_naruto' || spriteKey === 'char_naruto_sage') {
    const frame = getNarutoFrame(dir, state, tick, spriteKey === 'char_naruto_sage');
    if (frame) return frame;
  }
  if (spriteKey === 'char_hutao') {
    const frame = getHuTaoFrame(dir, state, tick);
    if (frame) return frame;
  }
  if (spriteKey === 'char_gojo' || spriteKey === 'char_gojo_unmasked' || spriteKey === 'char_gojo_attack' || spriteKey === 'char_gojo_unmasked_attack') {
    const unmasked = spriteKey.includes('unmasked');
    const frame = getGojoFrame(dir, state, tick, unmasked);
    if (frame) return frame;
  }
  if (spriteKey === 'char_raiden') {
    const frame = getRaidenFrame(dir, state, tick);
    if (frame) return frame;
  }
  if (spriteKey === 'char_nahida') {
    const frame = getNahidaFrame(dir, state, tick);
    if (frame) return frame;
  }
  if (spriteKey === 'char_furina') {
    const frame = getFurinaFrame(dir, state, tick, pneuma);
    if (frame) return frame;
    if (state === 'attack' || state === 'skill' || state === 'hit') return getFurinaAnimFrame(state, tick);
  }
  const d = dir === 'up' ? 'up' : (dir === 'left' || dir === 'right' || dir === 'side') ? 'side' : 'down';
  const s = (state === 'run' || state === 'walk') ? state : 'idle';
  const speed = s === 'run' ? 5 : s === 'walk' ? 7 : 18;
  const frameIdx = Math.floor(tick / speed) % 6;
  const key = `${spriteKey}_${d}_${s}_${frameIdx}`;
  if (!CHAR_DIR_CACHE[key]) {
    CHAR_DIR_CACHE[key] = buildDirectionalCharFrame(spriteKey, d, s, frameIdx);
  }
  return CHAR_DIR_CACHE[key];
}

const WEAPON_TEMPLATES = {
  polearm: [
    '............OOO.',
    '...........OGGGO',
    '..........OGWWGO',
    '.........OGGGGO.',
    '........OOGGOO..',
    '.......OGGGO....',
    '......OGHHO.....',
    '.....OHHHO......',
    '....OHHHO.......',
    '...OHHHO........',
    '..OHHHO.........',
    '.OHHHO..........',
    'OHHHO...........',
    'OHHO............',
    '.OO.............',
    '................'
  ],
  sword: [
    '............OOO.',
    '...........OLLO.',
    '..........OLWLO.',
    '.........OLWLO..',
    '........OLWLO...',
    '.......OLWLO....',
    '......OLWLO.....',
    '.....OLWLO......',
    '..OOOLWLO.......',
    '.OGGGGGGO.......',
    '..OOHHGG........',
    '...OHHO.........',
    '..OHHO..........',
    '.OGGO...........',
    '.OOO............',
    '................'
  ],
  claymore: [
    '...........OOOO.',
    '..........OLLLL.',
    '.........OLWWLLO',
    '........OLWWLLO.',
    '.......OLWWLLO..',
    '......OLWWLLO...',
    '.....OLWWLLO....',
    '....OLWWLLO.....',
    '.OOOOLWWLO......',
    'OGGGGGGGGO......',
    '.OOGHHGGGO......',
    '...OHHO.........',
    '..OHHO..........',
    '.OGGGO..........',
    '.OOOO...........',
    '................'
  ],
  bow: [
    '......OOOO......',
    '....OOGGGGO.....',
    '...OGGLLLLGO....',
    '..OGGL....OHO...',
    '.OGGL......OHO..',
    '.OGL........OHO.',
    'OGG.........OHHO',
    'OGG...WWWW..OHHO',
    'OGG.........OHHO',
    '.OGL........OHO.',
    '.OGGL......OHO..',
    '..OGGL....OHO...',
    '...OGGLLLLGO....',
    '....OOGGGGO.....',
    '......OOOO......',
    '................'
  ],
  catalyst: [
    '................',
    '...OOOOOOOOOO...',
    '..OGGGGGGGGGGO..',
    '..OGLLLLLLLLGO..',
    '..OGLWWGGWWLGO..',
    '..OGLWWGGWWLGO..',
    '..OGLLLLLLLLGO..',
    '..OGGGGGGGGGGO..',
    '..OGLLLLLLLLGO..',
    '..OGLLWWWWLLGO..',
    '..OGLLWWWWLLGO..',
    '..OGLLLLLLLLGO..',
    '..OGGGGGGGGGGO..',
    '...OOOOOOOOOO...',
    '................',
    '................'
  ]
};

const WEAPON_PALETTES = {
  wpn_homa:         { 'O':'#2b0d10','G':'#ff4a3d','W':'#ffd6a8','H':'#591d24' },
  wpn_splendor:     { 'O':'#12243b','L':'#7de8ff','W':'#ffffff','G':'#ffe885','H':'#2b609e' },
  wpn_engulfing:    { 'O':'#230e36','G':'#c066ff','W':'#f4d9ff','H':'#4a2869' },
  wpn_floating_dreams: { 'O':'#163022','G':'#e6b845','L':'#96e64a','W':'#ffffff' },
  wpn_six_eyes:     { 'O':'#0f162b','G':'#7ce8ff','L':'#ffffff','W':'#b88cff','H':'#3498ff' },
  wpn_wgs:          { 'O':'#261414','L':'#9e2d2d','W':'#e05a5a','G':'#5c3d3d','H':'#3b2424' },
  wpn_harp:         { 'O':'#102b33','G':'#4de3c6','L':'#c2fff4','H':'#82f0ff','W':'#ffffff' },
  wpn_amos:         { 'O':'#12263d','G':'#52a4e8','L':'#b8ecff','H':'#d4b46a','W':'#ffffff' },
  wpn_aquila:       { 'O':'#1a2b3d','L':'#a8e4ff','W':'#ffffff','G':'#ffd966','H':'#4a7bb0' },
  wpn_prayer:       { 'O':'#212b18','G':'#64e892','L':'#d9ffe6','W':'#ffffff' },
  wpn_fav_sword:    { 'O':'#1d263b','L':'#c6d8f0','W':'#ffffff','G':'#e8be4a','H':'#3b5998' },
  wpn_sac_sword:    { 'O':'#1c2142','L':'#8ba2e8','W':'#e0e9ff','G':'#5078c8','H':'#2b346b' },
  wpn_dragons_bane: { 'O':'#2e130c','G':'#ff6622','W':'#ffcf70','H':'#662211' },
  wpn_widsith:      { 'O':'#231b3d','G':'#d4a64a','L':'#99b8ff','W':'#ffffff' },
  wpn_stringless:   { 'O':'#142436','G':'#5ab8e8','L':'#b0e8ff','H':'#2c5882','W':'#ffffff' },
  wpn_rust:         { 'O':'#291616','G':'#b04030','L':'#e08060','H':'#59302a','W':'#ffd8c4' },
  wpn_fav_lance:    { 'O':'#1e2638','G':'#d4e4fa','W':'#ffffff','H':'#4c6ca8' },
  wpn_rainslasher:  { 'O':'#1a212b','L':'#5478a8','W':'#a8d4ff','G':'#3c5473','H':'#283647' },
  wpn_3_sword:      { 'O':'#1f2833','L':'#8fb5cc','W':'#e0f4ff','G':'#4e6d82','H':'#334857' },
  wpn_3_dawn:       { 'O':'#24242e','L':'#b8c8e0','W':'#fff5c0','G':'#c89c3e','H':'#4d5973' },
  wpn_3_book:       { 'O':'#261822','G':'#c44d58','L':'#f2d8b8','W':'#ffffff' },
  wpn_3_polearm:    { 'O':'#1c1c24','G':'#707a8a','W':'#d0dae8','H':'#333642' },
  wpn_3_bow:        { 'O':'#2b1d14','G':'#9c663b','L':'#d49b6a','H':'#5c3c24','W':'#e8e0d0' },
  wpn_3_club:       { 'O':'#291c12','L':'#9c6b42','W':'#cfa274','G':'#7a7e8a','H':'#4a3220' },
  wpn_3_magic:      { 'O':'#172936','G':'#42a8cc','L':'#b3ecff','W':'#ffffff' },
  wpn_3_raven:      { 'O':'#1c1724','G':'#54406e','L':'#a084cc','H':'#2e223d','W':'#e0d8ff' }
};

const WEAPON_IMAGE_PATHS = {
  wpn_homa: 'assets/homa.png',
  wpn_engulfing: 'assets/engulfing.png',
  wpn_floating_dreams: 'assets/floating_dreams.png',
  wpn_splendor: 'assets/splendor.png',
  wpn_wgs: 'assets/wgs.png',
  wpn_harp: 'assets/harp.png',
  wpn_amos: 'assets/amos.png',
  wpn_aquila: 'assets/aquila.png',
  wpn_prayer: 'assets/prayer.png',
  wpn_fav_sword: 'assets/fav_sword.png',
  wpn_sac_sword: 'assets/sac_sword.png',
  wpn_dragons_bane: 'assets/dragons_bane.png',
  wpn_widsith: 'assets/widsith.png',
  wpn_stringless: 'assets/stringless.png',
  wpn_rust: 'assets/rust.png',
  wpn_fav_lance: 'assets/fav_lance.png',
  wpn_rainslasher: 'assets/rainslasher.png',
  wpn_3_sword: 'assets/3_sword.png',
  wpn_3_dawn: 'assets/3_dawn.png',
  wpn_3_book: 'assets/3_book.png',
  wpn_3_polearm: 'assets/3_polearm.png',
  wpn_3_bow: 'assets/3_bow.png',
  wpn_3_club: 'assets/3_club.png',
  wpn_3_magic: 'assets/3_magic.png',
  wpn_3_raven: 'assets/3_raven.png'
};

const WEAPON_CATEGORY_BY_SPRITE = Object.fromEntries(
  Object.values(ITEMS).filter(item => item.type === 'weapon').map(item => [item.sprite, item.weaponType])
);
const SPRITE_URL_CACHE = new Map();
const WEAPON_IMAGE_SPRITES = new Map();
const UNAVAILABLE_WEAPON_IMAGES = new Set();

for (const [spriteKey, path] of Object.entries(WEAPON_IMAGE_PATHS)) {
  const image = new Image();
  image.onload = () => {
    const sprite = makePixelCanvas(64, 64);
    const ctx = sprite.getContext('2d');
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(image, 0, 0, sprite.width, sprite.height);
    WEAPON_IMAGE_SPRITES.set(spriteKey, sprite);
  };
  image.onerror = () => UNAVAILABLE_WEAPON_IMAGES.add(spriteKey);
  image.src = path;
}

function getSpriteCanvas(spriteKey, item = null) {
  return WEAPON_IMAGE_SPRITES.get(spriteKey) || getPixelSpriteCanvas(spriteKey, item);
}

const FURINA_GUEST_PALETTE = {
  O: '#1c385e', D: '#256da9', B: '#50aeda', C: '#90e1ef',
  W: '#f0fdff', G: '#efd790', P: '#adacff', E: '#102541'
};
const FURINA_GUEST_GRIDS = {
  salon_crab: [
    '.OO..........OO.',
    'OBBO........OBBO',
    'ODDO..OOOO..ODDO',
    '.ODDOOCCCCOODDO.',
    '..OOBBCCWBBBOO..',
    '...OBECCECCDO...',
    '..ODBBDDDDBBDO..',
    '.ODOOODDDOOODO.',
    '.O....OOOO....O.'
  ],
  salon_octopus: [
    '....OOOO....',
    '...OOBBOO...',
    '...OGGGO....',
    '..OOOOOOOO..',
    '.OBCCWCBBDO.',
    '.OCECCCEBDO.',
    '.OBBBBDDDDO.',
    'OCDOBDDOBDDO',
    '.OO.OOOO.OO.'
  ],
  salon_seahorse: [
    '....OO.....',
    '...OCBO....',
    '..OCBWOO...',
    '..OCEDBOO..',
    '...ODDOBO..',
    '...OBOCO...',
    '...OBCDO...',
    '..ODBDO....',
    '.ODDOO.O...',
    '.OBO..ODO..',
    '..OBDDDO...',
    '...OOOO....'
  ],
  singer_of_waters: [
    '.....OO.....',
    '....OGGO....',
    '...OOCCOO...',
    '..OCCWWCCO..',
    '..OCEWWEOO..',
    '...OCWWCO...',
    '..OCWGGWCO..',
    '.OCWPCCPWCO.',
    'OCWPWCCPWBCO',
    'OBWCCWWCCWBO',
    '.OOBCWWCBOO.',
    '...OOOOOO...'
  ]
};

function getPixelSpriteCanvas(spriteKey, item = null) {
  if (hasTravelerModel(spriteKey)) return getTravelerVisual(spriteKey).canvas;
  if (spriteKey === 'char_kakashi') return getKakashiFrame() || getPixelSpriteCanvas('char_traveler');
  if (spriteKey === 'char_frieren') return frierenSheet('down', 0) || getPixelSpriteCanvas('char_traveler');
  if (spriteKey === 'char_eren') return erenSheet('down', 0) || getPixelSpriteCanvas('char_traveler');
  if (spriteKey === 'char_emilia') {
    const frame = getEmiliaFrame();
    if (frame) return frame;
  }
  if (spriteKey === 'char_sasuke' || spriteKey === 'char_sasuke_susanoo') {
    const frame = getSasukeFrame('down', 'idle', 0, spriteKey === 'char_sasuke_susanoo');
    if (frame) return frame;
  }
  if (spriteKey === 'char_sukuna') {
    const frame = getSukunaFrame();
    if (frame) return frame;
  }
  if (spriteKey === 'char_broly' || spriteKey === 'char_broly_super') {
    const frame = getBrolyFrame('down', 'idle', 0, spriteKey === 'char_broly_super');
    if (frame) return frame;
  }
  if (spriteKey === 'char_naruto' || spriteKey === 'char_naruto_sage') {
    const frame = getNarutoFrame('down', 'idle', 0, spriteKey === 'char_naruto_sage');
    if (frame) return frame;
  }
  if (spriteKey === 'char_hutao') {
    const frame = getHuTaoFrame();
    if (frame) return frame;
  }
  if (spriteKey === 'char_gojo' || spriteKey === 'char_gojo_unmasked') {
    const frame = getGojoFrame('down', 'idle', 0, spriteKey === 'char_gojo_unmasked');
    if (frame) return frame;
  }
  if (spriteKey === 'char_raiden') {
    const frame = getRaidenFrame();
    if (frame) return frame;
  }
  if (spriteKey === 'char_nahida') {
    const frame = getNahidaFrame();
    if (frame) return frame;
  }
  if (spriteKey === 'char_furina') {
    const frame = getFurinaFrame();
    if (frame) return frame;
  }
  if (SpriteCache.has(spriteKey)) return SpriteCache.get(spriteKey);
  let canvas;
  if (HUD_PIXEL_MASKS[spriteKey]) {
    canvas = buildHudPixelCanvas(spriteKey);
  } else if (Object.hasOwn(FURINA_GUEST_GRIDS, spriteKey)) {
    canvas = compilePixelGrid(FURINA_GUEST_GRIDS[spriteKey], FURINA_GUEST_PALETTE);
  } else if (CREATURE_PIXELS.has(spriteKey)) {
    canvas = buildCreaturePixelCanvas(spriteKey);
  } else if (spriteKey.startsWith('char_') || spriteKey.startsWith('npc_')) {
    canvas = buildCharacterCanvas(spriteKey);
  } else if (UI_SPRITES[spriteKey]) {
    const sprite = UI_SPRITES[spriteKey];
    canvas = compilePixelGrid(sprite.grid, sprite.palette);
  } else if (spriteKey.startsWith('wpn_')) {
    const type = WEAPON_CATEGORY_BY_SPRITE[spriteKey] || item?.weaponType || 'sword';
    const grid = WEAPON_TEMPLATES[type] || WEAPON_TEMPLATES.sword;
    const palette = WEAPON_PALETTES[spriteKey] || WEAPON_PALETTES.wpn_3_sword;
    canvas = compilePixelGrid(grid, palette);
  } else {
    const sprite = UI_SPRITES.primogem;
    canvas = compilePixelGrid(sprite.grid, sprite.palette);
  }
  SpriteCache.set(spriteKey, canvas);
  return canvas;
}

function getSpriteDataUrl(spriteKey, scale = 4, item = null) {
  if (spriteKey === 'char_kakashi') return KAKASHI_PORTRAIT;
  const portrait = suppliedPortraits.get(spriteKey);
  if (portrait) return portrait.getAttribute('src');
  const imagePath = WEAPON_IMAGE_PATHS[spriteKey];
  if (imagePath && !UNAVAILABLE_WEAPON_IMAGES.has(spriteKey)) return imagePath;
  const key = `${spriteKey}/${scale}`;
  if (!SPRITE_URL_CACHE.has(key)) {
    const src = getSpriteCanvas(spriteKey, item);
    const out = makePixelCanvas(src.width * scale, src.height * scale);
    out.getContext('2d').drawImage(src, 0, 0, out.width, out.height);
    SPRITE_URL_CACHE.set(key, out.toDataURL());
  }
  return SPRITE_URL_CACHE.get(key);
}

function drawSpriteToCanvas(targetCanvas, spriteKey, item = null, pixelScale = 4, bobOffset = 0) {
  const image = WEAPON_IMAGE_SPRITES.get(spriteKey);
  const portrait = suppliedPortraits.get(spriteKey);
  const src = portrait?.naturalWidth ? portrait : image || getPixelSpriteCanvas(spriteKey, item);
  const ctx = targetCanvas.getContext('2d');
  const fit = Math.min((targetCanvas.width - 8) / src.width, (targetCanvas.height - 12) / src.height);
  const scale = image ? Math.min(pixelScale * 24 / src.width, fit)
    : spriteKey === 'char_kakashi' || portrait ? fit
    : Math.max(1, Math.min(pixelScale, Math.floor(fit)));
  const width = Math.round(src.width * scale);
  const height = Math.round(src.height * scale);
  const x = Math.floor((targetCanvas.width - width) / 2);
  const y = Math.floor((targetCanvas.height - height) / 2) + bobOffset;
  ctx.imageSmoothingEnabled = !!image;
  ctx.drawImage(src, x, y, width, height);
  ctx.imageSmoothingEnabled = false;
}
