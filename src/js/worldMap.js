// Genshin Impact 2D Pixel Mondstadt Map & Playable Combat Engine

const STARTER_TRAVELER = {
  id: 'traveler',
  name: 'Traveler',
  nameVi: 'Nhà Lữ Hành',
  rarity: 5,
  type: 'character',
  element: 'anemo',
  weaponType: 'sword',
  sprite: 'char_traveler'
};

// 24 columns x 18 rows Artifact Domain Dungeon ("Bí Cảnh: Vô Vọng Uyển")
const DOMAIN_MAP = [
  '########################', // 0
  '##..L..............L..##', // 1
  '#......................#', // 2
  '#.......pppppppp.......#', // 3  Petrified Tree Altar
  '#.......pppppppp.......#', // 4
  '#..L....pppppppp....L..#', // 5
  '#.....pppppppppppp.....#', // 6
  '#.....pppppppppppp.....#', // 7
  '#.....pppppppppppp.....#', // 8  Central Combat Floor
  '#.....pppppppppppp.....#', // 9
  '#.....pppppppppppp.....#', // 10
  '#.....pppppppppppp.....#', // 11
  '#..L....pppppppp....L..#', // 12
  '#.......pppppppp.......#', // 13
  '#.........pppp.........#', // 14
  '#.........pppp.........#', // 15 Exit Waypoint
  '##....................##', // 16
  '########################'  // 17
];

const DOMAIN_SOLIDS = new Set(['#', 'L']);
const DOMAIN_MINIMAP = { '#': '#555577', p: '#73789a', L: '#b5a577' };

const MAP_DEFINITIONS = {
  mondstadt: {
    id: 'mondstadt',
    isCustomRealm: true,
    nameVi: 'VƯƠNG QUỐC AETHERIA',
    nameEn: 'AETHERIA',
    grid: AETHERIA_GRID,
    solidTiles: AETHERIA_SOLIDS,
    minimap: AETHERIA_MINIMAP,
    spawn: AETHERIA_SPAWN,
    portals: [
      {
        id: 'wp_aetheria_east',
        kind: 'waypoint',
        x: 65.5 * 16,
        y: 26.5 * 16,
        targetMap: 'mondstadt',
        nameVi: 'Đền Cổ Phương Đông (Aetheria)',
        nameEn: 'Eastern Temple Approach (Aetheria)',
        labelVi: 'Điểm Dịch Chuyển: Đền Cổ Phương Đông (F)',
        labelEn: 'Waypoint: Eastern Temple Approach (F)'
      },
      {
        id: 'to_domain',
        kind: 'domain_gate',
        x: 53.5 * 16,
        y: 17.5 * 16,
        targetMap: 'domain',
        targetX: 12.0 * 16,
        targetY: 13.5 * 16,
        labelVi: 'Bí Cảnh Thánh Di Vật (F)',
        labelEn: 'Artifact Domain (F)'
      },
      {
        id: 'portal_aetheria_to_frostvale',
        kind: 'realm_portal',
        x: 66.5 * 16,
        y: 15.5 * 16,
        targetMap: 'frostvale',
        targetX: FROSTVALE_SPAWN.x,
        targetY: FROSTVALE_SPAWN.y,
        labelVi: 'Cổng Chuyển Vùng → Frostvale (F)',
        labelEn: 'Realm Portal → Frostvale (F)'
      }
    ],
    chests: [
      { id: 'ae1', tier: 'wood', tx: 16, ty: 17, opened: false },
      { id: 'ae2', tier: 'silver', tx: 36, ty: 14, opened: false },
      { id: 'ae3', tier: 'wood', tx: 19, ty: 56, opened: false },
      { id: 'ae4', tier: 'silver', tx: 57, ty: 38, opened: false },
      { id: 'ae5', tier: 'silver', tx: 71, ty: 20, opened: false }
    ],
    npcs: [
      { id: 'katheryne', role: 'quest', sprite: 'npc_katheryne', tx: 22, ty: 27, homeTx: 23, homeTy: 25, route: [[22, 27], [26, 27], [26, 30], [22, 30]], nameVi: 'Katheryne', nameEn: 'Katheryne' },
      { id: 'jean', role: 'guard', keepAtNight: true, sprite: 'char_jean', tx: 24, ty: 36, homeTx: 24, homeTy: 25, route: [[18, 36], [30, 36], [30, 27], [18, 27]], nameVi: 'Đội Trưởng Jean', nameEn: 'Commander Jean' },
      { id: 'venti', role: 'citizen', sprite: 'npc_venti', tx: 27, ty: 31, homeTx: 16, homeTy: 26, route: [[27, 31], [21, 34], [25, 34], [28, 30]], nameVi: 'Venti', nameEn: 'Venti' },
      { id: 'timmie', role: 'citizen', sprite: 'npc_timmie', tx: 37, ty: 30, homeTx: 31, homeTy: 31, route: [[36, 30], [42, 30], [38, 30]], nameVi: 'Timmie', nameEn: 'Timmie' },
      { id: 'valley_bennett', role: 'citizen', sprite: 'char_bennett', tx: 22, ty: 50, homeTx: 18, homeTy: 54, route: [[20, 50], [26, 50], [23, 53]], nameVi: 'Bennett', nameEn: 'Bennett' },
      { id: 'ae_guard_east', role: 'guard', keepAtNight: true, sprite: 'char_jean', tx: 46, ty: 30, route: [[44, 30], [52, 30]], nameVi: 'Lính Gác Aetheria', nameEn: 'Aetheria Guard', dialogueVi: 'Lính Gác: "Đi thẳng về hướng đông bắc qua cầu đá là tới Cổng Chuyển Vùng sang Frostvale. Ban đêm rừng có Bóng Đêm xuất hiện, hãy cẩn thận!"', dialogueEn: 'Guard: "Follow the northeastern road past the bridge to reach the Frostvale Portal. Beware of Nightstalkers after dark!"' }
    ],
    wishShrine: { id: 'paimon', tx: 24, ty: 25 },
    enemies: [
      { id: 'md_dummy', kind: 'dummy', sprite: 'dummy_target', nameVi: 'Bù Nhìn Kỵ Sĩ', nameEn: 'Knight Dummy', elementAura: null, x: 18.5 * 16, y: 37.5 * 16, homeX: 18.5 * 16, homeY: 37.5 * 16, hp: 1000000, maxHp: 1000000, hitTimer: 0, blossomTimer: 0, respawnTimer: 0, reward: 0 },
      createIllfangBossEntity(AETHERIA_ARENA),
      createRealmMob('ae_treant1', 'mob_treant', 28, 46),
      createRealmMob('ae_treant2', 'mob_treant', 47, 41),
      createRealmMob('ae_boar1', 'mob_boar', 18, 46),
      createRealmMob('ae_boar2', 'mob_boar', 53, 35),
      createRealmMob('ae_wisp1', 'mob_wisp', 48, 22),
      createRealmMob('ae_wisp2', 'mob_wisp', 60, 25),
      createRealmMob('ae_sentinel1', 'mob_ruin_sentinel', 56, 44),
      createRealmMob('ae_sentinel2', 'mob_ruin_sentinel', 62, 34),
      createRealmMob('ae_stalker1', 'mob_night_stalker', 50, 48),
      createRealmMob('ae_stalker2', 'mob_night_stalker', 62, 22)
    ]
  },
  frostvale: {
    id: 'frostvale',
    isCustomRealm: true,
    nameVi: 'LÃNH THỔ FROSTVALE',
    nameEn: 'FROSTVALE',
    grid: FROSTVALE_GRID,
    solidTiles: FROSTVALE_SOLIDS,
    minimap: FROSTVALE_MINIMAP,
    spawn: FROSTVALE_SPAWN,
    portals: [
      { id: 'wp_frostvale_pass', kind: 'waypoint', x: 67.5 * 16, y: 30.5 * 16, targetMap: 'frostvale', nameVi: 'Đèo Băng Phương Đông (Frostvale)', nameEn: 'Eastern Glacial Pass (Frostvale)', labelVi: 'Điểm Dịch Chuyển: Đèo Băng Phương Đông (F)', labelEn: 'Waypoint: Eastern Glacial Pass (F)' },
      { id: 'portal_frost_to_aetheria', kind: 'realm_portal', x: 12.5 * 16, y: 56.5 * 16, targetMap: 'mondstadt', targetX: 64.5 * 16, targetY: 16.5 * 16, labelVi: 'Cổng Trở Về → Vương Quốc Aetheria (F)', labelEn: 'Return Portal → Aetheria (F)' },
      { id: 'portal_frost_to_ashenveil', kind: 'realm_portal', x: 70.5 * 16, y: 20.5 * 16, targetMap: 'ashenveil', targetX: ASHENVEIL_SPAWN.x, targetY: ASHENVEIL_SPAWN.y, labelVi: 'Cổng Chuyển Vùng → Ashenveil (F)', labelEn: 'Realm Portal → Ashenveil (F)' }
    ],
    chests: [
      { id: 'fv1', tier: 'wood', tx: 22, ty: 53, opened: false },
      { id: 'fv2', tier: 'silver', tx: 63, ty: 46, opened: false },
      { id: 'fv3', tier: 'wood', tx: 27, ty: 24, opened: false },
      { id: 'fv4', tier: 'silver', tx: 68, ty: 24, opened: false }
    ],
    npcs: [
      { id: 'fv_bjorn', role: 'quest', sprite: 'char_jean', tx: 34, ty: 36, homeTx: 34, homeTy: 34, route: [[32, 36], [37, 36], [37, 42], [32, 42]], nameVi: 'Trưởng Làng Bjorn', nameEn: 'Elder Bjorn', dialogueVi: 'Bjorn: "Chào mừng đến Frostvale! Phía bắc là Băng Điện Cổ, còn vượt cầu gỗ sang đông bắc sẽ tới Cổng Chuyển Vùng sang Ashenveil."', dialogueEn: 'Bjorn: "Welcome to Frostvale! The Glacial Sanctum is north, and the eastern timber bridge leads to the Ashenveil Portal."' },
      { id: 'fv_astrid', role: 'merchant', sprite: 'npc_katheryne', tx: 30, ty: 41, homeTx: 26, homeTy: 36, route: [[28, 40], [32, 43], [36, 43]], nameVi: 'Thương Nhân Astrid', nameEn: 'Merchant Astrid', dialogueVi: 'Astrid: "Đêm xuống dân làng sẽ vào nhà tránh rét, chỉ còn các Lính Gác Tuyết cầm đèn đi tuần thôi!"', dialogueEn: 'Astrid: "At night townsfolk head indoors to stay warm; only the Frost Guards patrol with lanterns!"' },
      { id: 'fv_eirik', role: 'guard', keepAtNight: true, sprite: 'npc_timmie', tx: 46, ty: 40, route: [[44, 40], [52, 40]], nameVi: 'Lính Gác Tuyết Eirik', nameEn: 'Frost Guard Eirik', dialogueVi: 'Eirik: "Điểm Dịch Chuyển nằm ở chân Đèo Băng phía đông bắc. Ban đêm Hồn Băng xuất hiện rất nguy hiểm!"', dialogueEn: 'Eirik: "The Realm Waypoint sits at the northeastern Glacial Pass. Beware of Glacier Wraiths at night!"' },
      { id: 'fv_freya', role: 'citizen', sprite: 'npc_venti', tx: 38, ty: 37, homeTx: 42, homeTy: 36, route: [[36, 37], [40, 38], [38, 42]], nameVi: 'Học Giả Freya', nameEn: 'Scholar Freya', dialogueVi: 'Freya: "Băng Hoàng Cổ Đại canh giữ hang băng phía bắc. Phong ấn băng sẽ khóa đấu trường cho đến khi ngươi chiến thắng."', dialogueEn: 'Freya: "The Frost Sovereign guards the northern ice cavern. An ice seal locks the arena until victory."' }
    ],
    wishShrine: null,
    enemies: [
      { id: 'fv_boss', kind: 'boss', isGeovishap: false, sprite: 'boss_geovishap', nameVi: 'Băng Hoàng Cổ Đại (BOSS)', nameEn: 'Frost Sovereign (BOSS)', elementAura: 'cryo', x: FROSTVALE_ARENA.x, y: FROSTVALE_ARENA.y, homeX: FROSTVALE_ARENA.x, homeY: FROSTVALE_ARENA.y, hp: 1150000, maxHp: 1150000, hitTimer: 0, blossomTimer: 0, respawnTimer: 0, reward: 600, aiTimer: 0, spinTimer: 0 },
      createRealmMob('fv_wolf1', 'mob_snow_wolf', 22, 50),
      createRealmMob('fv_wolf2', 'mob_snow_wolf', 60, 39),
      createRealmMob('fv_golem1', 'mob_ice_golem', 34, 26),
      createRealmMob('fv_golem2', 'mob_ice_golem', 65, 34),
      createRealmMob('fv_yeti1', 'mob_frost_yeti', 44, 25),
      createRealmMob('fv_yeti2', 'mob_frost_yeti', 58, 46),
      createRealmMob('fv_wraith1', 'mob_glacier_wraith', 48, 48),
      createRealmMob('fv_wraith2', 'mob_glacier_wraith', 66, 26)
    ]
  },
  ashenveil: {
    id: 'ashenveil',
    isCustomRealm: true,
    nameVi: 'LÃNH THỔ ASHENVEIL',
    nameEn: 'ASHENVEIL',
    grid: ASHENVEIL_GRID,
    solidTiles: ASHENVEIL_SOLIDS,
    minimap: ASHENVEIL_MINIMAP,
    spawn: ASHENVEIL_SPAWN,
    portals: [
      { id: 'wp_ashenveil_bridge', kind: 'waypoint', x: 47.5 * 16, y: 36.5 * 16, targetMap: 'ashenveil', nameVi: 'Cầu Đá Dung Nham (Ashenveil)', nameEn: 'Magma Stone Bridge (Ashenveil)', labelVi: 'Điểm Dịch Chuyển: Cầu Đá Dung Nham (F)', labelEn: 'Waypoint: Magma Stone Bridge (F)' },
      { id: 'portal_ash_to_frostvale', kind: 'realm_portal', x: 9.5 * 16, y: 36.5 * 16, targetMap: 'frostvale', targetX: 68.5 * 16, targetY: 22.5 * 16, labelVi: 'Cổng Trở Về → Frostvale (F)', labelEn: 'Return Portal → Frostvale (F)' }
    ],
    chests: [
      { id: 'av1', tier: 'wood', tx: 22, ty: 20, opened: false },
      { id: 'av2', tier: 'silver', tx: 45, ty: 18, opened: false },
      { id: 'av3', tier: 'silver', tx: 45, ty: 54, opened: false },
      { id: 'av4', tier: 'wood', tx: 21, ty: 49, opened: false }
    ],
    npcs: [
      { id: 'av_kael', role: 'merchant', sprite: 'char_bennett', tx: 26, ty: 36, homeTx: 22, homeTy: 33, route: [[24, 36], [31, 36], [31, 39], [24, 39]], nameVi: 'Thợ Rèn Dung Nham Kael', nameEn: 'Magma Smith Kael', dialogueVi: 'Kael: "Ngươi đã vượt qua cả Aetheria lẫn Frostvale để tới được Ashenveil! Bên kia cầu đá là Đại Điện Núi Lửa."', dialogueEn: 'Kael: "You crossed both Aetheria and Frostvale to reach Ashenveil! Beyond the stone bridge lies the Volcanic Sanctum."' },
      { id: 'av_lyra', role: 'citizen', sprite: 'npc_katheryne', tx: 33, ty: 35, homeTx: 35, homeTy: 33, route: [[32, 33], [35, 36], [32, 40]], nameVi: 'Nhà Giả Kim Lyra', nameEn: 'Alchemist Lyra', dialogueVi: 'Lyra: "Đêm xuống, Tà Thuật Sư Tàn Tích sẽ hiện hình quanh các tinh thể tím ở phía bắc và phía nam."', dialogueEn: 'Lyra: "At night, Void Cultists materialize around the violet crystals to the north and south."' },
      { id: 'av_draven', role: 'guard', keepAtNight: true, sprite: 'char_jean', tx: 42, ty: 36, route: [[39, 36], [46, 36]], nameVi: 'Lính Gác Draven', nameEn: 'Citadel Guard Draven', dialogueVi: 'Draven: "Mở khóa Điểm Dịch Chuyển trước Cầu Đá Dung Nham trước khi đối mặt Chúa Tể Tro Tàn nhé!"', dialogueEn: 'Draven: "Unlock the Waypoint before the Magma Stone Bridge before challenging the Ashen Overlord!"' }
    ],
    wishShrine: null,
    enemies: [
      { id: 'av_boss', kind: 'boss', isGeovishap: false, sprite: 'boss_geovishap', nameVi: 'Chúa Tể Tro Tàn (BOSS)', nameEn: 'Ashen Overlord (BOSS)', elementAura: 'pyro', x: ASHENVEIL_ARENA.x, y: ASHENVEIL_ARENA.y, homeX: ASHENVEIL_ARENA.x, homeY: ASHENVEIL_ARENA.y, hp: 1350000, maxHp: 1350000, hitTimer: 0, blossomTimer: 0, respawnTimer: 0, reward: 700, aiTimer: 0, spinTimer: 0 },
      createRealmMob('av_hound1', 'mob_magma_hound', 17, 36),
      createRealmMob('av_hound2', 'mob_magma_hound', 42, 48),
      createRealmMob('av_golem1', 'mob_obsidian_golem', 43, 20),
      createRealmMob('av_golem2', 'mob_obsidian_golem', 46, 38),
      createRealmMob('av_imp1', 'mob_ember_imp', 26, 22),
      createRealmMob('av_imp2', 'mob_ember_imp', 34, 52),
      createRealmMob('av_cultist1', 'mob_void_cultist', 40, 17),
      createRealmMob('av_cultist2', 'mob_void_cultist', 42, 54)
    ]
  },
  domain: {
    id: 'domain',
    isDomain: true,
    nameVi: 'BÍ CẢNH: VÔ VỌNG UYỂN',
    nameEn: 'DOMAIN: HIDDEN PALACE',
    grid: DOMAIN_MAP,
    solidTiles: DOMAIN_SOLIDS,
    minimap: DOMAIN_MINIMAP,
    spawn: { x: 12.0 * 16, y: 13.5 * 16 },
    portals: [
      {
        id: 'exit_domain',
        x: 12.0 * 16,
        y: 15.6 * 16,
        targetMap: 'mondstadt',
        targetX: AETHERIA_DOMAIN_EXIT.x,
        targetY: AETHERIA_DOMAIN_EXIT.y,
        labelVi: 'Rời Bí Cảnh → Aetheria',
        labelEn: 'Exit Domain → Aetheria'
      }
    ],
    chests: [],
    npcs: [],
    wishShrine: null,
    enemies: []
  }
};

const NAHIDA_AIM_DELAY = 10;
const NAHIDA_AIM_WIDTH = 84;
const NAHIDA_AIM_HEIGHT = 58;
const NAHIDA_AIM_RANGE = 180;
const FURINA_GUESTS = ['salon_crab', 'salon_octopus', 'salon_seahorse'];
const FURINA_GUEST_COLORS = ['#78d8ff', '#afc9ff', '#91f0ea'];

class StarterWorldMap {
  constructor(canvas, engine, callbacks) {
    this.canvas = canvas;
    this.engine = engine;
    this.callbacks = callbacks || {};

    this.tileSize = 16;
    this.vw = 24 * this.tileSize; // 384 viewport width
    this.vh = 16 * this.tileSize; // 256 viewport height
    this.renderScale = 3;
    this.canvas.width = this.vw * this.renderScale;
    this.canvas.height = this.vh * this.renderScale;
    this.ctx = this.canvas.getContext('2d');
    this.ctx.imageSmoothingEnabled = false;
    this.sceneCanvas = makePixelCanvas(this.vw, this.vh);
    this.sceneCtx = this.sceneCanvas.getContext('2d');

    this.activeCharId = null;
    this.partyIds = [];
    this.partyHp = {};
    this.remotePlayers = new Map();

    // Player physics & combat state
    this.player = {
      x: 12 * 16,
      y: 10.5 * 16,
      speed: 1.12, // Reduced 30% from 1.6 for smoother control
      facingLeft: false,
      facingDir: 'down',
      moving: false,
      walkTimer: 0,
      targetX: null,
      targetY: null,

      // Combat attributes
      hp: 32000,
      maxHp: 32000,
      stamina: 240,
      maxStamina: 240,
      staminaRegenDelay: 0,
      attackTimer: 0,
      attackDuration: 12,
      attackCombo: 0,
      eTimer: 0,       // Active E infusion frames (540 = 9s)
      salonTimer: 0,   // Furina E Salon Solitaire active frames (720 = 12s)
      singerTimer: 0,  // Furina Pneuma Singer of Many Waters healing pet (900 = 15s)
      furinaPneuma: false, // Furina Arkhe state (false = Ousia, true = Pneuma)
      furinaPose: null,
      furinaComboEnd: -1,
      fanfareTimer: 0, // Furina Q Fanfare buff frames (900 = 15s)
      fanfareStacks: 0,// Furina Q Fanfare stacks (0..300)
      raidenEyeTimer: 0,       // Raiden E Eye of Stormy Judgment (1500 = 25s)
      raidenEyeCd: 0,          // 0.9s (54 frames) coordinated attack ICD
      raidenResolve: 0,        // Chakra Desiderata Resolve stacks (0..60)
      raidenPose: null,
      raidenComboEnd: -1,
      musouTimer: 0,           // Raiden Q Musou Isshin stance (420 = 7s)
      musouConsumedResolve: 0, // Resolve consumed on Burst cast
      musouEnergyProcs: 0,     // Max 5 energy/HP restore procs during Q
      musouCutFlash: 0,        // Dimension slash screen flash
      nahidaShrineTimer: 0,    // Nahida Q Shrine of Maya (900-1200 frames)
      nahidaShrine: null,      // { x, y, r, hasPyro, hasElectro, hasHydro }
      nahidaTriKarmaCd: 0,     // Tri-Karma Purification ICD (150 = 2.5s, 90 = 1.5s w/ Electro)
      nahidaHoldE: false,      // Holding E for Akasha Camera Aiming
      nahidaHoldFrames: 0,
      nahidaAimX: 0,
      nahidaAimY: 0,
      nahidaAimTargets: new Set(),
      nahidaAimPointer: null,
      nahidaAimInput: null,
      nahidaPose: null,
      nahidaComboEnd: -1,
      gojoEStage: 0,           // 0 = Red, 1 = Blue, 2 = Hollow Purple
      gojoEWindowTimer: 0,     // Combo window before stage resets
      gojoInfinityCharges: 3,  // Passive Infinity blocks 3 hits
      gojoInfinityCd: 0,       // 13s (780 frames) recharge when all 3 used
      infiniteVoidTimer: 0,    // 5s (300 frames) Domain Expansion
      infiniteVoidDomain: null,// Fixed { x, y, r } circle in world space
      gojoPose: null,
      gojoBlackFlashCharges: null,
      gojoBlackFlashCd: 0,
      gojoLastWpnId: null,
      blackFlashDimTimer: 0,
      mousePointer: null,
      hutaoDashHideTimer: 0,   // Hide Hu Tao sprite during Charged Attack butterfly dash
      hutaoPose: null,
      hutaoComboEnd: -1,
      shakeTimer: 0
    };

    this.keys = {};
    this.dpadDir = { dx: 0, dy: 0 };
    this.tick = 0;
    this.particles = [];
    this.slashes = [];
    this.effects = []; // Boo Tao ghost, shockwave rings, butterflies
    this.floatingTexts = [];
    this.mapStateCache = {};
    this.portalCooldown = 0;
    this.kakashi = new KakashiCombat(this);
    this.naruto = new NarutoCombat(this);
    this.broly = new BrolyCombat(this);
    this.sukuna = new SukunaCombat(this);
    this.sasuke = new SasukeCombat(this);
    this.emilia = new EmiliaCombat(this);
    this.gojo = new GojoCombat(this);
    this.traveler = new TravelerCombat(this);
    this.eren = new ErenCombat(this);
    this.asuna = new AsunaCombat(this);
    this.frieren = new FrierenCombat(this);
    this.kaguya = new KaguyaCombat(this);
    this.aatrox = new AatroxCombat(this);
    this.kirito = new KiritoCombat(this);
    this.attackRangeTimer = 0;
    this.skillAimHold = null;
    this.skillHoverSlot = null;
    this.skillFlash = null;

    // Flying Miniature Paimon Companion!
    this.paimon = {
      x: this.player.x - 16,
      y: this.player.y - 8,
      facingLeft: false
    };

    this.commissionClaimed = false;
    this.bossArenaLocked = false;
    this.dayNight = new DayNightSystem();
    this.realmMap = new RealmMapSystem(this);
    this.dialogue = new RealmDialogueSystem(this);
    this.atmosphere = new WorldAtmosphere(this);
    if (!this.atmosphere.restoreWorldState()) {
      this.loadMap('mondstadt');
    }
    this.bindInput();
    this.syncRolledCharacters();
    window.addEventListener('resize', () => this.resizeViewport());
    this.resizeViewport();
  }

  resizeViewport() {
    const parent = this.canvas?.parentElement;
    if (!parent) return;
    const rect = parent.getBoundingClientRect();
    if (rect.width < 120 || rect.height < 120) return;
    const aspect = rect.width / rect.height;
    const minWidth = this.currentMapId === 'mondstadt' && aspect < 1 ? 220 : 360;
    let vw = Math.min(this.mapW || 576, Math.max(minWidth, Math.round(330 * aspect)));
    let vh = Math.round(vw / aspect);
    if (this.mapH && vh > this.mapH) {
      vh = this.mapH;
      vw = Math.min(this.mapW || 576, Math.round(vh * aspect));
    }
    this.vw = vw;
    this.vh = vh;
    this.canvas.width = this.vw * this.renderScale;
    this.canvas.height = this.vh * this.renderScale;
    this.ctx.imageSmoothingEnabled = false;
    this.sceneCanvas.width = vw;
    this.sceneCanvas.height = vh;
    this.sceneCtx.imageSmoothingEnabled = false;
  }

  spawnDomainWave(stage) {
    this.domainStage = stage;
    const lang = this.engine.state.lang;
    if (stage === 1) {
      this.enemies = [
        { id: 'd1_h1', kind: 'mob', sprite: 'mob_hilichurl', nameVi: 'Hilichurl', nameEn: 'Hilichurl', elementAura: null, x: 8 * 16, y: 7.5 * 16, homeX: 8 * 16, homeY: 7.5 * 16, hp: 55000, maxHp: 55000, hitTimer: 0, blossomTimer: 0, respawnTimer: 0, reward: 0, aiTimer: 10 },
        { id: 'd1_h2', kind: 'mob', sprite: 'mob_hilichurl', nameVi: 'Hilichurl', nameEn: 'Hilichurl', elementAura: null, x: 16 * 16, y: 7.5 * 16, homeX: 16 * 16, homeY: 7.5 * 16, hp: 55000, maxHp: 55000, hitTimer: 0, blossomTimer: 0, respawnTimer: 0, reward: 0, aiTimer: 40 },
        { id: 'd1_s1', kind: 'slime', sprite: 'mob_slime_pyro', nameVi: 'Slime Hỏa', nameEn: 'Pyro Slime', elementAura: 'pyro', x: 9.5 * 16, y: 10.5 * 16, homeX: 9.5 * 16, homeY: 10.5 * 16, hp: 65000, maxHp: 65000, hitTimer: 0, blossomTimer: 0, respawnTimer: 0, reward: 0, aiTimer: 25 },
        { id: 'd1_s2', kind: 'slime', sprite: 'mob_slime_electro', nameVi: 'Slime Lôi', nameEn: 'Electro Slime', elementAura: 'electro', x: 14.5 * 16, y: 10.5 * 16, homeX: 14.5 * 16, homeY: 10.5 * 16, hp: 65000, maxHp: 65000, hitTimer: 0, blossomTimer: 0, respawnTimer: 0, reward: 0, aiTimer: 55 }
      ];
      if (this.callbacks.onNotice) this.callbacks.onNotice(lang === 'vi' ? 'Ải 1/3: Hạ toàn bộ Quái Thường!' : 'Stage 1/3: Defeat Normal Monsters!');
    } else if (stage === 2) {
      this.enemies = [
        { id: 'd2_e1', kind: 'mob', isElite: true, sprite: 'mob_abyss_mage', nameVi: 'Pháp Sư Tinh Anh', nameEn: 'Elite Abyss Mage', elementAura: 'hydro', x: 7.5 * 16, y: 8 * 16, homeX: 7.5 * 16, homeY: 8 * 16, hp: 160000, maxHp: 160000, hitTimer: 0, blossomTimer: 0, respawnTimer: 0, reward: 0, aiTimer: 15 },
        { id: 'd2_e2', kind: 'mob', isElite: true, sprite: 'mob_abyss_mage', nameVi: 'Pháp Sư Tinh Anh', nameEn: 'Elite Abyss Mage', elementAura: 'cryo', x: 16.5 * 16, y: 8 * 16, homeX: 16.5 * 16, homeY: 8 * 16, hp: 160000, maxHp: 160000, hitTimer: 0, blossomTimer: 0, respawnTimer: 0, reward: 0, aiTimer: 45 },
        { id: 'd2_e3', kind: 'mob', isElite: true, sprite: 'mob_hilichurl', nameVi: 'Thủ Lĩnh Tinh Anh', nameEn: 'Elite Chieftain', elementAura: 'pyro', x: 12 * 16, y: 6.5 * 16, homeX: 12 * 16, homeY: 6.5 * 16, hp: 200000, maxHp: 200000, hitTimer: 0, blossomTimer: 0, respawnTimer: 0, reward: 0, aiTimer: 30 }
      ];
      this.enemies.forEach(e => this.spawnElementalBurst(e.x, e.y - 6, e.elementAura || 'electro', 14));
      if (this.callbacks.onNotice) this.callbacks.onNotice(lang === 'vi' ? 'Ải 2/3: Quái Tinh Anh xuất hiện (Sát thương cao)!' : 'Stage 2/3: Elite Monsters!');
    } else if (stage === 3) {
      this.enemies = [
        {
          id: 'd3_geovishap',
          kind: 'boss',
          isGeovishap: true,
          sprite: 'boss_geovishap',
          nameVi: 'Geovishap (BOSS)',
          nameEn: 'Geovishap (BOSS)',
          elementAura: 'geo',
          x: 12 * 16,
          y: 7.5 * 16,
          homeX: 12 * 16,
          homeY: 7.5 * 16,
          hp: 1300000,
          maxHp: 1300000,
          shield: 300000,
          maxShield: 300000,
          weakenedTimer: 0,
          hitTimer: 0,
          blossomTimer: 0,
          respawnTimer: 0,
          reward: 0,
          aiTimer: 0,
          spinTimer: 0
        }
      ];
      this.spawnElementalBurst(12 * 16, 7.5 * 16, 'geo', 28);
      if (this.callbacks.onNotice) this.callbacks.onNotice(lang === 'vi' ? 'Ải 3/3: BOSS Geovishap (1.3M HP + Giáp Vật Lý)!' : 'Stage 3/3: Geovishap Boss!');
    }
  }

  loadMap(mapId, spawnX = null, spawnY = null) {
    // Keep regular chest respawns running when the player returns to a map.
    if (this.currentMapId && this.chests) {
      this.mapStateCache[this.currentMapId] = this.chests
        .filter(chest => chest.opened && !chest.isBossChest)
        .map(chest => [chest.id, chest.respawnTimer]);
    }

    const def = MAP_DEFINITIONS[mapId] || MAP_DEFINITIONS.mondstadt;
    const prevMapId = this.currentMapId;
    // Release chunk canvases of the previous custom realm to keep RAM lean
    if (this.realmScenery && prevMapId !== def.id) {
      this.realmScenery.dispose();
      this.realmScenery = null;
    }
    this.bossArenaLocked = false; // Always clear arena lock on map load/reload
    this.currentMapId = def.id;
    this.mapGrid = def.grid;
    this.solidTiles = def.solidTiles;
    this.minimapPalette = def.minimap;
    if (def.isDomain) {
      this.scenery = null;
    } else if (def.isCustomRealm) {
      this.realmScenery = new RealmScenery(def.id, def.grid);
      this.scenery = this.realmScenery;
    } else {
      if (!this.mondstadtScenery) this.mondstadtScenery = new MondstadtScenery();
      this.scenery = this.mondstadtScenery;
    }
    if (this.realmMap && getRealmMeta(def.id)) {
      this.realmMap.showRealmBanner(def.id);
    }
    this.rows = def.grid.length;
    this.cols = def.grid[0].length;
    this.mapW = this.cols * this.tileSize;
    this.mapH = this.rows * this.tileSize;
    this.resizeViewport();

    const cachedChests = new Map(this.mapStateCache[def.id]);
    this.chests = def.chests.map(chest => ({
      ...chest, opened: cachedChests.has(chest.id), respawnTimer: cachedChests.get(chest.id) ?? 0
    }));
    this.npcs = def.npcs.map(n => createLivingNpc(n));
    this.wishShrine = def.wishShrine ? { ...def.wishShrine } : null;
    this.portals = def.portals.map(p => ({ ...p }));
    this.enemies = def.enemies.map(e => ({ ...e }));
    this.realmMap?.markRealmUnlocked(def.id);
    this.realmMap?.revealAround(def.id, spawnX !== null ? spawnX : def.spawn.x, spawnY !== null ? spawnY : def.spawn.y);

    this.domainStage = 0;
    this.petrifiedTree = null;
    if (def.isDomain) {
      this.spawnDomainWave(1);
    }

    this.player.x = spawnX !== null ? spawnX : def.spawn.x;
    this.player.y = spawnY !== null ? spawnY : def.spawn.y;
    this.player.targetX = null;
    this.player.targetY = null;
    this.paimon.x = this.player.x - 15;
    this.paimon.y = this.player.y - 8;
    this.particles = [];
    this.slashes = [];
    this.effects = [];
    this.floatingTexts = [];
    this.traveler.reset();
    for (const player of this.remotePlayers.values()) {
      player.travelerPose = null;
      player.erenPose = null;
      player.erenGait = null;
    }
    this.kakashi.clearActions();
    this.naruto.clearActions();
    this.broly.clearActions();
    this.sukuna.clearActions();
    this.sasuke.clearActions();
    this.emilia.clearActions();
    this.gojo.clearActions();
    this.player.raidenPose = null;
    this.player.raidenComboEnd = -1;
    this.eren.reset();
    this.asuna.reset();
    this.frieren.reset();
    this.kaguya.reset();
    this.aatrox.reset();
    this.kirito.reset();
    this.player.furinaPose = null;
    this.player.furinaComboEnd = -1;
    this.player.hutaoPose = null;
    this.player.hutaoComboEnd = -1;
    this.player.hutaoDashHideTimer = 0;
    this.cancelNahidaAim();
    this.player.nahidaPose = null;
    this.player.nahidaComboEnd = -1;
    this.player.nahidaShrine = null;
    this.player.nahidaShrineTimer = 0;
    this.portalCooldown = 45;

    if (this.callbacks.onMapChange) {
      this.callbacks.onMapChange(def);
    }
  }

  getCamera() {
    const camX = Math.max(0, Math.min(this.mapW - this.vw, this.player.x - this.vw / 2));
    const camY = Math.max(0, Math.min(this.mapH - this.vh, this.player.y - this.vh / 2));
    return { camX: Math.round(camX), camY: Math.round(camY) };
  }

  isCompletedChar(id) {
    return id === 'aether' || id === 'lumine' || id === 'hutao' || id === 'raiden' ||
      id === 'furina' || id === 'nahida' || id === 'gojo' || id === 'kakashi' || id === 'naruto' ||
      id === 'broly' || id === 'sukuna' || id === 'sasuke' || id === 'emilia' || id === 'frieren' ||
      id === 'eren' || id === 'asuna' || id === 'kaguya' || id === 'aatrox' || id === 'kirito';
  }

  getStarterParty() {
    const { travelerChoice, travelerName } = this.engine.state;
    const lead = travelerChoice === 'lumine' ? 'lumine' : 'aether';
    if (!travelerName) return [lead];
    return lead === 'lumine' ? ['lumine', 'aether'] : [...TRAVELER_IDS];
  }

  isOwnedChar(id) {
    return id === 'kaguya' || id === 'aatrox' || id === 'kirito' || (this.engine.state.inventory[id] || 0) > 0 ||
      (TRAVELER_IDS.includes(id) && this.getStarterParty().includes(id));
  }

  getPartyRoster() {
    const inv = this.engine.state.inventory || {};
    const list = this.getStarterParty().map(id => ITEMS[id]);
    // Owned completed characters first
    Object.values(ITEMS).forEach(it => {
      if (it.type === 'character' && !TRAVELER_IDS.includes(it.id) &&
          this.isCompletedChar(it.id) && (inv[it.id] || 0) > 0) {
        list.push(it);
      }
    });
    // Modeled / completed characters not yet owned
    Object.values(ITEMS).forEach(it => {
      if (it.type === 'character' && !TRAVELER_IDS.includes(it.id) &&
          this.isCompletedChar(it.id) && (inv[it.id] || 0) <= 0) {
        list.push(it);
      }
    });
    // Any other rolled uncompleted characters
    Object.values(ITEMS).forEach(it => {
      if (it.type === 'character' && !TRAVELER_IDS.includes(it.id) &&
          !this.isCompletedChar(it.id) && (inv[it.id] || 0) > 0) {
        list.push(it);
      }
    });
    return list;
  }

  getRolledCharacters() {
    const inv = this.engine.state.inventory;
    return Object.values(ITEMS)
      .filter(it => it.type === 'character' && (inv[it.id] || 0) > 0)
      .sort((a, b) => b.rarity - a.rarity || (inv[b.id] || 0) - (inv[a.id] || 0));
  }

  syncRolledCharacters() {
    const valid = (this.partyIds || []).filter(id =>
      this.isCompletedChar(id) && this.isOwnedChar(id)
    );
    this.partyIds = valid.length ? valid.slice(0, 4) : this.getStarterParty();
    if (!this.activeCharId || !this.partyIds.includes(this.activeCharId)) {
      this.activeCharId = this.partyIds[0];
    }
  }

  setPartyIds(newIds) {
    const clean = [];
    for (const id of newIds) {
      if (id && !clean.includes(id) && ITEMS[id] && this.isCompletedChar(id) && this.isOwnedChar(id)) {
        clean.push(id);
      }
    }
    this.partyIds = clean.length ? clean.slice(0, 4) : this.getStarterParty();
    if (!this.partyIds.includes(this.activeCharId)) {
      this.selectCharacter(this.partyIds[0]);
    } else if (this.callbacks.onPartyUpdate) {
      this.callbacks.onPartyUpdate();
    }
  }

  getActiveChar() {
    if (this.activeCharId && ITEMS[this.activeCharId]) {
      return ITEMS[this.activeCharId];
    }
    return STARTER_TRAVELER;
  }

  getEquippedWeapon(charItem) {
    return this.engine.getEquippedWeapon(charItem);
  }

  getFanfareMult() {
    if (this.player.fanfareTimer <= 0) return 1.0;
    return 1.25 + ((this.player.fanfareStacks || 0) / 300) * 0.5;
  }

  getSlotHp(charId) {
    const ch = ITEMS[charId] || STARTER_TRAVELER;
    const st = this.engine.getCharacterStats(ch);
    if (charId === this.activeCharId) {
      return { hp: this.player.hp, maxHp: this.player.maxHp || st.hp };
    }
    const saved = this.partyHp[charId];
    const hp = saved !== undefined ? Math.min(st.hp, saved) : st.hp;
    return { hp, maxHp: st.hp };
  }

  syncActiveStats() {
    const ch = this.getActiveChar();
    const st = this.engine.getCharacterStats(ch);
    const ratio = this.player.maxHp > 0 ? this.player.hp / this.player.maxHp : 1;
    this.player.maxHp = st.hp;
    this.player.hp = Math.max(1, Math.min(st.hp, Math.round(st.hp * ratio)));
    this.partyHp[ch.id] = this.player.hp;
  }

  selectCharacter(charId) {
    if (this.activeCharId) {
      this.partyHp[this.activeCharId] = this.player.hp;
    }
    const ch = ITEMS[charId] || STARTER_TRAVELER;
    const switched = this.activeCharId !== ch.id;
    if (switched) {
      this.traveler.reset();
      this.naruto.clearPose();
      this.broly.clearPose();
      this.sukuna.clearPose();
      this.sasuke.clearPose();
      this.emilia.clearPose();
      this.player.musouTimer = 0;
      this.player.raidenPose = null;
      this.player.raidenComboEnd = -1;
      this.eren.reset();
    this.asuna.reset();
    this.frieren.reset();
    this.kaguya.reset();
    this.aatrox.reset();
    this.kirito.reset();
      this.player.furinaPose = null;
      this.player.furinaComboEnd = -1;
      this.gojo.clearPose();
      this.player.hutaoPose = null;
      this.player.hutaoComboEnd = -1;
      this.player.hutaoDashHideTimer = 0;
      this.cancelNahidaAim();
      this.player.nahidaPose = null;
      this.player.nahidaComboEnd = -1;
    }
    this.activeCharId = ch.id;
    this.kakashi.clearPose();
    if (switched || ch.id !== 'hutao') this.player.eTimer = 0;
    const st = this.engine.getCharacterStats(ch);
    this.player.maxHp = st.hp;
    this.player.hp = this.partyHp[ch.id] !== undefined ? Math.max(1, Math.min(st.hp, this.partyHp[ch.id])) : st.hp;
    this.partyHp[ch.id] = this.player.hp;
    if (!this.partyIds.includes(ch.id)) {
      if (this.partyIds.length < 4) {
        this.partyIds.push(ch.id);
      } else {
        this.partyIds[3] = ch.id;
      }
    }
    this.spawnElementalBurst(this.player.x, this.player.y - 8, ch.element, 14);
    pixelAudio.click();
    if (this.callbacks.onPartyUpdate) this.callbacks.onPartyUpdate();
  }

  bindInput() {
    window.addEventListener('keydown', (e) => {
      if (!this.isVisible() || this.isTypingInInput()) return;
      if (e.code === 'Space') {
        e.preventDefault();
      }
      this.keys[e.code] = true;

      if (e.code === 'Escape' && this.skillAimHold) {
        this.skillAimHold = null;
        return;
      }

      if (e.code === 'Space' || e.code === 'KeyJ' || e.code === 'KeyZ') {
        this.syncAimToMouse();
        this.normalAttack();
      } else if (e.code === 'KeyK' || e.code === 'KeyX') {
        if (!e.repeat) {
          this.syncAimToMouse();
          this.skillAimHold = { slot: 'charged', code: e.code };
        }
      } else if (e.code === 'KeyE') {
        if (!e.repeat) {
          this.syncAimToMouse();
          if (this.getActiveChar().id === 'nahida') {
            this.startNahidaAim('keyboard');
          } else {
            this.skillAimHold = { slot: 'skillE', code: e.code };
          }
        }
      } else if (e.code === 'KeyQ') {
        if (!e.repeat) {
          this.syncAimToMouse();
          this.skillAimHold = { slot: 'burstQ', code: e.code };
        }
      } else if (e.code === 'KeyF') {
        this.interact();
      } else if (e.code === 'KeyM') {
        e.preventDefault();
        this.realmMap?.toggle();
      } else if (e.code === 'Escape' && this.realmMap?.isOpen) {
        this.realmMap.close();
      } else if (e.code === 'Escape' && this.dialogue?.isOpen) {
        this.dialogue.close();
      } else if (['Digit1', 'Digit2', 'Digit3', 'Digit4'].includes(e.code)) {
        const idx = parseInt(e.code.replace('Digit', ''), 10) - 1;
        if (this.partyIds[idx]) {
          this.selectCharacter(this.partyIds[idx]);
        }
      }
    });

    window.addEventListener('keyup', (e) => {
      this.keys[e.code] = false;
      if (e.code === 'KeyE' && this.player.nahidaAimInput === 'keyboard') this.finishNahidaAim();
      if (this.skillAimHold && this.skillAimHold.code === e.code) {
        const slot = this.skillAimHold.slot;
        this.skillAimHold = null;
        this.syncAimToMouse();
        if (slot === 'charged') this.chargedAttack();
        else if (slot === 'skillE') this.castSkillE();
        else if (slot === 'burstQ') this.castBurstQ();
      }
    });
    window.addEventListener('blur', () => {
      this.cancelNahidaAim();
      this.skillAimHold = null;
      this.skillHoverSlot = null;
    });

    this.canvas.addEventListener('pointermove', (e) => {
      const pointer = { clientX: e.clientX, clientY: e.clientY };
      if (e.pointerType !== 'touch') {
        this.player.mousePointer = pointer;
        this.updateMouseAim(pointer);
      }
      if (this.player.nahidaHoldE) this.player.nahidaAimPointer = pointer;
    });

    // Left-click: manual mouse aim + Normal Attack; Right-click: manual mouse aim + Charged Attack (touch disabled on canvas — use HUD buttons)
    this.canvas.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'touch') return;
      if (this.player.nahidaHoldE) {
        this.player.nahidaAimPointer = { clientX: e.clientX, clientY: e.clientY };
        return;
      }
      const pointer = { clientX: e.clientX, clientY: e.clientY };
      this.player.mousePointer = pointer;
      this.updateMouseAim(pointer);

      if (e.button === 2) {
        if (this.skillAimHold) {
          this.skillAimHold = null;
          return;
        }
        this.chargedAttack();
        return;
      }
      if (e.button === 0) {
        this.normalAttack();
      }
    });

    this.canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  getCharacterAttackRange(ch = this.getActiveChar()) {
    if (ch.id === 'eren') return this.eren.attackRange;
    if (ch.id === 'asuna') return this.asuna.attackRange;
    if (ch.id === 'frieren') return this.frieren.attackRange;
    if (ch.id === 'kaguya') return this.kaguya.attackRange;
    if (ch.id === 'aatrox') return this.aatrox.attackRange;
    if (ch.id === 'kirito') return this.kirito.attackRange;
    const meleeCatalysts = new Set(['gojo', 'sukuna', 'broly', 'naruto', 'sasuke', 'kakashi']);
    if (ch.weaponType === 'bow') return 135;
    if (ch.weaponType === 'catalyst' && !meleeCatalysts.has(ch.id)) return 118;
    if (ch.id === 'raiden' && (this.player.musouTimer || 0) > 0) return 46;
    if (ch.weaponType === 'polearm' || ch.weaponType === 'claymore') return 42;
    return 36;
  }

  updateMouseAim(pointer) {
    if (!pointer || !this.canvas) return;
    const { x: wx, y: wy } = this.getWorldPointer(pointer);
    this.player.mouseWorldX = wx;
    this.player.mouseWorldY = wy;
    const dx = wx - this.player.x;
    const dy = wy - (this.player.y - 8);
    const len = Math.hypot(dx, dy);
    if (len > 1) {
      this.player.aimAxis = { x: dx / len, y: dy / len };
      this.faceVector(dx, dy);
    }
    const maxRange = this.getCharacterAttackRange();
    const hovered = this.enemies.find(en => en.respawnTimer === 0 && Math.hypot(en.x - wx, (en.y - 6) - wy) <= 20);
    if (hovered) {
      const dist = Math.hypot(hovered.x - this.player.x, hovered.y - this.player.y);
      if (dist <= maxRange) {
        this.player.aimTargetId = hovered.id;
        this.player.aimOutOfRange = false;
        const tdx = hovered.x - this.player.x;
        const tdy = (hovered.y - 6) - (this.player.y - 8);
        const tlen = Math.hypot(tdx, tdy) || 1;
        this.player.aimAxis = { x: tdx / tlen, y: tdy / tlen };
      } else {
        this.player.aimTargetId = null;
        this.player.aimOutOfRange = hovered.id;
      }
    } else {
      this.player.aimTargetId = null;
      this.player.aimOutOfRange = null;
    }
  }

  isTouchControl() {
    return !this.player.mousePointer && (window.matchMedia?.('(pointer: coarse)')?.matches || ('ontouchstart' in window));
  }

  updateTouchAutoAim() {
    if (!this.isTouchControl()) return;
    const maxRange = this.getCharacterAttackRange();
    let nearest = null;
    let bestD = maxRange;
    for (const en of this.enemies) {
      if (en.respawnTimer !== 0 || en.hp <= 0) continue;
      if (en.kind === 'boss' && !this.isInBossZone(en)) continue;
      const d = Math.hypot(en.x - this.player.x, en.y - this.player.y);
      if (d <= bestD) {
        bestD = d;
        nearest = en;
      }
    }
    if (nearest) {
      this.player.aimTargetId = nearest.id;
      this.player.aimOutOfRange = null;
      const dx = nearest.x - this.player.x;
      const dy = (nearest.y - 6) - (this.player.y - 8);
      const len = Math.hypot(dx, dy) || 1;
      this.player.aimAxis = { x: dx / len, y: dy / len };
    } else {
      this.player.aimTargetId = null;
      this.player.aimAxis = this.player.moveAxis || null;
    }
  }

  syncAimToMouse() {
    if (this.player.mousePointer) {
      this.updateMouseAim(this.player.mousePointer);
    } else if (this.isTouchControl()) {
      this.updateTouchAutoAim();
    }
  }

  getAimAxis() {
    if (this.player.mousePointer) {
      this.updateMouseAim(this.player.mousePointer);
      return this.player.aimAxis || getFacingAxis(this.player.facingDir);
    }
    if (this.isTouchControl()) {
      this.updateTouchAutoAim();
      if (this.player.aimTargetId && this.player.aimAxis) {
        this.faceVector(this.player.aimAxis.x, this.player.aimAxis.y);
        return this.player.aimAxis;
      }
    }
    if (this.player.moveAxis) return this.player.moveAxis;
    return this.player.aimAxis || getFacingAxis(this.player.facingDir);
  }

  getWorldPointer(event) {
    const rect = this.canvas.getBoundingClientRect();
    const { camX, camY } = this.getCamera();
    return {
      x: camX + ((event.clientX - rect.left) / rect.width) * this.vw,
      y: camY + ((event.clientY - rect.top) / rect.height) * this.vh
    };
  }

  startNahidaAim(input) {
    const p = this.player;
    if (!this.isVisible() || this.getActiveChar().id !== 'nahida' || p.nahidaHoldE) return false;
    p.nahidaHoldE = true;
    p.nahidaHoldFrames = 0;
    p.nahidaAimInput = input;
    p.nahidaAimPointer = input === 'keyboard' ? p.mousePointer : null;
    this.updateNahidaAim();
    return true;
  }

  cancelNahidaAim() {
    const p = this.player;
    p.nahidaHoldE = false;
    p.nahidaHoldFrames = 0;
    p.nahidaAimInput = null;
    p.nahidaAimPointer = null;
    p.nahidaAimTargets.clear();
  }

  finishNahidaAim() {
    if (!this.player.nahidaHoldE) return;
    if (this.getActiveChar().id === 'nahida' && this.isVisible()) {
      if (this.player.nahidaHoldFrames >= NAHIDA_AIM_DELAY) {
        this.updateNahidaAim();
        this.releaseNahidaHoldE();
      } else {
        this.castSkillE();
      }
    }
    this.cancelNahidaAim();
  }

  updateNahidaAim() {
    const p = this.player;
    const point = p.nahidaAimPointer ? this.getWorldPointer(p.nahidaAimPointer) : null;
    const axis = getFacingAxis(p.facingDir);
    const dx = point ? point.x - p.x : axis.x * 42;
    const dy = point ? point.y - p.y + 6 : axis.y * 42;
    const scale = Math.min(1, NAHIDA_AIM_RANGE / (Math.hypot(dx, dy) || 1));
    p.nahidaAimX = p.x + dx * scale;
    p.nahidaAimY = p.y - 6 + dy * scale;
    if (p.nahidaHoldFrames < NAHIDA_AIM_DELAY) return;

    this.faceVector(dx, dy);
    for (const id of p.nahidaAimTargets) {
      const en = this.enemies.find(enemy => enemy.id === id);
      if (!en || en.respawnTimer !== 0 || Math.hypot(en.x - p.x, en.y - p.y) > NAHIDA_AIM_RANGE) {
        p.nahidaAimTargets.delete(id);
      }
    }
    for (const en of this.enemies) {
      if (p.nahidaAimTargets.size >= 8) break;
      if (en.respawnTimer !== 0 || Math.hypot(en.x - p.x, en.y - p.y) > NAHIDA_AIM_RANGE) continue;
      if (Math.abs(en.x - p.nahidaAimX) <= NAHIDA_AIM_WIDTH / 2 &&
          Math.abs(en.y - 6 - p.nahidaAimY) <= NAHIDA_AIM_HEIGHT / 2) {
        p.nahidaAimTargets.add(en.id);
      }
    }
  }

  faceVector(dx, dy) {
    if (Math.hypot(dx, dy) < 1) return;
    this.player.facingDir = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : (dy < 0 ? 'up' : 'down');
    this.player.facingLeft = dx < 0;
  }

  isVisible() {
    const view = document.getElementById('world-view');
    return view && !view.classList.contains('hidden');
  }

  isTypingInInput() {
    const el = document.activeElement;
    return el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA');
  }

  updateRemotePlayer(msg) {
    const raidenVisuals = {
      raidenMusou: msg.charId === 'raiden' && !!msg.musou,
      raidenEye: !!msg.raidenEye,
      raidenResolve: msg.charId === 'raiden' ? Math.max(0, Math.min(60, Number(msg.raidenResolve) || 0)) : 0,
      raidenWeapon: msg.charId === 'raiden' && ITEMS[msg.weaponId]?.weaponType === 'polearm' ? msg.weaponId : 'black_tassel'
    };
    const furinaVisuals = {
      furinaPneuma: msg.charId === 'furina' && !!msg.furinaPneuma,
      furinaGuest: msg.furinaGuest === 'salon' || msg.furinaGuest === 'singer' ? msg.furinaGuest : '',
      furinaFanfare: Math.max(0, Math.min(300, Number(msg.furinaFanfare) || 0))
    };
    const gojoUnmasked = msg.charId === 'gojo' && !!msg.gojoUnmasked;
    const hutaoInfused = msg.charId === 'hutao' && !!msg.hutaoInfused;
    const hutaoWeapon = msg.charId === 'hutao' && ITEMS[msg.hutaoWeapon]?.weaponType === 'polearm' ? msg.hutaoWeapon : 'homa';
    const travelerWeapon = hasTravelerModel(ITEMS[msg.charId]?.sprite) && ITEMS[msg.weaponId]?.weaponType === 'sword'
      ? msg.weaponId : undefined;
    const erenTitan = msg.charId === 'eren' && msg.erenTitan === true;
    const existing = this.remotePlayers.get(msg.senderId);
    if (existing) {
      if (existing.charId !== msg.charId || existing.mapId !== (msg.mapId || 'mondstadt')) {
        existing.travelerPose = null;
        existing.erenPose = null;
        existing.erenRevealAt = 0;
      }
      if (existing.erenTitan && !erenTitan && existing.erenPose?.titan) existing.erenPose = null;
      if (existing.erenTitan !== erenTitan || existing.mapId !== (msg.mapId || 'mondstadt')) existing.erenGait = null;
      existing.erenTitan = erenTitan;
      if (existing.charId !== msg.charId) {
        existing.kakashiPose = null;
        existing.emiliaPose = null;
        existing.sasukePose = null;
        existing.sukunaPose = null;
        existing.brolyPose = null;
        existing.brolyRevealAt = 0;
        existing.narutoPose = null;
        existing.narutoRevealAt = 0;
        existing.raidenPose = null;
        existing.nahidaPose = null;
        existing.furinaPose = null;
        existing.gojoPose = null;
        existing.hutaoPose = null;
        existing.hutaoHideUntil = 0;
      }
      existing.tx = msg.x;
      existing.ty = msg.y;
      existing.mapId = msg.mapId || 'mondstadt';
      existing.charId = msg.charId || 'hutao';
      existing.name = msg.name || 'Player';
      existing.uid = msg.uid || '';
      existing.facingLeft = !!msg.facingLeft;
      existing.facingDir = msg.facingDir || 'down';
      existing.moving = !!msg.moving;
      existing.running = !!msg.running;
      existing.narutoSage = msg.charId === 'naruto' && !!msg.narutoSage;
      existing.brolySuper = msg.charId === 'broly' && !!msg.brolySuper;
      existing.sasukeSusanoo = msg.charId === 'sasuke' && msg.sasukeSusanoo === true;
      existing.emiliaGuard = msg.emiliaGuard === true;
      existing.gojoUnmasked = gojoUnmasked;
      existing.kakashiSusanoo = msg.charId === 'kakashi' && msg.kakashiSusanoo === true;
      existing.hutaoInfused = hutaoInfused;
      existing.hutaoWeapon = hutaoWeapon;
      existing.travelerWeapon = travelerWeapon;
      Object.assign(existing, raidenVisuals, furinaVisuals);
      existing.lastSeen = Date.now();
    } else {
      this.remotePlayers.set(msg.senderId, {
        id: msg.senderId,
        x: msg.x,
        y: msg.y,
        tx: msg.x,
        ty: msg.y,
        mapId: msg.mapId || 'mondstadt',
        charId: msg.charId || 'hutao',
        name: msg.name || 'Player',
        uid: msg.uid || '',
        facingLeft: !!msg.facingLeft,
        facingDir: msg.facingDir || 'down',
        moving: !!msg.moving,
        running: !!msg.running,
        erenTitan,
        narutoSage: msg.charId === 'naruto' && !!msg.narutoSage,
        brolySuper: msg.charId === 'broly' && !!msg.brolySuper,
        sasukeSusanoo: msg.charId === 'sasuke' && msg.sasukeSusanoo === true,
        emiliaGuard: msg.emiliaGuard === true,
        gojoUnmasked,
        kakashiSusanoo: msg.charId === 'kakashi' && msg.kakashiSusanoo === true,
        hutaoInfused,
        hutaoWeapon,
        travelerWeapon,
        ...raidenVisuals,
        ...furinaVisuals,
        chatText: '',
        chatTimer: 0,
        lastSeen: Date.now()
      });
    }
  }

  removeRemotePlayer(id) {
    this.remotePlayers.delete(id);
  }

  showRemoteChat(senderId, text) {
    const rp = this.remotePlayers.get(senderId);
    if (rp) {
      rp.chatText = text;
      rp.chatTimer = 260;
    }
  }

  spawnRemoteAction(msg) {
    if (msg.mapId && msg.mapId !== this.currentMapId) return;
    if (msg.charId === 'eren' && ['attack', 'charged', 'skillE', 'burstQ'].includes(msg.action)) {
      this.eren.receive(msg);
      return;
    }
    if (msg.charId === 'asuna' && ['attack', 'charged', 'skillE', 'burstQ'].includes(msg.action)) {
      this.asuna.receive(msg);
      return;
    }
    if (msg.charId === 'frieren' && ['attack', 'charged', 'skillE', 'burstQ'].includes(msg.action)) {
      this.frieren.receive(msg);
      return;
    }
    if (msg.charId === 'kaguya' && ['attack', 'charged', 'skillE', 'burstQ'].includes(msg.action)) {
      this.kaguya.receive(msg);
      return;
    }
    if (msg.charId === 'aatrox' && ['attack', 'charged', 'skillE', 'burstQ'].includes(msg.action)) {
      this.aatrox.receive(msg);
      return;
    }
    if (msg.charId === 'kirito' && ['attack', 'charged', 'skillE', 'burstQ'].includes(msg.action)) {
      this.kirito.receive(msg);
      return;
    }
    if (hasTravelerModel(ITEMS[msg.charId]?.sprite)) {
      this.traveler.receive(msg);
      return;
    }
    if (msg.charId === 'kakashi') {
      this.kakashi.receive(msg);
      return;
    }
    if (msg.charId === 'naruto') {
      this.naruto.receive(msg);
      return;
    }
    if (msg.charId === 'broly') {
      this.broly.receive(msg);
      return;
    }
    if (msg.charId === 'sukuna') {
      this.sukuna.receive(msg);
      return;
    }
    if (msg.charId === 'sasuke') {
      this.sasuke.receive(msg);
      return;
    }
    if (msg.charId === 'emilia') {
      this.emilia.receive(msg);
      return;
    }
    if (msg.charId === 'raiden') {
      this.renderRemoteRaidenAction(msg);
      return;
    }
    if (msg.charId === 'nahida') {
      this.renderRemoteNahidaAction(msg);
      return;
    }
    if (msg.charId === 'furina') {
      this.renderRemoteFurinaAction(msg);
      return;
    }
    if (msg.charId === 'hutao') {
      this.renderRemoteHuTaoAction(msg);
      return;
    }
    if (msg.charId === 'gojo') {
      this.gojo.receive(msg);
      return;
    }
    const ch = ITEMS[msg.charId] || ITEMS.hutao;
    const el = ch.element || 'anemo';
    const col = (ELEMENTS[el] || ELEMENTS.anemo).color;
    const dir = msg.facingLeft ? -1 : 1;
    if (msg.action === 'attack' || msg.action === 'charged') {
      this.slashes.push({
        x: msg.x + dir * 14,
        y: msg.y - 8,
        dir,
        combo: msg.combo || 0,
        color: col,
        infused: true,
        charged: msg.action === 'charged',
        life: 11,
        maxLife: 11
      });
    } else if (msg.action === 'skillE') {
      this.effects.push({ type: 'ring', x: msg.x, y: msg.y - 6, r: 4, maxR: 46, color: col, life: 18, maxLife: 18 });
      this.spawnElementalBurst(msg.x, msg.y - 8, el, 18);
    } else if (msg.action === 'burstQ') {
      this.effects.push({ type: 'ring', x: msg.x, y: msg.y - 6, r: 6, maxR: 76, color: col, life: 24, maxLife: 24 });
      this.spawnElementalBurst(msg.x, msg.y - 10, el, 30);
    }
  }

  renderRemoteRaidenAction(msg) {
    if (!Number.isFinite(msg.x) || !Number.isFinite(msg.y)) return;
    const direction = msg.facingDir || (msg.facingLeft ? 'left' : 'right');
    const axis = getFacingAxis(direction);
    const state = { attack: 'attack', charged: 'charged', skillE: 'skill', burstQ: 'burst' }[msg.action];
    if (typeof state !== 'string') return;
    const remote = this.remotePlayers.get(msg.senderId);
    const musou = msg.action === 'burstQ' || !!msg.musou || !!remote?.raidenMusou;
    if (remote) {
      const duration = state === 'burst' ? 24 : state === 'skill' ? 18 : 14;
      remote.raidenPose = { state, start: this.tick, duration };
      remote.facingDir = direction;
      if (state === 'skill') remote.raidenEye = true;
      if (state === 'burst') remote.raidenMusou = true;
    }
    if (state === 'skill' || state === 'burst') {
      this.spawnRaidenCastVisuals(msg.x, msg.y, direction, state === 'burst');
      return;
    }
    const charged = state === 'charged';
    const reach = charged ? 18 : 14;
    const life = charged ? 14 : 11;
    const slash = {
      x: msg.x + axis.x * reach,
      y: msg.y - 8 + axis.y * reach,
      dir: msg.facingLeft ? -1 : 1,
      angle: Math.atan2(axis.y, axis.x),
      combo: charged ? 0 : Math.max(0, Math.min(4, Number(msg.combo) || 0)),
      color: musou ? '#c880ff' : '#e8f4ff',
      infused: musou, musou, charged, life, maxLife: life
    };
    this.slashes.push(slash);
    if (musou && charged) this.slashes.push({ ...slash, combo: 1, color: '#f2d9ff' });
  }

  spawnRaidenCastVisuals(x, y, direction, burst) {
    const axis = getFacingAxis(direction);
    const reach = burst ? 18 : 10;
    const life = burst ? 28 : 16;
    this.effects.push({
      type: burst ? 'musou_dimension_cut' : 'raiden_e_slash',
      x: x + axis.x * reach, y: y - (burst ? 10 : 8) + axis.y * reach,
      angle: Math.atan2(axis.y, axis.x), life, maxLife: life
    });
    this.effects.push({
      type: 'ring', x, y: y - 6, r: burst ? 8 : 4, maxR: burst ? 78 : 48,
      color: '#b466ff', life: burst ? 24 : 18, maxLife: burst ? 24 : 18
    });
    if (burst) {
      this.effects.push({ type: 'ring', x, y: y - 6, r: 4, maxR: 58, color: '#ffffff', life: 20, maxLife: 20 });
    }
    this.spawnElementalBurst(x, y - (burst ? 10 : 8), 'electro', burst ? 42 : 26);
  }

  renderRemoteNahidaAction(msg) {
    if (!Number.isFinite(msg.x) || !Number.isFinite(msg.y)) return;
    const direction = msg.facingDir || (msg.facingLeft ? 'left' : 'right');
    const axis = getFacingAxis(direction);
    const remote = this.remotePlayers.get(msg.senderId);
    const targetX = Number.isFinite(msg.targetX) ? msg.targetX : msg.x + axis.x * 42;
    const targetY = Number.isFinite(msg.targetY) ? msg.targetY : msg.y - 8 + axis.y * 42;
    let state;
    let duration;
    switch (msg.action) {
      case 'attack':
        state = 'attack';
        duration = 12;
        this.effects.push({
          type: 'nahida_keycap', x: targetX, y: targetY,
          vx: Number.isFinite(msg.vx) ? Math.max(-4.4, Math.min(4.4, msg.vx)) : axis.x * 4.4,
          vy: Number.isFinite(msg.vy) ? Math.max(-4.4, Math.min(4.4, msg.vy)) : axis.y * 4.4,
          color: '#96e64a', element: 'dendro', isFinisher: msg.combo === 3,
          visualOnly: true, life: 32, maxLife: 32
        });
        break;
      case 'charged':
        state = 'charged';
        duration = 16;
        this.effects.push({ type: 'nahida_ca_box', x: targetX, y: targetY, life: 20, maxLife: 20 });
        break;
      case 'snapshot':
        state = 'skill';
        duration = 22;
        this.effects.push({ type: 'nahida_camera_wave', x: targetX, y: targetY, life: 16, maxLife: 16 });
        break;
      case 'skillE':
        state = 'skill';
        duration = 22;
        this.effects.push({ type: 'nahida_press_arc', x: msg.x, y: msg.y - 8, life: 22, maxLife: 22 });
        break;
      case 'burstQ':
        state = 'burst';
        duration = 30;
        this.effects.push({ type: 'ring', x: msg.x, y: msg.y - 6, r: 8, maxR: 136, color: '#96e64a', life: 28, maxLife: 28 });
        break;
      default:
        return;
    }
    if (remote) remote.nahidaPose = { state, start: this.tick, duration, direction };
  }

  renderRemoteFurinaAction(msg) {
    if (!Number.isFinite(msg.x) || !Number.isFinite(msg.y)) return;
    const direction = msg.facingDir || (msg.facingLeft ? 'left' : 'right');
    const axis = getFacingAxis(direction);
    const remote = this.remotePlayers.get(msg.senderId);
    const pneuma = typeof msg.pneuma === 'boolean' ? msg.pneuma : !!remote?.furinaPneuma;
    let state;
    let duration;
    switch (msg.action) {
      case 'attack':
      case 'charged': {
        const charged = msg.action === 'charged';
        state = msg.action;
        duration = charged ? 16 : 12;
        const reach = charged ? 16 : 13;
        const life = charged ? 14 : 10;
        const slash = {
          x: msg.x + axis.x * reach, y: msg.y - 8 + axis.y * reach,
          angle: Math.atan2(axis.y, axis.x), combo: charged ? 0 : Math.max(0, Math.min(3, Number(msg.combo) || 0)),
          color: charged || msg.infused ? (pneuma ? '#ffe29a' : '#7bdcff') : '#e8f4ff',
          infused: !!msg.infused, charged, life, maxLife: life
        };
        this.slashes.push(slash);
        if (charged) {
          this.slashes.push({ ...slash, combo: 1, color: '#f1fcff' });
          this.spawnFurinaArkheVisuals(msg.x, msg.y, pneuma, 25);
        }
        break;
      }
      case 'skillE':
        state = 'skill';
        duration = 22;
        this.spawnFurinaArkheVisuals(msg.x, msg.y, pneuma, 20);
        if (remote) remote.furinaGuest = pneuma ? 'singer' : 'salon';
        break;
      case 'burstQ':
        state = 'burst';
        duration = 26;
        this.effects.push({ type: 'furina_burst_curtain', x: msg.x, y: msg.y - 10, life: 36, maxLife: 36 });
        if (remote) remote.furinaFanfare = 100;
        break;
      default:
        return;
    }
    if (remote) {
      remote.furinaPneuma = pneuma;
      if (state === 'charged' && remote.furinaGuest) remote.furinaGuest = pneuma ? 'singer' : 'salon';
      remote.furinaPose = { state, start: this.tick, duration, direction };
    }
  }

  renderRemoteHuTaoAction(msg) {
    if (!Number.isFinite(msg.x) || !Number.isFinite(msg.y)) return;
    const direction = msg.facingDir || (msg.facingLeft ? 'left' : 'right');
    const axis = getFacingAxis(direction);
    const remote = this.remotePlayers.get(msg.senderId);
    const combo = Math.max(0, Math.min(5, Math.floor(Number(msg.combo) || 0)));
    let state;
    let duration;
    switch (msg.action) {
      case 'attack':
      case 'charged': {
        state = msg.action;
        const charged = state === 'charged';
        const infused = typeof msg.infused === 'boolean' ? msg.infused : !!remote?.hutaoInfused;
        duration = charged ? 16 : combo === 5 ? 14 : 12;
        if (charged && infused) {
          const startX = Number.isFinite(msg.startX) ? msg.startX : msg.x;
          const startY = Number.isFinite(msg.startY) ? msg.startY : msg.y;
          this.spawnHuTaoThrust(startX, startY, msg.x, msg.y, direction);
          if (remote && (startX !== msg.x || startY !== msg.y)) remote.hutaoHideUntil = this.tick + 6;
        } else {
          this.slashes.push({
            x: msg.x + axis.x * 14, y: msg.y - 8 + axis.y * 14, angle: Math.atan2(axis.y, axis.x), combo,
            color: infused ? '#ff6b4a' : '#e8f4ff', infused, charged, life: 12, maxLife: 12
          });
        }
        break;
      }
      case 'skillE':
        state = 'skill';
        duration = 20;
        this.spawnHuTaoSkillVisuals(msg.x, msg.y);
        if (remote) remote.hutaoInfused = true;
        break;
      case 'burstQ':
        state = 'burst';
        duration = 28;
        this.spawnHuTaoBurstVisuals(msg.x, msg.y, direction);
        break;
      default:
        return;
    }
    if (remote) remote.hutaoPose = { state, start: this.tick, duration, direction, combo };
  }

  setDpad(dx, dy) {
    this.dpadDir.dx = dx;
    this.dpadDir.dy = dy;
    if (dx !== 0 || dy !== 0) {
      this.player.targetX = null;
      this.player.targetY = null;
    }
  }

  isSolidAtPixel(px, py) {
    const tx = Math.floor(px / this.tileSize);
    const ty = Math.floor(py / this.tileSize);
    if (tx < 0 || tx >= this.cols || ty < 0 || ty >= this.rows) return true;
    return this.solidTiles.has(this.mapGrid[ty][tx]);
  }

  canStandAt(cx, cy) {
    const hw = 4;
    const hh = 3;
    return !(
      this.isSolidAtPixel(cx - hw, cy - hh) ||
      this.isSolidAtPixel(cx + hw, cy - hh) ||
      this.isSolidAtPixel(cx - hw, cy + hh) ||
      this.isSolidAtPixel(cx + hw, cy + hh)
    );
  }

  hasClearLine(x, y, targetX, targetY) {
    const steps = Math.ceil(Math.hypot(targetX - x, targetY - y) / 4);
    for (let step = 1; step <= steps; step++) {
      const px = x + (targetX - x) * step / steps;
      const py = y + (targetY - y) * step / steps;
      if (this.isSolidAtPixel(px, py)) return false;
    }
    return true;
  }

  isForwardStrikeReachable(enemy, x, y, axis) {
    if (enemy.kind === 'boss' && !this.isInBossZone(enemy)) return false;
    const dot = (enemy.x - x) * axis.x + (enemy.y - y) * axis.y;
    return dot >= -4 && this.hasClearLine(this.player.x, this.player.y, enemy.x, enemy.y);
  }

  // === COMBAT ACTIONS: NORMAL ATTACK, SKILL E, BURST Q ===
  normalAttack() {
    this.attackRangeTimer = 42;
    const ch = this.getActiveChar();
    if (ch.id === 'eren') {
      this.eren.startPunch(false);
      return;
    }
    if (ch.id === 'asuna') {
      this.asuna.startAttack(false);
      return;
    }
    if (ch.id === 'frieren') {
      this.frieren.castZoltraak();
      return;
    }
    if (ch.id === 'kaguya') {
      this.kaguya.castVacuum();
      return;
    }
    if (ch.id === 'aatrox') {
      this.aatrox.castDarkinBlade();
      return;
    }
    if (ch.id === 'kirito') {
      this.kirito.castDualCombo();
      return;
    }
    if (hasTravelerModel(ch.sprite)) {
      this.traveler.start('attack', ch);
      return;
    }
    if (ch.id === 'gojo') {
      this.gojo.normal();
      return;
    }
    if (this.player.attackTimer > 4) return;
    if (ch.id === 'kakashi') {
      this.kakashi.normal();
      return;
    }
    if (ch.id === 'naruto') {
      this.naruto.normal();
      return;
    }
    if (ch.id === 'broly') {
      this.broly.normal();
      return;
    }
    if (ch.id === 'sukuna') {
      this.sukuna.normal();
      return;
    }
    if (ch.id === 'sasuke') {
      this.sasuke.normal();
      return;
    }
    if (ch.id === 'emilia') {
      this.emilia.normal();
      return;
    }
    const isNahida = ch.id === 'nahida';
    if (isNahida && this.player.nahidaHoldE) return;
    const isRaiden = ch.id === 'raiden';
    const isFurina = ch.id === 'furina';
    const isHuTao = ch.id === 'hutao';
    const directionalMelee = isRaiden || isFurina || isHuTao;
    const isMusou = isRaiden && this.player.musouTimer > 0;
    const isInfused = this.player.eTimer > 0 || isMusou || ch.weaponType === 'catalyst';
    const elColor = isInfused ? (ELEMENTS[ch.element]?.color || '#ff5733') : '#e8f4ff';

    if ((isRaiden && this.tick > this.player.raidenComboEnd) ||
        (isFurina && this.tick > this.player.furinaComboEnd) ||
        (isHuTao && this.tick > this.player.hutaoComboEnd) ||
        (isNahida && this.tick > this.player.nahidaComboEnd)) this.player.attackCombo = -1;
    const comboLength = isHuTao ? 6 : isRaiden ? 5 : isNahida || isFurina ? 4 : 3;
    this.player.attackCombo = (this.player.attackCombo + 1) % comboLength;
    const finisher = directionalMelee && this.player.attackCombo === comboLength - 1;
    this.player.attackTimer = (isMusou ? 10 : this.player.attackDuration) + (finisher ? 2 : 0);
    if (isRaiden) {
      this.player.raidenComboEnd = this.tick + 42;
      this.player.raidenPose = { state: 'attack', start: this.tick, duration: this.player.attackTimer };
    }
    if (isFurina) {
      this.player.furinaComboEnd = this.tick + 42;
      this.setFurinaPose('attack', this.player.attackTimer);
    }
    if (isHuTao) {
      this.player.hutaoComboEnd = this.tick + 42;
      this.setHuTaoPose('attack', this.player.attackTimer);
    }
    const axis = this.getAimAxis();
    const dir = axis.x < 0 ? -1 : 1;
    const angle = Math.atan2(axis.y, axis.x);
    const originX = this.player.x;
    const originY = this.player.y;

    // Catalyst Ranged Normal Attack (manual 360° mouse aim, range ~118px)
    if (ch.weaponType === 'catalyst') {
      const directionalCast = isNahida || ch.id === 'frieren';
      const fanfareMult = this.getFanfareMult();
      const st = this.engine.getCharacterStats(ch);
      const maxRange = this.getCharacterAttackRange(ch);
      const speed = 4.4;
      const isCrit = Math.random() * 100 < st.critRate;
      const comboMult = this.player.attackCombo === 3 ? 1.35 : 1.0;
      let dmg = Math.round((13500 + Math.floor(Math.random() * 3500)) * comboMult * fanfareMult);
      if (isCrit) dmg = Math.round(dmg * (1 + st.critDmg / 100));

      const projectile = {
        type: 'nahida_keycap',
        x: this.player.x + axis.x * 8,
        y: this.player.y - 8 + axis.y * 8,
        vx: axis.x * speed,
        vy: axis.y * speed,
        color: ch.id === 'nahida' ? '#96e64a' : elColor,
        element: ch.element || 'dendro',
        sourceChar: directionalCast ? ch : null,
        isFinisher: this.player.attackCombo === 3,
        dmg,
        isCrit,
        life: Math.ceil(maxRange / speed),
        maxLife: Math.ceil(maxRange / speed)
      };
      this.faceVector(axis.x, axis.y);
      if (isNahida) {
        this.player.nahidaComboEnd = this.tick + 42;
        this.setNahidaPose('attack', this.player.attackTimer);
        this.sendNahidaAction('attack', {
          targetX: projectile.x, targetY: projectile.y, vx: projectile.vx, vy: projectile.vy, combo: this.player.attackCombo
        });
      }
      this.effects.push(projectile);
      pixelAudio.playTone(ch.id === 'nahida' ? 660 + this.player.attackCombo * 70 : ch.id === 'gojo' ? 540 + this.player.attackCombo * 80 : 520, 0.08, 'sine', 0.05, 0);
      return;
    }

    // Small forward combat step
    const stepX = this.player.x + axis.x * (isMusou ? 5 : 3);
    const stepY = this.player.y + axis.y * (isMusou ? 5 : 3);
    if (this.canStandAt(stepX, stepY)) {
      this.player.x = stepX;
      this.player.y = stepY;
    }
    if (this.player.infiniteVoidTimer > 0 && this.player.infiniteVoidDomain) {
      const dom = this.player.infiniteVoidDomain;
      const dp = Math.hypot(this.player.x - dom.x, this.player.y - dom.y);
      if (dp > dom.r - 6) {
        const ang = Math.atan2(this.player.y - dom.y, this.player.x - dom.x);
        this.player.x = dom.x + Math.cos(ang) * (dom.r - 6);
        this.player.y = dom.y + Math.sin(ang) * (dom.r - 6);
      }
    }

    this.slashes.push({
      x: this.player.x + axis.x * (isMusou ? 16 : 13),
      y: this.player.y - 8 + axis.y * (isMusou ? 16 : 13),
      dir,
      angle,
      combo: this.player.attackCombo,
      color: isFurina && isInfused && this.player.furinaPneuma ? '#ffedb1' : elColor,
      infused: isInfused,
      musou: isMusou,
      life: isMusou ? 12 : 10,
      maxLife: isMusou ? 12 : 10
    });

    if (isInfused && isHuTao) {
      this.effects.push({
        type: 'butterfly',
        x: this.player.x + axis.x * 14,
        y: this.player.y - 12 + axis.y * 14,
        vx: axis.x * 0.7,
        vy: axis.y * 0.7 - 0.4,
        life: 20
      });
    }

    // Sound
    if (isMusou) {
      pixelAudio.playTone(620 + this.player.attackCombo * 80, 0.08, 'sawtooth', 0.05, 0);
      pixelAudio.playTone(940, 0.09, 'triangle', 0.04, 0.02);
    } else {
      pixelAudio.playTone(isInfused ? 520 : 380, 0.07, 'square', 0.05, 0);
      pixelAudio.playTone(isInfused ? 780 : 280, 0.08, 'triangle', 0.04, 0.02);
    }

    // Hit detection in 360° forward arc matched to character melee range
    const meleeRange = this.getCharacterAttackRange(ch);
    const reach = Math.round(meleeRange * 0.44);
    const hitX = this.player.x + axis.x * reach;
    const hitY = this.player.y - (directionalMelee ? 0 : 4) + axis.y * reach;
    const hitRadius = Math.round(meleeRange * 0.68) + (finisher ? 4 : 0);
    const fanfareMult = this.getFanfareMult();
    const resolveMult = isMusou ? (1 + (this.player.musouConsumedResolve || 0) * 0.015) : 1.0;
    const st = this.engine.getCharacterStats(ch);
    let musouHitAny = false;
    for (const en of this.enemies) {
      if (en.respawnTimer !== 0) continue;
      if (Math.hypot(en.x - hitX, en.y - hitY) <= hitRadius && Math.hypot(en.x - originX, en.y - originY) <= meleeRange + 6) {
        if (!this.isForwardStrikeReachable(en, originX, originY, axis)) continue;
        musouHitAny = true;
        const isCrit = Math.random() * 100 < st.critRate;
        let baseDmg = isMusou
          ? (24000 + Math.floor(Math.random() * 6000)) * resolveMult
          : isInfused
            ? (ch.id === 'hutao' ? 18500 : 14500) + Math.floor(Math.random() * 4000)
            : 10000;
        baseDmg = Math.round(baseDmg * fanfareMult * (finisher ? 1.2 : 1));
        if (isCrit) baseDmg = Math.round(baseDmg * (1 + st.critDmg / 100));
        this.damageEnemy(en, baseDmg, isInfused ? ch.element : 'phys', isCrit, isInfused && ch.id === 'hutao', { isBurstDmg: isMusou });
      }
    }
    if (isMusou && musouHitAny && this.player.musouEnergyProcs < 5) {
      this.player.musouEnergyProcs++;
      const heal = Math.min(this.player.maxHp - this.player.hp, 1200);
      if (heal > 0) this.player.hp += heal;
      this.spawnElementalBurst(this.player.x, this.player.y - 10, 'electro', 6);
    }
    if (this.callbacks.onCoopAction) {
      this.callbacks.onCoopAction('attack', {
        x: this.player.x, y: this.player.y, facingLeft: this.player.facingLeft, facingDir: this.player.facingDir,
        charId: ch.id, combo: this.player.attackCombo, musou: isMusou, mapId: this.currentMapId,
        ...(isFurina ? { pneuma: this.player.furinaPneuma, infused: isInfused } : {}),
        ...(isHuTao ? { infused: isInfused } : {})
      });
    }
  }

  chargedAttack() {
    this.skillFlash = { slot: 'charged', timer: 24 };
    const ch = this.getActiveChar();
    if (ch.id === 'eren') {
      this.eren.startPunch(true);
      return;
    }
    if (ch.id === 'asuna') {
      this.asuna.startAttack(true);
      return;
    }
    if (ch.id === 'frieren') {
      this.frieren.castDefensive();
      return;
    }
    if (ch.id === 'kaguya') {
      this.kaguya.castAshBone();
      return;
    }
    if (ch.id === 'aatrox') {
      this.aatrox.castInfernalChains();
      return;
    }
    if (ch.id === 'kirito') {
      this.kirito.castVorpalStrike();
      return;
    }
    if (hasTravelerModel(ch.sprite)) {
      this.traveler.start('charged', ch);
      return;
    }
    if (ch.id === 'gojo') {
      this.gojo.charged();
      return;
    }
    if (this.player.attackTimer > 3) return;
    if (ch.id === 'kakashi') {
      this.kakashi.charged();
      return;
    }
    if (ch.id === 'naruto') {
      this.naruto.charged();
      return;
    }
    if (ch.id === 'broly') {
      this.broly.charged();
      return;
    }
    if (ch.id === 'sukuna') {
      this.sukuna.charged();
      return;
    }
    if (ch.id === 'sasuke') {
      this.sasuke.charged();
      return;
    }
    if (ch.id === 'emilia') {
      this.emilia.charged();
      return;
    }
    const isNahida = ch.id === 'nahida';
    if (isNahida && this.player.nahidaHoldE) return;
    const lang = this.engine.state.lang;
    const staminaCost = ch.weaponType === 'bow' ? 20 : 25;
    if (this.player.stamina < staminaCost) {
      this.addFloatingText(this.player.x, this.player.y - 24, lang === 'vi' ? 'Hết thể lực!' : 'Out of Stamina!', '#ff9d2e');
      pixelAudio.playTone(180, 0.08, 'sawtooth', 0.04, 0);
      return;
    }
    this.player.stamina = Math.max(0, this.player.stamina - staminaCost);
    this.player.staminaRegenDelay = 45;

    const isRaiden = ch.id === 'raiden';
    const isFurina = ch.id === 'furina';
    const isHuTao = ch.id === 'hutao';
    const directionalMelee = isRaiden || isFurina || isHuTao;
    const isMusou = isRaiden && this.player.musouTimer > 0;
    const isInfused = this.player.eTimer > 0 || isMusou || ch.weaponType === 'catalyst' || ch.weaponType === 'bow';
    const el = ch.element || 'pyro';
    const elColor = isInfused ? (ELEMENTS[el]?.color || '#ffb84d') : '#ffe49e';
    const axis = this.getAimAxis();
    const dir = axis.x < 0 ? -1 : 1;
    const angle = Math.atan2(axis.y, axis.x);

    this.player.attackTimer = isMusou ? 14 : 16;
    this.player.attackCombo = 2;
    this.player.shakeTimer = Math.max(this.player.shakeTimer, 5);
    if (isRaiden) {
      this.player.raidenComboEnd = -1;
      this.player.raidenPose = { state: 'charged', start: this.tick, duration: this.player.attackTimer };
    }
    if (isFurina) {
      this.player.furinaComboEnd = -1;
      this.setFurinaPose('charged', this.player.attackTimer);
    }
    if (isHuTao) {
      this.player.hutaoComboEnd = -1;
      this.setHuTaoPose('charged', this.player.attackTimer);
    }

    const fanfareMult = this.getFanfareMult();
    const resolveMult = isMusou ? (1 + (this.player.musouConsumedResolve || 0) * 0.015) : 1.0;
    const st = this.engine.getCharacterStats(ch);

    // Bow: Fires a piercing Elemental Charged Arrow forward!
    if (ch.weaponType === 'bow') {
      const isCrit = Math.random() * 100 < st.critRate;
      let dmg = Math.round((24000 + Math.floor(Math.random() * 6000)) * fanfareMult);
      if (isCrit) dmg = Math.round(dmg * (1 + st.critDmg / 100));

      this.effects.push({
        type: 'charged_arrow',
        x: this.player.x + dir * 8,
        y: this.player.y - 8,
        vx: dir * 4.5,
        dir,
        color: elColor,
        element: el,
        dmg,
        isCrit,
        life: 28,
        maxLife: 28
      });
      this.spawnElementalBurst(this.player.x + dir * 8, this.player.y - 8, el, 8);
      pixelAudio.playTone(680, 0.09, 'triangle', 0.06, 0);
      pixelAudio.playTone(980, 0.11, 'sine', 0.05, 0.03);
      return;
    }

    // Catalyst: Manual 360° Ranged Elemental / Nahida Akasha Selection Box Slam!
    if (ch.weaponType === 'catalyst') {
      const directionalCast = isNahida || ch.id === 'frieren';
      const maxRange = this.getCharacterAttackRange(ch);
      let cx = this.player.x + axis.x * Math.min(82, maxRange * 0.72);
      let cy = this.player.y - 4 + axis.y * Math.min(82, maxRange * 0.72);
      if (this.player.mouseWorldX != null && this.player.mouseWorldY != null) {
        const mdx = this.player.mouseWorldX - this.player.x;
        const mdy = this.player.mouseWorldY - this.player.y;
        const mdist = Math.hypot(mdx, mdy);
        if (mdist > 1) {
          const clampDist = Math.min(mdist, maxRange);
          cx = this.player.x + (mdx / mdist) * clampDist;
          cy = this.player.y + (mdy / mdist) * clampDist;
        }
      }

      if (directionalCast) this.faceVector(cx - this.player.x, cy - this.player.y + 4);
      if (isNahida) {
        this.player.nahidaComboEnd = -1;
        this.setNahidaPose('charged', this.player.attackTimer);
        this.effects.push({ type: 'nahida_ca_box', x: cx, y: cy, life: 20, maxLife: 20 });
        this.sendNahidaAction('charged', { targetX: cx, targetY: cy });
      } else if (ch.id === 'gojo') {
        this.effects.push({ type: 'ring', x: cx, y: cy, r: 4, maxR: 54, color: '#ff3b4a', life: 18, maxLife: 18 });
        this.effects.push({ type: 'ring', x: cx, y: cy, r: 2, maxR: 32, color: '#ffffff', life: 14, maxLife: 14 });
        this.addFloatingText(this.player.x, this.player.y - 26, lang === 'vi' ? 'Thuật Thức: Hách!' : 'Reversal: Red!', '#ff5c6a');
        for (const en of this.enemies) {
          if (en.respawnTimer !== 0 || en.isBoss) continue;
          const dist = Math.hypot(en.x - cx, en.y - cy);
          if (dist <= 52 && dist > 1) {
            en.x += ((en.x - cx) / dist) * 22;
            en.y += ((en.y - cy) / dist) * 22;
          }
        }
      }
      this.effects.push({ type: 'ring', x: cx, y: cy, r: 4, maxR: 44, color: elColor, life: 16, maxLife: 16 });
      this.spawnElementalBurst(cx, cy, el, 22);
      pixelAudio.playTone(587.33, 0.1, 'sine', 0.06, 0);
      pixelAudio.playTone(987.77, 0.13, 'triangle', 0.05, 0.04);

      for (const en of this.enemies) {
        if (en.respawnTimer !== 0) continue;
        if (Math.hypot(en.x - cx, en.y - cy) <= 46) {
          const isCrit = Math.random() * 100 < st.critRate;
          let dmg = Math.round((26000 + st.em * 25 + Math.floor(Math.random() * 5000)) * fanfareMult);
          if (isCrit) dmg = Math.round(dmg * (1 + st.critDmg / 100));
          this.damageEnemy(en, dmg, el, isCrit, false);
        }
      }
      return;
    }

    // Melee Charged Attack (Polearm Dash, Raiden Musou Crescent, Sword Double Slash, Claymore Spin)
    const startX = this.player.x;
    const startY = this.player.y;
    const isPolearmDash = ch.weaponType === 'polearm' && !isMusou;
    const isHuTaoPyroCA = isHuTao && this.player.eTimer > 0;
    const dashDist = isHuTaoPyroCA ? 32 : isHuTao ? 26 : isPolearmDash ? 22 : isMusou ? 12 : 8;
    const steps = Math.max(1, Math.floor(dashDist / 4));
    const voidDomain = directionalMelee && this.player.infiniteVoidTimer > 0 ? this.player.infiniteVoidDomain : null;
    for (let s = 0; s < steps; s++) {
      const nx = this.player.x + axis.x * 4;
      const ny = this.player.y + axis.y * 4;
      if (voidDomain && Math.hypot(nx - voidDomain.x, ny - voidDomain.y) > voidDomain.r - 6) break;
      if (this.canStandAt(nx, ny)) {
        this.player.x = nx;
        this.player.y = ny;
        if (isHuTaoPyroCA && s % 2 === 0) {
          this.effects.push({
            type: 'butterfly',
            x: this.player.x,
            y: this.player.y - 10,
            vx: -axis.x * 0.35,
            vy: -0.35 - axis.y * 0.35,
            life: 24
          });
        }
        if (isHuTaoPyroCA) {
          this.particles.push({
            x: this.player.x - axis.x * 2,
            y: this.player.y - 6 - axis.y * 2 + (Math.random() * 6 - 3),
            vx: -axis.x * 0.6,
            vy: -axis.y * 0.6 - 0.35 - Math.random() * 0.4,
            color: Math.random() < 0.5 ? '#ff5526' : '#ffd452',
            size: 2,
            life: 16
          });
        }
      } else {
        break;
      }
    }

    // Visual Slashes
    if (isHuTaoPyroCA) {
      if (startX !== this.player.x || startY !== this.player.y) this.player.hutaoDashHideTimer = 6;
      this.player.shakeTimer = 9;
      this.spawnHuTaoThrust(startX, startY, this.player.x, this.player.y, this.player.facingDir);
      pixelAudio.playTone(520, 0.1, 'sawtooth', 0.06, 0);
      pixelAudio.playTone(880, 0.12, 'square', 0.05, 0.03);
    } else if (isMusou) {
      // Raiden Q Charged Attack: Twin Cross-Crescent Electro Slashes!
      const x = this.player.x + axis.x * 18;
      const y = this.player.y - 8 + axis.y * 18;
      this.slashes.push({ x, y, dir, angle, combo: 0, color: '#c880ff', infused: true, musou: true, charged: true, life: 14, maxLife: 14 });
      this.slashes.push({ x, y, dir, angle, combo: 1, color: '#f2d9ff', infused: true, musou: true, charged: true, life: 14, maxLife: 14 });
      this.effects.push({ type: 'ring', x: this.player.x + axis.x * 14, y: this.player.y - 6 + axis.y * 14, r: 4, maxR: 38, color: '#c880ff', life: 14, maxLife: 14 });
      pixelAudio.playTone(740, 0.1, 'sawtooth', 0.06, 0);
      pixelAudio.playTone(1100, 0.12, 'triangle', 0.05, 0.03);
    } else if (isFurina) {
      const x = this.player.x + axis.x * 16;
      const y = this.player.y - 8 + axis.y * 16;
      const color = this.player.furinaPneuma ? '#7bdcff' : '#ffe29a';
      this.slashes.push({ x, y, dir, angle, combo: 0, color, infused: isInfused, charged: true, life: 14, maxLife: 14 });
      this.slashes.push({ x, y, dir, angle, combo: 1, color: '#f1fcff', infused: isInfused, charged: true, life: 11, maxLife: 11 });
      this.switchFurinaArkhe();
    } else if (ch.weaponType === 'claymore') {
      // Claymore 360 Spin Cleave
      this.slashes.push({ x: this.player.x + dir * 14, y: this.player.y - 8, dir: 1, combo: 2, color: elColor, infused: isInfused, charged: true, life: 14, maxLife: 14 });
      this.slashes.push({ x: this.player.x - dir * 14, y: this.player.y - 8, dir: -1, combo: 2, color: elColor, infused: isInfused, charged: true, life: 14, maxLife: 14 });
      this.effects.push({ type: 'ring', x: this.player.x, y: this.player.y - 6, r: 6, maxR: 40, color: elColor, life: 14, maxLife: 14 });
      pixelAudio.playTone(320, 0.12, 'sawtooth', 0.06, 0);
    } else {
      // Hu Tao / Polearm Dash Thrust or Sword Charged Cross-Slash
      this.slashes.push({ x: this.player.x + axis.x * 14, y: this.player.y - 8 + axis.y * 14, dir, angle, combo: 0, color: elColor, infused: isInfused, charged: true, life: 13, maxLife: 13 });
      if (ch.weaponType === 'sword') {
        this.slashes.push({ x: this.player.x + dir * 16, y: this.player.y - 8, dir, combo: 1, color: elColor, infused: isInfused, charged: true, life: 13, maxLife: 13 });
      }
      pixelAudio.playTone(isInfused ? 640 : 480, 0.09, 'square', 0.06, 0);
      pixelAudio.playTone(isInfused ? 920 : 360, 0.1, 'triangle', 0.05, 0.02);
    }

    if (ch.id === 'hutao' && this.player.eTimer > 0) {
      this.addFloatingText(this.player.x, this.player.y - 24, lang === 'vi' ? 'Trọng Kích!' : 'Charged!', '#ff8c5a');
    }

    // Hit Detection
    const midX = (startX + this.player.x) * 0.5 + axis.x * 12;
    const midY = (startY + this.player.y) * 0.5 - (directionalMelee ? 0 : 5) + axis.y * 12;
    const hitX = this.player.x + axis.x * 14;
    const hitY = this.player.y - (directionalMelee ? 0 : 5) + axis.y * 14;
    const hitRadius = isMusou ? 44 : ch.weaponType === 'claymore' ? 42 : 34;
    let musouHitAny = false;

    for (const en of this.enemies) {
      if (en.respawnTimer !== 0) continue;
      const distEnd = Math.hypot(en.x - hitX, en.y - hitY);
      const distMid = Math.hypot(en.x - midX, en.y - midY);
      if (Math.min(distEnd, distMid) <= hitRadius) {
        if (directionalMelee && !this.isForwardStrikeReachable(en, startX, startY, axis)) continue;
        musouHitAny = true;
        const isCrit = Math.random() * 100 < st.critRate;
        let baseDmg = isMusou
          ? (36000 + Math.floor(Math.random() * 8000)) * resolveMult
          : isInfused
            ? (ch.id === 'hutao' ? 38000 : 24500) + Math.floor(Math.random() * 5500)
            : 21000 + Math.floor(Math.random() * 4000);
        baseDmg = Math.round(baseDmg * fanfareMult);
        if (isCrit) baseDmg = Math.round(baseDmg * (1 + st.critDmg / 100));
        this.damageEnemy(en, baseDmg, isInfused ? el : 'phys', isCrit, ch.id === 'hutao' && this.player.eTimer > 0, { isBurstDmg: isMusou });
      }
    }
    if (isMusou && musouHitAny && this.player.musouEnergyProcs < 5) {
      this.player.musouEnergyProcs++;
      const heal = Math.min(this.player.maxHp - this.player.hp, 1200);
      if (heal > 0) this.player.hp += heal;
      this.spawnElementalBurst(this.player.x, this.player.y - 10, 'electro', 8);
    }
    if (this.callbacks.onCoopAction) {
      this.callbacks.onCoopAction('charged', {
        x: this.player.x, y: this.player.y, facingLeft: this.player.facingLeft, facingDir: this.player.facingDir,
        charId: ch.id, musou: isMusou, mapId: this.currentMapId,
        ...(isFurina ? { pneuma: this.player.furinaPneuma, infused: isInfused } : {}),
        ...(isHuTao ? { infused: isHuTaoPyroCA, startX, startY } : {})
      });
    }
  }

  setFurinaPose(state, duration) {
    this.player.furinaPose = { state, start: this.tick, duration, direction: this.player.facingDir };
  }

  setHuTaoPose(state, duration) {
    const p = this.player;
    p.hutaoPose = { state, duration, start: this.tick, direction: p.facingDir, combo: p.attackCombo };
  }

  spawnHuTaoThrust(startX, startY, x, y, direction) {
    const axis = getFacingAxis(direction);
    const distance = Math.min(32, Math.max(0, (x - startX) * axis.x + (y - startY) * axis.y));
    this.effects.push({
      type: 'hutao_fire_thrust', x: startX, y: startY - 8, length: distance + 26,
      angle: Math.atan2(axis.y, axis.x), life: 18, maxLife: 18
    });
    const fx = x + axis.x * 16;
    const fy = y - 8 + axis.y * 16;
    this.effects.push({ type: 'ring', x: fx, y: fy, r: 4, maxR: 34, color: '#ff5526', life: 14, maxLife: 14 });
    this.spawnElementalBurst(fx, fy, 'pyro', 20);
  }

  spawnHuTaoSkillVisuals(x, y) {
    for (let i = 0; i < 6; i++) {
      const ang = Math.PI * 2 * i / 6;
      this.effects.push({
        type: 'butterfly',
        x: x + Math.cos(ang) * 14, y: y - 10 + Math.sin(ang) * 10,
        vx: Math.cos(ang) * 0.55, vy: Math.sin(ang) * 0.45 - 0.25, life: 32
      });
    }
    this.effects.push({ type: 'ring', x, y: y - 6, r: 4, maxR: 34, color: '#ff4d2e', life: 16, maxLife: 16 });
    this.spawnElementalBurst(x, y - 8, 'pyro', 22);
  }

  spawnHuTaoBurstVisuals(x, y, direction) {
    const axis = getFacingAxis(direction);
    this.effects.push({
      type: 'boo_tao_burst', x, y: y - 10, dir: axis.x < 0 ? -1 : 1,
      angle: Math.atan2(axis.y, axis.x), life: 44, maxLife: 44
    });
    this.effects.push({ type: 'ring', x, y: y - 6, r: 6, maxR: 64, color: '#ff3b24', life: 24, maxLife: 24 });
    this.effects.push({ type: 'ring', x, y: y - 6, r: 2, maxR: 48, color: '#ffd452', life: 20, maxLife: 20 });
    this.spawnElementalBurst(x, y - 10, 'pyro', 34);
  }

  setGojoPose(state, duration, direction) {
    this.player.gojoPose = { state, start: this.tick, duration, direction };
  }

  switchFurinaArkhe() {
    const p = this.player;
    const remaining = Math.max(p.salonTimer, p.singerTimer);
    p.furinaPneuma = !p.furinaPneuma;
    p.salonTimer = p.furinaPneuma ? 0 : remaining;
    p.singerTimer = p.furinaPneuma ? remaining : 0;
    this.spawnFurinaArkheVisuals(p.x, p.y, p.furinaPneuma, 25);
    this.addFloatingText(p.x, p.y - 28, p.furinaPneuma ? '✦ Pneuma' : '✦ Ousia', p.furinaPneuma ? '#fff2a6' : '#7ce0ff');
    pixelAudio.playTone(p.furinaPneuma ? 880 : 440, 0.13, 'triangle', 0.06, 0);
  }

  spawnFurinaArkheVisuals(x, y, pneuma, life) {
    this.effects.push({ type: 'furina_arkhe', x, y: y - 9, pneuma, life, maxLife: life });
    this.spawnElementalBurst(x, y - 8, 'hydro', 18);
  }
  castSkillE() {
    this.skillFlash = { slot: 'skillE', timer: 24 };
    const ch = this.getActiveChar();
    if (ch.id === 'eren') {
      this.eren.castSkill();
      return;
    }
    if (ch.id === 'asuna') {
      this.asuna.castSkill();
      return;
    }
    if (ch.id === 'frieren') {
      this.frieren.castJudradjim();
      return;
    }
    if (ch.id === 'kaguya') {
      this.kaguya.castYomotsu();
      return;
    }
    if (ch.id === 'aatrox') {
      this.aatrox.castUmbralDash();
      return;
    }
    if (ch.id === 'kirito') {
      this.kirito.castSonicLeap();
      return;
    }
    if (hasTravelerModel(ch.sprite)) {
      this.traveler.start('skillE', ch);
      return;
    }
    if (ch.id === 'gojo') {
      this.gojo.castSkill();
      return;
    }
    if (ch.id === 'kakashi') {
      this.kakashi.castSkill();
      return;
    }
    if (ch.id === 'naruto') {
      this.naruto.castSkill();
      return;
    }
    if (ch.id === 'broly') {
      this.broly.castSkill();
      return;
    }
    if (ch.id === 'sukuna') {
      this.sukuna.castSkill();
      return;
    }
    if (ch.id === 'sasuke') {
      this.sasuke.castSkill();
      return;
    }
    if (ch.id === 'emilia') {
      this.emilia.castSkill();
      return;
    }
    const lang = this.engine.state.lang;

    if (ch.id === 'hutao') {
      // Hu Tao: Guide to Afterlife (consumes 30% current HP, Pyro infusion for 9s)
      const hpCost = Math.floor(this.player.hp * 0.30);
      this.player.hp = Math.max(1, this.player.hp - hpCost);
      if (this.player.fanfareTimer > 0) {
        this.player.fanfareStacks = Math.min(300, (this.player.fanfareStacks || 0) + 45);
      }
      this.player.eTimer = 540; // 9s
      this.player.shakeTimer = 6;
      this.setHuTaoPose('skill', 20);
      this.spawnHuTaoSkillVisuals(this.player.x, this.player.y);
      this.addFloatingText(this.player.x, this.player.y - 26, lang === 'vi' ? 'Điệp Dẫn Lai Sinh!' : 'Paramita Papilio!', '#ff6b4a');
      pixelAudio.playTone(587.33, 0.12, 'square', 0.07, 0);
      pixelAudio.playTone(880, 0.16, 'triangle', 0.07, 0.06);

      for (const en of this.enemies) {
        if (en.respawnTimer !== 0) continue;
        if (Math.hypot(en.x - this.player.x, en.y - this.player.y) <= 36) {
          this.damageEnemy(en, 12000, 'pyro', false, true);
        }
      }
    } else if (ch.id === 'furina') {
      this.player.eTimer = 540;
      this.setFurinaPose('skill', 22);
      this.player.shakeTimer = 6;
      this.spawnFurinaArkheVisuals(this.player.x, this.player.y, this.player.furinaPneuma, 20);
      if (this.player.furinaPneuma) {
        this.player.singerTimer = 900; // 15s healing pet
        this.player.salonTimer = 0;
        this.effects.push({ type: 'ring', x: this.player.x, y: this.player.y - 6, r: 4, maxR: 40, color: '#fff2a6', life: 18, maxLife: 18 });
        this.spawnElementalBurst(this.player.x, this.player.y - 8, 'hydro', 20);
        this.addFloatingText(this.player.x, this.player.y - 26, lang === 'vi' ? 'Ca Sĩ Nước Nguồn!' : 'Singer of Waters!', '#a6f7ff');
        const heal = Math.min(this.player.maxHp - this.player.hp, Math.round(this.player.maxHp * 0.12));
        if (heal > 0) {
          this.player.hp += heal;
          this.addFloatingText(this.player.x, this.player.y - 16, `+${heal.toLocaleString()} HP`, '#6ef29e');
        }
        pixelAudio.playTone(587.33, 0.12, 'sine', 0.06, 0);
        pixelAudio.playTone(880, 0.16, 'triangle', 0.06, 0.05);
      } else {
        this.player.salonTimer = 720; // 12s orbiting pets
        this.player.singerTimer = 0;
        this.effects.push({ type: 'ring', x: this.player.x, y: this.player.y - 6, r: 4, maxR: 42, color: '#4cc2ff', life: 18, maxLife: 18 });
        this.spawnElementalBurst(this.player.x, this.player.y - 8, 'hydro', 24);
        this.addFloatingText(this.player.x, this.player.y - 26, lang === 'vi' ? 'Salon Cô Độc!' : 'Salon Solitaire!', '#7ce0ff');
        pixelAudio.playTone(523.25, 0.12, 'square', 0.06, 0);
        pixelAudio.playTone(659.25, 0.14, 'triangle', 0.06, 0.05);
        pixelAudio.playTone(783.99, 0.16, 'triangle', 0.06, 0.1);

        for (const en of this.enemies) {
          if (en.respawnTimer !== 0) continue;
          if (Math.hypot(en.x - this.player.x, en.y - this.player.y) <= 46) {
            this.damageEnemy(en, 18000, 'hydro', true, false);
          }
        }
      }
    } else if (ch.id === 'raiden') {
      // Raiden Shogun: Transcendence: Baleful Omen (25s Eye of Stormy Judgment + AoE Electro Slash!)
      this.player.raidenEyeTimer = 1500; // 25s
      this.player.raidenEyeCd = 0;
      this.player.shakeTimer = 8;
      this.player.raidenPose = { state: 'skill', start: this.tick, duration: 18 };

      this.spawnRaidenCastVisuals(this.player.x, this.player.y, this.player.facingDir, false);
      this.addFloatingText(this.player.x, this.player.y - 26, lang === 'vi' ? 'Ánh Chớp Tà Ác!' : 'Baleful Omen!', '#d49eff');
      pixelAudio.playTone(440, 0.1, 'sawtooth', 0.06, 0);
      pixelAudio.playTone(880, 0.14, 'triangle', 0.06, 0.04);

      for (const en of this.enemies) {
        if (en.respawnTimer !== 0) continue;
        if (Math.hypot(en.x - this.player.x, en.y - this.player.y) <= 54) {
          this.damageEnemy(en, 19500, 'electro', true, false, { skipRaidenEye: true });
        }
      }
    } else if (ch.id === 'nahida') {
      this.player.shakeTimer = 4;
      this.setNahidaPose('skill', 22);
      this.effects.push({ type: 'nahida_press_arc', x: this.player.x, y: this.player.y - 8, life: 22, maxLife: 22 });
      this.spawnElementalBurst(this.player.x, this.player.y - 8, 'dendro', 22);
      this.addFloatingText(this.player.x, this.player.y - 26, lang === 'vi' ? 'Lắng Nghe Thế Gian!' : 'All Schemes to Know!', '#a6ff6b');
      pixelAudio.playTone(659.25, 0.1, 'sine', 0.05, 0);
      pixelAudio.playTone(987.77, 0.13, 'triangle', 0.04, 0.04);

      const st = this.engine.getCharacterStats(ch);
      let marked = 0;
      for (const en of this.enemies) {
        if (en.respawnTimer !== 0 || marked >= 8) continue;
        if (Math.hypot(en.x - this.player.x, en.y - this.player.y) <= 74) {
          marked++;
          en.skandhaTimer = 1500; // 25s Seed of Skandha
          const isCrit = Math.random() * 100 < st.critRate;
          let dmg = 17500 + st.em * 18;
          if (isCrit) dmg = Math.round(dmg * (1 + st.critDmg / 100));
          this.damageEnemy(en, dmg, 'dendro', isCrit, false, { skipCoordinated: true });
        }
      }
    } else {
      // Other rolled characters: elemental skill + 6s infusion
      this.player.eTimer = 360;
      const el = ch.element || 'anemo';
      const elInfo = ELEMENTS[el] || ELEMENTS.anemo;
      this.spawnElementalBurst(this.player.x, this.player.y - 8, el, 20);
      this.effects.push({ type: 'ring', x: this.player.x, y: this.player.y - 6, r: 4, maxR: 36, color: elInfo.color, life: 16, maxLife: 16 });
      this.addFloatingText(this.player.x, this.player.y - 26, lang === 'vi' ? `Kỹ năng ${elInfo.nameVi}!` : `${elInfo.nameEn} Skill!`, elInfo.color);
      pixelAudio.playTone(523.25, 0.12, 'square', 0.06, 0);
      pixelAudio.playTone(783.99, 0.14, 'triangle', 0.06, 0.05);

      for (const en of this.enemies) {
        if (en.respawnTimer !== 0) continue;
        if (Math.hypot(en.x - this.player.x, en.y - this.player.y) <= 42) {
          this.damageEnemy(en, 14000, el, true, false);
        }
      }
    }
    if (this.callbacks.onCoopAction) {
      this.callbacks.onCoopAction('skillE', {
        x: this.player.x, y: this.player.y, facingLeft: this.player.facingLeft, facingDir: this.player.facingDir,
        charId: ch.id, mapId: this.currentMapId,
        ...(ch.id === 'furina' ? { pneuma: this.player.furinaPneuma } : {})
      });
    }
  }

  castBurstQ() {
    this.skillFlash = { slot: 'burstQ', timer: 28 };
    const ch = this.getActiveChar();
    if (ch.id === 'eren') {
      if (this.eren.castBurst()) this.player.raidenResolve = Math.min(60, this.player.raidenResolve + 15);
      return;
    }
    if (ch.id === 'asuna') {
      if (this.asuna.castBurst()) this.player.raidenResolve = Math.min(60, this.player.raidenResolve + 15);
      return;
    }
    if (ch.id === 'frieren') {
      if (this.frieren.castVollzanbel()) this.player.raidenResolve = Math.min(60, this.player.raidenResolve + 15);
      return;
    }
    if (ch.id === 'kaguya') {
      if (this.kaguya.castTruthBall()) this.player.raidenResolve = Math.min(60, this.player.raidenResolve + 15);
      return;
    }
    if (ch.id === 'aatrox') {
      if (this.aatrox.castWorldEnder()) this.player.raidenResolve = Math.min(60, this.player.raidenResolve + 15);
      return;
    }
    if (ch.id === 'kirito') {
      if (this.kirito.castStarburstStream()) this.player.raidenResolve = Math.min(60, this.player.raidenResolve + 15);
      return;
    }
    if (hasTravelerModel(ch.sprite)) {
      if (this.traveler.start('burstQ', ch)) this.player.raidenResolve = Math.min(60, this.player.raidenResolve + 15);
      return;
    }
    if (ch.id === 'kakashi') {
      if (this.kakashi.castBurst()) this.player.raidenResolve = Math.min(60, this.player.raidenResolve + 15);
      return;
    }
    if (ch.id === 'naruto') {
      if (this.naruto.castBurst()) this.player.raidenResolve = Math.min(60, this.player.raidenResolve + 15);
      return;
    }
    if (ch.id === 'broly') {
      if (this.broly.castBurst()) this.player.raidenResolve = Math.min(60, this.player.raidenResolve + 15);
      return;
    }
    if (ch.id === 'sukuna') {
      if (this.sukuna.castBurst()) this.player.raidenResolve = Math.min(60, this.player.raidenResolve + 15);
      return;
    }
    if (ch.id === 'sasuke') {
      if (this.sasuke.castBurst()) this.player.raidenResolve = Math.min(60, this.player.raidenResolve + 15);
      return;
    }
    if (ch.id === 'emilia') {
      this.emilia.castBurst();
      this.player.raidenResolve = Math.min(60, this.player.raidenResolve + 15);
      return;
    }
    const lang = this.engine.state.lang;

    if (ch.id === 'hutao') {
      // Hu Tao: Spirit Soother (Boo Tao Ghost AoE + Heal per enemy hit!)
      this.player.shakeTimer = 14;
      this.setHuTaoPose('burst', 28);
      this.spawnHuTaoBurstVisuals(this.player.x, this.player.y, this.player.facingDir);
      this.addFloatingText(this.player.x, this.player.y - 30, lang === 'vi' ? 'AN THẦN BÍ PHÁP!' : 'SPIRIT SOOTHER!', '#ff9248');

      [440, 587.33, 783.99, 1046.5].forEach((f, i) => {
        pixelAudio.playTone(f, 0.18, 'square', 0.07, i * 0.05);
      });

      const lowHpBonus = this.player.hp <= this.player.maxHp * 0.5 ? 1.35 : 1.0;
      const fanfareMult = this.getFanfareMult();
      let hitCount = 0;
      for (const en of this.enemies) {
        if (en.respawnTimer !== 0) continue;
        if (en.kind === 'boss' && !this.isInBossZone(en)) continue;
        if (Math.hypot(en.x - this.player.x, en.y - this.player.y) <= 68) {
          hitCount++;
          const isCrit = Math.random() < 0.75;
          let dmg = Math.round((42000 + Math.random() * 12000) * lowHpBonus * fanfareMult);
          if (isCrit) dmg = Math.round(dmg * 1.9);
          this.damageEnemy(en, dmg, 'pyro', isCrit, true, { isBurstDmg: true });
        }
      }

      if (hitCount > 0) {
        const heal = Math.min(this.player.maxHp - this.player.hp, Math.round(this.player.maxHp * 0.18 * hitCount));
        if (heal > 0) {
          this.player.hp += heal;
          this.addFloatingText(this.player.x, this.player.y - 18, `+${heal.toLocaleString()} HP`, '#6ef29e');
        }
      }
    } else if (ch.id === 'furina') {
      // Furina: Let the People Rejoice (Fontaine Mini Theater Stage + 15s Fanfare +up to 75% DMG Buff + Heal!)
      this.player.fanfareTimer = 900; // 15s
      this.player.fanfareStacks = 100;
      this.setFurinaPose('burst', 26);
      this.player.shakeTimer = 14;

      this.effects.push({ type: 'furina_burst_curtain', x: this.player.x, y: this.player.y - 10, life: 36, maxLife: 36 });
      this.effects.push({ type: 'ring', x: this.player.x, y: this.player.y - 6, r: 6, maxR: 74, color: '#4cc2ff', life: 28, maxLife: 28 });
      this.effects.push({ type: 'ring', x: this.player.x, y: this.player.y - 6, r: 2, maxR: 58, color: '#ffd452', life: 24, maxLife: 24 });
      this.spawnElementalBurst(this.player.x, this.player.y - 10, 'hydro', 38);
      this.spawnElementalBurst(this.player.x, this.player.y - 14, 'geo', 18);
      this.addFloatingText(this.player.x, this.player.y - 30, lang === 'vi' ? 'HÃY ĐỂ DÂN CHÚNG HOAN CA!' : 'LET THE PEOPLE REJOICE!', '#7ce0ff');

      [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => {
        pixelAudio.playTone(f, 0.18, 'triangle', 0.07, i * 0.05);
      });

      const heal = Math.min(this.player.maxHp - this.player.hp, Math.round(this.player.maxHp * 0.25));
      if (heal > 0) {
        this.player.hp += heal;
        this.player.fanfareStacks = Math.min(300, this.player.fanfareStacks + 50);
        this.addFloatingText(this.player.x, this.player.y - 18, `+${heal.toLocaleString()} HP`, '#6ef29e');
      }

      for (const en of this.enemies) {
        if (en.respawnTimer !== 0) continue;
        if (Math.hypot(en.x - this.player.x, en.y - this.player.y) <= 72) {
          const isCrit = Math.random() < 0.75;
          let dmg = 40000 + Math.floor(Math.random() * 12000);
          if (isCrit) dmg = Math.round(dmg * 1.8);
          this.damageEnemy(en, dmg, 'hydro', isCrit, false, { isBurstDmg: true });
        }
      }
    } else if (ch.id === 'raiden') {
      // Raiden Shogun: Secret Art: Musou Shinsetsu (Musou no Hitotachi + 7s Musou Isshin Tachi!)
      const resolve = this.player.raidenResolve || 0;
      this.player.musouConsumedResolve = resolve;
      this.player.raidenResolve = 0;
      this.player.musouTimer = 420; // 7s Musou Isshin
      this.player.musouEnergyProcs = 0;
      this.player.musouCutFlash = 18;
      this.player.shakeTimer = 18;
      this.player.raidenComboEnd = -1;
      this.player.raidenPose = { state: 'burst', start: this.tick, duration: 24 };

      this.spawnRaidenCastVisuals(this.player.x, this.player.y, this.player.facingDir, true);
      const txt = resolve > 0
        ? (lang === 'vi' ? `MỘNG TƯỞNG CHÂN THUYẾT (${resolve} Ước Nguyện)!` : `MUSOU SHINSETSU (${resolve} Resolve)!`)
        : (lang === 'vi' ? 'MỘNG TƯỞNG CHÂN THUYẾT!' : 'MUSOU SHINSETSU!');
      this.addFloatingText(this.player.x, this.player.y - 32, txt, '#e0b3ff');

      [293.66, 440, 587.33, 880, 1174.66].forEach((f, i) => {
        pixelAudio.playTone(f, 0.2, i % 2 === 0 ? 'sawtooth' : 'square', 0.07, i * 0.04);
      });

      const resolveMult = 1 + resolve * 0.015;
      const fanfareMult = this.getFanfareMult();
      const st = this.engine.getCharacterStats(ch);
      for (const en of this.enemies) {
        if (en.respawnTimer !== 0) continue;
        if (Math.hypot(en.x - this.player.x, en.y - this.player.y) <= 80) {
          const isCrit = Math.random() * 100 < Math.max(st.critRate, 65);
          let dmg = Math.round((78000 + Math.random() * 16000) * resolveMult * fanfareMult);
          if (isCrit) dmg = Math.round(dmg * (1 + st.critDmg / 100));
          this.damageEnemy(en, dmg, 'electro', isCrit, false, { isBurstDmg: true });
        }
      }
    } else if (ch.id === 'nahida') {
      this.cancelNahidaAim();
      this.setNahidaPose('burst', 30);
      const pTypes = new Set(this.partyIds.map(id => ITEMS[id]?.element).filter(Boolean));
      const hasPyro = pTypes.has('pyro');
      const hasElectro = pTypes.has('electro');
      const hasHydro = pTypes.has('hydro');
      const dur = hasHydro ? 1200 : 900; // 20s with Hydro, 15s base

      this.player.nahidaShrineTimer = dur;
      this.player.nahidaShrine = {
        x: this.player.x,
        y: this.player.y,
        r: 136,
        hasPyro,
        hasElectro,
        hasHydro
      };
      this.player.shakeTimer = 12;

      this.effects.push({ type: 'ring', x: this.player.x, y: this.player.y - 6, r: 8, maxR: 136, color: '#96e64a', life: 28, maxLife: 28 });
      this.effects.push({ type: 'ring', x: this.player.x, y: this.player.y - 6, r: 4, maxR: 96, color: '#ffe585', life: 24, maxLife: 24 });
      this.spawnElementalBurst(this.player.x, this.player.y - 10, 'dendro', 42);
      this.addFloatingText(this.player.x, this.player.y - 30, lang === 'vi' ? 'ẢO ẢNH TÂM CAN (ĐỀN MAYA)!' : 'ILLUSORY HEART (SHRINE OF MAYA)!', '#b8ff7a');

      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
        pixelAudio.playTone(f, 0.18, 'sine', 0.06, i * 0.05);
      });

      for (const en of this.enemies) {
        if (en.respawnTimer !== 0) continue;
        if (Math.hypot(en.x - this.player.x, en.y - this.player.y) <= 136) {
          en.skandhaTimer = 1500;
          this.damageEnemy(en, 32000, 'dendro', true, false, { isBurstDmg: true, skipCoordinated: true });
        }
      }
    } else if (ch.id === 'gojo') {
      // Gojo Satoru Q: Requires Six Eyes equipped ("phải mở mắt mới có thể dùng bành chướng lãnh địa")
      if (this.engine.getEquippedWeapon(ch)?.id !== 'six_eyes') {
        this.addFloatingText(this.player.x, this.player.y - 28, lang === 'vi' ? 'Cần mở Lục Nhãn để dùng Lãnh Địa!' : 'Equip Six Eyes to open Domain!', '#78d8ff');
        return;
      }
      this.gojo.clearPose();
      this.setGojoPose('burst', 26, 'down');
      // Infinite Void anchors the caster and freezes targets inside the new domain.
      const domR = 118;
      this.player.infiniteVoidTimer = 300; // 5s fixed duration
      this.player.infiniteVoidDomain = { x: this.player.x, y: this.player.y - 6, r: domR };
      this.player.shakeTimer = 14;
      this.effects.push({ type: 'ring', x: this.player.x, y: this.player.y - 6, r: 10, maxR: domR, color: '#8ce8ff', life: 28, maxLife: 28 });
      this.effects.push({ type: 'ring', x: this.player.x, y: this.player.y - 6, r: 4, maxR: domR * 0.72, color: '#ffffff', life: 22, maxLife: 22 });
      this.spawnElementalBurst(this.player.x, this.player.y - 8, 'electro', 36);
      this.addFloatingText(this.player.x, this.player.y - 32, lang === 'vi' ? 'BÀNH TRƯỚNG LÃNH ĐỊA!' : 'DOMAIN EXPANSION: INFINITE VOID!', '#b8f0ff');
      [261.63, 392, 523.25, 783.99, 1046.5].forEach((f, i) => {
        pixelAudio.playTone(f, 0.22, 'sine', 0.07, i * 0.05);
      });
      const st = this.engine.getCharacterStats(ch);
      for (const en of this.enemies) {
        en._trappedInVoid = false;
        if (en.respawnTimer !== 0) continue;
        if (Math.hypot(en.x - this.player.x, en.y - (this.player.y - 6)) <= domR + 12) {
          en._trappedInVoid = true;
          en.freezeTimer = Math.max(en.freezeTimer || 0, 180); // Frozen for 3s inside Infinite Void!
          const isCrit = Math.random() * 100 < st.critRate;
          let dmg = Math.round(65000 + st.em * 40);
          if (isCrit) dmg = Math.round(dmg * (1 + st.critDmg / 100));
          this.damageEnemy(en, dmg, 'electro', isCrit, false, { isBurstDmg: true });
        }
      }
    } else {
      // Other rolled characters: Elemental Burst AoE
      this.player.shakeTimer = 10;
      const el = ch.element || 'anemo';
      const elInfo = ELEMENTS[el] || ELEMENTS.anemo;
      this.effects.push({ type: 'ring', x: this.player.x, y: this.player.y - 6, r: 6, maxR: 60, color: elInfo.color, life: 22, maxLife: 22 });
      this.spawnElementalBurst(this.player.x, this.player.y - 10, el, 30);
      this.addFloatingText(this.player.x, this.player.y - 28, lang === 'vi' ? `NỘ: ${elInfo.nameVi.toUpperCase()}!` : `BURST: ${elInfo.nameEn.toUpperCase()}!`, elInfo.color);
      [392, 523.25, 659.25, 987.77].forEach((f, i) => {
        pixelAudio.playTone(f, 0.16, 'square', 0.06, i * 0.05);
      });
      for (const en of this.enemies) {
        if (en.respawnTimer !== 0) continue;
        if (Math.hypot(en.x - this.player.x, en.y - this.player.y) <= 64) {
          this.damageEnemy(en, 35000 + Math.floor(Math.random() * 10000), el, true, false, { isBurstDmg: true });
        }
      }
    }

    // Party Burst feeds Raiden's Chakra Desiderata Resolve stacks (+15 up to 60)!
    if (ch.id !== 'raiden') {
      const prev = this.player.raidenResolve || 0;
      this.player.raidenResolve = Math.min(60, prev + 15);
    }
    if (this.callbacks.onCoopAction) {
      this.callbacks.onCoopAction('burstQ', {
        x: this.player.x, y: this.player.y, facingLeft: this.player.facingLeft, facingDir: this.player.facingDir,
        charId: ch.id, mapId: this.currentMapId,
        ...(ch.id === 'furina' ? { pneuma: this.player.furinaPneuma } : {})
      });
    }
  }

  releaseNahidaHoldE() {
    const ch = this.getActiveChar();
    const lang = this.engine.state.lang;
    const st = this.engine.getCharacterStats(ch);
    const ax = this.player.nahidaAimX;
    const ay = this.player.nahidaAimY;
    this.setNahidaPose('skill', 22);

    this.effects.push({ type: 'nahida_camera_wave', x: ax, y: ay, life: 16, maxLife: 16 });
    this.spawnElementalBurst(ax, ay, 'dendro', 18);
    this.addFloatingText(this.player.x, this.player.y - 26, lang === 'vi' ? 'Chụp Ấn Skandha!' : 'Akasha Snapshot!', '#b8ff7a');
    pixelAudio.playTone(880, 0.09, 'sine', 0.06, 0);
    pixelAudio.playTone(1318.5, 0.12, 'triangle', 0.05, 0.03);

    for (const en of this.enemies) {
      if (en.respawnTimer !== 0) continue;
      if (this.player.nahidaAimTargets.has(en.id) &&
          Math.hypot(en.x - this.player.x, en.y - this.player.y) <= NAHIDA_AIM_RANGE) {
        en.skandhaTimer = 1500;
        this.effects.push({ type: 'tri_karma_bloom', x: en.x, y: en.y - 8, life: 16, maxLife: 16 });
        const isCrit = Math.random() * 100 < st.critRate;
        let dmg = 21500 + st.em * 24;
        if (isCrit) dmg = Math.round(dmg * (1 + st.critDmg / 100));
        this.damageEnemy(en, dmg, 'dendro', isCrit, false, { skipCoordinated: true });
      }
    }
    this.sendNahidaAction('snapshot', { targetX: ax, targetY: ay });
  }

  setNahidaPose(state, duration) {
    this.player.nahidaPose = { state, start: this.tick, duration, direction: this.player.facingDir };
  }

  sendNahidaAction(action, extra) {
    const p = this.player;
    this.callbacks.onCoopAction?.(action, {
      x: p.x, y: p.y, facingLeft: p.facingLeft, facingDir: p.facingDir,
      charId: 'nahida', mapId: this.currentMapId, ...extra
    });
  }

  isInBossZone(boss) {
    if (!boss) return false;
    if (this.currentMapId === 'domain') return true;
    return Math.hypot(this.player.x - boss.homeX, this.player.y - boss.homeY) <= 88;
  }

  damageEnemy(en, amount, elementType, isCrit, applyBlossom = false, opts = {}) {
    if (!en || en.respawnTimer !== 0 || en.hp <= 0) return;
    const lang = this.engine.state.lang;
    if (en.kind === 'boss' && !this.isInBossZone(en)) {
      this.addFloatingText(en.x, en.y - 24, lang === 'vi' ? 'Vào vòng Boss để đánh!' : 'Enter Boss Zone!', '#ff9d2e');
      return;
    }
    const ch = opts.sourceChar || this.getActiveChar();
    const st = opts.sourceStats || this.engine.getCharacterStats(ch);
    const eyeBurstBonus = (this.player.raidenEyeTimer > 0 && opts.isBurstDmg) ? 1.25 : 1.0;
    const inShrine = this.player.nahidaShrineTimer > 0 && this.player.nahidaShrine &&
      Math.hypot(this.player.x - this.player.nahidaShrine.x, this.player.y - this.player.nahidaShrine.y) <= this.player.nahidaShrine.r;
    const shrineBonus = (inShrine && elementType !== 'phys') ? 1.2 : 1.0;
    const gojoDomainBonus = (ch.id === 'gojo' && (this.player.infiniteVoidTimer || 0) > 0) ? 1.50 : 1.0;
    const gojoSixEyesMult = (ch.id === 'gojo' && this.engine.getEquippedWeapon(ch)?.id !== 'six_eyes') ? 0.64 : 1.0; // -36% DMG without Six Eyes
    let finalDmg = Math.round(amount * (1 + st.constDmgBonus) * eyeBurstBonus * shrineBonus * gojoDomainBonus * gojoSixEyesMult);
    let reactionLabel = null;

    if (elementType === 'pyro' && en.elementAura === 'hydro') {
      finalDmg = Math.round(finalDmg * 1.5);
      reactionLabel = lang === 'vi' ? 'Bốc Hơi!' : 'Vaporize!';
    } else if (elementType === 'pyro' && en.elementAura === 'cryo') {
      finalDmg = Math.round(finalDmg * 2.0);
      reactionLabel = lang === 'vi' ? 'Tan Chảy!' : 'Melt!';
    } else if ((elementType === 'pyro' && en.elementAura === 'electro') || (elementType === 'electro' && en.elementAura === 'pyro')) {
      finalDmg = Math.round(finalDmg * 1.45);
      reactionLabel = lang === 'vi' ? 'Quá Tải!' : 'Overload!';
    } else if (elementType === 'hydro' && en.elementAura === 'electro') {
      finalDmg = Math.round(finalDmg * 1.35);
      reactionLabel = lang === 'vi' ? 'Điện Cảm!' : 'Electro-Charged!';
    } else if (elementType === 'hydro' && en.elementAura === 'pyro') {
      finalDmg = Math.round(finalDmg * 2.0);
      reactionLabel = lang === 'vi' ? 'Bốc Hơi!' : 'Vaporize!';
    } else if ((elementType === 'dendro' && en.elementAura === 'electro') || (elementType === 'electro' && en.elementAura === 'dendro')) {
      finalDmg = Math.round(finalDmg * 1.55);
      reactionLabel = lang === 'vi' ? 'Tăng Cường!' : 'Spread!';
    } else if ((elementType === 'dendro' && en.elementAura === 'hydro') || (elementType === 'hydro' && en.elementAura === 'dendro')) {
      finalDmg = Math.round(finalDmg * 1.5);
      reactionLabel = lang === 'vi' ? 'Sum Suê!' : 'Bloom!';
    } else if ((elementType === 'dendro' && en.elementAura === 'pyro') || (elementType === 'pyro' && en.elementAura === 'dendro')) {
      finalDmg = Math.round(finalDmg * 1.4);
      reactionLabel = lang === 'vi' ? 'Thiêu Đốt!' : 'Burning!';
    }

    // Geovishap Weakened x1.5 DMG or Physical Shield check
    if (en.isGeovishap) {
      if (en.weakenedTimer > 0) {
        finalDmg = Math.round(finalDmg * 1.5);
        reactionLabel = reactionLabel || (lang === 'vi' ? 'SUY YẾU ×1.5!' : 'WEAKENED ×1.5!');
      } else if (en.shield > 0) {
        en.shield = Math.max(0, en.shield - finalDmg);
        const bleed = Math.round(finalDmg * 0.25);
        en.hp = Math.max(0, en.hp - bleed);
        en.hitTimer = 10;
        if (applyBlossom) en.blossomTimer = 240;
        this.addFloatingText(en.x + (Math.random() * 10 - 5), en.y - 20, `${finalDmg.toLocaleString()} (Giáp)`, '#ffe085');
        this.spawnElementalBurst(en.x, en.y - 6, 'geo', 8);
        if (en.shield <= 0) {
          en.weakenedTimer = 480; // 8 seconds Weakened!
          en.spinTimer = 0;
          this.spawnElementalBurst(en.x, en.y - 8, 'geo', 28);
          this.addFloatingText(en.x, en.y - 34, lang === 'vi' ? '✦ VỠ GIÁP! SUY YẾU (×1.5 ST) ✦' : '✦ SHIELD BROKEN! WEAKENED (×1.5 DMG) ✦', '#6ef29e');
          pixelAudio.chest();
        }
        if (en.hp > 0) return;
      }
    }

    if (en.hiddenByDay) return;
    if (en.isRealmMob && en.def) {
      finalDmg = Math.max(1, Math.round(finalDmg * (1 - en.def)));
    }
    if (en.isIllfang) {
      if (en.bossState === 'death') return;
      finalDmg = onIllfangDamaged(this, en, finalDmg);
    }

    if (en.kind === 'dummy') {
      en.hp = en.maxHp; // Training dummy has infinite HP
    } else {
      en.hp = Math.max(0, en.hp - finalDmg);
    }
    en.hitTimer = 10;
    if (applyBlossom) en.blossomTimer = 240; // 4s Blood Blossom DoT

    const color = elementType === 'phys' ? '#ffffff' : (ELEMENTS[elementType]?.color || '#ff6b4a');
    const txt = (isCrit ? '✦ ' : '') + finalDmg.toLocaleString();
    this.addFloatingText(en.x + (Math.random() * 10 - 5), en.y - 18, txt, color);
    if (reactionLabel) {
      this.addFloatingText(en.x, en.y - 28, reactionLabel, '#ffd452');
    }

    this.spawnElementalBurst(en.x, en.y - 6, elementType === 'phys' ? 'geo' : elementType, 8);

    // Raiden E: Eye of Stormy Judgment coordinated AoE Electro strike (0.9s ICD)
    if (this.player.raidenEyeTimer > 0 && this.player.raidenEyeCd === 0 && !opts.skipCoordinated && !opts.skipRaidenEye) {
      this.player.raidenEyeCd = 54;
      this.player.raidenResolve = Math.min(60, (this.player.raidenResolve || 0) + 2);
      this.effects.push({
        type: 'electro_judgment',
        x: en.x,
        y: en.y - 6,
        life: 14,
        maxLife: 14
      });
      pixelAudio.playTone(760, 0.08, 'sawtooth', 0.04, 0);
      const raidenStats = this.engine.getCharacterStats(ITEMS.raiden);
      for (const target of this.enemies) {
        if (target.respawnTimer !== 0 || target.hp <= 0) continue;
        if (Math.hypot(target.x - en.x, target.y - en.y) <= 28) {
          const coordCrit = Math.random() * 100 < raidenStats.critRate;
          let coordDmg = 13500 + Math.floor(Math.random() * 2500);
          if (coordCrit) coordDmg = Math.round(coordDmg * (1 + raidenStats.critDmg / 100));
          this.damageEnemy(target, coordDmg, 'electro', coordCrit, false, { skipCoordinated: true, sourceChar: ITEMS.raiden });
        }
      }
    }

    // Nahida E: Tri-Karma Purification on all enemies linked by Seed of Skandha!
    if ((en.skandhaTimer || 0) > 0 && this.player.nahidaTriKarmaCd === 0 && !opts.skipCoordinated) {
      const shrine = this.player.nahidaShrineTimer > 0 ? this.player.nahidaShrine : null;
      this.player.nahidaTriKarmaCd = (shrine && shrine.hasElectro) ? 90 : 150;
      const pyroMult = (shrine && shrine.hasPyro) ? 1.35 : 1.0;
      const nahidaStats = this.engine.getCharacterStats(ITEMS.nahida);
      const fanfareMult = this.getFanfareMult();
      pixelAudio.playTone(880, 0.08, 'sine', 0.04, 0);

      for (const linked of this.enemies) {
        if (linked.respawnTimer !== 0 || linked.hp <= 0 || (linked.skandhaTimer || 0) <= 0) continue;
        this.effects.push({ type: 'tri_karma_bloom', x: linked.x, y: linked.y - 8, life: 16, maxLife: 16 });
        const triCrit = Math.random() * 100 < nahidaStats.critRate;
        let triDmg = Math.round((22000 + nahidaStats.em * 35) * pyroMult * fanfareMult);
        if (triCrit) triDmg = Math.round(triDmg * (1 + nahidaStats.critDmg / 100));
        this.damageEnemy(linked, triDmg, 'dendro', triCrit, false, { skipCoordinated: true, sourceChar: ITEMS.nahida });
      }
    }

    if (en.hp <= 0) {
      if (en.kind !== 'dummy') this.dropEnemyMaterials(en);
      if (en.kind === 'dummy') {
        en.hp = en.maxHp;
        this.addFloatingText(en.x, en.y - 30, 'RESET!', '#96f2c8');
      } else if (en.isIllfang) {
        triggerIllfangDeath(this, en);
      } else if (en.kind === 'boss' && !en.isGeovishap) {
        en.respawnTimer = -1; // Wait until Boss Chest is opened, then 15s respawn!
        en.blossomTimer = 0;
        en.spinTimer = 0;
        this.spawnElementalBurst(en.x, en.y - 10, 'electro', 32);
        if (!this.chests.some(ch => ch.isBossChest && ch.bossId === en.id)) {
          this.chests.push({
            id: 'boss_chest_' + Date.now(),
            isBossChest: true,
            bossId: en.id,
            tx: (en.x / 16) - 0.5,
            ty: (en.y / 16) - 0.5,
            opened: false,
            reward: 0
          });
        }
        this.addFloatingText(en.x, en.y - 34, lang === 'vi' ? '✦ RƯƠNG TÍM BOSS XUẤT HIỆN! ✦' : '✦ MYSTIC BOSS CHEST! ✦', '#d48cff');
        pixelAudio.chest();
      } else if (this.currentMapId === 'domain') {
        en.respawnTimer = -1;
        en.blossomTimer = 0;
        en.spinTimer = 0;
        if (this.enemies.every(e => e.hp <= 0 || e.respawnTimer !== 0)) {
          if (this.domainStage === 1) {
            this.spawnDomainWave(2);
          } else if (this.domainStage === 2) {
            this.spawnDomainWave(3);
          } else if (this.domainStage === 3) {
            this.petrifiedTree = { x: 12 * 16, y: 4.5 * 16, claimed: false };
            this.spawnElementalBurst(12 * 16, 4.5 * 16, 'hydro', 34);
            this.addFloatingText(12 * 16, 3.0 * 16, lang === 'vi' ? '✦ CỔ THỤ HÓA THẠCH XUẤT HIỆN! ✦' : '✦ PETRIFIED TREE APPEARED! ✦', '#8ce8ff');
            pixelAudio.chest();
          }
        }
      } else {
        en.respawnTimer = 240; // Respawn in 4s
        if (en.reward > 0) {
          this.engine.state.primogems += en.reward;
          this.engine.save();
          if (this.callbacks.onCurrencyUpdate) this.callbacks.onCurrencyUpdate();
          this.addFloatingText(en.x, en.y - 30, `+${en.reward} Primogems!`, '#ffd452');
          pixelAudio.chest();
        }
      }
    }
  }

  dropEnemyMaterials(en) {
    let matId = 'mat_slime';
    let matAmt = 2;
    let moraAmt = 400;
    if (en.kind === 'boss' && !en.isGeovishap) {
      matId = 'mat_core';
      matAmt = 3;
      moraAmt = 5000;
    } else if (en.isGeovishap || en.sprite === 'mob_abyss_mage') {
      matId = 'mat_branch';
      matAmt = en.isGeovishap ? 4 : 2;
      moraAmt = en.isGeovishap ? 5000 : 1200;
    } else if (en.sprite === 'mob_hilichurl') {
      matId = 'mat_mask';
      matAmt = 2;
      moraAmt = 500;
    }
    this.engine.addMaterial(matId, matAmt);
    this.engine.addMaterial('mat_mora', moraAmt);
    const matInfo = MATERIALS[matId];
    const mName = this.engine.state.lang === 'vi' ? matInfo.nameVi : matInfo.nameEn;
    this.addFloatingText(en.x, en.y - 38, `+${matAmt} ${mName}`, '#b8e8ff');
  }

  damagePlayer(amount) {
    const ch = this.getActiveChar();
    if (ch.id === 'gojo' && (this.player.gojoInfinityCharges || 0) > 0) {
      this.player.gojoInfinityCharges--;
      this.effects.push({ type: 'ring', x: this.player.x, y: this.player.y - 8, r: 6, maxR: 22, color: '#78d8ff', life: 12, maxLife: 12 });
      this.addFloatingText(this.player.x, this.player.y - 24, `∞ Vô Hạ Hạn! (${this.player.gojoInfinityCharges}/3)`, '#78d8ff');
      if (this.player.gojoInfinityCharges <= 0) {
        this.player.gojoInfinityCd = 780; // 13s recharge
      }
      return;
    }
    if (ch.id === 'gojo' && (this.player.infiniteVoidTimer || 0) > 0) {
      amount = Math.max(1, Math.round(amount * 0.70)); // -30% damage taken inside Infinite Void
    }
    if (ch.id === 'sasuke' && this.sasuke.showSusanoo) {
      amount = Math.max(1, Math.round(amount * 0.75));
    }
    if (ch.id === 'frieren' && this.frieren.tryBlockHit()) return;
    amount = this.emilia.absorb(amount);
    if (amount === 0) return;
    this.player.hp = Math.max(0, this.player.hp - amount);
    this.player.shakeTimer = 6;
    this.player.hitTimer = 18;
    this.addFloatingText(this.player.x, this.player.y - 20, `-${amount.toLocaleString()}`, '#ff5252');
    if (this.player.hp <= 0) {
      this.player.hp = this.player.maxHp;
      if (ch.id === 'eren') this.eren.reset();
      if (ch.id === 'asuna') this.asuna.reset();
      if (ch.id === 'frieren') this.frieren.reset();
      if (ch.id === 'kaguya') this.kaguya.reset();
      if (ch.id === 'aatrox') this.aatrox.reset();
      if (ch.id === 'kirito') this.kirito.reset();
      if (hasTravelerModel(ch.sprite)) this.traveler.reset();
      if (ch.id === 'naruto') this.naruto.clearActions();
      if (ch.id === 'broly') this.broly.clearActions();
      if (ch.id === 'sukuna') this.sukuna.clearActions();
      if (ch.id === 'sasuke') this.sasuke.clearActions();
      if (ch.id === 'emilia') this.emilia.clearActions();
      if (ch.id === 'gojo') this.gojo.clearPose();
      if (ch.id === 'kakashi') this.kakashi.clearActions();
      const lang = this.engine.state.lang;
      this.addFloatingText(this.player.x, this.player.y - 32, lang === 'vi' ? 'Paimon Hồi Sinh!' : 'Paimon Revive!', '#6ef29e');
    }
  }

  getActiveBoss() {
    const boss = this.enemies.find(e => e.kind === 'boss' && e.respawnTimer === 0);
    if (!boss) return null;
    return this.isInBossZone(boss) ? boss : null;
  }

  spawnElementalBurst(x, y, elementId, count = 16) {
    const col = (ELEMENTS[elementId] || ELEMENTS.anemo).color;
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + Math.random() * 0.3;
      const spd = 0.6 + Math.random() * 1.5;
      this.particles.push({
        x, y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 0.3,
        color: i % 3 === 0 ? '#ffffff' : col,
        size: Math.random() < 0.6 ? 2 : 3,
        life: 22 + Math.floor(Math.random() * 12)
      });
    }
  }

  addFloatingText(x, y, text, color = '#ffd452') {
    this.floatingTexts.push({ x, y, text, color, life: 48 });
  }

  getNearestInteractable() {
    const px = this.player.x;
    const py = this.player.y;
    let best = null;
    let bestDist = 28;

    if (this.petrifiedTree && !this.petrifiedTree.claimed) {
      const d = Math.hypot(px - this.petrifiedTree.x, py - this.petrifiedTree.y);
      if (d < 34) {
        return { type: 'tree', data: this.petrifiedTree };
      }
    }
    for (const p of this.portals) {
      const d = Math.hypot(px - p.x, py - p.y);
      if (d < 22) {
        return { type: 'portal', data: p };
      }
    }
    for (const c of this.chests) {
      if (c.opened) continue;
      const d = Math.hypot(px - (c.tx + 0.5) * 16, py - (c.ty + 0.5) * 16);
      if (d < bestDist) {
        bestDist = d;
        best = { type: 'chest', data: c };
      }
    }
    for (const n of this.npcs) {
      const d = Math.hypot(px - (n.tx + 0.5) * 16, py - (n.ty + 0.5) * 16);
      if (d < bestDist + 4) {
        bestDist = d;
        best = { type: 'npc', data: n };
      }
    }
    if (!best && this.wishShrine) {
      const d = Math.hypot(px - (this.wishShrine.tx + 0.5) * 16, py - (this.wishShrine.ty + 0.5) * 16);
      if (d < 34) {
        best = { type: 'npc', data: this.wishShrine };
      }
    }
    return best;
  }

  teleportThroughPortal(portal) {
    const lang = this.engine.state.lang;
    if (this.bossArenaLocked) {
      if (this.callbacks.onNotice) {
        this.callbacks.onNotice(lang === 'vi' ? 'Không thể dịch chuyển khi đấu trường Boss đang bị phong ấn!' : 'Cannot teleport while the Boss Arena is sealed!');
      }
      return;
    }
    // Unlockable Waypoint inside the current realm
    if (portal.kind === 'waypoint' || (!portal.kind && portal.targetMap === this.currentMapId)) {
      if (this.realmMap && !this.realmMap.isWaypointUnlocked(portal.id)) {
        this.realmMap.unlockWaypoint(portal);
        return;
      }
      if (portal.kind === 'waypoint' && this.realmMap) {
        this.realmMap.open('realm');
        return;
      }
    }
    pixelAudio.playTone(523.25, 0.12, 'triangle', 0.06, 0);
    pixelAudio.playTone(783.99, 0.14, 'triangle', 0.06, 0.06);
    pixelAudio.playTone(1046.5, 0.18, 'square', 0.05, 0.12);
    if (portal.targetMap === this.currentMapId) {
      // Fast-travel within current realm without resetting chests/enemies!
      this.kakashi.clearActions();
      this.naruto.clearActions();
      this.broly.clearActions();
      this.sukuna.clearActions();
      this.sasuke.clearActions();
      this.emilia.clearActions();
      this.gojo.clearActions();
      this.cancelNahidaAim();
      this.player.nahidaPose = null;
      this.player.x = portal.targetX;
      this.player.y = portal.targetY;
      this.player.targetX = null;
      this.player.targetY = null;
      this.paimon.x = this.player.x - 15;
      this.paimon.y = this.player.y - 8;
      this.portalCooldown = 45;
      this.spawnElementalBurst(this.player.x, this.player.y - 8, 'anemo', 18);
      if (this.callbacks.onNotice) {
        this.callbacks.onNotice(lang === 'vi' ? 'Đã dịch chuyển nhanh trong lãnh thổ!' : 'Fast-traveled within realm!');
      }
      return;
    }
    const doSwitch = () => {
      this.loadMap(portal.targetMap, portal.targetX, portal.targetY);
      const def = MAP_DEFINITIONS[this.currentMapId];
      if (this.callbacks.onNotice) {
        this.callbacks.onNotice(lang === 'vi' ? `Đã tiến vào ${def.nameVi}!` : `Entered ${def.nameEn}!`);
      }
    };
    if (portal.kind === 'realm_portal' && this.realmMap) {
      this.realmMap.playTransition(doSwitch);
    } else {
      doSwitch();
    }
  }

  interact() {
    const target = this.getNearestInteractable();
    if (!target) return;
    const lang = this.engine.state.lang;

    if (target.type === 'tree') {
      const t = target.data;
      if (t.claimed) return;
      t.claimed = true;
      if (this.callbacks.onPetrifiedTreeClaim) {
        this.callbacks.onPetrifiedTreeClaim(() => {
          this.spawnDomainWave(1); // Ready for next run if player stays or wants to re-farm!
        });
      }
      return;
    }

    if (target.type === 'portal') {
      this.teleportThroughPortal(target.data);
      return;
    }

    if (target.type === 'chest') {
      const c = target.data;
      if (c.isBossChest) {
        this.chests = this.chests.filter(ch => !(ch.isBossChest && ch.bossId === c.bossId));
        const boss = this.enemies.find(e => e.id === c.bossId);
        if (this.callbacks.onBossChestOpen) {
          this.callbacks.onBossChestOpen(() => {
            if (boss) {
              boss.respawnTimer = 900; // Boss respawns 15 seconds after opening chest!
              if (this.callbacks.onNotice) {
                const bName = boss.isIllfang
                  ? (lang === 'vi' ? 'Lãnh Chúa Kobold Illfang' : 'Illfang the Kobold Lord')
                  : (lang === 'vi' ? 'Thủ Vệ Di Tích' : 'Ruin Guard');
                this.callbacks.onNotice(lang === 'vi'
                  ? `${bName} sẽ hồi sinh sau 15 giây!`
                  : `${bName} will respawn in 15 seconds!`);
              }
            }
          });
        }
        return;
      }
      c.opened = true;
      if (c.tier === 'silver') {
        c.respawnTimer = 1560; // Silver Exquisite Chest respawns after 26 seconds!
        if (this.callbacks.onSilverChestOpen) this.callbacks.onSilverChestOpen(c);
      } else {
        c.respawnTimer = 600; // Wood Common Chest respawns after 10 seconds!
        if (this.callbacks.onRegularChestOpen) this.callbacks.onRegularChestOpen(c);
      }
    } else if (target.type === 'npc') {
      const npc = target.data;
      if (npc.id === 'katheryne') {
        if (!this.commissionClaimed) {
          this.commissionClaimed = true;
          this.engine.state.primogems += 320;
          this.engine.save();
          pixelAudio.chest();
          this.spawnElementalBurst((npc.tx + 0.5) * 16, npc.ty * 16, 'anemo', 18);
          this.addFloatingText((npc.tx + 0.5) * 16, npc.ty * 16 - 8, '+320 Primogems!', '#5cf2b8');
          if (this.callbacks.onCurrencyUpdate) this.callbacks.onCurrencyUpdate();
          if (this.callbacks.onNotice) {
            this.callbacks.onNotice(lang === 'vi'
              ? 'Katheryne: "Hướng tới những vì sao và vực sâu! Quà Ủy Thác +320 Nguyên Thạch!"'
              : 'Katheryne: "Ad astra abyssosque! Daily Commission +320 Primogems!"');
          }
        } else {
          const townChests = this.chests.filter(c => c.ty < MONDSTADT_VALLEY_ROW);
          const allOpened = townChests.every(c => c.opened);
          if (allOpened) {
            townChests.forEach(c => { c.opened = false; });
            pixelAudio.click();
            if (this.callbacks.onNotice) {
              this.callbacks.onNotice(lang === 'vi'
                ? 'Katheryne: "Ta đã làm mới rương ở thành và Bờ Nam cho bạn rồi đấy!"'
                : 'Katheryne: "I respawned the chests in the city and on the South Shore!"');
            }
          } else {
            pixelAudio.click();
            if (this.callbacks.onNotice) {
              this.callbacks.onNotice(lang === 'vi'
                ? `Katheryne: "Hãy mở đủ ${townChests.length} rương ở thành và Bờ Nam rồi quay lại gặp ta nhé!"`
                : `Katheryne: "Open all ${townChests.length} chests in the city and on the South Shore, then check back with me!"`);
            }
          }
        }
      } else if (npc.id === 'paimon') {
        // Statue of the Seven blessing: Heal full HP + Open Wish!
        this.player.hp = this.player.maxHp;
        Object.keys(this.partyHp).forEach(k => { delete this.partyHp[k]; });
        this.spawnElementalBurst(this.player.x, this.player.y - 8, 'anemo', 20);
        this.addFloatingText(this.player.x, this.player.y - 22, lang === 'vi' ? 'Tượng Thất Thiên: Hồi 100% HP!' : 'Statue Blessing: Full HP!', '#6ef29e');
        pixelAudio.chest();
        if (this.callbacks.onPartyUpdate) this.callbacks.onPartyUpdate();
        if (this.callbacks.onOpenWish) this.callbacks.onOpenWish();
      } else if (npc.id === 'jean') {
        pixelAudio.click();
        if (this.callbacks.onNotice) {
          this.callbacks.onNotice(lang === 'vi'
            ? 'Jean: "Chào mừng đến Mondstadt — Thành Phố Của Tự Do! Chúc bạn bình an."'
            : 'Jean: "Welcome to Mondstadt — City of Freedom! May the wind guide you."');
        }
      } else if (npc.id === 'venti') {
        pixelAudio.playTone(659.25, 0.14, 'triangle', 0.06, 0);
        pixelAudio.playTone(783.99, 0.14, 'triangle', 0.06, 0.08);
        if (this.callbacks.onNotice) {
          this.callbacks.onNotice(lang === 'vi'
            ? 'Venti: "Ehe~ Muốn nghe một khúc ca về ngọn gió tự do không?"'
            : 'Venti: "Ehe~ Care to hear a ballad of the winds?"');
        }
      } else if (npc.id === 'timmie') {
        pixelAudio.click();
        if (this.callbacks.onNotice) {
          this.callbacks.onNotice(lang === 'vi'
            ? 'Timmie: "Đừng dọa đàn chim bồ câu trên cầu Hồ Cider của tớ đấy nhé!"'
            : 'Timmie: "Hey! Don\'t scare away my pigeons on the bridge!"');
        }
      } else if (npc.dialogueVi || npc.dialogueEn) {
        const speaker = lang === 'vi' ? npc.nameVi : npc.nameEn;
        const roleTxt = npc.role === 'guard' ? (lang === 'vi' ? 'Lính Gác' : 'Guard')
          : npc.role === 'merchant' ? (lang === 'vi' ? 'Thương Nhân' : 'Merchant')
          : npc.role === 'quest' ? (lang === 'vi' ? 'Nhiệm Vụ Chính' : 'Main Quest')
          : (lang === 'vi' ? 'Cư Dân' : 'Citizen');
        const qId = this.currentMapId === 'frostvale' ? 'q_frostvale' : this.currentMapId === 'ashenveil' ? 'q_ashenveil' : 'q_aetheria';
        const isQuestNpc = npc.role === 'quest' && this.dialogue && !this.dialogue.completedQuests.has(qId);
        this.dialogue?.open({
          speaker,
          role: roleTxt,
          text: lang === 'vi' ? npc.dialogueVi : npc.dialogueEn,
          actionLabel: isQuestNpc ? (lang === 'vi' ? 'Nhận / Kiểm Tra Nhiệm Vụ' : 'Track Quest') : null,
          onAction: isQuestNpc ? () => {
            this.dialogue.activeQuests.add(qId);
            this.atmosphere?.saveWorldState();
            const q = REALM_QUESTS[qId];
            this.callbacks.onNotice?.(lang === 'vi' ? `Nhiệm vụ: ${q.descVi}` : `Quest: ${q.descEn}`);
          } : null
        });
      } else if (npc.id === 'valley_bennett') {
        pixelAudio.click();
        this.callbacks.onNotice?.(lang === 'vi'
          ? 'Bennett: "Qua cầu gỗ về phía đông là di tích. Nếu thích ngắm suối, rẽ xuống đài đá phía tây nam nhé!"'
          : 'Bennett: "Cross the timber bridge east to the ruins. Head southwest to the stone lookout for a view of the stream!"');
      }
    }
  }

  update() {
    this.tick++;
    this.kakashi.update();
    this.naruto.update();
    this.broly.update();
    this.sukuna.update();
    this.sasuke.update();
    this.emilia.update();
    this.gojo.update();
    this.traveler.update();
    this.eren.update();
    this.asuna.update();
    this.frieren.update();
    this.kaguya.update();
    this.aatrox.update();
    this.kirito.update();
    if (this.attackRangeTimer > 0) this.attackRangeTimer--;
    if (this.skillFlash && this.skillFlash.timer > 0) {
      this.skillFlash.timer--;
      if (this.skillFlash.timer <= 0) this.skillFlash = null;
    }

    // Movement (WASD only)
    let dx = this.dpadDir.dx;
    let dy = this.dpadDir.dy;
    if (!this.isTypingInInput()) {
      if (this.keys['KeyW']) dy -= 1;
      if (this.keys['KeyS']) dy += 1;
      if (this.keys['KeyA']) dx -= 1;
      if (this.keys['KeyD']) dx += 1;
    }

    const activeChForMove = this.getActiveChar();
    if ((activeChForMove.id === 'sasuke' && this.sasuke.locksMovement) ||
      (activeChForMove.id === 'naruto' && this.naruto.locksMovement) ||
      (activeChForMove.id === 'broly' && this.broly.locksMovement) ||
      (activeChForMove.id === 'gojo' && this.gojo.locksMovement) ||
      (activeChForMove.id === 'kakashi' && this.kakashi.locksMovement) ||
      (activeChForMove.id === 'eren' && this.eren.locksMovement) ||
      (activeChForMove.id === 'asuna' && this.asuna.locksMovement) ||
      (activeChForMove.id === 'frieren' && this.frieren.locksMovement) ||
      (activeChForMove.id === 'kaguya' && this.kaguya.locksMovement) ||
      (activeChForMove.id === 'aatrox' && this.aatrox.locksMovement) ||
      (activeChForMove.id === 'kirito' && this.kirito.locksMovement) ||
      this.traveler.locksMovement) {
      dx = 0;
      dy = 0;
      this.player.targetX = null;
      this.player.targetY = null;
    }
    if (dx !== 0 || dy !== 0) {
      this.player.targetX = null;
      this.player.targetY = null;
    } else if (this.player.targetX !== null && this.player.targetY !== null) {
      const tdx = this.player.targetX - this.player.x;
      const tdy = this.player.targetY - this.player.y;
      const dist = Math.hypot(tdx, tdy);
      if (dist < 3) {
        this.player.targetX = null;
        this.player.targetY = null;
      } else {
        dx = tdx / dist;
        dy = tdy / dist;
      }
    }

    const moveStartX = this.player.x;
    const moveStartY = this.player.y;
    const mag = Math.hypot(dx, dy);
    if (mag > 0.01) {
      dx /= mag;
      dy /= mag;
      const wantsRun = !!(this.keys['ShiftLeft'] || this.keys['ShiftRight']) && this.player.stamina > 2;
      this.player.isRunning = wantsRun;
      const abilitySpeed = activeChForMove.id === 'gojo' && this.player.infiniteVoidTimer > 0 ? 1.10
        : activeChForMove.id === 'naruto' && this.naruto.showSage ? 1.12 : 1;
      const moveSpd = (wantsRun ? this.player.speed * 1.52 : this.player.speed) * abilitySpeed;
      if (wantsRun) {
        this.player.stamina = Math.max(0, this.player.stamina - 0.25);
        this.player.staminaRegenDelay = 24;
      }
      const nx = this.player.x + dx * moveSpd;
      const ny = this.player.y + dy * moveSpd;
      if (this.canStandAt(nx, this.player.y)) this.player.x = nx;
      if (this.canStandAt(this.player.x, ny)) this.player.y = ny;

      // Domain caster cannot exit their own Domain Expansion
      if (this.player.infiniteVoidTimer > 0 && this.player.infiniteVoidDomain) {
        const dom = this.player.infiniteVoidDomain;
        const dp = Math.hypot(this.player.x - dom.x, this.player.y - dom.y);
        if (dp > dom.r - 6) {
          const ang = Math.atan2(this.player.y - dom.y, this.player.x - dom.x);
          this.player.x = dom.x + Math.cos(ang) * (dom.r - 6);
          this.player.y = dom.y + Math.sin(ang) * (dom.r - 6);
        }
      }

      this.player.moveAxis = { x: dx, y: dy };
      if (dx < -0.1) this.player.facingLeft = true;
      else if (dx > 0.1) this.player.facingLeft = false;
      if (Math.abs(dx) > Math.abs(dy)) {
        this.player.facingDir = dx < 0 ? 'left' : 'right';
      } else if (dy < -0.1) {
        this.player.facingDir = 'up';
      } else if (dy > 0.1) {
        this.player.facingDir = 'down';
      }

      this.player.moving = true;
      this.player.walkTimer++;

      const dustStep = wantsRun ? 5 : 11;
      if (this.player.walkTimer % dustStep === 0) {
        this.particles.push({
          x: this.player.x + (Math.random() * 4 - 2),
          y: this.player.y,
          vx: -dx * (wantsRun ? 0.55 : 0.25),
          vy: -0.22,
          color: this.player.eTimer > 0 ? '#ff6b4a' : (wantsRun ? '#eef2e6' : '#d8d2b8'),
          size: wantsRun ? 2.5 : 1.8,
          life: wantsRun ? 14 : 11
        });
      }
    } else {
      this.player.moving = false;
      this.player.moveAxis = null;
      this.player.isRunning = false;
      this.player.walkTimer = 0;
    }
    if (activeChForMove.id === 'eren' && this.eren.showTitan && !this.eren.transforming) {
      const distance = Math.hypot(this.player.x - moveStartX, this.player.y - moveStartY);
      this.eren.gait = advanceErenTitanGait(this.eren.gait, distance);
    }

    if (this.isTouchControl()) {
      this.updateTouchAutoAim();
    }

    // Combat timers & Stamina regeneration
    if (this.player.attackTimer > 0) this.player.attackTimer--;
    if (this.player.staminaRegenDelay > 0) {
      this.player.staminaRegenDelay--;
    } else if (this.player.stamina < this.player.maxStamina) {
      this.player.stamina = Math.min(this.player.maxStamina, this.player.stamina + 0.9);
    }
    if (this.player.eTimer > 0) {
      this.player.eTimer--;
      if (this.tick % 8 === 0) {
        const ch = this.getActiveChar();
        const col = (ELEMENTS[ch.element] || ELEMENTS.pyro).color;
        this.particles.push({
          x: this.player.x + (Math.random() * 14 - 7),
          y: this.player.y - 4 - Math.random() * 12,
          vx: (Math.random() - 0.5) * 0.3,
          vy: -0.45,
          color: col,
          size: 2,
          life: 16
        });
      }
    }
    if (this.player.blackFlashDimTimer > 0) this.player.blackFlashDimTimer--;
    if ((this.player.gojoBlackFlashCd || 0) > 0) {
      this.player.gojoBlackFlashCd--;
      if (this.player.gojoBlackFlashCd === 0) {
        const ch = this.getActiveChar();
        const wpn = this.engine.getEquippedWeapon(ch);
        this.player.gojoBlackFlashCharges = (ch.id === 'gojo' && wpn?.id === 'six_eyes') ? 5 : 3;
        if (ch.id === 'gojo') {
          this.addFloatingText(this.player.x, this.player.y - 26, `⚡ Hắc Thiểm Sẵn Sàng (${this.player.gojoBlackFlashCharges}/${this.player.gojoBlackFlashCharges})!`, '#ff5c77');
        }
      }
    }
    if (this.player.shakeTimer > 0) this.player.shakeTimer--;

    // Raiden Shogun Timers (Eye of Stormy Judgment + Musou Isshin + Dimension Flash)
    if (this.player.raidenEyeTimer > 0) this.player.raidenEyeTimer--;
    if (this.player.raidenEyeCd > 0) this.player.raidenEyeCd--;
    if (this.player.musouCutFlash > 0) this.player.musouCutFlash--;
    if (this.player.hutaoDashHideTimer > 0) this.player.hutaoDashHideTimer--;
    if (this.player.nahidaTriKarmaCd > 0) this.player.nahidaTriKarmaCd--;
    if (this.player.nahidaShrineTimer > 0) {
      this.player.nahidaShrineTimer--;
      if (this.player.nahidaShrineTimer === 0) this.player.nahidaShrine = null;
    }
    if ((this.player.gojoEWindowTimer || 0) > 0) {
      this.player.gojoEWindowTimer--;
      if (this.player.gojoEWindowTimer === 0) this.player.gojoEStage = 0;
    }
    if ((this.player.gojoInfinityCd || 0) > 0) {
      this.player.gojoInfinityCd--;
      if (this.player.gojoInfinityCd === 0) {
        this.player.gojoInfinityCharges = 3;
        if (this.getActiveChar().id === 'gojo') {
          this.addFloatingText(this.player.x, this.player.y - 26, '∞ Vô Hạ Hạn Sẵn Sàng (3/3)!', '#8ce8ff');
        }
      }
    }
    if ((this.player.infiniteVoidTimer || 0) > 0) {
      this.player.infiniteVoidTimer--;
      if (this.player.infiniteVoidTimer === 0) {
        this.player.infiniteVoidDomain = null;
        for (const en of this.enemies) en._trappedInVoid = false;
      }
    }
    if ((this.player.hitTimer || 0) > 0) this.player.hitTimer--;
    if (this.player.nahidaHoldE) {
      this.player.nahidaHoldFrames++;
      this.updateNahidaAim();
    }
    if (this.player.musouTimer > 0) {
      this.player.musouTimer--;
      if (this.tick % 5 === 0) {
        this.particles.push({
          x: this.player.x + (Math.random() * 20 - 10),
          y: this.player.y - 4 - Math.random() * 14,
          vx: (Math.random() - 0.5) * 0.4,
          vy: -0.5,
          color: Math.random() < 0.5 ? '#c880ff' : '#ffffff',
          size: 2,
          life: 14
        });
      }
    }

    // Furina Q Fanfare ambient gold-blue sparkles & bubbles
    if (this.player.fanfareTimer > 0) {
      this.player.fanfareTimer--;
      if (this.tick % 5 === 0) {
        this.particles.push({
          x: this.player.x + (Math.random() * 34 - 17),
          y: this.player.y - 2,
          vx: (Math.random() - 0.5) * 0.3,
          vy: -0.65,
          color: Math.random() < 0.5 ? '#7ce0ff' : '#ffd452',
          size: 2,
          life: 24
        });
      }
      if (this.player.fanfareTimer === 0) {
        this.player.fanfareStacks = 0;
      }
    }

    // Furina Pneuma: Singer of Many Waters healing pet!
    if (this.player.singerTimer > 0) {
      this.player.singerTimer--;
      if (this.tick % 60 === 0) {
        const healAmt = Math.max(2500, Math.round(this.player.maxHp * 0.08));
        const actual = Math.min(this.player.maxHp - this.player.hp, healAmt);
        if (actual > 0) {
          this.player.hp += actual;
          this.addFloatingText(this.player.x, this.player.y - 22, `+${actual.toLocaleString()} HP`, '#6ef29e');
          if (this.player.fanfareTimer > 0) {
            this.player.fanfareStacks = Math.min(300, this.player.fanfareStacks + 25);
          }
        }
        this.spawnElementalBurst(this.player.x, this.player.y - 8, 'hydro', 8);
        pixelAudio.playTone(784, 0.07, 'sine', 0.03, 0);
      }
    }

    // Furina E Salon Solitaire pets auto-attacking nearby enemies!
    if (this.player.salonTimer > 0) {
      this.player.salonTimer--;
      if (this.tick % 45 === 0) {
        let nearest = null;
        let bestD = 90;
        for (const en of this.enemies) {
          if (en.respawnTimer !== 0 || en.hp <= 0) continue;
          const d = Math.hypot(en.x - this.player.x, en.y - this.player.y);
          if (d < bestD && this.hasClearLine(this.player.x, this.player.y, en.x, en.y)) {
            bestD = d;
            nearest = en;
          }
        }
        if (nearest) {
          const petIdx = Math.floor(this.tick / 45) % 3;
          const guest = this.getFurinaGuestPosition(this.player.x, this.player.y, petIdx);
          this.effects.push({
            type: 'hydro_bolt',
            x: guest.x,
            y: guest.y,
            tx: nearest.x,
            ty: nearest.y - 6,
            petIdx,
            life: 10,
            maxLife: 10
          });
          const fanfareMult = this.getFanfareMult();
          const basePetDmg = [12500, 15500, 21000][petIdx];
          const isCrit = Math.random() < 0.6;
          let dmg = Math.round(basePetDmg * fanfareMult);
          if (isCrit) dmg = Math.round(dmg * 1.7);
          this.damageEnemy(nearest, dmg, 'hydro', isCrit, false, { sourceChar: ITEMS.furina });
          pixelAudio.playTone(680 + petIdx * 90, 0.07, 'triangle', 0.04, 0);
        }
      }
    }

    // Regular chests 6s respawn countdown
    for (const c of this.chests) {
      if (c.opened && !c.isBossChest && c.respawnTimer > 0) {
        c.respawnTimer--;
        if (c.respawnTimer === 0) {
          c.opened = false;
          this.spawnElementalBurst((c.tx + 0.5) * 16, (c.ty + 0.5) * 16, 'geo', 10);
        }
      }
    }

    // Enemies update (Blood Blossom DoT & Respawn)
    for (const en of this.enemies) {
      if (en.respawnTimer < 0) continue; // Waiting for boss chest to be opened
      if (en.respawnTimer > 0) {
        en.respawnTimer--;
        if (en.respawnTimer === 0) {
          if (en.isIllfang) {
            resetIllfangForRespawn(en);
          } else {
            en.hp = en.maxHp;
            en.x = en.homeX;
            en.y = en.homeY;
            this.spawnElementalBurst(en.x, en.y - 6, en.elementAura || 'anemo', 12);
            if (en.kind === 'boss') {
              this.addFloatingText(en.x, en.y - 26, this.engine.state.lang === 'vi' ? 'THỦ VỆ DI TÍCH TÁI SINH!' : 'RUIN GUARD RESPAWNED!', '#ff9d2e');
            }
          }
        }
        continue;
      }
      if (en.hitTimer > 0) en.hitTimer--;
      if ((en.skandhaTimer || 0) > 0) en.skandhaTimer--;
      if (en.blossomTimer > 0) {
        en.blossomTimer--;
        if (en.blossomTimer % 90 === 0) {
          this.damageEnemy(en, 8400, 'pyro', false, false, { sourceChar: ITEMS.hutao });
        }
      }
      if ((en.freezeTimer || 0) > 0) {
        en.freezeTimer--;
        continue;
      }
      if (this.tick < en.narutoStunUntil) continue;

      // Adventure Zone Mob Roaming, Unique Realm Monsters, Domain Elite AI & Boss AI!
      if (en.isRealmMob) {
        updateRealmMobAI(this, en, !!(this.dayNight?.getState().isNight || this.dayNight?.getState().isDusk));
      } else if (en.kind === 'mob' || (en.kind === 'slime' && (en.id.startsWith('adv_') || en.id.startsWith('d1_')))) {
        en.aiTimer = (en.aiTimer || 0) + 1;
        en.x = en.homeX + Math.sin(en.aiTimer * 0.025) * 14;
        en.y = en.homeY + Math.cos(en.aiTimer * 0.02) * 8;
        if (en.isElite) {
          const d = Math.hypot(this.player.x - en.x, this.player.y - en.y);
          if (d < 95 && en.aiTimer % 120 === 0) {
            this.effects.push({ type: 'ruin_missile', x: en.x, y: en.y - 10, tx: this.player.x, ty: this.player.y - 6, life: 20, maxLife: 20 });
          }
        }
      } else if (en.kind === 'boss') {
        if (en.isIllfang) {
          updateIllfangBoss(this, en);
          continue;
        }
        if (en.isGeovishap && en.weakenedTimer > 0) {
          en.weakenedTimer--;
          if (en.weakenedTimer === 0) {
            en.shield = Math.round(en.maxShield * 0.5);
            this.addFloatingText(en.x, en.y - 28, this.engine.state.lang === 'vi' ? 'Hồi Giáp Vật Lý!' : 'Shield Restored!', '#ffe085');
          }
          continue; // Staggered / Weakened: Geovishap cannot attack!
        }
        const inZone = this.isInBossZone(en);
        const dist = Math.hypot(this.player.x - en.x, this.player.y - en.y);
        if (inZone) {
          en.outOfZoneTimer = 0;
          en.aiTimer = (en.aiTimer || 0) + 1;
          en.facingLeft = this.player.x < en.x;

          // Boss chases player while respecting walls (and staying inside Overworld Boss Zone)
          if (dist > 22) {
            const bossSpeed = en.isGeovishap ? 0.65 : 0.48;
            const nx = en.x + ((this.player.x - en.x) / dist) * bossSpeed;
            const ny = en.y + ((this.player.y - en.y) / dist) * bossSpeed;
            const withinArena = en.isGeovishap || this.currentMapId === 'domain' || Math.hypot(nx - en.homeX, ny - en.homeY) <= 78;
            if (withinArena && this.canStandAt(nx, en.y)) en.x = nx;
            const withinArenaY = en.isGeovishap || this.currentMapId === 'domain' || Math.hypot(en.x - en.homeX, ny - en.homeY) <= 78;
            if (withinArenaY && this.canStandAt(en.x, ny)) en.y = ny;
          }
          if (en.spinTimer > 0) {
            en.spinTimer--;
            if (en.spinTimer % 12 === 0) {
              this.effects.push({ type: 'ring', x: en.x, y: en.y - 8, r: 6, maxR: 38, color: '#ff9d2e', life: 12, maxLife: 12 });
              if (dist < 38) this.damagePlayer(1800);
              this.naruto.damageClonesNear(en.x, en.y, 38, 1800);
            }
          } else if (en.aiTimer % 160 === 0) {
            if (dist < 42) {
              en.spinTimer = 42;
              this.addFloatingText(en.x, en.y - 34, this.engine.state.lang === 'vi' ? 'XOAY CÁNH TAY!' : 'WHIRLWIND!', '#ff9d2e');
            } else {
              // Fire 2 Ruin Guard Missiles!
              for (let m = 0; m < 2; m++) {
                this.effects.push({
                  type: 'ruin_missile',
                  x: en.x + (m === 0 ? -8 : 8),
                  y: en.y - 18,
                  tx: this.player.x + (Math.random() * 14 - 7),
                  ty: this.player.y - 6,
                  life: 24,
                  maxLife: 24
                });
              }
              pixelAudio.playTone(220, 0.14, 'sawtooth', 0.05, 0);
            }
          }
        } else {
          // Outside Boss Zone: return toward home & after 10s (600 frames), regen 10% maxHp every 1s (60 frames)
          en.spinTimer = 0;
          const homeDist = Math.hypot(en.homeX - en.x, en.homeY - en.y);
          if (homeDist > 2) {
            en.facingLeft = en.homeX < en.x;
            const rx = en.x + ((en.homeX - en.x) / homeDist) * 0.55;
            const ry = en.y + ((en.homeY - en.y) / homeDist) * 0.55;
            if (this.canStandAt(rx, en.y)) en.x = rx;
            if (this.canStandAt(en.x, ry)) en.y = ry;
          }
          if (en.hp < en.maxHp) {
            en.outOfZoneTimer = (en.outOfZoneTimer || 0) + 1;
            if (en.outOfZoneTimer > 600 && en.outOfZoneTimer % 60 === 0) {
              const healAmt = Math.round(en.maxHp * 0.10);
              en.hp = Math.min(en.maxHp, en.hp + healAmt);
              this.addFloatingText(en.x, en.y - 26, `+${healAmt.toLocaleString()} HP`, '#6ef29e');
            }
          } else {
            en.outOfZoneTimer = 0;
          }
        }
      }
      // Keep enemies trapped inside Gojo's Infinite Void Domain (cannot escape!)
      if (this.player.infiniteVoidTimer > 0 && this.player.infiniteVoidDomain) {
        const dom = this.player.infiniteVoidDomain;
        const dVoid = Math.hypot(en.x - dom.x, en.y - dom.y);
        if (en._trappedInVoid || dVoid <= dom.r) {
          en._trappedInVoid = true;
          if (dVoid > dom.r - 6) {
            const ang = Math.atan2(en.y - dom.y, en.x - dom.x);
            en.x = dom.x + Math.cos(ang) * (dom.r - 6);
            en.y = dom.y + Math.sin(ang) * (dom.r - 6);
          }
        }
      }
    }

    // Update 10-min Day/Night Cycle, Living Scheduled NPCs, Weather, Wildlife, Fog of War & Boss Arena Lock (once per frame!)
    this.dayNight?.update();
    this.atmosphere?.update(this.tick);
    const dayState = this.dayNight?.getState();
    updateLivingNpcs(this, dayState);
    if (this.tick % 15 === 0) {
      this.realmMap?.revealAround(this.currentMapId, this.player.x, this.player.y);
    }
    if (this.currentMapId !== 'domain') {
      const activeBoss = this.enemies.find(e => e.kind === 'boss' && e.respawnTimer === 0 && e.hp > 0 && e.bossState !== 'death');
      if (activeBoss && this.isInBossZone(activeBoss)) {
        if (!this.bossArenaLocked) {
          this.bossArenaLocked = true;
          const l = this.engine.state.lang;
          this.addFloatingText(this.player.x, this.player.y - 30, l === 'vi' ? '✦ ĐẤU TRƯỜNG BOSS ĐÃ BỊ PHONG ẤN! ✦' : '✦ BOSS ARENA SEALED! ✦', '#ff6b4a');
          pixelAudio.playTone(190, 0.2, 'sawtooth', 0.05, 0);
        }
        const bDist = Math.hypot(this.player.x - activeBoss.homeX, this.player.y - activeBoss.homeY);
        const maxR = 82;
        if (bDist > maxR) {
          this.player.x = activeBoss.homeX + ((this.player.x - activeBoss.homeX) / bDist) * maxR;
          this.player.y = activeBoss.homeY + ((this.player.y - activeBoss.homeY) / bDist) * maxR;
        }
      } else if (this.bossArenaLocked && (!activeBoss || activeBoss.hp <= 0)) {
        this.bossArenaLocked = false;
        const qId = this.currentMapId === 'frostvale' ? 'q_frostvale' : this.currentMapId === 'ashenveil' ? 'q_ashenveil' : 'q_aetheria';
        this.dialogue?.completeQuest(qId);
        const l = this.engine.state.lang;
        this.addFloatingText(this.player.x, this.player.y - 30, l === 'vi' ? '✦ PHONG ẤN ĐÃ ĐƯỢC GỠ BỎ! ✦' : '✦ ARENA UNLOCKED! ✦', '#6ef29e');
      }
    }

    // Slashes
    for (let i = this.slashes.length - 1; i >= 0; i--) {
      this.slashes[i].life--;
      if (this.slashes[i].life <= 0) this.slashes.splice(i, 1);
    }

    // Special effects
    for (let i = this.effects.length - 1; i >= 0; i--) {
      const ef = this.effects[i];
      ef.life--;
      if (ef.type === 'butterfly') {
        ef.x += ef.vx;
        ef.y += ef.vy + Math.sin(this.tick * 0.4) * 0.3;
      } else if (ef.type === 'ring') {
        const p = 1 - ef.life / ef.maxLife;
        ef.r = p * ef.maxR;
      } else if (ef.type === 'nahida_keycap') {
        ef.x += ef.vx;
        ef.y += ef.vy;
        if (this.isSolidAtPixel(ef.x, ef.y)) {
          this.spawnElementalBurst(ef.x, ef.y, ef.element, 8);
          ef.life = 0;
        } else if (!ef.visualOnly) {
          for (const en of this.enemies) {
            if (en.respawnTimer !== 0) continue;
            if (Math.hypot(en.x - ef.x, (en.y - 6) - ef.y) <= 18) {
              this.damageEnemy(en, ef.dmg, ef.element, ef.isCrit, false, { sourceChar: ef.sourceChar });
              this.effects.push({ type: 'ring', x: ef.x, y: ef.y, r: 2, maxR: 16, color: ef.color, life: 10, maxLife: 10 });
              this.spawnElementalBurst(ef.x, ef.y, ef.element, 8);
              ef.life = 0;
              break;
            }
          }
        }
      } else if (ef.type === 'charged_arrow') {
        ef.x += ef.vx;
        if (this.isSolidAtPixel(ef.x, ef.y)) {
          this.spawnElementalBurst(ef.x, ef.y, ef.element, 12);
          ef.life = 0;
        } else {
          for (const en of this.enemies) {
            if (en.respawnTimer !== 0) continue;
            if (Math.hypot(en.x - ef.x, (en.y - 6) - ef.y) <= 18) {
              this.damageEnemy(en, ef.dmg, ef.element, ef.isCrit, false);
              this.effects.push({ type: 'ring', x: ef.x, y: ef.y, r: 2, maxR: 22, color: ef.color, life: 10, maxLife: 10 });
              this.spawnElementalBurst(ef.x, ef.y, ef.element, 12);
              ef.life = 0;
              break;
            }
          }
        }
      } else if (ef.type === 'gojo_red' || ef.type === 'gojo_blue' || ef.type === 'hollow_purple') {
        this.gojo.advanceProjectile(ef);
      } else if (ef.type === 'anemo_tornado') {
        ef.x += ef.vx;
        ef.y += ef.vy;
        ef.tickCd = (ef.tickCd || 0) - 1;
        for (const en of ef.visualOnly ? [] : this.enemies) {
          if (en.respawnTimer !== 0) continue;
          const dist = Math.hypot(en.x - ef.x, en.y - ef.y);
          if (dist <= 50) {
            if (!en.isBoss && dist > 4) {
              en.x += ((ef.x - en.x) / dist) * 1.15;
              en.y += ((ef.y - en.y) / dist) * 1.15;
            }
            if (ef.tickCd <= 0) {
              const isCrit = Math.random() * 100 < (ef.critRate || 25);
              let dmg = 16500 + (ef.em || 0) * 12;
              if (isCrit) dmg = Math.round(dmg * (1 + (ef.critDmg || 100) / 100));
              this.damageEnemy(en, dmg, 'anemo', isCrit, false, { isBurstDmg: true });
            }
          }
        }
        if (ef.tickCd <= 0) ef.tickCd = 16;
        if (ef.life === 1) {
          this.effects.push({ type: 'ring', x: ef.x, y: ef.y, r: 4, maxR: 56, color: '#5cf2b8', life: 18, maxLife: 18 });
          this.spawnElementalBurst(ef.x, ef.y - 6, 'anemo', 24);
        }
      } else if (ef.type === 'illfang_crescent') {
        updateIllfangEffect(this, ef);
      } else if (ef.type === 'ruin_missile') {
        if (ef.life === 1) {
          const p = 1;
          const mx = ef.x + (ef.tx - ef.x) * p;
          const my = ef.y + (ef.ty - ef.y) * p;
          this.effects.push({ type: 'ring', x: mx, y: my, r: 2, maxR: 18, color: '#ff6b4a', life: 10, maxLife: 10 });
          this.naruto.damageClonesNear(mx, my + 6, 20, 2200);
          if (Math.hypot(this.player.x - mx, (this.player.y - 6) - my) < 20) {
            this.damagePlayer(2200);
          }
        }
      }
      if (ef.life <= 0) this.effects.splice(i, 1);
    }

    // Particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.life--;
      if (p.life <= 0) this.particles.splice(i, 1);
    }

    // Floating texts
    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const f = this.floatingTexts[i];
      f.y -= 0.25;
      f.life--;
      if (f.life <= 0) this.floatingTexts.splice(i, 1);
    }

    // Paimon companion hidden per user request

    if (this.portalCooldown > 0) {
      this.portalCooldown--;
    }

    // Interpolate Co-op remote players & emit local state
    const now = Date.now();
    for (const [rid, rp] of this.remotePlayers.entries()) {
      const stepX = (rp.tx - rp.x) * 0.25;
      const stepY = (rp.ty - rp.y) * 0.25;
      rp.x += stepX;
      rp.y += stepY;
      if (rp.erenTitan && rp.mapId === this.currentMapId) {
        const distance = Math.hypot(stepX, stepY);
        rp.erenGait = advanceErenTitanGait(rp.erenGait || { distance: 0, weight: 0 }, distance);
      }
      if (rp.chatTimer > 0) rp.chatTimer--;
      if (now - rp.lastSeen > 12000) this.remotePlayers.delete(rid);
    }
    if (this.tick % 3 === 0 && this.callbacks.onCoopState) {
      this.callbacks.onCoopState({
        x: Math.round(this.player.x * 10) / 10,
        y: Math.round(this.player.y * 10) / 10,
        facingLeft: this.player.facingLeft,
        facingDir: this.player.facingDir || 'down',
        moving: this.player.moving,
        running: this.player.isRunning,
        erenTitan: activeChForMove.id === 'eren' && this.eren.showTitan,
        narutoSage: activeChForMove.id === 'naruto' && this.naruto.showSage,
        brolySuper: activeChForMove.id === 'broly' && this.broly.showSuper,
        sasukeSusanoo: activeChForMove.id === 'sasuke' && this.sasuke.showSusanoo,
        emiliaGuard: this.emilia.guarding,
        gojoUnmasked: activeChForMove.id === 'gojo' && this.getEquippedWeapon(activeChForMove).id === 'six_eyes',
        kakashiSusanoo: activeChForMove.id === 'kakashi' && this.kakashi.showSusanoo,
        raidenEye: this.player.raidenEyeTimer > 0,
        ...(activeChForMove.id === 'hutao' ? {
          hutaoInfused: this.player.eTimer > 0,
          hutaoWeapon: this.getEquippedWeapon(activeChForMove).id
        } : {}),
        furinaPneuma: activeChForMove.id === 'furina' && this.player.furinaPneuma,
        furinaGuest: this.player.singerTimer > 0 ? 'singer' : this.player.salonTimer > 0 ? 'salon' : '',
        furinaFanfare: this.player.fanfareTimer > 0 ? this.player.fanfareStacks : 0,
        charId: this.activeCharId || 'hutao',
        mapId: this.currentMapId,
        ...(hasTravelerModel(activeChForMove.sprite) ? { weaponId: this.getEquippedWeapon(activeChForMove).id } : {}),
        ...(activeChForMove.id === 'raiden' ? {
          musou: this.player.musouTimer > 0,
          raidenResolve: this.player.raidenResolve,
          weaponId: this.getEquippedWeapon(activeChForMove).id
        } : {})
      });
    }

    if (this.callbacks.onInteractHint) {
      this.callbacks.onInteractHint(this.getNearestInteractable());
    }
    if (this.callbacks.onCombatHudUpdate) {
      this.callbacks.onCombatHudUpdate();
    }
  }

  render() {
    let ctx = this.sceneCtx;
    const S = this.renderScale;
    const output = this.ctx;
    const presentScene = () => output.drawImage(this.sceneCanvas, 0, 0, this.canvas.width, this.canvas.height);

    const { camX, camY } = this.getCamera();
    const shakeX = this.player.shakeTimer > 0 ? Math.round((Math.random() - 0.5) * 4) : 0;
    const shakeY = this.player.shakeTimer > 0 ? Math.round((Math.random() - 0.5) * 4) : 0;
    const view = {
      left: camX - shakeX,
      top: camY - shakeY,
      right: camX - shakeX + this.vw,
      bottom: camY - shakeY + this.vh
    };
    const inView = (x, y, width = 64, above = 72, below = 12) =>
      x + width >= view.left && x - width < view.right &&
      y + below >= view.top && y - above < view.bottom;

    ctx.fillStyle = '#1b2d3a';
    ctx.fillRect(0, 0, this.vw, this.vh);
    ctx.save();
    ctx.translate(-view.left, -view.top);

    if (this.scenery) {
      this.scenery.drawTerrain(ctx, view, this.tick);
    } else {
      const startCol = Math.max(0, Math.floor(view.left / 16));
      const endCol = Math.min(this.cols, Math.ceil(view.right / 16));
      const startRow = Math.max(0, Math.floor(view.top / 16));
      const endRow = Math.min(this.rows, Math.ceil(view.bottom / 16));
      for (let y = startRow; y < endRow; y++) {
        const row = this.mapGrid[y];
        for (let x = startCol; x < endCol; x++) {
          this.drawDomainTile(ctx, row[x], x * 16, y * 16, x, y);
        }
      }
    }

    // Draw Teleport Waypoints & Domain Gate
    const portalTags = [];
    for (const pt of this.portals) {
      if (!inView(pt.x, pt.y, 72, 32, 14)) continue;
      const hover = Math.round(Math.sin(this.tick * 0.1) * 2);
      const cx = Math.floor(pt.x);
      const cy = Math.floor(pt.y);

      if (pt.kind === 'domain_gate') {
        const gateSpr = getSpriteCanvas('domain_gate');
        ctx.fillStyle = 'rgba(76, 194, 255, 0.25)';
        ctx.beginPath();
        ctx.ellipse(cx, cy + 6, 16, 8, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.drawImage(gateSpr, cx - 12, cy - 16, 24, 24);
      } else if (pt.kind === 'realm_portal') {
        drawRealmPortal(ctx, pt, this.player, this.tick);
      } else {
        // Glowing Anemo/Hydro rune circle on ground
        ctx.fillStyle = 'rgba(76, 194, 255, 0.22)';
        ctx.beginPath();
        ctx.ellipse(cx, cy + 2, 12, 6, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#63d8ff';
        ctx.lineWidth = 1.2;
        ctx.stroke();

        // Stone Waypoint Pedestal
        ctx.fillStyle = '#3a4563';
        ctx.fillRect(cx - 5, cy - 1, 10, 4);
        ctx.fillStyle = '#8b99bd';
        ctx.fillRect(cx - 4, cy - 2, 8, 3);
        ctx.fillStyle = '#ffd452';
        ctx.fillRect(cx - 3, cy - 1, 6, 1);

        // Floating Glowing Cyan-White Crystal Diamond
        const dy = cy - 11 + hover;
        ctx.fillStyle = '#2b7de9';
        ctx.fillRect(cx - 3, dy - 4, 6, 8);
        ctx.fillStyle = '#7ce8ff';
        ctx.fillRect(cx - 2, dy - 6, 4, 12);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(cx - 1, dy - 3, 2, 6);

        // Orbiting golden energy mote
        const orbX = cx + Math.cos(this.tick * 0.08) * 7;
        const orbY = dy + Math.sin(this.tick * 0.08) * 3;
        ctx.fillStyle = '#ffd452';
        ctx.fillRect(Math.floor(orbX), Math.floor(orbY), 2, 2);
      }

      if (!this.scenery || Math.hypot(pt.x - this.player.x, pt.y - this.player.y) <= 32) {
        portalTags.push({
          x: (pt.x - camX) * S,
          y: (pt.y - camY - 22) * S,
          label: this.engine.state.lang === 'vi' ? pt.labelVi : pt.labelEn
        });
      }
    }

    // Draw Translucent Petrified Tree (Cổ Thụ Hóa Thạch) in Domain Stage 3 Victory
    if (this.petrifiedTree && !this.petrifiedTree.claimed && inView(this.petrifiedTree.x, this.petrifiedTree.y, 72, 42, 16)) {
      const tx = this.petrifiedTree.x;
      const ty = this.petrifiedTree.y;
      const pulse = 0.55 + Math.sin(this.tick * 0.1) * 0.25;
      ctx.fillStyle = `rgba(124, 232, 255, ${pulse * 0.35})`;
      ctx.beginPath();
      ctx.ellipse(tx, ty + 6, 18, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      const treeSpr = getSpriteCanvas('petrified_tree');
      ctx.drawImage(treeSpr, Math.floor(tx - 15), Math.floor(ty - 26), 30, 35);
      for (let s = 0; s < 5; s++) {
        const ang = this.tick * 0.06 + (Math.PI * 2 * s) / 5;
        ctx.fillStyle = s % 2 === 0 ? '#ffffff' : '#8ce8ff';
        ctx.fillRect(Math.floor(tx + Math.cos(ang) * 16), Math.floor(ty - 10 + Math.sin(ang) * 10), 2, 2);
      }
      portalTags.push({
        x: (tx - camX) * S,
        y: (ty - 32 - camY) * S,
        label: this.engine.state.lang === 'vi' ? '✦ Cổ Thụ Hóa Thạch (F) ✦' : '✦ Petrified Tree (F) ✦'
      });
    }

    // Draw Boss Arena Zone Ring (Mondstadt Ruin Guard Arena only, not in Domain)
    const boss = this.enemies.find(e => e.kind === 'boss');
    if (boss && this.currentMapId !== 'domain' && inView(boss.homeX, boss.homeY, 90, 90, 90)) {
      if (this.bossArenaLocked) {
        drawBossArenaSeal(ctx, { x: boss.homeX, y: boss.homeY, radius: 86 }, this.currentMapId, this.tick);
      }
      const inZone = this.isInBossZone(boss);
      ctx.save();
      ctx.strokeStyle = inZone ? '#ff4d2e' : 'rgba(255, 168, 52, 0.65)';
      ctx.lineWidth = inZone ? 2 : 1.5;
      ctx.setLineDash([6, 4]);
      ctx.lineDashOffset = -this.tick * 0.25;
      ctx.beginPath();
      ctx.arc(boss.homeX, boss.homeY, 88, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = inZone ? 'rgba(255, 77, 46, 0.06)' : 'rgba(255, 168, 52, 0.03)';
      ctx.fill();
      ctx.restore();
    }

    // Draw Chests (Wood Common, Silver Exquisite, Mystic Purple Boss!)
    const woodSpr = getSpriteCanvas('chest_wood');
    const silverSpr = getSpriteCanvas('chest_silver');
    const purpleSpr = getSpriteCanvas('chest_purple');
    const chestCountdowns = [];
    for (const c of this.chests) {
      const cx = c.tx * 16;
      const cy = c.ty * 16;
      if (!inView(cx + 8, cy, 18, 29, 21)) continue;
      if (c.opened) {
        ctx.fillStyle = c.tier === 'silver' ? '#4e6080' : '#5c341d';
        ctx.fillRect(cx + 2, cy + 7, 12, 7);
        ctx.fillStyle = c.tier === 'silver' ? '#243147' : '#2a1810';
        ctx.fillRect(cx + 3, cy + 5, 10, 3);
        if (!c.isBossChest && c.respawnTimer > 0) {
          chestCountdowns.push({
            x: (cx + 8 - camX) * S,
            y: (cy - 4 - camY) * S,
            sec: (c.respawnTimer / 60).toFixed(1) + 's',
            isSilver: c.tier === 'silver'
          });
        }
      } else {
        const bob = Math.round(Math.sin(this.tick * 0.08 + c.tx) * 1);
        const pulse = 0.55 + Math.sin(this.tick * 0.14 + c.tx) * 0.25;
        if (c.isBossChest) {
          // Mystic Purple Light Pillar + Amethyst Halo + Sparkles!
          ctx.fillStyle = `rgba(184, 107, 255, ${pulse * 0.34})`;
          ctx.fillRect(cx - 2, cy - 28, 20, 42);
          ctx.fillStyle = `rgba(224, 160, 255, ${pulse * 0.58})`;
          ctx.beginPath();
          ctx.ellipse(cx + 8, cy + 10, 15, 9, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#ff9ce6';
          ctx.lineWidth = 1.5;
          ctx.stroke();

          ctx.drawImage(purpleSpr, cx - 2, cy - 2 + bob, 20, 20);

          for (let s = 0; s < 4; s++) {
            const ang = this.tick * 0.09 + (Math.PI / 2) * s;
            const sx = cx + 8 + Math.cos(ang) * 12;
            const sy = cy + 6 + Math.sin(ang) * 7;
            ctx.fillStyle = s % 2 === 0 ? '#ffffff' : '#e085ff';
            ctx.fillRect(Math.floor(sx), Math.floor(sy), 2, 2);
          }
        } else if (c.tier === 'silver') {
          // Gleaming Silver-Cyan Halo on Exquisite Chest
          ctx.fillStyle = `rgba(124, 232, 255, ${pulse * 0.42})`;
          ctx.beginPath();
          ctx.ellipse(cx + 8, cy + 11, 12, 6, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#c8e8ff';
          ctx.lineWidth = 1;
          ctx.stroke();
          ctx.drawImage(silverSpr, cx, cy + bob, 16, 16);
        } else {
          // Soft warm glow on Wooden Common Chest
          ctx.fillStyle = `rgba(212, 163, 106, ${pulse * 0.25})`;
          ctx.beginPath();
          ctx.ellipse(cx + 8, cy + 11, 9, 4.5, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.drawImage(woodSpr, cx, cy + bob, 16, 16);
        }
      }
    }

    // Nahida Q: Shrine of Maya (Wide 3D Sumeru Palace Dome Sanctuary!)
    if (this.player.nahidaShrineTimer > 0 && this.player.nahidaShrine) {
      const sh = this.player.nahidaShrine;
      const pulse = 0.65 + Math.sin(this.tick * 0.08) * 0.15;
      ctx.save();

      ctx.fillStyle = 'rgba(110, 224, 72, 0.08)';
      ctx.beginPath();
      ctx.ellipse(sh.x, sh.y, sh.r, sh.r * 0.72, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#96e64a';
      ctx.lineWidth = 1.6;
      ctx.globalAlpha = pulse;
      ctx.stroke();
      ctx.strokeStyle = '#e6d892';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(sh.x, sh.y, sh.r - 7, sh.r * 0.72 - 5, 0, 0, Math.PI * 2);
      ctx.stroke();

      const apexX = sh.x;
      const apexY = sh.y - 76;
      for (let i = 0; i < 6; i++) {
        const ang = (Math.PI * 2 * i) / 6 + 0.25;
        const px = sh.x + Math.cos(ang) * sh.r;
        const py = sh.y + Math.sin(ang) * (sh.r * 0.72);
        const capY = py - 34;

        const sx = Math.round(px);
        const sy = Math.round(py);
        pixelRect(ctx, '#447748', sx - 3, sy - 31, 6, 31);
        pixelRect(ctx, '#a6e46b', sx - 1, sy - 30, 2, 28);
        pixelRect(ctx, '#dfc67c', sx - 5, sy - 2, 10, 3);
        this.drawSkandhaSeed(ctx, sx, sy - 34);

        // Curved Palace Dome Arch Rib connecting pillar to apex crown
        ctx.strokeStyle = i % 2 === 0 ? 'rgba(166, 255, 107, 0.45)' : 'rgba(255, 229, 133, 0.35)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(px, capY);
        ctx.quadraticCurveTo((px + apexX) * 0.5, apexY - 12, apexX, apexY);
        ctx.stroke();
      }

      ctx.save();
      ctx.translate(Math.round(apexX), Math.round(apexY));
      pixelShape(ctx, '#548454', [-12, -6, -6, -5, 0, -14, 6, -5, 12, -6, 9, 2, 0, 7, -9, 2]);
      pixelShape(ctx, '#dfc67c', [-9, -4, -5, -2, 0, -10, 5, -2, 9, -4, 6, 2, 0, 5, -6, 2]);
      pixelShape(ctx, '#eaffb8', [0, -8, 3, -2, 0, 4, -3, -2]);
      ctx.restore();

      // Rotating Sumeru Mandala on floor
      ctx.translate(sh.x, sh.y);
      ctx.rotate(this.tick * 0.006);
      ctx.strokeStyle = 'rgba(255, 229, 133, 0.38)';
      ctx.lineWidth = 1;
      for (let t = 0; t < 2; t++) {
        ctx.beginPath();
        for (let k = 0; k < 3; k++) {
          const ang = (Math.PI * 2 * k) / 3 + (t * Math.PI) / 3;
          const vx = Math.cos(ang) * (sh.r * 0.65);
          const vy = Math.sin(ang) * (sh.r * 0.47);
          if (k === 0) ctx.moveTo(vx, vy);
          else ctx.lineTo(vx, vy);
        }
        ctx.closePath();
        ctx.stroke();
      }
      ctx.restore();
    }

    if (this.player.nahidaHoldE && this.player.nahidaHoldFrames >= NAHIDA_AIM_DELAY) {
      const ax = Math.round(this.player.nahidaAimX);
      const ay = Math.round(this.player.nahidaAimY);
      const halfW = NAHIDA_AIM_WIDTH / 2;
      const halfH = NAHIDA_AIM_HEIGHT / 2;
      ctx.save();
      pixelRect(ctx, 'rgba(57, 107, 55, 0.25)', ax - halfW, ay - halfH, NAHIDA_AIM_WIDTH, NAHIDA_AIM_HEIGHT);
      this.drawAkashaCorners(ctx, ax, ay, halfW, halfH, '#d7ff8b');
      this.drawSkandhaSeed(ctx, ax, ay);
      for (let i = 0; i < 8; i++) {
        const color = i < this.player.nahidaAimTargets.size ? '#ffe585' : '#477645';
        pixelRect(ctx, color, ax - 19 + i * 5, ay + halfH + 4, 3, 2);
      }
      for (const en of this.enemies) {
        if (en.respawnTimer === 0 && this.player.nahidaAimTargets.has(en.id) &&
            Math.hypot(en.x - this.player.x, en.y - this.player.y) <= NAHIDA_AIM_RANGE) {
          this.drawAkashaCorners(ctx, Math.round(en.x), Math.round(en.y - 9), 10, 10, '#ffe585');
        }
      }
      ctx.restore();
    }

    // Nahida E: Seed of Skandha Karma Link Lines between marked enemies!
    const skandhaLinked = this.enemies.filter(e => e.respawnTimer === 0 && (e.skandhaTimer || 0) > 0);
    if (skandhaLinked.length > 1) {
      ctx.save();
      ctx.strokeStyle = 'rgba(150, 230, 74, 0.58)';
      ctx.lineWidth = 1.2;
      ctx.setLineDash([4, 3]);
      ctx.lineDashOffset = -this.tick * 0.25;
      for (let i = 0; i < skandhaLinked.length - 1; i++) {
        ctx.beginPath();
        ctx.moveTo(skandhaLinked[i].x, skandhaLinked[i].y - 8);
        ctx.lineTo(skandhaLinked[i + 1].x, skandhaLinked[i + 1].y - 8);
        ctx.stroke();
      }
      ctx.restore();
    }

    if (this.player.fanfareTimer > 0) {
      this.drawFurinaStage(ctx, this.player.x, this.player.y, this.player.fanfareStacks);
    }
    for (const rp of this.remotePlayers.values()) {
      if (rp.mapId === this.currentMapId && rp.furinaFanfare > 0 && inView(rp.x, rp.y, 44, 46, 24)) {
        this.drawFurinaStage(ctx, rp.x, rp.y, rp.furinaFanfare);
      }
    }
    for (const ef of this.effects) {
      if (ef.type === 'ring') {
        ctx.strokeStyle = ef.color;
        ctx.lineWidth = 2;
        ctx.globalAlpha = ef.life / ef.maxLife;
        ctx.beginPath();
        ctx.arc(ef.x, ef.y, ef.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.globalAlpha = 1;
      }
    }

    // Click-to-Move Destination Marker (shows where character is walking)
    if (this.player.targetX !== null && this.player.targetY !== null) {
      const tx = this.player.targetX;
      const ty = this.player.targetY;
      const pulse = 0.5 + Math.sin(this.tick * 0.18) * 0.3;
      const bob = Math.sin(this.tick * 0.2) * 2.5;

      ctx.save();
      ctx.strokeStyle = 'rgba(124, 232, 255, 0.38)';
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(this.player.x, this.player.y);
      ctx.lineTo(tx, ty);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = `rgba(124, 232, 255, ${pulse * 0.3})`;
      ctx.beginPath();
      ctx.ellipse(tx, ty, 7 + pulse * 2, 3.5 + pulse, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#7ce8ff';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      // Bouncing pixel pointer arrow above target point
      const ay = ty - 9 + bob;
      ctx.fillStyle = '#ffd452';
      ctx.beginPath();
      ctx.moveTo(tx, ay + 5);
      ctx.lineTo(tx - 4, ay);
      ctx.lineTo(tx + 4, ay);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#1a1204';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.restore();
    }

    // Manual Mouse Aim Target Reticle (locks only when hovered enemy is within character's attack range)
    const aimTarget = this.player.aimTargetId && this.enemies.find(e => e.id === this.player.aimTargetId && e.respawnTimer === 0);
    const outTarget = !aimTarget && this.player.aimOutOfRange && this.enemies.find(e => e.id === this.player.aimOutOfRange && e.respawnTimer === 0);
    if (aimTarget) {
      ctx.save();
      const pulse = 1 + Math.sin(this.tick * 0.25) * 0.1;
      ctx.strokeStyle = '#ffdf6b';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(aimTarget.x, aimTarget.y - 2, 12 * pulse, 6 * pulse, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    } else if (outTarget) {
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 92, 92, 0.72)';
      ctx.setLineDash([3, 3]);
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(outTarget.x, outTarget.y - 2, 12, 6, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Infinite Void Domain Expansion: Fixed outer-space circle trapping enemies!
    if ((this.player.infiniteVoidTimer || 0) > 0 && this.player.infiniteVoidDomain) {
      const dom = this.player.infiniteVoidDomain;
      const voidR = dom.r;
      ctx.save();
      ctx.fillStyle = 'rgba(4, 6, 20, 0.52)';
      ctx.fillRect(camX, camY, this.vw, this.vh);

      // Deep space cosmos inside the fixed domain circle
      const spGrad = ctx.createRadialGradient(dom.x, dom.y, 10, dom.x, dom.y, voidR);
      spGrad.addColorStop(0, 'rgba(22, 12, 58, 0.88)');
      spGrad.addColorStop(0.55, 'rgba(7, 10, 32, 0.86)');
      spGrad.addColorStop(0.92, 'rgba(30, 18, 72, 0.78)');
      spGrad.addColorStop(1, 'rgba(130, 232, 255, 0.35)');
      ctx.fillStyle = spGrad;
      ctx.beginPath();
      ctx.arc(dom.x, dom.y, voidR, 0, Math.PI * 2);
      ctx.fill();

      // Twinkling outer-space stars & nebula motes inside the domain
      for (let s = 0; s < 34; s++) {
        const ang = s * 2.39996 + (s % 2 === 0 ? 0.004 : -0.003) * this.tick;
        const rad = ((s * 37) % (voidR - 14)) + 8;
        const sx = dom.x + Math.cos(ang) * rad;
        const sy = dom.y + Math.sin(ang) * rad;
        const tw = 0.35 + 0.65 * Math.abs(Math.sin(this.tick * 0.08 + s));
        ctx.fillStyle = s % 5 === 0 ? `rgba(190, 130, 255, ${tw})` : s % 3 === 0 ? `rgba(130, 235, 255, ${tw})` : `rgba(255, 255, 255, ${tw})`;
        const sz = s % 4 === 0 ? 2 : 1.2;
        ctx.fillRect(sx, sy, sz, sz);
      }

      // Event horizon glowing rings
      ctx.strokeStyle = '#9eeeff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(dom.x, dom.y, voidR, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(180, 110, 255, 0.78)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(dom.x, dom.y, voidR - 7, this.tick * 0.04, this.tick * 0.04 + Math.PI * 1.45);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(dom.x, dom.y, voidR - 13, -this.tick * 0.03, -this.tick * 0.03 + Math.PI * 1.1);
      ctx.stroke();
      ctx.restore();
    }

    // Twilight Sky Overlay during Raiden Q (Musou Isshin) — dims terrain so characters & glowing attacks pop!
    if (this.player.musouTimer > 0 || this.player.musouCutFlash > 0) {
      const flashBoost = this.player.musouCutFlash > 0 ? (this.player.musouCutFlash / 18) * 0.16 : 0;
      const grad = ctx.createRadialGradient(
        this.player.x, this.player.y - 8, 16,
        this.player.x, this.player.y - 8, 165
      );
      grad.addColorStop(0, `rgba(18, 8, 40, ${0.14 + flashBoost * 0.5})`);
      grad.addColorStop(0.45, `rgba(10, 4, 24, ${0.34 + flashBoost})`);
      grad.addColorStop(1, `rgba(5, 2, 16, ${0.46 + flashBoost})`);
      ctx.fillStyle = grad;
      ctx.fillRect(camX, camY, this.vw, this.vh);
    }

    // Soft dark dim during Gojo Black Flash so the map stays visible while Black Flash pops!
    if ((this.player.blackFlashDimTimer || 0) > 0) {
      const bfAlpha = Math.min(0.42, (this.player.blackFlashDimTimer / 24) * 0.42);
      ctx.fillStyle = `rgba(4, 2, 10, ${bfAlpha})`;
      ctx.fillRect(camX, camY, this.vw, this.vh);
    }

    this.sukuna.drawDomains(ctx);
    this.emilia.drawGroundEffects(ctx);
    if (typeof drawSkillAimIndicators === 'function') drawSkillAimIndicators(ctx, this);
    // Sort building facades and actors by their contact point on the ground.
    const activeChar = this.getActiveChar();
    const susanooShade = activeChar.id === 'sasuke' ? this.sasuke.transformationShade : 0;
    if (susanooShade > 0) {
      const glow = ctx.createRadialGradient(this.player.x, this.player.y - 22, 14, this.player.x, this.player.y - 22, 145);
      glow.addColorStop(0, `rgba(19, 8, 37, ${susanooShade * 0.15})`);
      glow.addColorStop(0.52, `rgba(19, 8, 37, ${susanooShade * 0.7})`);
      glow.addColorStop(1, `rgba(14, 9, 26, ${susanooShade})`);
      ctx.fillStyle = glow;
      ctx.fillRect(camX, camY, this.vw, this.vh);
    }
    const scenery = this.scenery?.getVisibleObjects(view) || [];
    const actors = [
      ...scenery.map(object => ({ kind: 'scenery', y: object.y, object })),
      ...this.sukuna.effects.filter(effect => effect.action === 'burstQ')
        .map(effect => ({ kind: 'sukunaShrine', y: effect.y - 12, effect })),
      ...this.effects.filter(effect => (effect.type === 'eren_pillar' || effect.type === 'eren_fissure') &&
          inView(effect.x, effect.y, 46, 94, 12))
        .map(effect => ({ kind: 'erenPillar', y: effect.y, effect })),
      ...this.naruto.clones.filter(clone => inView(clone.x, clone.y, 13, 39, 4))
        .map(clone => ({ kind: 'narutoClone', y: clone.y, clone })),
      ...this.npcs
        .filter(n => !n.indoors && inView(n.x ?? (n.tx + 0.5) * 16, n.y ?? (n.ty + 0.5) * 16, 64, 42))
        .map(n => ({
          kind: 'npc',
          npc: n,
          x: n.x ?? (n.tx + 0.5) * 16,
          y: n.y ?? (n.ty + 0.5) * 16,
          sprite: n.sprite,
          name: this.engine.state.lang === 'vi' ? n.nameVi : n.nameEn,
          facingLeft: !!n.facingLeft,
          facingDir: n.facingDir || 'down',
          bob: n.moving ? Math.round(Math.abs(Math.sin((n.walkDist || 0) * 0.45)) * -2) : 0
        })),
      ...this.enemies.filter(e => e.respawnTimer === 0 && !e.hiddenByDay && inView(e.x, e.y)).map(e => ({
        kind: 'enemy',
        enemy: e,
        x: e.x,
        y: e.y,
        sprite: e.sprite,
        name: this.engine.state.lang === 'vi' ? e.nameVi : e.nameEn,
        facingLeft: e.facingLeft || false,
        bob: e.kind === 'slime' ? Math.round(Math.abs(Math.sin(this.tick * 0.09 + e.homeX)) * -3) : 0
      })),
      ...Array.from(this.remotePlayers.values())
        .filter(rp => rp.mapId === this.currentMapId &&
          inView(rp.x, rp.y, rp.chatTimer > 0 ? 64 + (rp.chatText?.length || 0) * 4 : 64))
        .map(rp => {
          const rCh = ITEMS[rp.charId] || ITEMS.hutao;
          return {
            kind: 'remote',
            remote: rp,
            x: rp.x,
            y: rp.y,
            sprite: rCh.sprite,
            name: `[Co-op] ${rp.name}`,
            facingLeft: rp.facingLeft,
            facingDir: rp.facingDir || 'down',
            moving: rp.moving,
            bob: 0
          };
        }),
      {
        kind: 'player',
        x: this.player.x,
        y: this.player.y,
        sprite: activeChar.sprite,
        charItem: activeChar,
        name: (activeChar.id === 'aether' || activeChar.id === 'lumine') && this.engine.state.travelerName
          ? this.engine.state.travelerName
          : (this.engine.state.lang === 'vi' && activeChar.nameVi ? activeChar.nameVi : activeChar.name),
        facingLeft: this.player.facingLeft,
        facingDir: this.player.facingDir || 'down',
        bob: 0
      }
    ].sort((a, b) => a.y - b.y ||
      (a.object?.order ?? Number.MAX_SAFE_INTEGER) - (b.object?.order ?? Number.MAX_SAFE_INTEGER));

    const nameTags = [];
    const hpBars = [];

    for (const a of actors) {
      if (a.kind === 'sukunaShrine') {
        drawSukunaShrine(ctx, a.effect);
        continue;
      }
      if (a.kind === 'erenPillar') {
        drawErenPillar(ctx, a.effect);
        continue;
      }
      if (a.kind === 'narutoClone') {
        this.naruto.drawClone(ctx, a.clone);
        continue;
      }
      if (a.kind === 'scenery') {
        this.scenery.drawObject(ctx, a.object, this.tick);
        continue;
      }
      const own = a.kind === 'player';
      const isEren = a.sprite === 'char_eren';
      const erenPose = isEren ? (own ? this.eren.pose : a.remote?.erenPose) : null;
      const erenTitan = isEren && (own ? this.eren.showTitan
        : erenPose?.titan || (a.remote?.erenTitan && this.tick >= (a.remote.erenRevealAt || 0)));

      // Eastward-style crisp dark contact shadow under character
      const isBoss = a.kind === 'enemy' && a.enemy.kind === 'boss';
      const isIllfang = isBoss && !!a.enemy.isIllfang;
      const shW = erenTitan ? 30 : isIllfang ? 28 : a.kind === 'companion' ? 9 : isBoss ? 24 : 14;
      const shH = erenTitan ? 4.4 : isIllfang ? 4.0 : isBoss ? 3.2 : 2.2;
      ctx.save();
      ctx.fillStyle = a.kind === 'companion' ? 'rgba(16,12,24,0.34)' : 'rgba(16,12,24,0.52)';
      ctx.beginPath();
      ctx.ellipse(a.x, a.y, shW * 0.52, shH, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      const isHumanActor = a.kind === 'player' || a.kind === 'remote' || a.kind === 'npc';
      const isFurina = a.sprite === 'char_furina';
      const isGojo = a.sprite === 'char_gojo';
      const isRaiden = a.sprite === 'char_raiden';
      const isNahida = a.sprite === 'char_nahida';
      const isHuTao = a.sprite === 'char_hutao';
      const isKakashi = a.sprite === 'char_kakashi';
      const isNaruto = a.sprite === 'char_naruto';
      const isBroly = a.sprite === 'char_broly';
      const isSukuna = a.sprite === 'char_sukuna';
      const isSasuke = a.sprite === 'char_sasuke';
      const isEmilia = a.sprite === 'char_emilia';
      const isFrieren = a.sprite === 'char_frieren';
      const frierenPose = isFrieren ? (own ? this.frieren.pose : a.remote?.frierenPose) : null;
      const isKaguya = a.sprite === 'char_kaguya';
      const kaguyaPose = isKaguya ? (own ? this.kaguya.pose : a.remote?.kaguyaPose) : null;
      const isAatrox = a.sprite === 'char_aatrox';
      const aatroxPose = isAatrox ? (own ? this.aatrox.pose : a.remote?.aatroxPose) : null;
      const aatroxEnder = isAatrox && (own ? this.aatrox.worldEnderActive : false);
      const isKirito = a.sprite === 'char_kirito';
      const kiritoPose = isKirito ? (own ? this.kirito.pose : a.remote?.kiritoPose) : null;
      const kiritoAwaken = isKirito && (own ? this.kirito.awakenActive : false);
      const isAsuna = a.sprite === 'char_asuna';
      const asunaPose = isAsuna ? (own ? this.asuna.pose : a.remote?.asunaPose) : null;
      const isTraveler = hasTravelerModel(a.sprite);
      const kakashiPose = own ? this.kakashi.pose : a.remote?.kakashiPose;
      const kakashiSusanoo = isKakashi && ((own ? this.kakashi.showSusanoo : a.remote?.kakashiSusanoo) ||
        (kakashiPose?.armored && this.tick - kakashiPose.start < kakashiPose.duration));
      const raidenPose = own ? this.player.raidenPose : a.remote?.raidenPose;
      const nahidaPose = own ? this.player.nahidaPose : a.remote?.nahidaPose;
      const furinaPose = own ? this.player.furinaPose : a.remote?.furinaPose;
      const gojoPose = own ? this.player.gojoPose : a.remote?.gojoPose;
      const huTaoPose = own ? this.player.hutaoPose : a.remote?.hutaoPose;
      const narutoPose = own ? this.naruto.pose : a.remote?.narutoPose;
      const brolyPose = own ? this.broly.pose : a.remote?.brolyPose;
      const sukunaPose = own ? this.sukuna.pose : a.remote?.sukunaPose;
      const sasukePose = own ? this.sasuke.pose : a.remote?.sasukePose;
      const emiliaPose = own ? this.emilia.pose : a.remote?.emiliaPose;
      const susanoo = isSasuke && (own ? this.sasuke.showSusanoo : a.remote?.sasukeSusanoo);
      const narutoSage = isNaruto && (own ? this.naruto.showSage
        : a.remote?.narutoSage && this.tick >= (a.remote.narutoRevealAt || 0));
      const brolySuper = isBroly && (own ? this.broly.showSuper
        : a.remote?.brolySuper && this.tick >= (a.remote.brolyRevealAt || 0));
      const huTaoInfused = isHuTao && (own ? this.player.eTimer > 0 : a.remote?.hutaoInfused);
      const pneuma = isFurina && (own ? this.player.furinaPneuma : !!a.remote?.furinaPneuma);
      const musou = isRaiden && (own ? this.player.musouTimer > 0 : a.remote?.raidenMusou);
      let direction = a.facingDir;
      let spr = getSpriteCanvas(a.sprite);
      let travelerVisual;
      const travelerPose = isTraveler ? (own ? this.traveler.pose : a.remote?.travelerPose) : null;
      const directional = isKakashi || isRaiden || isNahida || isFurina || isGojo || isHuTao || isNaruto ||
        isBroly || isSukuna || isSasuke || isEmilia || isFrieren || isKaguya || isAatrox || isKirito || isEren || isAsuna || isTraveler;
      let kiritoMotion = null;
      if (directional) {
        const pose = isRaiden ? raidenPose : isNahida ? nahidaPose : isFurina ? furinaPose
          : isGojo ? gojoPose : isHuTao ? huTaoPose : isNaruto ? narutoPose : isBroly ? brolyPose
          : isSukuna ? sukunaPose : isSasuke ? sasukePose : isEmilia ? emiliaPose
          : isEren ? erenPose : isAsuna ? asunaPose : isFrieren ? frierenPose : isKaguya ? kaguyaPose : isAatrox ? aatroxPose : isKirito ? kiritoPose : isKakashi ? kakashiPose : null;
        const elapsed = pose ? this.tick - pose.start : Infinity;
        let state = 'idle';
        let animTick = own ? this.player.walkTimer : this.tick;
        const casting = pose && elapsed < pose.duration &&
          ((isBroly && Object.hasOwn(BROLY_MOVES, pose.state)) || (isEmilia && Object.hasOwn(EMILIA_POSE_TIMINGS, pose.state)) ||
            (isGojo && Object.hasOwn(GOJO_MOVES, pose.state)) || (isSukuna && Object.hasOwn(SUKUNA_POSE_TIMINGS, pose.state)) ||
            (isKakashi && Object.hasOwn(KAKASHI_POSES, pose.state)) || isEren || isAsuna || isFrieren || isKaguya || isAatrox || isKirito);
        if (own && this.player.hitTimer > 10 && !casting) {
          state = 'hit';
        } else if (isNahida && own && this.player.nahidaHoldFrames >= NAHIDA_AIM_DELAY) {
          state = 'aim';
        } else if (pose && elapsed < pose.duration &&
          !(isSasuke && pose.state === 'burst' && (own ? this.player.moving : a.remote?.moving))) {
          state = pose.state;
          animTick = elapsed;
          direction = pose.direction || direction;
        } else if (own ? this.player.moving : a.remote?.moving) {
          state = (own ? this.player.isRunning : a.remote.running) ? 'run' : 'walk';
        }
        if (isTraveler) {
          if (travelerPose) {
            state = travelerPose.state;
            direction = travelerPose.direction;
            animTick = this.tick - travelerPose.start;
          } else if (state === 'idle' || state === 'hit') {
            animTick = this.tick;
          }
          travelerVisual = getTravelerVisual(a.sprite, direction, state, animTick);
          spr = travelerVisual.canvas;
        } else if (isAatrox) {
          spr = getAatroxFrame(direction, state, animTick, aatroxEnder) || spr;
        } else if (isKirito) {
          const kTick = (state === 'walk' || state === 'run' || kiritoPose) ? animTick : this.tick;
          spr = getKiritoFrame(direction, state, kTick) || spr;
          kiritoMotion = kiritoPose ? getKiritoMotion(direction, state, kTick, kiritoPose.angle || 0) : null;
        } else if (isEren) {
          const gait = own ? this.eren.gait : a.remote?.erenGait;
          spr = getErenFrame(direction, state, animTick, erenTitan, gait) || spr;
        } else {
          let sprKey = susanoo ? 'char_sasuke_susanoo' : brolySuper ? 'char_broly_super' : narutoSage ? 'char_naruto_sage' : a.sprite;
          if (isGojo && (own ? this.getEquippedWeapon(a.charItem).id === 'six_eyes' : a.remote?.gojoUnmasked)) {
            sprKey = 'char_gojo_unmasked';
          }
          spr = isKakashi ? (getKakashiFrame(direction, state, animTick, kakashiSusanoo) || spr)
            : getDirectionalCharFrame(sprKey, direction, state, animTick, pneuma);
        }
      } else if (isIllfang) {
        spr = getIllfangFrame(a.enemy, this.tick) || spr;
      } else if (a.kind === 'enemy' && a.enemy?.isRealmMob) {
        const phase = Math.floor((a.enemy.walkDist || 0) * 0.25 + this.tick * 0.08) % 2;
        spr = getRealmMobFrame(a.sprite, phase, (a.enemy.atkAnim || 0) > 0);
      } else if (isHumanActor) {
        let cState = 'idle';
        if (a.kind === 'player') {
          const p = this.player;
          if (p.moving) cState = p.isRunning ? 'run' : 'walk';
        } else if (a.kind === 'remote' && a.remote?.moving) {
          cState = 'walk';
        }
        const animTick = a.kind === 'player' && (cState === 'walk' || cState === 'run')
          ? this.player.walkTimer
          : this.tick;
        spr = getDirectionalCharFrame(a.sprite, a.facingDir || 'down', cState, animTick);
      }
      const brolySize = brolySuper ? BROLY_SPRITE_SIZE.super : BROLY_SPRITE_SIZE.base;
      const titanDetail = erenTitan && spr.width === EREN_TITAN_CELL.width;
      const erenSize = titanDetail ? EREN_TITAN_SIZE : EREN_SPRITE_SIZE;
      const asunaSize = isAsuna && spr.width === 112 ? ASUNA_COMBAT_SIZE : ASUNA_SPRITE_SIZE;
      const frierenSize = isFrieren && spr.width === 96 ? FRIEREN_CAST_SIZE : FRIEREN_SPRITE_SIZE;
      const kaguyaSize = isKaguya && kaguyaPose ? KAGUYA_COMBAT_SIZE : KAGUYA_SPRITE_SIZE;
      const aatroxSize = isAatrox ? (aatroxEnder ? AATROX_ENDER_SIZE : aatroxPose ? AATROX_COMBAT_SIZE : AATROX_SPRITE_SIZE) : null;
      const kiritoSize = isKirito ? (kiritoPose ? KIRITO_COMBAT_SIZE : KIRITO_SPRITE_SIZE) : null;
      const realmMobSz = a.kind === 'enemy' && a.enemy?.isRealmMob ? REALM_MOB_SPECS[a.sprite]?.size : null;
      const dw = isTraveler ? TRAVELER_SPRITE_SIZE.w : isFrieren ? frierenSize.w : isKaguya ? kaguyaSize.w : isAatrox ? aatroxSize.w : isKirito ? kiritoSize.w : isEren ? erenSize.w : isAsuna ? asunaSize.w : kakashiSusanoo ? KAKASHI_SUSANOO_SIZE.w : susanoo ? 50 : isIllfang ? ILLFANG_SPRITE_SIZE.w : isBoss ? 32 : realmMobSz ? realmMobSz.w : a.kind === 'enemy' ? 18 : a.kind === 'companion' ? 13 : isBroly ? brolySize.w : isEmilia ? EMILIA_SPRITE_SIZE.w : isHuTao ? 28 : directional && !isNahida ? 24 : 22;
      const dh = isTraveler ? TRAVELER_SPRITE_SIZE.h : isFrieren ? frierenSize.h : isKaguya ? kaguyaSize.h : isAatrox ? aatroxSize.h : isKirito ? kiritoSize.h : isEren ? erenSize.h : isAsuna ? asunaSize.h : kakashiSusanoo ? KAKASHI_SUSANOO_SIZE.h : susanoo ? 55 : isIllfang ? ILLFANG_SPRITE_SIZE.h : isBoss ? 32 : realmMobSz ? realmMobSz.h : a.kind === 'enemy' ? 18 : a.kind === 'companion' ? 16 : isBroly ? brolySize.h : isEmilia ? EMILIA_SPRITE_SIZE.h : isHuTao ? 42 : isNahida ? 33 : directional ? 36 : 26;
      const preciseOrigin = isBroly || isEmilia || isGojo || isSukuna || isKakashi || titanDetail;
      const dx = (preciseOrigin ? a.x - dw / 2 : Math.floor(a.x - dw / 2)) + (kiritoMotion ? Math.round(kiritoMotion.ox) : 0);
      const dy = (preciseOrigin ? a.y - dh + 2 : Math.floor(a.y - dh + 2 + a.bob)) + (kiritoMotion ? Math.round(kiritoMotion.oy) : 0);
      if (narutoSage) this.naruto.drawAura(ctx, a.x, a.y);
      if (brolySuper) this.broly.drawAura(ctx, a.x, a.y);
      if (susanoo) this.sasuke.drawAura(ctx, a.x, a.y);
      if (kakashiSusanoo) drawKakashiAura(ctx, a.x, a.y, this.tick);
      if (isFrieren && own && this.frieren.barrierActive) {
        drawFrierenBarrier(ctx, a.x, a.y, this.tick, this.frieren.barrierCharges, this.frieren.barrierFlash);
      }
      if (isKaguya) {
        drawKaguyaAura(ctx, a.x, a.y, this.tick, own && this.kaguya.shiftActive);
      }
      if (isAatrox) {
        drawAatroxAura(ctx, a.x, a.y, this.tick, aatroxEnder);
      }
      if (isKirito) {
        drawKiritoAura(ctx, a.x, a.y, this.tick, kiritoAwaken);
      }

      if ((own && this.player.eTimer > 0) || musou || huTaoInfused) {
        // Subtle glowing elemental ground ring under infused character (no boxy rectangle!)
        const auraCol = (ELEMENTS[huTaoInfused ? 'pyro' : musou ? 'electro' : a.charItem.element] || ELEMENTS.pyro).color;
        ctx.save();
        ctx.strokeStyle = auraCol;
        ctx.lineWidth = 1.4;
        ctx.globalAlpha = 0.55 + Math.sin(this.tick * 0.25) * 0.2;
        ctx.beginPath();
        ctx.ellipse(a.x, a.y - 1, 10, 4.5, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      const resolve = own ? this.player.raidenResolve : a.remote?.raidenResolve;
      if (isRaiden && (resolve > 0 || musou)) {
        const cx = a.x;
        const cy = dy + 15;
        const r = 15;
        const pct = musou ? 1 : Math.min(1, resolve / 60);
        ctx.save();
        ctx.strokeStyle = 'rgba(180, 102, 255, 0.35)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.stroke();

        // Lit Resolve segments
        ctx.strokeStyle = musou ? '#f7e4ff' : '#d49eff';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * pct);
        ctx.stroke();

        for (let node = 0; node < 6; node++) {
          const ang = -Math.PI / 2 + (Math.PI * 2 * node) / 6;
          const lit = (node / 6) < pct;
          ctx.fillStyle = lit ? (musou ? '#ffdf91' : '#f2d9ff') : 'rgba(130, 80, 180, 0.45)';
          ctx.fillRect(Math.floor(cx + Math.cos(ang) * r - 1), Math.floor(cy + Math.sin(ang) * r - 1), 2, 2);
        }
        ctx.restore();
      }

      if (isHuTao && (own ? this.player.hutaoDashHideTimer > 0 : a.remote?.hutaoHideUntil > this.tick)) {
        continue;
      }

      if (a.kind === 'enemy' && a.enemy.hitTimer > 0) {
        ctx.globalAlpha = 0.6;
      }

      if (isRaiden && a.facingDir === 'up') this.drawDirectionalPolearm(ctx, a, a.facingDir, raidenPose, musou);
      if (isHuTao && direction === 'up') this.drawDirectionalPolearm(ctx, a, direction, huTaoPose, false, huTaoInfused);
      if (isFurina && direction === 'up') this.drawFurinaWeapon(ctx, a, direction, furinaPose, pneuma);
      const emiliaWard = own ? this.emilia.guarding : a.remote?.emiliaGuard;
      if (emiliaWard) this.emilia.drawGuard(ctx, a.x, a.y, true);
      if (isGojo && direction === 'up') this.gojo.drawCharge(ctx, a.x, a.y, gojoPose);
      if (isSukuna && direction === 'up') drawSukunaAim(ctx, a.x, a.y, sukunaPose, this.tick);
      if (isKakashi && direction === 'up') drawKakashiCast(ctx, a, kakashiPose, this.tick);
      const travelerGearBehind = isTraveler && (travelerVisual.behind ?? direction === 'up');
      if (travelerGearBehind) this.traveler.drawEquipment(ctx, a, travelerVisual, direction, travelerPose);
      ctx.save();
      if (a.facingLeft && !directional && !isIllfang) {
        ctx.translate(dx + dw, dy);
        ctx.scale(-1, 1);
      } else {
        ctx.translate(dx, dy);
      }
      const brolyPad = isBroly && spr.width === 64 + BROLY_FRAME_PADDING * 2 ? BROLY_FRAME_PADDING * dw / 64 : 0;
      const emiliaAttack = isEmilia && spr.width === 64 + EMILIA_FRAME_MARGIN.x * 2;
      const gojoPad = isGojo && spr.width === 64 + GOJO_FRAME_PADDING * 2 ? GOJO_FRAME_PADDING * dw / 64 : 0;
      const sukunaPad = isSukuna && spr.width === 64 + SUKUNA_FRAME_PADDING * 2 ? SUKUNA_FRAME_PADDING * dw / 64 : 0;
      const kakashiAttack = isKakashi && spr.width === 64 + KAKASHI_FRAME_MARGIN.x * 2;
      const padX = kakashiAttack ? KAKASHI_FRAME_MARGIN.x * dw / 64
        : emiliaAttack ? EMILIA_FRAME_MARGIN.x * dw / 64 : brolyPad + gojoPad + sukunaPad;
      const padY = kakashiAttack ? KAKASHI_FRAME_MARGIN.y * dh / 96 : emiliaAttack ? EMILIA_FRAME_MARGIN.y * dh / 96 : 0;
      if (titanDetail) {
        // Draw the Titan at display resolution while keeping the low-resolution
        // layers before and after it in their existing depth order.
        presentScene();
        output.save();
        output.setTransform(S, 0, 0, S, Math.round((dx - view.left) * S), Math.round((dy - view.top) * S));
        output.globalAlpha = ctx.globalAlpha;
        output.drawImage(spr, 0, 0, dw, dh * spr.height / EREN_TITAN_CELL.height);
        output.restore();
        ctx.save();
        ctx.resetTransform();
        ctx.clearRect(0, 0, this.vw, this.vh);
        ctx.restore();
      } else {
        ctx.drawImage(spr, -padX, -padY, dw + padX * 2, dh + padY * 2);
      }
      ctx.restore();
      ctx.globalAlpha = 1;
      if (isIllfang) drawIllfangOverlay(ctx, a.enemy, this.tick);
      if (susanoo) this.sasuke.drawWeapon(ctx, a.x, a.y, direction, sasukePose);
      if (emiliaWard) this.emilia.drawGuard(ctx, a.x, a.y, false);
      if (isGojo && direction !== 'up') this.gojo.drawCharge(ctx, a.x, a.y, gojoPose);
      if (isSukuna && direction !== 'up') drawSukunaAim(ctx, a.x, a.y, sukunaPose, this.tick);
      if (isKakashi && direction !== 'up') drawKakashiCast(ctx, a, kakashiPose, this.tick);
      if (a.kind === 'enemy' && this.tick < a.enemy.narutoStunUntil) {
        for (let i = 0; i < 3; i++) {
          const angle = this.tick * 0.2 + i * Math.PI * 2 / 3;
          pixelRect(ctx, '#ffe18a', Math.round(a.x + Math.cos(angle) * 9), Math.round(dy - 5 + Math.sin(angle) * 3), 2, 2);
        }
      }
      if (isRaiden && a.facingDir !== 'up') this.drawDirectionalPolearm(ctx, a, a.facingDir, raidenPose, musou);
      if (isHuTao && direction !== 'up') this.drawDirectionalPolearm(ctx, a, direction, huTaoPose, false, huTaoInfused);
      if (isFurina && direction !== 'up') this.drawFurinaWeapon(ctx, a, direction, furinaPose, pneuma);
      if (isFurina) this.drawFurinaArkhe(ctx, Math.round(a.x + 13), dy - 10, pneuma);
      if (isTraveler && !travelerGearBehind) this.traveler.drawEquipment(ctx, a, travelerVisual, direction, travelerPose);

      // Tiny floating golden halo above Paimon
      if (a.kind === 'companion') {
        ctx.fillStyle = '#ffd452';
        ctx.fillRect(Math.floor(a.x - 3), dy - 2, 6, 1.5);
      }

      // Draw Equipped Weapon in Player's Hand!
      if (a.kind === 'player') {
        if (!isTraveler && !isKakashi && !isRaiden && !isFurina && !isHuTao && !isNaruto && !isBroly && !isSukuna && !isSasuke && !isEmilia && !isFrieren && !isKaguya && !isAatrox && !isKirito && !isEren && !isAsuna) {
          this.drawEquippedWeapon(ctx, a, dx, dy, dw, dh);
        }

        // Mini Genshin-style vertical Stamina Bar beside player when not full
        if (this.player.stamina < this.player.maxStamina) {
          const pct = Math.max(0, Math.min(1, this.player.stamina / this.player.maxStamina));
          const sx = a.x + 11;
          const sy = dy + 6;
          const sh = 10;
          const fillH = sh * pct;
          ctx.fillStyle = 'rgba(10, 12, 20, 0.85)';
          ctx.fillRect(sx - 0.6, sy - 0.6, 2.7, sh + 1.2);
          ctx.fillStyle = pct < 0.25 ? '#ff5b4a' : '#ffd452';
          ctx.fillRect(sx, sy + (sh - fillH), 1.5, fillH);
        }
      }

      // Raiden E: Eye of Stormy Judgment floating above active character
      if (own ? this.player.raidenEyeTimer > 0 : a.remote?.raidenEye) {
        const ex = Math.floor(a.x);
        const ey = Math.floor(dy - 16 + Math.sin(this.tick * 0.12) * 1.5);
        const iris = own && this.player.raidenEyeCd > 46 ? '#ffffff' : '#e7befd';
        ctx.save();
        ctx.translate(ex, ey);
        pixelShape(ctx, '#c880ff', [-7, 0, -3, -3, 3, -3, 7, 0, 3, 3, -3, 3]);
        pixelShape(ctx, '#2d0f47', [-5, 0, 0, -2, 5, 0, 0, 2]);
        pixelRect(ctx, iris, -1, -2, 2, 4);
        ctx.restore();
      }

      if (a.kind === 'enemy') {
        this.sasuke.drawBurn(ctx, a.enemy, a.x, a.y);
        if (a.enemy.blossomTimer > 0) {
          this.drawHuTaoBlossom(ctx, Math.round(a.x), dy - 11 + Math.floor(Math.sin(this.tick * 0.16) * 1.5));
        }
        if ((a.enemy.skandhaTimer || 0) > 0) {
          const markY = Math.round(dy - 12 + Math.sin(this.tick * 0.14) * 1.2);
          this.drawSkandhaSeed(ctx, Math.round(a.x), markY);
        }
        hpBars.push({
          x: (a.x - camX) * S,
          y: (dy - 4 - camY) * S,
          hp: a.enemy.hp,
          maxHp: a.enemy.maxHp,
          name: a.name,
          aura: a.enemy.elementAura
        });
      } else {
        nameTags.push({
          x: (a.x - camX) * S,
          y: (dy - 4 - camY) * S,
          name: a.kind === 'remote' && a.remote.chatTimer > 0 ? `${a.name}: ${a.remote.chatText}` : a.name,
          isPlayer: a.kind === 'player',
          isCompanion: a.kind === 'companion',
          isRemote: a.kind === 'remote'
        });
      }
    }

    // Draw Sharp Angular Blade Slash Arcs
    for (const sl of this.slashes) {
      const t = 1 - sl.life / sl.maxLife;
      const alpha = Math.max(0, 1 - t * 0.75);
      const r = sl.musou ? (sl.charged ? 27 : 23) : (sl.charged ? 20 : 15);
      const thickness = sl.musou ? (sl.charged ? 8 : 6.5) : sl.charged ? 5.5 : sl.infused ? 4.2 : 3.2;
      const aim = sl.angle ?? (sl.dir > 0 ? 0 : Math.PI);
      const sweep = sl.angle == null ? sl.dir : sl.combo % 2 === 0 ? 1 : -1;
      const cx = sl.angle == null ? sl.x - sl.dir * 6 : sl.x - Math.cos(aim) * 6;
      const cy = sl.angle == null ? sl.y : sl.y - Math.sin(aim) * 6;
      const tilt = sl.combo === 0 ? -0.35 : sl.combo === 1 ? 0.35 : sl.angle != null && sl.combo === 3 ? -0.18 : 0;
      const baseA = aim + tilt * (sl.angle == null ? sl.dir : 1);
      const span = sl.musou ? 2.15 : 1.75;
      const a0 = baseA - span * 0.5 + t * 0.35 * sweep;
      const a1 = baseA + span * 0.5 + t * 0.35 * sweep;
      const midA = (a0 + a1) * 0.5;

      // Build sharp tapered crescent polygon (needle-sharp tips, angular mid-facet)
      const tip0 = [cx + Math.cos(a0) * r, cy + Math.sin(a0) * r];
      const tip1 = [cx + Math.cos(a1) * r, cy + Math.sin(a1) * r];
      const out1 = [cx + Math.cos((a0 + midA) * 0.5) * (r + thickness * 0.65), cy + Math.sin((a0 + midA) * 0.5) * (r + thickness * 0.65)];
      const outM = [cx + Math.cos(midA) * (r + thickness), cy + Math.sin(midA) * (r + thickness)];
      const out2 = [cx + Math.cos((midA + a1) * 0.5) * (r + thickness * 0.65), cy + Math.sin((midA + a1) * 0.5) * (r + thickness * 0.65)];
      const in2  = [cx + Math.cos((midA + a1) * 0.5) * (r - thickness * 0.2), cy + Math.sin((midA + a1) * 0.5) * (r - thickness * 0.2)];
      const inM  = [cx + Math.cos(midA) * (r - thickness * 0.35), cy + Math.sin(midA) * (r - thickness * 0.35)];
      const in1  = [cx + Math.cos((a0 + midA) * 0.5) * (r - thickness * 0.2), cy + Math.sin((a0 + midA) * 0.5) * (r - thickness * 0.2)];

      ctx.save();
      ctx.globalAlpha = alpha;
      // Outer colored sharp blade
      ctx.fillStyle = sl.color;
      ctx.beginPath();
      ctx.moveTo(tip0[0], tip0[1]);
      ctx.lineTo(out1[0], out1[1]);
      ctx.lineTo(outM[0], outM[1]);
      ctx.lineTo(out2[0], out2[1]);
      ctx.lineTo(tip1[0], tip1[1]);
      ctx.lineTo(in2[0], in2[1]);
      ctx.lineTo(inM[0], inM[1]);
      ctx.lineTo(in1[0], in1[1]);
      ctx.closePath();
      ctx.fill();

      // Inner razor-sharp bright edge
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(tip0[0], tip0[1]);
      ctx.lineTo(cx + Math.cos(midA) * (r + thickness * 0.55), cy + Math.sin(midA) * (r + thickness * 0.55));
      ctx.lineTo(tip1[0], tip1[1]);
      ctx.lineTo(cx + Math.cos(midA) * (r + thickness * 0.05), cy + Math.sin(midA) * (r + thickness * 0.05));
      ctx.closePath();
      ctx.fill();

      // Crackling Electro sparks on Musou Isshin slashes
      if (sl.musou) {
        ctx.strokeStyle = '#f2d9ff';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(out1[0], out1[1]);
        ctx.lineTo(out1[0] + Math.cos(a0) * 5, out1[1] + Math.sin(a0) * 5);
        ctx.moveTo(outM[0], outM[1]);
        ctx.lineTo(outM[0] + Math.cos(midA) * 7, outM[1] + Math.sin(midA) * 7);
        ctx.stroke();
      }
      ctx.restore();
    }

    if (this.player.singerTimer > 0 || this.player.salonTimer > 0) {
      this.drawFurinaGuests(ctx, this.player.x, this.player.y, this.player.singerTimer > 0);
    }
    for (const rp of this.remotePlayers.values()) {
      if (rp.mapId === this.currentMapId && rp.furinaGuest && inView(rp.x, rp.y, 42, 46, 4)) {
        this.drawFurinaGuests(ctx, rp.x, rp.y, rp.furinaGuest === 'singer');
      }
    }

    // Draw Butterflies, Hydro Bolts & Boo Tao Burst Ghost!
    const bfSpr = getSpriteCanvas('butterfly_pyro');
    const booSpr = getSpriteCanvas('boo_tao');
    for (const ef of this.effects) {
      if (ef.type === 'butterfly') {
        ctx.drawImage(bfSpr, Math.floor(ef.x - 5), Math.floor(ef.y - 5), 10, 10);
      } else if (ef.type === 'hydro_bolt') {
        const p = 1 - ef.life / ef.maxLife;
        const bx = ef.x + (ef.tx - ef.x) * p;
        const by = ef.y + (ef.ty - ef.y) * p - Math.sin(p * Math.PI) * 5;
        ctx.save();
        ctx.strokeStyle = FURINA_GUEST_COLORS[ef.petIdx] || '#7ce0ff';
        ctx.globalAlpha = 0.55;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(ef.x, ef.y);
        ctx.quadraticCurveTo((bx + ef.x) / 2, by - 3, bx, by);
        ctx.stroke();
        ctx.restore();
        this.drawFurinaBubble(ctx, Math.round(bx), Math.round(by), 3);
      } else if (ef.type === 'nahida_keycap') {
        ctx.save();
        const sz = ef.isFinisher ? 5 : 4;
        const x = Math.round(ef.x);
        const y = Math.round(ef.y);
        ctx.translate(x, y);
        ctx.rotate(Math.atan2(ef.vy, ef.vx));
        pixelRect(ctx, '#eaffb8', -sz, -sz, sz * 2, sz * 2);
        pixelRect(ctx, '#447748', 1 - sz, 1 - sz, sz * 2 - 2, sz * 2 - 2);
        pixelRect(ctx, ef.color, -sz * 2, -1, sz + 1, 2);
        pixelShape(ctx, '#e7ffa7', [-2, 1, -1, -2, 3, -2, 2, 0, 0, 2]);
        ctx.restore();
      } else if (ef.type === 'nahida_ca_box') {
        // Nahida Charged Attack: Akasha Cursor + Selection Box Slam!
        const p = 1 - ef.life / ef.maxLife;
        ctx.save();
        ctx.globalAlpha = Math.max(0, 1 - p * 0.75);
        const w = 44 - p * 10;
        const h = 30 - p * 6;
        ctx.fillStyle = 'rgba(150, 230, 74, 0.25)';
        ctx.fillRect(ef.x - w / 2, ef.y - h / 2, w, h);
        this.drawAkashaCorners(ctx, Math.round(ef.x), Math.round(ef.y), Math.round(w / 2), Math.round(h / 2), '#d7ff8b');
        // Pixel Cursor Pointer tapping the box
        const curY = ef.y - 14 + p * 12;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.moveTo(ef.x, curY);
        ctx.lineTo(ef.x + 6, curY + 7);
        ctx.lineTo(ef.x + 2, curY + 7);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      } else if (ef.type === 'charged_arrow') {
        ctx.save();
        ctx.fillStyle = ef.color;
        ctx.beginPath();
        ctx.moveTo(ef.x + ef.dir * 9, ef.y);
        ctx.lineTo(ef.x - ef.dir * 8, ef.y - 3);
        ctx.lineTo(ef.x - ef.dir * 4, ef.y);
        ctx.lineTo(ef.x - ef.dir * 8, ef.y + 3);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(Math.floor(ef.x - 2), Math.floor(ef.y - 1), 6, 2);
        ctx.restore();
      } else if (ef.type === 'ruin_missile') {
        const p = 1 - ef.life / ef.maxLife;
        const bx = ef.x + (ef.tx - ef.x) * p;
        const by = ef.y + (ef.ty - ef.y) * p - Math.sin(p * Math.PI) * 14;
        ctx.fillStyle = '#ff5733';
        ctx.fillRect(Math.floor(bx - 2), Math.floor(by - 2), 5, 5);
        ctx.fillStyle = '#fff5a8';
        ctx.fillRect(Math.floor(bx - 1), Math.floor(by - 1), 3, 3);
      } else if (ef.type === 'nahida_press_arc') {
        // Smooth, gentle sweeping Dendro wave ribbon
        const p = 1 - ef.life / ef.maxLife;
        const r = 18 + p * 54;
        ctx.save();
        ctx.globalAlpha = Math.max(0, 1 - p * 0.85);
        ctx.strokeStyle = '#a6ff6b';
        ctx.lineWidth = 4.5 * (1 - p * 0.4);
        ctx.beginPath();
        ctx.arc(ef.x, ef.y, r, -0.4 + p * 1.4, Math.PI * 1.35 + p * 1.4);
        ctx.stroke();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.restore();
      } else if (ef.type === 'gojo_strike') {
        const progress = 1 - ef.life / ef.maxLife;
        ctx.save();
        ctx.translate(ef.x, ef.y);
        ctx.rotate(ef.angle);
        ctx.globalAlpha = 1 - progress;
        const width = ef.finisher ? 11 : 6;
        pixelShape(ctx, ef.color, [-6,-width,4,-4,10,0,4,4,-6,width,1,0]);
        pixelShape(ctx, '#f6faff', [0,-3,7,0,0,3,2,0]);
        ctx.restore();
      } else if (ef.type === 'black_flash') {
        const pct = ef.life / ef.maxLife;
        ctx.save();
        ctx.globalAlpha = Math.min(1, pct * 1.4);
        // Compact jagged black & crimson lightning bolts
        for (let b = 0; b < 6; b++) {
          const ang = ef.angle - Math.PI / 2 + b * Math.PI / 5 + (ef.maxLife - ef.life) * 0.08;
          const r1 = 3;
          const r2 = 8 + (b % 2) * 4;
          const r3 = 14 + (b % 3) * 3;
          ctx.strokeStyle = b % 2 === 0 ? '#0d050a' : '#ff2442';
          ctx.lineWidth = b % 2 === 0 ? 1.8 : 1.2;
          ctx.beginPath();
          ctx.moveTo(ef.x + Math.cos(ang) * r1, ef.y + Math.sin(ang) * r1);
          ctx.lineTo(ef.x + Math.cos(ang + 0.35) * r2, ef.y + Math.sin(ang + 0.35) * r2);
          ctx.lineTo(ef.x + Math.cos(ang - 0.15) * r3, ef.y + Math.sin(ang - 0.15) * r3);
          ctx.stroke();
        }
        // Compact pitch-black core with crimson rim
        ctx.fillStyle = '#090307';
        ctx.beginPath();
        ctx.arc(ef.x, ef.y, 4.5 * pct + 1.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ff3858';
        ctx.lineWidth = 1.4;
        ctx.stroke();
        ctx.restore();
      } else if (ef.type === 'gojo_red') {
        const sc = this.gojo.projectileVisualScale(ef);
        ctx.save();
        ctx.fillStyle = 'rgba(255, 56, 88, 0.45)';
        ctx.beginPath();
        ctx.arc(ef.x, ef.y, (11 + Math.sin(this.tick * 0.4) * 1.5) * sc, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ff4a6e';
        ctx.beginPath();
        ctx.arc(ef.x, ef.y, 6.5 * sc, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffe6eb';
        ctx.beginPath();
        ctx.arc(ef.x, ef.y, 3 * sc, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else if (ef.type === 'gojo_blue') {
        const sc = this.gojo.projectileVisualScale(ef);
        ctx.save();
        ctx.strokeStyle = 'rgba(80, 215, 255, 0.7)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(ef.x, ef.y, 13 * sc, this.tick * 0.25, this.tick * 0.25 + Math.PI * 1.5);
        ctx.stroke();
        ctx.fillStyle = 'rgba(40, 185, 255, 0.48)';
        ctx.beginPath();
        ctx.arc(ef.x, ef.y, 10 * sc, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#4ad4ff';
        ctx.beginPath();
        ctx.arc(ef.x, ef.y, 6 * sc, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#e8fbff';
        ctx.beginPath();
        ctx.arc(ef.x, ef.y, 2.8 * sc, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else if (ef.type === 'hollow_purple') {
        const sc = this.gojo.projectileVisualScale(ef);
        ctx.save();
        // Outer purple energy halo + pulsing ring
        ctx.fillStyle = 'rgba(162, 68, 255, 0.48)';
        ctx.beginPath();
        ctx.arc(ef.x, ef.y, (18 + Math.sin(this.tick * 0.5) * 2.5) * sc, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(130, 224, 255, 0.8)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(ef.x, ef.y, 20 * sc, this.tick * 0.3, this.tick * 0.3 + Math.PI * 1.3);
        ctx.stroke();
        // Crackling lightning arcs around Hollow Purple
        for (let b = 0; b < 4; b++) {
          const ang = this.tick * 0.45 + b * (Math.PI / 2);
          const x1 = ef.x + Math.cos(ang) * 8 * sc;
          const y1 = ef.y + Math.sin(ang) * 8 * sc;
          const xm = ef.x + Math.cos(ang + 0.3) * 16 * sc;
          const ym = ef.y + Math.sin(ang + 0.3) * 16 * sc;
          const x2 = ef.x + Math.cos(ang - 0.15) * 24 * sc;
          const y2 = ef.y + Math.sin(ang - 0.15) * 24 * sc;
          ctx.strokeStyle = b % 2 === 0 ? '#f3dcff' : '#80e5ff';
          ctx.lineWidth = 1.4 * Math.max(0.7, sc);
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(xm, ym);
          ctx.lineTo(x2, y2);
          ctx.stroke();
        }
        ctx.fillStyle = '#c86bff';
        ctx.beginPath();
        ctx.arc(ef.x, ef.y, 11 * sc, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(ef.x, ef.y, 5.5 * sc, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else if (ef.type === 'traveler_palm_release') {
        drawTravelerPalmRelease(ctx, ef);
      } else if (ef.type === 'anemo_tornado') {
        drawTravelerTornado(ctx, ef);
      } else if (ef.type === 'eren_impact' || ef.type === 'eren_transform' || ef.type === 'eren_steam') {
        if (inView(ef.x, ef.y, 110)) drawErenEffect(ctx, ef);
      } else if (ef.type && ef.type.startsWith('asuna_')) {
        if (inView(ef.x, ef.y, 120)) drawAsunaEffect(ctx, ef);
      } else if (ef.type && ef.type.startsWith('frieren_')) {
        if (inView(ef.x, ef.y, 220)) drawFrierenEffect(ctx, ef);
      } else if (ef.type && ef.type.startsWith('kaguya_')) {
        if (inView(ef.x, ef.y, 220)) drawKaguyaEffect(ctx, ef);
      } else if (ef.type && ef.type.startsWith('aatrox_')) {
        if (inView(ef.x, ef.y, 220)) drawAatroxEffect(ctx, ef);
      } else if (ef.type && ef.type.startsWith('kirito_')) {
        if (inView(ef.x, ef.y, 220)) drawKiritoEffect(ctx, ef);
      } else if (ef.type && ef.type.startsWith('illfang_')) {
        if (inView(ef.x, ef.y, 180)) drawIllfangEffect(ctx, ef);
      } else if (ef.type === 'nahida_camera_wave') {
        const p = 1 - ef.life / ef.maxLife;
        const sz = 24 + p * 80;
        ctx.save();
        ctx.globalAlpha = Math.max(0, 1 - p * 0.8);
        const x = Math.round(ef.x);
        const y = Math.round(ef.y);
        this.drawAkashaCorners(ctx, x, y, Math.round(sz), Math.round(sz * 0.6), '#ffe585');
        this.drawAkashaCorners(ctx, x, y, Math.round(sz * 0.78), Math.round(sz * 0.44), '#b8ff7a');
        this.drawSkandhaSeed(ctx, x, y);
        ctx.restore();
      } else if (ef.type === 'tri_karma_bloom') {
        const p = 1 - ef.life / ef.maxLife;
        ctx.save();
        ctx.globalAlpha = Math.max(0, 1 - p * 0.8);
        const r = 6 + p * 12;
        this.drawAkashaCorners(ctx, Math.round(ef.x), Math.round(ef.y), Math.round(r), Math.round(r), '#b8ff7a');
        this.drawSkandhaSeed(ctx, Math.round(ef.x), Math.round(ef.y));
        ctx.restore();
      } else if (ef.type === 'furina_arkhe') {
        const p = 1 - ef.life / ef.maxLife;
        ctx.save();
        ctx.globalAlpha = 1 - p * 0.9;
        for (let i = 0; i < 5; i++) {
          const a = i * Math.PI * 2 / 5 + p * 0.9;
          const x = ef.x + Math.cos(a) * (10 + p * 25);
          const y = ef.y + Math.sin(a) * (5 + p * 14) - p * 7;
          this.drawFurinaArkhe(ctx, Math.round(x), Math.round(y), ef.pneuma);
        }
        ctx.restore();
      } else if (ef.type === 'furina_burst_curtain') {
        const p = 1 - ef.life / ef.maxLife;
        ctx.save();
        ctx.globalAlpha = Math.max(0, 1 - p * 0.85);
        ctx.fillStyle = 'rgba(76, 194, 255, 0.22)';
        ctx.beginPath();
        ctx.moveTo(ef.x, ef.y - 44);
        ctx.lineTo(ef.x - 42, ef.y + 18);
        ctx.lineTo(ef.x + 42, ef.y + 18);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#ffd452';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(ef.x - 36 * p, ef.y - 28 * p, 72 * p, 48 * p);
        ctx.restore();
      } else if (ef.type === 'boo_tao_burst') {
        const p = 1 - ef.life / ef.maxLife;
        const size = 34 + Math.sin(p * Math.PI) * 18;
        const sweepDir = ef.dir || 1;
        const ang = ef.angle - 0.7 + p * Math.PI * 1.45 * sweepDir;
        const gx = ef.x + Math.cos(ang) * 23;
        const gy = ef.y - 10 + Math.sin(ang) * 11;
        ctx.save();
        for (let i = 1; i < 4; i++) {
          const trail = ang - i * 0.29 * sweepDir;
          const x = Math.round(ef.x + Math.cos(trail) * 23);
          const y = Math.round(ef.y - 10 + Math.sin(trail) * 11);
          ctx.globalAlpha = Math.min(1, ef.life / 10) * (1 - i * 0.2);
          pixelRect(ctx, i % 2 ? '#ffd68e' : '#ff714c', x - 2, y - 2, 4, 4);
        }
        ctx.globalAlpha = Math.min(1, ef.life / 10);
        if (sweepDir < 0) {
          ctx.translate(Math.floor(gx + size / 2), Math.floor(gy - size / 2));
          ctx.scale(-1, 1);
          ctx.drawImage(booSpr, 0, 0, size, size);
        } else {
          ctx.drawImage(booSpr, Math.floor(gx - size / 2), Math.floor(gy - size / 2), size, size);
        }
        ctx.restore();
      } else if (ef.type === 'hutao_fire_thrust') {
        const p = 1 - ef.life / ef.maxLife;
        const tail = Math.round(ef.length * p * 0.35);
        const tip = ef.length;
        const width = Math.round(9 - p * 4);
        ctx.save();
        ctx.translate(ef.x, ef.y);
        ctx.rotate(ef.angle);
        ctx.globalAlpha = 1 - p * 0.8;
        pixelShape(ctx, '#b82d36', [tail, -2, tip - 20, -width, tip, 0, tip - 20, width, tail, 2]);
        pixelShape(ctx, '#ff7843', [tail + 3, -1, tip - 17, -width + 2, tip - 3, 0, tip - 17, width - 2, tail + 3, 1]);
        pixelShape(ctx, '#fff1b4', [tail + 5, 0, tip - 16, -2, tip - 5, 0, tip - 16, 2]);
        ctx.restore();
      } else if (ef.type === 'raiden_e_slash') {
        const p = 1 - ef.life / ef.maxLife;
        ctx.save();
        ctx.globalAlpha = 1 - p * 0.85;
        ctx.translate(ef.x, ef.y);
        ctx.rotate(ef.angle);
        pixelShape(ctx, '#7041ac', [-28, 5, -10, -1, -4, -5, 13, -5, 28, -7, 6, 1, -5, 3]);
        pixelShape(ctx, '#c880ff', [-23, 4, -5, -3, 23, -6, 3, 1]);
        pixelShape(ctx, '#ffffff', [-17, 2, -3, -2, 16, -4, 2, -1]);
        pixelRect(ctx, '#e7befd', -8, -7, 2, 2);
        pixelRect(ctx, '#c880ff', 9, 3, 2, 2);
        ctx.restore();
      } else if (ef.type === 'electro_judgment') {
        const p = 1 - ef.life / ef.maxLife;
        ctx.save();
        ctx.globalAlpha = 1 - p * 0.8;
        ctx.strokeStyle = '#c880ff';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(ef.x + 4, ef.y - 42);
        ctx.lineTo(ef.x - 4, ef.y - 22);
        ctx.lineTo(ef.x + 3, ef.y - 10);
        ctx.lineTo(ef.x, ef.y + 2);
        ctx.stroke();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.restore();
      } else if (ef.type === 'musou_dimension_cut') {
        const p = 1 - ef.life / ef.maxLife;
        const reach = 42 + Math.min(1, p * 4) * 16;
        const width = (1 - p * 0.55) * 9;
        const cos = Math.cos(ef.angle);
        const sin = Math.sin(ef.angle);
        const sx = ef.x - cos * reach - sin * 22;
        const sy = ef.y - sin * reach + cos * 22;
        const ex = ef.x + cos * reach + sin * 24;
        const ey = ef.y + sin * reach - cos * 24;
        const dx = ex - sx;
        const dy = ey - sy;
        const len = Math.hypot(dx, dy) || 1;
        const nx = -dy / len;
        const ny = dx / len;
        const mx = (sx + ex) * 0.5;
        const my = (sy + ey) * 0.5;

        ctx.save();
        ctx.globalAlpha = Math.min(1, ef.life / 8);

        // Outer glowing Electro rift blade
        ctx.fillStyle = '#a84dff';
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(mx + nx * width * 1.15 - dx * 0.12, my + ny * width * 1.15 - dy * 0.12);
        ctx.lineTo(mx + nx * width * 1.45, my + ny * width * 1.45);
        ctx.lineTo(ex, ey);
        ctx.lineTo(mx - nx * width * 1.45, my - ny * width * 1.45);
        ctx.lineTo(mx - nx * width * 1.15 + dx * 0.12, my - ny * width * 1.15 + dy * 0.12);
        ctx.closePath();
        ctx.fill();

        // Dark dimension tear core
        ctx.fillStyle = '#140324';
        ctx.beginPath();
        ctx.moveTo(sx + dx * 0.08, sy + dy * 0.08);
        ctx.lineTo(mx + nx * width * 0.65, my + ny * width * 0.65);
        ctx.lineTo(ex - dx * 0.08, ey - dy * 0.08);
        ctx.lineTo(mx - nx * width * 0.65, my - ny * width * 0.65);
        ctx.closePath();
        ctx.fill();

        // Razor-sharp white-violet edge & center flash line
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(mx + nx * width * 0.85, my + ny * width * 0.85);
        ctx.lineTo(ex, ey);
        ctx.lineTo(mx - nx * width * 0.85, my - ny * width * 0.85);
        ctx.closePath();
        ctx.stroke();
        ctx.restore();
      }
    }

    this.kakashi.draw(ctx);
    this.naruto.draw(ctx);
    this.broly.draw(ctx);
    this.sukuna.draw(ctx);
    this.sasuke.draw(ctx);
    this.emilia.draw(ctx);
    // Particles
    for (const p of this.particles) {
      if (!inView(p.x, p.y, p.size, 0, p.size)) continue;
      ctx.fillStyle = p.color;
      ctx.fillRect(Math.floor(p.x), Math.floor(p.y), p.size, p.size);
    }

    // Ambient wildlife (butterflies, birds, rabbits) & Pixel-art Weather (rain, snow, ash, mist)
    if (this.atmosphere && this.currentMapId !== 'domain') {
      this.atmosphere.drawWildlife(ctx, view, this.tick);
      this.atmosphere.drawWeather(ctx, camX, camY, this.vw, this.vh, this.tick);
    }

    // Dynamic 10-min Day/Night atmospheric lighting + warm light pools (lamps, glowing windows, guards, portals)
    if (this.dayNight && this.currentMapId !== 'domain') {
      const ds = this.dayNight.getState();
      const lights = [
        ...(this.scenery?.getLights ? this.scenery.getLights(ds.lampsLit) : []),
        ...getLivingNpcLights(this.npcs, ds.lampsLit),
        ...this.portals.map(p => ({ x: p.x, y: p.y - 10, r: p.kind === 'realm_portal' ? 54 : 30, flicker: true, color: 'rgba(126, 232, 255, 0.2)' }))
      ];
      this.dayNight.renderLighting(ctx, this.vw, this.vh, camX, camY, lights, this.currentMapId, this.tick);
    }

    ctx.restore();

    ctx = output;
    ctx.imageSmoothingEnabled = false;
    presentScene();

    // Keep text readable above the native pixel frame.
    for (const cd of chestCountdowns) {
      ctx.font = '700 15px "Pixelify Sans", Tahoma, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const label = cd.sec;
      const tw = ctx.measureText(label).width + 12;
      const bx = Math.round(cd.x - tw / 2);
      const by = Math.round(cd.y - 10);
      ctx.fillStyle = 'rgba(12, 16, 28, 0.85)';
      ctx.fillRect(bx, by, Math.ceil(tw), 20);
      ctx.strokeStyle = cd.isSilver ? '#7ce8ff' : '#d4a36a';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(bx, by, Math.ceil(tw), 20);
      ctx.fillStyle = cd.isSilver ? '#c8f4ff' : '#ffe585';
      ctx.fillText(label, Math.round(cd.x), Math.round(by + 10));
    }

    for (const tag of nameTags) {
      ctx.font = tag.isCompanion ? '700 15px "Pixelify Sans", Tahoma, sans-serif' : '700 20px "Pixelify Sans", Tahoma, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const tw = ctx.measureText(tag.name).width + (tag.isCompanion ? 12 : 18);
      const th = tag.isCompanion ? 19 : 24;
      const bx = Math.round(tag.x - tw / 2);
      const by = Math.round(tag.y - th / 2 - (tag.isCompanion ? 4 : 6));

      ctx.fillStyle = 'rgba(8, 12, 24, 0.86)';
      ctx.fillRect(bx, by, Math.ceil(tw), th);
      ctx.strokeStyle = tag.isPlayer ? '#ffd452' : tag.isCompanion ? '#88e8ff' : '#5cf2b8';
      ctx.lineWidth = 2;
      ctx.strokeRect(bx, by, Math.ceil(tw), th);

      ctx.fillStyle = '#000000';
      ctx.fillText(tag.name, Math.round(tag.x) + 1.5, Math.round(by + th / 2 + 1.5));
      ctx.fillStyle = tag.isPlayer ? '#ffe27a' : tag.isCompanion ? '#c7f4ff' : '#a8ffd9';
      ctx.fillText(tag.name, Math.round(tag.x), Math.round(by + th / 2));
    }

    // Enemy HP Bars + Crisp Labels
    for (const hb of hpBars) {
      const bw = 96;
      const bh = 8;
      const bx = Math.round(hb.x - bw / 2);
      const by = Math.round(hb.y - 14);
      const pct = Math.max(0, Math.min(1, hb.hp / hb.maxHp));

      ctx.font = '700 16px "Pixelify Sans", Tahoma, sans-serif';
      ctx.textAlign = 'center';
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#000';
      ctx.strokeText(hb.name, Math.round(hb.x), by - 5);
      ctx.fillStyle = hb.aura ? (ELEMENTS[hb.aura]?.color || '#fff') : '#f0d8a8';
      ctx.fillText(hb.name, Math.round(hb.x), by - 5);

      ctx.fillStyle = '#121524';
      ctx.fillRect(bx - 1, by - 1, bw + 2, bh + 2);
      ctx.fillStyle = hb.hp / hb.maxHp > 0.35 ? '#e64c4c' : '#ff9f43';
      ctx.fillRect(bx, by, Math.round(bw * pct), bh);
    }

    // Portal labels
    for (const pt of portalTags) {
      ctx.font = '700 17px "Pixelify Sans", Tahoma, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const tw = ctx.measureText(pt.label).width + 16;
      const bx = Math.round(pt.x - tw / 2);
      const by = Math.round(pt.y - 11);
      ctx.fillStyle = 'rgba(10, 26, 48, 0.9)';
      ctx.fillRect(bx, by, Math.ceil(tw), 22);
      ctx.strokeStyle = '#7ce0ff';
      ctx.lineWidth = 2;
      ctx.strokeRect(bx, by, Math.ceil(tw), 22);
      ctx.fillStyle = '#a8f0ff';
      ctx.fillText(pt.label, Math.round(pt.x), Math.round(by + 11));
    }

    // [F] Interact indicator above tree/portals/chests/NPCs
    const nearest = this.getNearestInteractable();
    if (nearest) {
      const worldX = nearest.type === 'tree' || nearest.type === 'portal' ? nearest.data.x : (nearest.data.tx + 0.5) * 16;
      const worldY = nearest.type === 'tree' ? nearest.data.y - 24 : nearest.type === 'portal' ? nearest.data.y - 8 : nearest.data.ty * 16;
      const ix = (worldX - camX) * S;
      const iy = (worldY - 18 + Math.round(Math.sin(this.tick * 0.14) * 2) - camY) * S;
      ctx.fillStyle = '#ffd452';
      ctx.fillRect(Math.round(ix - 15), Math.round(iy), 30, 26);
      ctx.strokeStyle = '#1a1204';
      ctx.lineWidth = 3;
      ctx.strokeRect(Math.round(ix - 15), Math.round(iy), 30, 26);
      ctx.fillStyle = '#1a1204';
      ctx.font = '700 20px "Pixelify Sans", Tahoma, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('F', Math.round(ix), Math.round(iy + 14));
    }

    // Crisp Floating Damage / Rewards Text
    for (const f of this.floatingTexts) {
      if (!inView(f.x, f.y, 8 + String(f.text).length * 5, 12, 12)) continue;
      const fx = Math.round((f.x - camX) * S);
      const fy = Math.round((f.y - camY) * S);
      ctx.font = '700 22px "Pixelify Sans", Tahoma, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#000000';
      ctx.strokeText(f.text, fx, fy);
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, fx, fy);
    }
    ctx.textBaseline = 'alphabetic';
  }

  renderMinimap(canvas) {
    if (!canvas || !this.mapGrid) return;
    const ctx = canvas.getContext('2d');
    const mw = canvas.width;
    const mh = canvas.height;
    const tilePx = 3; // 3px per tile -> shows ~30x30 tiles around player
    const ptx = this.player.x / 16;
    const pty = this.player.y / 16;
    const cx = mw / 2;
    const cy = mh / 2;

    const offsetX = Math.floor(cx - ptx * tilePx);
    const offsetY = Math.floor(cy - pty * tilePx);
    const terrain = this.minimapTerrain ??= { canvas: document.createElement('canvas') };
    if (terrain.grid !== this.mapGrid || terrain.offsetX !== offsetX || terrain.offsetY !== offsetY ||
        terrain.canvas.width !== mw || terrain.canvas.height !== mh) {
      terrain.grid = this.mapGrid;
      terrain.offsetX = offsetX;
      terrain.offsetY = offsetY;
      if (terrain.canvas.width !== mw) terrain.canvas.width = mw;
      if (terrain.canvas.height !== mh) terrain.canvas.height = mh;
      const ground = terrain.canvas.getContext('2d');
      ground.fillStyle = this.currentMapId === 'domain' ? '#14192b' : '#2a5a36';
      ground.fillRect(0, 0, mw, mh);
      const firstCol = Math.max(0, Math.floor(-offsetX / tilePx));
      const endCol = Math.min(this.cols, Math.ceil((mw - offsetX) / tilePx));
      const firstRow = Math.max(0, Math.floor(-offsetY / tilePx));
      const endRow = Math.min(this.rows, Math.ceil((mh - offsetY) / tilePx));
      for (let y = firstRow; y < endRow; y++) {
        const row = this.mapGrid[y];
        for (let x = firstCol; x < endCol; x++) {
          const color = this.minimapPalette[row[x]];
          if (!color) continue;
          ground.fillStyle = color;
          ground.fillRect(offsetX + x * tilePx, offsetY + y * tilePx, tilePx, tilePx);
        }
      }
    }
    ctx.drawImage(terrain.canvas, 0, 0);

    // Portals / Waypoints (cyan)
    for (const pt of this.portals) {
      const px = cx + (pt.x / 16 - ptx) * tilePx;
      const py = cy + (pt.y / 16 - pty) * tilePx;
      ctx.fillStyle = '#63e2ff';
      ctx.fillRect(Math.floor(px - 1), Math.floor(py - 1), 3, 3);
    }

    // Unopened Chests (gold / purple)
    for (const c of this.chests) {
      if (c.opened) continue;
      const px = cx + (c.tx + 0.5 - ptx) * tilePx;
      const py = cy + (c.ty + 0.5 - pty) * tilePx;
      ctx.fillStyle = c.isBossChest ? '#e085ff' : c.tier === 'silver' ? '#c8e8ff' : '#ffd452';
      ctx.fillRect(Math.floor(px - 1), Math.floor(py - 1), 2, 2);
    }

    // Boss marker (red)
    for (const en of this.enemies) {
      if (en.respawnTimer !== 0 || en.kind !== 'boss') continue;
      const px = cx + (en.x / 16 - ptx) * tilePx;
      const py = cy + (en.y / 16 - pty) * tilePx;
      ctx.fillStyle = '#ff452e';
      ctx.fillRect(Math.floor(px - 2), Math.floor(py - 2), 4, 4);
    }

    // Player center arrow
    const dir = this.player.facingLeft ? -1 : 1;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(cx + dir * 4, cy);
    ctx.lineTo(cx - dir * 3, cy - 3);
    ctx.lineTo(cx - dir * 3, cy + 3);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#63e2ff';
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  drawFurinaStage(ctx, x, y, stacks) {
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    const light = 0.7 + Math.sin(this.tick * 0.12) * 0.15;
    pixelShape(ctx, 'rgba(75, 169, 247, 0.15)', [-29, -44, -23, -44, -4, 9, -43, 9]);
    pixelShape(ctx, 'rgba(120, 203, 255, 0.13)', [23, -44, 29, -44, 43, 9, 4, 9]);
    pixelShape(ctx, 'rgba(15, 35, 75, 0.8)', [-43, 0, -35, -12, -17, -19, 17, -19, 35, -12, 43, 0, 43, 8, 34, 17, 15, 23, -15, 23, -34, 17, -43, 8]);
    pixelShape(ctx, '#d6b66d', [-43, 0, -35, -12, -17, -18, 17, -18, 35, -12, 43, 0, 35, 12, 17, 18, -17, 18, -35, 12]);
    pixelShape(ctx, '#213d69', [-40, 0, -32, -10, -16, -16, 16, -16, 32, -10, 40, 0, 32, 10, 16, 16, -16, 16, -32, 10]);
    pixelShape(ctx, 'rgba(85, 192, 254, 0.27)', [-31, 0, -24, -8, -10, -12, 10, -12, 24, -8, 31, 0, 24, 7, 10, 12, -10, 12, -24, 7]);
    for (let i = 0; i < 6; i++) {
      const lit = stacks > i * 50;
      pixelRect(ctx, lit ? '#ffe5a2' : '#527099', -18 + i * 7, 15, 3, 2);
      const bx = Math.round(Math.cos(i * Math.PI / 3 + this.tick * 0.02) * 33);
      const by = -Math.floor((this.tick * 0.45 + i * 11) % 39);
      ctx.globalAlpha = lit ? light : light * 0.45;
      this.drawFurinaBubble(ctx, bx, by, 2 + i % 2);
    }
    ctx.restore();
  }

  getFurinaGuestPosition(x, y, index) {
    const phase = this.tick * 0.05 + index * Math.PI * 2 / 3;
    const radius = index < 0 ? 22 : 26;
    return {
      x: x + Math.cos(phase) * radius,
      y: y - (index < 0 ? 19 : 12) + Math.sin(phase) * 10 + Math.round(Math.sin(this.tick * 0.14 + index) * 2)
    };
  }

  drawFurinaGuests(ctx, x, y, singer) {
    const guests = singer ? ['singer_of_waters'] : FURINA_GUESTS;
    for (const [idx, key] of guests.entries()) {
      const pos = this.getFurinaGuestPosition(x, y, singer ? -1 : idx);
      const sprite = getSpriteCanvas(key);
      const width = sprite.width * 1.2;
      const height = sprite.height * 1.2;
      const sx = Math.round(pos.x);
      const sy = Math.round(pos.y);
      ctx.drawImage(sprite, Math.round(sx - width / 2), Math.round(sy - height / 2), Math.round(width), Math.round(height));
      const drift = (this.tick + idx * 13) % 30;
      this.drawFurinaBubble(ctx, sx + 8, sy - 4 - Math.floor(drift / 4), 2);
    }
  }

  drawFurinaBubble(ctx, x, y, radius) {
    ctx.fillStyle = 'rgba(71, 178, 239, 0.25)';
    ctx.strokeStyle = '#86dfff';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    pixelRect(ctx, '#e8faff', x - 1, y - 1, 1, 1);
  }

  drawFurinaArkhe(ctx, x, y, pneuma) {
    ctx.save();
    ctx.translate(x, y);
    if (pneuma) {
      pixelShape(ctx, '#ceaa60', [0, -6, 2, -2, 5, 0, 2, 2, 0, 6, -2, 2, -5, 0, -2, -2]);
      pixelShape(ctx, '#fff2b3', [0, -5, 1, -1, 4, 0, 1, 1, 0, 4, -1, 1, -4, 0, -1, -1]);
    } else {
      pixelShape(ctx, '#173f7d', [0, -6, 4, 0, 4, 3, 2, 5, -2, 5, -4, 3, -4, 0]);
      pixelShape(ctx, '#7ce0ff', [0, -4, 2, 0, 2, 3, -2, 3, -2, 0]);
    }
    ctx.restore();
  }

  drawFurinaWeapon(ctx, actor, direction, pose, pneuma) {
    const axis = getFacingAxis(direction);
    const side = direction === 'left' || direction === 'up' ? -1 : 1;
    const progress = pose ? (this.tick - pose.start) / pose.duration : 1;
    const swings = progress < 1 && (pose.state === 'attack' || pose.state === 'charged');
    const extend = swings ? Math.sin(progress * Math.PI) * 6 : 0;
    const weapon = actor.kind === 'player' ? this.getEquippedWeapon(actor.charItem) : ITEMS.harbinger_of_dawn;
    const sprite = getPixelSpriteCanvas(weapon.sprite, weapon);
    ctx.save();
    ctx.translate(Math.round(actor.x + side * 8 + axis.x * extend), Math.round(actor.y - 11 + axis.y * extend));
    const angle = swings ? Math.atan2(axis.y, axis.x) + Math.PI / 2 + (progress - 0.5) * 1.7 : side * 0.25;
    ctx.rotate(angle);
    if (swings && pneuma) pixelRect(ctx, 'rgba(255, 225, 154, 0.54)', -1, -15, 2, 14);
    ctx.rotate(-Math.PI / 4);
    ctx.drawImage(sprite, -5, -13, 18, 18);
    ctx.restore();
  }

  drawAkashaCorners(ctx, x, y, halfW, halfH, color) {
    const len = Math.min(8, halfW, halfH);
    for (const dy of [-halfH, halfH - 2]) {
      pixelRect(ctx, color, x - halfW, y + dy, len, 2);
      pixelRect(ctx, color, x + halfW - len, y + dy, len, 2);
    }
    for (const dx of [-halfW, halfW - 2]) {
      pixelRect(ctx, color, x + dx, y - halfH, 2, len);
      pixelRect(ctx, color, x + dx, y + halfH - len, 2, len);
    }
  }

  drawSkandhaSeed(ctx, x, y) {
    ctx.save();
    ctx.translate(x, y);
    pixelShape(ctx, '#294b30', [0, -6, 3, -3, 6, 0, 3, 3, 0, 6, -3, 3, -6, 0, -3, -3]);
    pixelShape(ctx, '#9ce663', [0, -5, 2, -2, 5, 0, 2, 2, 0, 5, -2, 2, -5, 0, -2, -2]);
    pixelRect(ctx, '#dfc67c', -2, -2, 4, 4);
    pixelRect(ctx, '#faffd0', -1, -1, 2, 2);
    ctx.restore();
  }

  drawHuTaoBlossom(ctx, x, y) {
    ctx.save();
    ctx.translate(x, y);
    pixelShape(ctx, '#581b25', [-6, -2, -2, -3, 0, -6, 2, -3, 6, -2, 4, 2, 2, 2, 0, 5, -2, 2, -4, 2]);
    pixelShape(ctx, '#ef5a44', [-5, -1, -1, -2, 0, -5, 1, -2, 5, -1, 3, 1, 1, 1, 0, 4, -1, 1, -3, 1]);
    pixelRect(ctx, '#ffdc8b', -1, -1, 2, 2);
    ctx.restore();
  }

  drawDirectionalPolearm(ctx, actor, direction, pose, musou, pyro = false) {
    const axis = getFacingAxis(direction);
    const side = direction === 'up' || direction === 'left' ? -1 : 1;
    const isHuTao = actor.sprite === 'char_hutao';
    const elapsed = pose ? this.tick - pose.start : Infinity;
    const attacking = elapsed < (pose?.duration ?? 0);
    const progress = attacking ? elapsed / pose.duration : 0;
    const thrust = Math.sin(progress * Math.PI);
    const x = Math.round(actor.x + side * (isHuTao ? 9 : 7) + axis.x * thrust * 7);
    const y = Math.round(actor.y - 10 + axis.y * thrust * 6);
    let angle = 0.28 * side;
    if (attacking) {
      const swing = isHuTao && pose.combo % 2 === 1 ? -1 : 1;
      const sweep = pose.state === 'charged' ? 0 : (progress - 0.5) * (musou ? 1.7 : 1.1) * swing;
      angle = Math.atan2(axis.y, axis.x) + Math.PI / 2 + sweep;
    }

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    if (musou) {
      pixelShape(ctx, '#6936a9', [-3, -2, -4, -13, -2, -20, 2, -24, 4, -18, 4, -9, 3, -2]);
      pixelShape(ctx, '#c880ff', [-2, -3, -2, -16, 2, -22, 3, -16, 2, -3]);
      pixelShape(ctx, '#fff1ff', [0, -3, 0, -15, 2, -20, 2, -14, 1, -3]);
      pixelRect(ctx, '#382456', -1, 0, 2, 5);
      pixelRect(ctx, '#b97e58', -3, -2, 6, 2);
      pixelRect(ctx, '#ffe7aa', -2, -2, 4, 1);
      pixelRect(ctx, '#d49eff', -1, 4, 2, 1);
    } else {
      const remoteWeapon = isHuTao ? actor.remote?.hutaoWeapon : actor.remote?.raidenWeapon;
      const wpn = actor.kind === 'player' ? this.getEquippedWeapon(actor.charItem)
        : ITEMS[remoteWeapon] || (isHuTao ? ITEMS.homa : ITEMS.black_tassel);
      const sprite = getPixelSpriteCanvas(wpn.sprite, wpn);
      if (pyro) {
        pixelShape(ctx, '#ff6438', [0, -25, 4, -17, 2, -10, -2, -11, -3, -17]);
        pixelShape(ctx, '#ffe5a5', [0, -23, 2, -17, 0, -13, -1, -17]);
        const flicker = this.tick % 9;
        pixelRect(ctx, '#fc9159', 3, -17 - flicker, 1, 2);
      }
      ctx.rotate(-Math.PI / 4);
      ctx.drawImage(sprite, -7, -15, 23, 23);
    }
    ctx.restore();
  }

  drawEquippedWeapon(ctx, actor, dx, dy, dw, dh) {
    const wpn = this.getEquippedWeapon(actor.charItem);
    const wSpr = getPixelSpriteCanvas(wpn.sprite, wpn);
    const dir = actor.facingLeft ? -1 : 1;

    // Gojo's arms are drawn with the sprite. Render the Infinity barrier here.
    if (actor.charItem.id === 'gojo') {
      const charges = actor.kind === 'player' ? (this.player.gojoInfinityCharges ?? 3) : 3;
      if (charges > 0) {
        ctx.save();
        ctx.strokeStyle = 'rgba(128, 224, 255, 0.82)';
        ctx.lineWidth = 1.15;
        ctx.beginPath();
        ctx.arc(actor.x, dy + dh * 0.52, 13.5 + Math.sin(this.tick * 0.16) * 0.7, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      return;
    }

    const isCatalyst = wpn.weaponType === 'catalyst';

    // Catalysts float gracefully beside the character instead of being swung by hand
    if (isCatalyst) {
      const floatY = Math.sin(this.tick * 0.1) * 1.6;
      const catX = actor.x - dir * (dw * 0.56);
      const catY = dy + dh * 0.44 + floatY;
      ctx.save();
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(wSpr, Math.round(catX - 6), Math.round(catY - 6), 12, 12);
      ctx.restore();
      return;
    }

    const effType = wpn.weaponType;
    const shoulderX = actor.x + dir * (dw * 0.28);
    const shoulderY = dy + dh * 0.64;
    const walkBob = this.player.moving ? Math.sin(this.tick * 0.28) : Math.sin(this.tick * 0.08) * 0.3;

    let angle = effType === 'bow' ? -0.22 : effType === 'polearm' ? 0.22 : 0.36;
    let handX = actor.x + dir * (dw * (this.player.facingDir === 'up' ? 0.36 : 0.32));
    let handY = dy + dh * 0.66 + walkBob * 0.8;

    if (this.player.moving && this.player.attackTimer <= 0) {
      handX += dir * walkBob * 0.5;
      angle += walkBob * 0.08;
    }

    if (this.player.attackTimer > 0) {
      const p = 1 - this.player.attackTimer / this.player.attackDuration;
      if (effType === 'bow') {
        handX = shoulderX + dir * 4;
        handY = shoulderY - 1;
        angle = -0.4 + Math.sin(p * Math.PI) * 0.14;
      } else if ((this.player.attackCombo === 1 || this.player.attackCombo === 2) && effType === 'polearm') {
        const reach = Math.sin(p * Math.PI) * (this.player.attackCombo === 2 ? 8.5 : 7);
        handX = shoulderX + dir * (2 + reach);
        handY = shoulderY;
        angle = this.player.attackCombo === 2 ? 1.15 : 0.86;
      } else {
        const sweep = -1.1 + p * 2.45;
        handX = shoulderX + dir * (2 + Math.cos(sweep) * 4.2);
        handY = shoulderY + Math.sin(sweep) * 4.2;
        angle = sweep + 0.3;
      }
    }

    const wSize = wpn.weaponType === 'polearm' || wpn.weaponType === 'claymore' ? 18 : 14;

    // Only extend a pixel sleeve + hand during active attack swings so idle/walk uses the sprite's natural arm
    if (this.player.attackTimer > 0) {
      const midX = Math.round((shoulderX + handX) * 0.5);
      const midY = Math.round((shoulderY + handY) * 0.5);
      ctx.fillStyle = '#181424';
      ctx.fillRect(midX - 1, midY - 1, 3, 3);
      ctx.fillStyle = '#ffe0cc';
      ctx.fillRect(midX, midY, 2, 2);
    }

    // Draw weapon anchored firmly at the hand's grip
    ctx.save();
    ctx.translate(handX, handY);
    if (dir < 0) ctx.scale(-1, 1);
    ctx.rotate(angle);

    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(wSpr, -3, -wSize + 3, wSize, wSize);
    ctx.restore();

    // Small pixel hand grip over weapon hilt
    ctx.fillStyle = '#ffe0cc';
    ctx.fillRect(Math.round(handX - 1), Math.round(handY - 1), 2, 2);
  }

  drawDomainTile(ctx, ch, px, py, tx, ty) {
    const seed = (tx * 17 + ty * 23) % 29;
    const rect = (color, x, y, w, h) => pixelRect(ctx, color, px + x, py + y, w, h);
    rect((tx + ty) % 2 ? '#242a3b' : '#292e40', 0, 0, 16, 16);

    if (ch === '#') {
      rect('#282639', 0, 0, 16, 16);
      rect('#51465f', 0, 0, 16, 5);
      rect('#74647b', 1, 0, 14, 1);
      rect('#958088', 1, 2, 6, 1);
      rect('#423d55', 0, 5, 16, 7);
      rect('#57516b', tx % 2 ? 1 : 7, 6, 7, 2);
      rect('#353345', 0, 10, 16, 1);
      rect('#353345', 9, 6, 1, 4);
      if (seed < 7) rect('#597d72', 3 + seed, 4, 3, 2);
      return;
    }

    if (ch === 'p') {
      rect('#464054', 0, 0, 16, 16);
      const topJoint = tx % 2 === 0 ? 6 : 11;
      rect('#514b60', 1, 1, topJoint - 1, 6);
      rect('#514b60', topJoint + 2, 1, 13 - topJoint, 6);
      rect('#3c384f', 0, 7, 16, 1);
      rect('#534b5f', 1, 9, 14, 6);
      rect('#353346', 0, 15, 16, 1);
      if (tx === 9 || tx === 14) {
        rect('#657f78', 7, 3, 2, 3);
        rect('#81a298', 6, 6, 4, 2);
        rect('#657f78', 7, 8, 2, 3);
      } else if (seed < 8) {
        rect('#797080', 2 + seed, 11, 3, 1);
      }
      return;
    }

    if (ch === 'L') {
      const flame = Math.sin(this.tick * 0.15 + tx) > 0 ? 1 : 0;
      rect('#3d4054', 3, 12, 10, 3);
      rect('#5d5f73', 5, 9, 6, 3);
      rect('#4c5269', 6, 3, 4, 7);
      rect('#416262', 4, 3, 8, 5);
      rect('#75ac9d', 6, 2 - flame, 4, 6 + flame);
      rect('#bce6bd', 7, 2 - flame, 2, 3);
      return;
    }

    if (seed < 11) {
      rect('#3e4254', 3 + seed % 7, 10, 5, 1);
      rect('#35394b', 4 + seed % 8, 11, 3, 1);
    }
  }
}
