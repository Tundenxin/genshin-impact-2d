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
    ink: '#38314a', hair: '#ebc583', hairLight: '#ffeac1', hairBright: '#fff8de', hairDark: '#b88961',
    cloth: '#f4f3ec', clothLight: '#fffdf3', clothDark: '#8ba5c3', lining: '#cde6ec',
    cape: '#82abc8', capeLight: '#c8e6ef', capeDark: '#5a739b', trim: '#d8aa68',
    boot: '#dddde4', bootLight: '#fff7eb', skin: '#ffe1be', skinDark: '#eeb08c', eye: '#b17a38'
  }
};

// One cycle has two planted steps. The other foot lifts as the cloth catches up.
const TRAVELER_GAIT = [
  [-2, 0, 2, 0, -1], [-1, 0, 2, 0, 0], [0, 0, 1, -1, 1], [2, 1, 0, 0, 2],
  [2, 2, 0, 0, 1], [1, 2, 0, 0, 0], [0, 1, 0, -1, -1], [-2, 0, 1, 0, -2]
];
const TRAVELER_VISUALS = new Map();

function hasTravelerModel(sprite) {
  return Object.hasOwn(TRAVELER_MODELS, sprite);
}

function getTravelerVisual(sprite, direction = 'down', state = 'idle', tick = 0) {
  const facing = Object.hasOwn(FACING_AXES, direction) ? direction : 'down';
  const moving = state === 'walk' || state === 'run';
  const run = state === 'run';
  const index = moving ? Math.floor(tick / (run ? 4 : 7)) % TRAVELER_GAIT.length
    : state === 'attack' ? Math.min(2, Math.max(0, Math.floor(tick * 3))) : Math.floor(tick / 24) % 2;
  const key = `${sprite}:${facing}:${state}:${index}`;
  if (TRAVELER_VISUALS.has(key)) return TRAVELER_VISUALS.get(key);

  const canvas = makePixelCanvas(TRAVELER_SPRITE_SIZE.w, TRAVELER_SPRITE_SIZE.h);
  const ctx = canvas.getContext('2d');
  const colors = TRAVELER_MODELS[sprite];
  const lumine = sprite === 'char_lumine';
  const back = facing === 'up';
  const side = facing === 'left' || facing === 'right';
  const mirror = facing === 'left' ? -1 : 1;
  const [stride, leftLift, rightLift, bob, flap] = moving ? TRAVELER_GAIT[index] : [0, 0, 0, 0, index];
  const bodyLean = side && (run || (state === 'attack' && index === 1)) ? 1 : 0;
  const armReach = state === 'cast' ? 6 : state === 'attack' ? [-1, 5, 2][index] : 0;
  const nearHand = {
    x: bodyLean + (side ? 5 + stride + armReach : (back ? -8 : 8) + (back ? -armReach : armReach)),
    y: state === 'cast' ? 32 : 31 + bob - (side ? Math.abs(stride) : Math.max(0, stride)) - (armReach > 0 ? 4 : 0)
  };
  const farHand = { x: side ? 2 - stride : (back ? 8 : -8), y: 31 + bob - Math.max(0, -stride) };

  ctx.translate(TRAVELER_SPRITE_SIZE.w / 2, 0);
  ctx.scale(mirror, 1);
  if (!back) drawTravelerCloth(ctx, colors, lumine, side, flap, bob);
  drawTravelerArm(ctx, colors, lumine, side ? 0 : back ? 6 : -6, 24 + bob, farHand, true);
  drawTravelerBoot(ctx, colors, lumine, side ? -1 - stride : -4, leftLift, side, true);
  drawTravelerBoot(ctx, colors, lumine, side ? 2 + stride : 4, rightLift, side, false);
  ctx.save();
  ctx.translate(bodyLean, bob);
  drawTravelerBody(ctx, colors, lumine, side, back);
  ctx.restore();
  if (back) drawTravelerCloth(ctx, colors, lumine, false, flap, bob);
  drawTravelerArm(ctx, colors, lumine, side ? bodyLean + 2 : back ? -6 : 6, 24 + bob, nearHand, false);
  ctx.translate(bodyLean, bob);
  drawTravelerHead(ctx, colors, lumine, side, back, facing === 'left', flap);

  const visual = {
    canvas,
    gripX: TRAVELER_SPRITE_SIZE.w / 2 + mirror * nearHand.x,
    gripY: nearHand.y,
    swordAngle: state === 'attack' ? [-0.9, 0.86, 1.3][index] : side ? 0.22 + stride * 0.06 : back ? -0.42 : 0.48
  };
  TRAVELER_VISUALS.set(key, visual);
  return visual;
}

function drawTravelerCloth(ctx, c, lumine, side, flap, bob) {
  ctx.save();
  ctx.translate(0, bob);
  if (side) {
    pixelShape(ctx, c.ink, [-5,20,1,22,-2,29,-8 + flap,37,-15 + flap,35,-11,29,-10,24]);
    pixelShape(ctx, c.capeDark, [-5,21,-1,23,-3,29,-8 + flap,36,-14 + flap,34,-10,29,-9,24]);
    pixelShape(ctx, c.cape, [-5,22,-2,23,-5,30,-10 + flap,34,-12 + flap,33,-9,28,-8,24]);
    pixelShape(ctx, c.capeLight, [-6,24,-4,24,-7,30,-11 + flap,33,-9,28]);
    pixelRect(ctx, c.trim, -12 + flap, 34, 2, 1);
  } else {
    const tail = lumine ? 34 : 37;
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
    pixelRect(ctx, c.trim, right-3, 34, 2, 1);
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
    if (!back) {
      pixelShape(ctx, c.ink, [side ? -8 : 7,12,side ? -5 : 10,14,side ? -6 : 10,19,side ? -7 : 7,21,side ? -9 : 5,19]);
      pixelShape(ctx, c.hairLight, [side ? -8 : 8,14,side ? -6 : 9,15,side ? -7 : 9,18,side ? -8 : 7,20,side ? -8 : 6,19]);
    }
    const pin = !side && back ? 7 : -7;
    pixelShape(ctx, c.ink, [pin-3,10,pin,6,pin+3,8,pin+3,11,pin,14,pin-3,13]);
    pixelShape(ctx, c.cape, [pin-2,10,pin,7,pin+2,9,pin+2,11,pin,12,pin-2,12]);
    pixelRect(ctx, c.lining, pin-1, 9, 2, 2);
    if (!side || left) pixelRect(ctx, c.trim, pin-2, 11, 3, 1);
  } else {
    pixelShape(ctx, c.ink, [-3,5,-4,2,-1,0,2,1,1,4]);
    pixelShape(ctx, c.hairLight, [-3,4,-3,2,-1,1,1,1,-1,4]);
  }
}
