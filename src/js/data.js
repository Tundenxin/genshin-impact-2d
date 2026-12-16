// Genshin Impact 2D Pixel Wish Simulator - Data & Exact Rates

const ELEMENTS = {
  pyro:    { id: 'pyro',    nameVi: 'Hỏa',  nameEn: 'Pyro',    color: '#ff6b4a', bg: '#4a1b16' },
  hydro:   { id: 'hydro',   nameVi: 'Thủy', nameEn: 'Hydro',   color: '#4cc2ff', bg: '#15344d' },
  electro: { id: 'electro', nameVi: 'Lôi',  nameEn: 'Electro', color: '#c47dff', bg: '#2f194a' },
  cryo:    { id: 'cryo',    nameVi: 'Băng', nameEn: 'Cryo',    color: '#8ce8ff', bg: '#1b3b4a' },
  anemo:   { id: 'anemo',   nameVi: 'Phong',nameEn: 'Anemo',   color: '#5cf2b8', bg: '#133d32' },
  geo:     { id: 'geo',     nameVi: 'Nham', nameEn: 'Geo',     color: '#ffc64a', bg: '#453111' },
  dendro:  { id: 'dendro',  nameVi: 'Thảo', nameEn: 'Dendro',  color: '#96e64a', bg: '#243d14' },
};

const ITEMS = {
  // === 5-STAR LIMITED CHARACTERS ===
  hutao: {
    id: 'hutao', name: 'Hu Tao', titleVi: 'Tuyệt Diệu Đường Chủ', titleEn: 'Fragrance in Thaw',
    rarity: 5, type: 'character', element: 'pyro', weaponType: 'polearm', sprite: 'char_hutao',
    quoteVi: 'Hì hì, lại gặp nhau rồi! Mua một tặng một nhé?', quoteEn: 'Hehe, fancy meeting you here!'
  },
  furina: {
    id: 'furina', name: 'Furina', titleVi: 'Độc Diễn Vô Tận', titleEn: 'Endless Solo of Solitude',
    rarity: 5, type: 'character', element: 'hydro', weaponType: 'sword', sprite: 'char_furina',
    quoteVi: 'Hãy để thế giới chứng kiến màn trình diễn vĩ đại nhất!', quoteEn: 'Let the world come alive!'
  },
  raiden: {
    id: 'raiden', name: 'Raiden Shogun', titleVi: 'Nhất Tâm Tịnh Thổ', titleEn: 'Plane of Euthymia',
    rarity: 5, type: 'character', element: 'electro', weaponType: 'polearm', sprite: 'char_raiden',
    quoteVi: 'Vô niệm đoạn tuyệt. Ánh chớp vĩnh hằng!', quoteEn: 'Inactivity serves no purpose whatsoever.'
  },
  nahida: {
    id: 'nahida', name: 'Nahida', titleVi: 'Bạch Thảo Tịnh Hoa', titleEn: 'Physic of Purity',
    rarity: 5, type: 'character', element: 'dendro', weaponType: 'catalyst', sprite: 'char_nahida',
    quoteVi: 'Ta đã mơ thấy một giấc mơ thật đẹp về tri thức.', quoteEn: 'I had a dream about knowledge.'
  },
  aether: {
    id: 'aether', name: 'Aether', titleVi: 'Nhà Lữ Hành (Nam)', titleEn: 'Outlander (Aether)',
    rarity: 5, type: 'character', element: 'anemo', weaponType: 'sword', sprite: 'char_aether',
    quoteVi: 'Ngôi sao xa xôi ấy cuối cùng cũng sẽ soi sáng đường về của anh em ta.', quoteEn: 'The stars will light our path home one day.'
  },
  lumine: {
    id: 'lumine', name: 'Lumine', titleVi: 'Nhà Lữ Hành (Nữ)', titleEn: 'Outlander (Lumine)',
    rarity: 5, type: 'character', element: 'anemo', weaponType: 'sword', sprite: 'char_lumine',
    quoteVi: 'Những bông hoa Inteyvat kia luôn nở rộ ở điểm khởi đầu của hành trình.', quoteEn: 'Those Inteyvat flowers still bloom where our journey began.'
  },
  zhongli: {
    id: 'zhongli', name: 'Zhongli', titleVi: 'Nham Vương Đế Quân', titleEn: 'Vago Mundo',
    rarity: 5, type: 'character', element: 'geo', weaponType: 'polearm', sprite: 'char_zhongli',
    quoteVi: 'Thiên động vạn tượng. Khế ước đã định!', quoteEn: 'I will have order.'
  },
  kazuha: {
    id: 'kazuha', name: 'Kaedehara Kazuha', titleVi: 'Lá Đỏ Đuổi Sóng', titleEn: 'Scarlet Leaves Pursue Wild Waves',
    rarity: 5, type: 'character', element: 'anemo', weaponType: 'sword', sprite: 'char_kazuha',
    quoteVi: 'Gió thu thổi qua, lá phong rơi khắp chốn.', quoteEn: 'Clouds hide, the birds call!'
  },
  ayaka: {
    id: 'ayaka', name: 'Kamisato Ayaka', titleVi: 'Bạch Hạc Sương Hoa', titleEn: 'Frostflake Heron',
    rarity: 5, type: 'character', element: 'cryo', weaponType: 'sword', sprite: 'char_ayaka',
    quoteVi: 'Kamisato lưu kiếm thuật — Băng tuyết khai hoa!', quoteEn: 'A blade embraces its duty as a jewelers cherishes their gems.'
  },
  arlecchino: {
    id: 'arlecchino', name: 'Arlecchino', titleVi: 'Ánh Trăng Cô Độc', titleEn: 'Dire Balemoon',
    rarity: 5, type: 'character', element: 'pyro', weaponType: 'polearm', sprite: 'char_arlecchino',
    quoteVi: 'Dưới ánh trăng đỏ, tro tàn sẽ lên tiếng.', quoteEn: 'Every debt must be repaid.'
  },
  broly: {
    id: 'broly', name: 'Broly', titleVi: 'Siêu Xayda Huyền Thoại', titleEn: 'The Legendary Super Saiyan',
    rarity: 5, type: 'character', element: 'geo', weaponType: 'catalyst', sprite: 'char_broly', crossover: true,
    quoteVi: 'Nguồn sức mạnh này chỉ mới bắt đầu.', quoteEn: 'This power is only the beginning.'
  },
  gojo: {
    id: 'gojo', name: 'Gojo Satoru', titleVi: 'Chú Thuật Sư Mạnh Nhất', titleEn: 'The Honored One',
    rarity: 5, type: 'character', element: 'electro', weaponType: 'catalyst', sprite: 'char_gojo', crossover: true,
    quoteVi: 'Trên trời dưới đất, chỉ mình ta là tôn quý.', quoteEn: 'Throughout Heaven and Earth, I alone am the honored one.'
  },
  kakashi: {
    id: 'kakashi', name: 'Kakashi Hatake', titleVi: 'Ninja Sao Chép', titleEn: 'Copy Ninja',
    rarity: 5, type: 'character', element: 'electro', weaponType: 'sword', sprite: 'char_kakashi', crossover: true,
    quoteVi: 'Quan sát trước. Ra tay đúng lúc. Luôn để ý đến đồng đội.',
    quoteEn: 'Watch first. Strike at the right moment. Keep an eye on your team.'
  },
  naruto: {
    id: 'naruto', name: 'Naruto Uzumaki', titleVi: 'Ninja Của Làng Lá', titleEn: 'Shinobi of the Hidden Leaf',
    rarity: 5, type: 'character', element: 'anemo', weaponType: 'catalyst', sprite: 'char_naruto', crossover: true,
    quoteVi: 'Tớ sẽ tự chọn con đường ninja của mình!',
    quoteEn: 'I’ll choose my own path as a shinobi!'
  },
  sukuna: {
    id: 'sukuna', name: 'Ryomen Sukuna', titleVi: 'Vua Lời Nguyền', titleEn: 'King of Curses',
    rarity: 5, type: 'character', element: 'pyro', weaponType: 'catalyst', sprite: 'char_sukuna', crossover: true,
    quoteVi: 'Cứ thử bước vào lãnh địa của ta.',
    quoteEn: 'Go ahead. Step into my domain.'
  },
  sasuke: {
    id: 'sasuke', name: 'Sasuke Uchiha', titleVi: 'Người Kế Thừa Sharingan', titleEn: 'Heir of the Sharingan',
    rarity: 5, type: 'character', element: 'electro', weaponType: 'sword', sprite: 'char_sasuke', crossover: true,
    quoteVi: 'Ta sẽ tự chọn con đường của mình.',
    quoteEn: 'I will choose my own path.'
  },
  emilia: {
    id: 'emilia', name: 'Emilia', titleVi: 'Tinh Linh Thuật Sư Tóc Bạc', titleEn: 'Silver-Haired Spirit Arts User',
    rarity: 5, type: 'character', element: 'cryo', weaponType: 'catalyst', sprite: 'char_emilia', crossover: true,
    quoteVi: 'Mình sẽ bảo vệ những người đang tin tưởng vào mình.',
    quoteEn: 'I will protect the people who are counting on me.'
  },
  frieren: {
    id: 'frieren', name: 'Frieren', titleVi: 'Pháp Sư Du Hành', titleEn: 'Wandering Mage',
    rarity: 5, type: 'character', element: 'anemo', weaponType: 'catalyst', sprite: 'char_frieren', crossover: true,
    quoteVi: 'Vẫn còn nhiều phép thuật để khám phá.',
    quoteEn: 'There is still plenty of magic to discover.'
  },
  eren: {
    id: 'eren', name: 'Eren Yeager', titleVi: 'Titan Tiến Công', titleEn: 'Attack Titan',
    rarity: 5, type: 'character', element: 'pyro', weaponType: 'sword', sprite: 'char_eren', crossover: true,
    quoteVi: 'Tiến lên phía trước. Dù có chết, dù sau khi chết.',
    quoteEn: 'Keep moving forward. Even if you die, even after you die.'
  },
  asuna: {
    id: 'asuna', name: 'Asuna Yuuki', titleVi: 'Tia Chớp', titleEn: 'The Flash',
    rarity: 5, type: 'character', element: 'cryo', weaponType: 'sword', sprite: 'char_asuna', crossover: true,
    quoteVi: 'Hãy cùng nhau sống sót và phá đảo thế giới này!',
    quoteEn: 'Let us survive and clear this world together!'
  },
  kaguya: {
    id: 'kaguya', name: 'Kaguya Otsutsuki', titleVi: 'Thủy Tổ Chakra', titleEn: 'Progenitor of Chakra',
    rarity: 5, type: 'character', element: 'electro', weaponType: 'catalyst', sprite: 'char_kaguya', crossover: true,
    quoteVi: 'Mọi chakra trên thế gian này đều thuộc về ta.',
    quoteEn: 'All chakra in this world belongs to me.'
  },
  aatrox: {
    id: 'aatrox', name: 'Aatrox', titleVi: 'Quỷ Kiếm Darkin', titleEn: 'The Darkin Blade',
    rarity: 5, type: 'character', element: 'pyro', weaponType: 'claymore', sprite: 'char_aatrox', crossover: true,
    quoteVi: 'Ta không phải kẻ thù của ngươi. Ta là KẺ THÙ CỦA THẾ GIỚI!',
    quoteEn: 'I am not your enemy. I am THE enemy!'
  },
  kirito: {
    id: 'kirito', name: 'Kirito', titleVi: 'Hắc Kiếm Sĩ', titleEn: 'The Black Swordsman',
    rarity: 5, type: 'character', element: 'electro', weaponType: 'sword', sprite: 'char_kirito', crossover: true,
    quoteVi: 'Starburst Stream! Nhanh hơn nữa… vượt qua giới hạn hệ thống!',
    quoteEn: 'Starburst Stream! Faster… push past the system limits!'
  },

  // === 5-STAR STANDARD CHARACTERS ===
  diluc: {
    id: 'diluc', name: 'Diluc', titleVi: 'Mặt Tối Của Bình Minh', titleEn: 'The Dark Side of Dawn',
    rarity: 5, type: 'character', element: 'pyro', weaponType: 'claymore', sprite: 'char_diluc',
    quoteVi: 'Bình minh sẽ xua tan bóng tối.', quoteEn: 'Retribution!'
  },
  keqing: {
    id: 'keqing', name: 'Keqing', titleVi: 'Sấm Chớp Ngang Trời', titleEn: 'Driving Thunder',
    rarity: 5, type: 'character', element: 'electro', weaponType: 'sword', sprite: 'char_keqing',
    quoteVi: 'Đừng trì hoãn! Thời gian không chờ đợi ai.', quoteEn: 'Come on. Enough procrastinating.'
  },
  mona: {
    id: 'mona', name: 'Mona', titleVi: 'Thủy Kính Thiên Tinh', titleEn: 'Astral Reflection',
    rarity: 5, type: 'character', element: 'hydro', weaponType: 'catalyst', sprite: 'char_mona',
    quoteVi: 'Vận mệnh đã được viết trên các vì sao!', quoteEn: 'Decided by destiny!'
  },
  qiqi: {
    id: 'qiqi', name: 'Qiqi', titleVi: 'Đêm Băng Hồi Sinh', titleEn: 'Icy Resurrection',
    rarity: 5, type: 'character', element: 'cryo', weaponType: 'sword', sprite: 'char_qiqi',
    quoteVi: 'Tôi là Qiqi... Tôi quên mất mình định nói gì rồi.', quoteEn: 'I am Qiqi. I am a zombie...'
  },
  jean: {
    id: 'jean', name: 'Jean', titleVi: 'Kỵ Sĩ Bồ Công Anh', titleEn: 'Dandelion Knight',
    rarity: 5, type: 'character', element: 'anemo', weaponType: 'sword', sprite: 'char_jean',
    quoteVi: 'Ngọn gió, hãy nghe lời ta!', quoteEn: 'Wind, hear me!'
  },
  tighnari: {
    id: 'tighnari', name: 'Tighnari', titleVi: 'Dạo Bước Rừng Xanh', titleEn: 'Verdant Strider',
    rarity: 5, type: 'character', element: 'dendro', weaponType: 'bow', sprite: 'char_tighnari',
    quoteVi: 'Hãy cẩn thận với bào tử trong rừng nhé.', quoteEn: 'Let us nip that in the bud!'
  },
  dehya: {
    id: 'dehya', name: 'Dehya', titleVi: 'Sư Tử Lửa Sa Mạc', titleEn: 'Flame-Mane',
    rarity: 5, type: 'character', element: 'pyro', weaponType: 'claymore', sprite: 'char_dehya',
    quoteVi: 'Sa mạc nóng bỏng nhưng ý chí còn rực cháy hơn!', quoteEn: 'Watch out, here comes trouble!'
  },

  // === 4-STAR CHARACTERS ===
  bennett: {
    id: 'bennett', name: 'Bennett', titleVi: 'Thử Thách Của Vận Mệnh', titleEn: 'Trial by Fire',
    rarity: 4, type: 'character', element: 'pyro', weaponType: 'sword', sprite: 'char_bennett',
    quoteVi: 'Đoàn mạo hiểm của Bennett, xuất phát!', quoteEn: 'Bouken da bouken!'
  },
  xingqiu: {
    id: 'xingqiu', name: 'Xingqiu', titleVi: 'Tuổi Trẻ Tài Cao', titleEn: 'Juvenile Galant',
    rarity: 4, type: 'character', element: 'hydro', weaponType: 'sword', sprite: 'char_xingqiu',
    quoteVi: 'Cổ Hoa kiếm pháp — Vạn thủy quy tông!', quoteEn: 'Know my sword!'
  },
  xiangling: {
    id: 'xiangling', name: 'Xiangling', titleVi: 'Vạn Dân Bách Vị', titleEn: 'Exquisite Delicacy',
    rarity: 4, type: 'character', element: 'pyro', weaponType: 'polearm', sprite: 'char_xiangling',
    quoteVi: 'Guoba, ra chiêu đi nào!', quoteEn: 'Help, my dinner is attacking me!'
  },
  fischl: {
    id: 'fischl', name: 'Fischl', titleVi: 'Công Chúa Định Tội', titleEn: 'Prinzessin der Verurteilung',
    rarity: 4, type: 'character', element: 'electro', weaponType: 'bow', sprite: 'char_fischl',
    quoteVi: 'Oz, hãy giáng xuống phán quyết của màn đêm!', quoteEn: 'Midnight Phantasmagoria!'
  },
  sucrose: {
    id: 'sucrose', name: 'Sucrose', titleVi: 'Độ Ngọt Vô Hại', titleEn: 'Harmless Sweetie',
    rarity: 4, type: 'character', element: 'anemo', weaponType: 'catalyst', sprite: 'char_sucrose',
    quoteVi: 'Thí nghiệm giả kim thuật... thành công rồi!', quoteEn: 'Anemo hypostasis emulation!'
  },
  kujou_sara: {
    id: 'kujou_sara', name: 'Kujou Sara', titleVi: 'Hắc Vũ Minh Tiễn', titleEn: 'Crowfeather Kaburaya',
    rarity: 4, type: 'character', element: 'electro', weaponType: 'bow', sprite: 'char_sara',
    quoteVi: 'Vì vinh quang của Lôi Thần!', quoteEn: 'Glory to the Shogun!'
  },
  kuki: {
    id: 'kuki', name: 'Kuki Shinobu', titleVi: 'Người Giải Quyết Rắc Rối', titleEn: 'Mender of Tribulations',
    rarity: 4, type: 'character', element: 'electro', weaponType: 'sword', sprite: 'char_kuki',
    quoteVi: 'Để tôi xử lý phần rắc rối này cho.', quoteEn: 'Step aside, I got this.'
  },
  noelle: {
    id: 'noelle', name: 'Noelle', titleVi: 'Đóa Hoa Chưa Tỏ', titleEn: 'Chivalric Blossom',
    rarity: 4, type: 'character', element: 'geo', weaponType: 'claymore', sprite: 'char_noelle',
    quoteVi: 'Như một hầu gái tận tụy, tôi sẽ bảo vệ bạn!', quoteEn: 'As a dutiful maid would!'
  },
  rosaria: {
    id: 'rosaria', name: 'Rosaria', titleVi: 'Ân Điển Gai Góc', titleEn: 'Thorny Benevolence',
    rarity: 4, type: 'character', element: 'cryo', weaponType: 'polearm', sprite: 'char_rosaria',
    quoteVi: 'Sớm kết thúc thôi, tôi còn phải đi tuần.', quoteEn: 'Lights out.'
  },
  collei: {
    id: 'collei', name: 'Collei', titleVi: 'Mầm Non Tái Sinh', titleEn: 'Sprout of Rebirth',
    rarity: 4, type: 'character', element: 'dendro', weaponType: 'bow', sprite: 'char_collei',
    quoteVi: 'Cuilein-Anbar, giúp tôi một tay nhé!', quoteEn: 'Help me out, Cuilein-Anbar!'
  },
  chevreuse: {
    id: 'chevreuse', name: 'Chevreuse', titleVi: 'Đội Trưởng Tuần Tra', titleEn: 'Executor of Justice',
    rarity: 4, type: 'character', element: 'pyro', weaponType: 'polearm', sprite: 'char_chevreuse',
    quoteVi: 'Đạn đã lên nòng. Đừng hòng chạy thoát!', quoteEn: 'Freeze! Don\'t move!'
  },
  charlotte: {
    id: 'charlotte', name: 'Charlotte', titleVi: 'Ống Kính Chân Lý', titleEn: 'Lens of Verity',
    rarity: 4, type: 'character', element: 'cryo', weaponType: 'catalyst', sprite: 'char_charlotte',
    quoteVi: 'Tin nóng đây! Cười lên nào!', quoteEn: 'Exclusive scoop incoming!'
  },

  // === 5-STAR WEAPONS ===
  homa: {
    id: 'homa', name: 'Staff of Homa', nameVi: 'Trượng Hộ Ma',
    rarity: 5, type: 'weapon', weaponType: 'polearm', sprite: 'wpn_homa',
    quoteVi: 'Cây trượng đỏ rực lửa thanh tẩy.', quoteEn: 'A firewood staff that once burned away all evil.'
  },
  splendor: {
    id: 'splendor', name: 'Splendor of Tranquil Waters', nameVi: 'Sắc Nước Lộng Lẫy',
    rarity: 5, type: 'weapon', weaponType: 'sword', sprite: 'wpn_splendor',
    quoteVi: 'Thanh kiếm ánh xanh lấp lánh như mặt hồ Fontaine.', quoteEn: 'A scepter around which pure waters swirl.'
  },
  engulfing: {
    id: 'engulfing', name: 'Engulfing Lightning', nameVi: 'Đoạn Thảo Trường Đao',
    rarity: 5, type: 'weapon', weaponType: 'polearm', sprite: 'wpn_engulfing',
    quoteVi: 'Trường đao cắt đứt mọi phiền muộn.', quoteEn: 'A naginata used to cut grass.'
  },
  floating_dreams: {
    id: 'floating_dreams', name: 'A Thousand Floating Dreams', nameVi: 'Cõi Mộng Ngàn Đêm',
    rarity: 5, type: 'weapon', weaponType: 'catalyst', sprite: 'wpn_floating_dreams',
    quoteVi: 'Bài Ca Ngàn Đêm: ATK 542 • TTNT 265 • +30% ST Nguyên Tố & +40 TTNT đồng đội.',
    quoteEn: 'A Thousand Nights\' Dawnsong: ATK 542 • EM 265 • +30% Elemental DMG & +40 Team EM.'
  },
  six_eyes: {
    id: 'six_eyes', name: 'Six Eyes', nameVi: 'Đôi Mắt Lục Nhãn',
    rarity: 5, type: 'weapon', weaponType: 'catalyst', sprite: 'wpn_six_eyes',
    quoteVi: 'Lục Nhãn Vô Hạ Hạn: ATK 608 • ST Bạo 66.2% • Trang bị cho Gojo tăng tối đa Hắc Thiểm lên 5 lần.',
    quoteEn: 'Six Eyes Limitless: ATK 608 • CRIT DMG 66.2% • Increases Gojo max Black Flash charges to 5.'
  },
  wolfs_gravestone: {
    id: 'wolfs_gravestone', name: "Wolf's Gravestone", nameVi: 'Đường Cùng Của Sói',
    rarity: 5, type: 'weapon', weaponType: 'claymore', sprite: 'wpn_wgs',
    quoteVi: 'Trọng kiếm huyền thoại của Kỵ Sĩ Sói.', quoteEn: 'A longsword used by the Wolf Knight.'
  },
  skyward_harp: {
    id: 'skyward_harp', name: 'Skyward Harp', nameVi: 'Cánh Thiên Không',
    rarity: 5, type: 'weapon', weaponType: 'bow', sprite: 'wpn_harp',
    quoteVi: 'Cây cung ngân vang tiếng gió của Barbatos.', quoteEn: 'A greatbow that symbolizes Dvalin\'s affiliation with the Anemo Archon.'
  },
  amos_bow: {
    id: 'amos_bow', name: "Amos' Bow", nameVi: 'Cung Amos',
    rarity: 5, type: 'weapon', weaponType: 'bow', sprite: 'wpn_amos',
    quoteVi: 'Cung cổ đại mang theo mũi tên gió tuyết.', quoteEn: 'An extremely ancient bow.'
  },
  aquila_favonia: {
    id: 'aquila_favonia', name: 'Aquila Favonia', nameVi: 'Phong Ưng Kiếm',
    rarity: 5, type: 'weapon', weaponType: 'sword', sprite: 'wpn_aquila',
    quoteVi: 'Linh hồn của Kỵ Sĩ Tây Phong.', quoteEn: 'The soul of the Knights of Favonius.'
  },
  lost_prayer: {
    id: 'lost_prayer', name: 'Lost Prayer to the Sacred Winds', nameVi: 'Điển Tích Tây Phong',
    rarity: 5, type: 'weapon', weaponType: 'catalyst', sprite: 'wpn_prayer',
    quoteVi: 'Cuốn kinh thư cổ ca ngợi tự do.', quoteEn: 'An educational tome written by anonymous devotees.'
  },

  // === 4-STAR WEAPONS ===
  favonius_sword: {
    id: 'favonius_sword', name: 'Favonius Sword', nameVi: 'Tây Phong Kiếm',
    rarity: 4, type: 'weapon', weaponType: 'sword', sprite: 'wpn_fav_sword'
  },
  sacrificial_sword: {
    id: 'sacrificial_sword', name: 'Sacrificial Sword', nameVi: 'Kiếm Tế Lễ',
    rarity: 4, type: 'weapon', weaponType: 'sword', sprite: 'wpn_sac_sword'
  },
  dragons_bane: {
    id: 'dragons_bane', name: "Dragon's Bane", nameVi: 'Tai Ương Của Rồng',
    rarity: 4, type: 'weapon', weaponType: 'polearm', sprite: 'wpn_dragons_bane'
  },
  widsith: {
    id: 'widsith', name: 'The Widsith', nameVi: 'Chương Nhạc Lang Thang',
    rarity: 4, type: 'weapon', weaponType: 'catalyst', sprite: 'wpn_widsith'
  },
  stringless: {
    id: 'stringless', name: 'The Stringless', nameVi: 'Tuyệt Huyền',
    rarity: 4, type: 'weapon', weaponType: 'bow', sprite: 'wpn_stringless'
  },
  rust: {
    id: 'rust', name: 'Rust', nameVi: 'Cung Rỉ Sét',
    rarity: 4, type: 'weapon', weaponType: 'bow', sprite: 'wpn_rust'
  },
  favonius_lance: {
    id: 'favonius_lance', name: 'Favonius Lance', nameVi: 'Thương Tây Phong',
    rarity: 4, type: 'weapon', weaponType: 'polearm', sprite: 'wpn_fav_lance'
  },
  rainslasher: {
    id: 'rainslasher', name: 'Rainslasher', nameVi: 'Vũ Tài',
    rarity: 4, type: 'weapon', weaponType: 'claymore', sprite: 'wpn_rainslasher'
  },

  // === 3-STAR WEAPONS ===
  cool_steel: {
    id: 'cool_steel', name: 'Cool Steel', nameVi: 'Lãnh Nhẫn',
    rarity: 3, type: 'weapon', weaponType: 'sword', sprite: 'wpn_3_sword'
  },
  harbinger_of_dawn: {
    id: 'harbinger_of_dawn', name: 'Harbinger of Dawn', nameVi: 'Thần Kiếm Lê Minh',
    rarity: 3, type: 'weapon', weaponType: 'sword', sprite: 'wpn_3_dawn'
  },
  thrilling_tales: {
    id: 'thrilling_tales', name: 'Thrilling Tales of Dragon Slayers', nameVi: 'Câu Chuyện Diệt Rồng',
    rarity: 3, type: 'weapon', weaponType: 'catalyst', sprite: 'wpn_3_book'
  },
  black_tassel: {
    id: 'black_tassel', name: 'Black Tassel', nameVi: 'Hắc Anh Thương',
    rarity: 3, type: 'weapon', weaponType: 'polearm', sprite: 'wpn_3_polearm'
  },
  slingshot: {
    id: 'slingshot', name: 'Slingshot', nameVi: 'Nỏ Kéo',
    rarity: 3, type: 'weapon', weaponType: 'bow', sprite: 'wpn_3_bow'
  },
  debate_club: {
    id: 'debate_club', name: 'Debate Club', nameVi: 'Gậy Thu Phục',
    rarity: 3, type: 'weapon', weaponType: 'claymore', sprite: 'wpn_3_club'
  },
  magic_guide: {
    id: 'magic_guide', name: 'Magic Guide', nameVi: 'Tóm Tắt Ma Pháp',
    rarity: 3, type: 'weapon', weaponType: 'catalyst', sprite: 'wpn_3_magic'
  },
  raven_bow: {
    id: 'raven_bow', name: 'Raven Bow', nameVi: 'Cung Lông Quạ',
    rarity: 3, type: 'weapon', weaponType: 'bow', sprite: 'wpn_3_raven'
  }
};

const POOLS = {
  standard5Chars: ['diluc', 'keqing', 'mona', 'qiqi', 'jean', 'tighnari', 'dehya'],
  standard5Weapons: ['wolfs_gravestone', 'skyward_harp', 'amos_bow', 'aquila_favonia', 'lost_prayer'],
  standard4Chars: ['bennett', 'xingqiu', 'xiangling', 'fischl', 'sucrose', 'kujou_sara', 'kuki', 'noelle', 'rosaria', 'collei', 'chevreuse', 'charlotte'],
  standard4Weapons: ['favonius_sword', 'sacrificial_sword', 'dragons_bane', 'widsith', 'stringless', 'rust', 'favonius_lance', 'rainslasher'],
  threeStarWeapons: ['cool_steel', 'harbinger_of_dawn', 'thrilling_tales', 'black_tassel', 'slingshot', 'debate_club', 'magic_guide', 'raven_bow']
};

const BANNERS = [
  {
    id: 'banner_hutao',
    pityGroup: 'char',
    type: 'character',
    fateType: 'intertwined',
    titleVi: 'Xích Điệp U Minh',
    titleEn: 'Moment of Bloom',
    subtitleVi: 'Cầu Nguyện Nhân Vật UP',
    subtitleEn: 'Character Event Wish',
    featured5: ['hutao'],
    featured4: ['xingqiu', 'xiangling', 'bennett'],
    accent: '#ff6b4a',
    bgTheme: 'pyro'
  },
  {
    id: 'banner_furina',
    pityGroup: 'char',
    type: 'character',
    fateType: 'intertwined',
    titleVi: 'Bài Ca Sóng Nước',
    titleEn: 'Chanson of Many Waters',
    subtitleVi: 'Cầu Nguyện Nhân Vật UP - 2',
    subtitleEn: 'Character Event Wish - 2',
    featured5: ['furina'],
    featured4: ['charlotte', 'collei', 'fischl'],
    accent: '#4cc2ff',
    bgTheme: 'hydro'
  },
  {
    id: 'banner_raiden',
    pityGroup: 'char',
    type: 'character',
    fateType: 'intertwined',
    titleVi: 'Ngự Ảnh Chiêu Hồn',
    titleEn: 'Reign of Serenity',
    subtitleVi: 'Cầu Nguyện Nhân Vật UP - 3',
    subtitleEn: 'Character Event Wish - 3',
    featured5: ['raiden'],
    featured4: ['kujou_sara', 'chevreuse', 'bennett'],
    accent: '#c47dff',
    bgTheme: 'electro'
  },
  {
    id: 'banner_nahida',
    pityGroup: 'char',
    type: 'character',
    fateType: 'intertwined',
    titleVi: 'Thảo Mộc Khai Trí',
    titleEn: 'The Moongrass\' Enlightenment',
    subtitleVi: 'Cầu Nguyện Nhân Vật UP - 4',
    subtitleEn: 'Character Event Wish - 4',
    featured5: ['nahida'],
    featured4: ['kuki', 'sucrose', 'xingqiu'],
    accent: '#96e64a',
    bgTheme: 'dendro'
  },
  {
    id: 'banner_weapon',
    pityGroup: 'weapon',
    type: 'weapon',
    fateType: 'intertwined',
    titleVi: 'Thân Hình Thần Đúc',
    titleEn: 'Epitome Invocation',
    subtitleVi: 'Cầu Nguyện Vũ Khí UP',
    subtitleEn: 'Weapon Event Wish',
    featured5: ['homa', 'engulfing', 'splendor', 'floating_dreams', 'six_eyes'],
    featured4: ['dragons_bane', 'favonius_sword', 'widsith', 'stringless', 'rainslasher'],
    accent: '#ffc64a',
    bgTheme: 'geo'
  },
  {
    id: 'banner_gojo_weapon',
    pityGroup: 'weapon',
    type: 'weapon',
    fateType: 'intertwined',
    titleVi: 'Đôi Mắt Lục Nhãn',
    titleEn: 'Six Eyes Awakening',
    subtitleVi: 'Banner Vũ Khí Gojo Satoru',
    subtitleEn: 'Gojo Signature Weapon Wish',
    featured5: ['six_eyes'],
    featured4: ['widsith', 'favonius_sword', 'sacrificial_sword'],
    accent: '#78d8ff',
    bgTheme: 'electro'
  },
  {
    id: 'banner_multiverse',
    pityGroup: 'multiverse',
    type: 'character',
    fateType: 'intertwined',
    titleVi: 'Đa Vũ Trụ',
    titleEn: 'Multiverse',
    subtitleVi: 'Cầu Nguyện Hợp Tác Đặc Biệt',
    subtitleEn: 'Special Collab Wish',
    featured5: Object.values(ITEMS).filter(item => item.type === 'character' && item.rarity === 5 && item.crossover).map(item => item.id),
    featured4: ['sucrose', 'bennett', 'kuki'],
    accent: '#b2f67a',
    bgTheme: 'multiverse'
  },
  {
    id: 'banner_standard',
    pityGroup: 'standard',
    type: 'standard',
    fateType: 'acquaint',
    titleVi: 'Du Hành Thế Gian',
    titleEn: 'Wanderlust Invocation',
    subtitleVi: 'Cầu Nguyện Thường',
    subtitleEn: 'Standard Wish',
    featured5: ['diluc', 'keqing', 'mona', 'jean', 'qiqi', 'tighnari', 'dehya'],
    featured4: ['noelle', 'rosaria', 'fischl'],
    accent: '#7aa7ff',
    bgTheme: 'anemo'
  }
];

// Official Genshin Impact Wish Rate Constants
const CHARACTER_PITY_RATES = {
  base5: 0.006,          // 0.6%
  softPity5Start: 74,    // Pull 74 starts soft pity
  softPity5Step: 0.06,   // +6% per pull from 74
  hardPity5: 90,         // Guaranteed 5★ at 90
  base4: 0.051,          // 5.1%
  softPity4Start: 9,     // Pull 9 = 56.1%
  softPity4Step: 0.51,   // +51% at pull 9
  hardPity4: 10          // Guaranteed 4★ at 10 (unless 5★ triggers)
};
const RATE_CONFIG = {
  char: CHARACTER_PITY_RATES,
  multiverse: CHARACTER_PITY_RATES,
  weapon: {
    base5: 0.007,          // 0.7%
    softPity5Start: 63,    // Pull 63 starts soft pity
    softPity5Step: 0.07,   // +7% per pull from 63
    hardPity5: 80,         // Guaranteed 5★ at 80
    base4: 0.060,          // 6.0%
    softPity4Start: 9,     // Pull 9 = 66%
    softPity4Step: 0.60,
    hardPity4: 10
  },
  standard: {
    base5: 0.006,
    softPity5Start: 74,
    softPity5Step: 0.06,
    hardPity5: 90,
    base4: 0.051,
    softPity4Start: 9,
    softPity4Step: 0.51,
    hardPity4: 10
  }
};

// Constellation DMG Bonus (C0..C6): C1 +10%, C2 +22%, C3 +36%, C4 +44%, C5 +51%, C6 +100% ST
const CONSTELLATION_DMG_BONUSES = [0, 0.10, 0.22, 0.36, 0.44, 0.51, 1.00];

const ARTIFACT_SETS = {
  crimson: {
    id: 'crimson',
    nameVi: 'Diệm Liệt Ma Nữ Cháy Rực (4 món)',
    nameEn: 'Crimson Witch of Flames (4pc)',
    bonusVi: '+4,780 HP • +311 ATK • +187 Tinh Thông • +31.1% TL Bạo • +62.2% ST Bạo',
    bonusEn: '+4,780 HP • +311 ATK • +187 EM • +31.1% CRIT Rate • +62.2% CRIT DMG',
    stats: { hp: 4780, atk: 311, def: 120, em: 187, critRate: 31.1, critDmg: 62.2 }
  },
  golden: {
    id: 'golden',
    nameVi: 'Đoàn Kịch Hoàng Kim (4 món)',
    nameEn: 'Golden Troupe (4pc)',
    bonusVi: '+8,200 HP • +240 ATK • +80 Tinh Thông • +35.0% TL Bạo • +72.0% ST Bạo',
    bonusEn: '+8,200 HP • +240 ATK • +80 EM • +35.0% CRIT Rate • +72.0% CRIT DMG',
    stats: { hp: 8200, atk: 240, def: 140, em: 80, critRate: 35.0, critDmg: 72.0 }
  },
  emblem: {
    id: 'emblem',
    nameVi: 'Dấu Ấn Ngăn Cách (4 món)',
    nameEn: 'Emblem of Severed Fate (4pc)',
    bonusVi: '+4,780 HP • +420 ATK • +120 Tinh Thông • +28.0% TL Bạo • +68.0% ST Bạo',
    bonusEn: '+4,780 HP • +420 ATK • +120 EM • +28.0% CRIT Rate • +68.0% CRIT DMG',
    stats: { hp: 4780, atk: 420, def: 130, em: 120, critRate: 28.0, critDmg: 68.0 }
  },
  gladiator: {
    id: 'gladiator',
    nameVi: 'Lễ Bế Mạc Giác Đấu Sĩ (4 món)',
    nameEn: 'Gladiator\'s Finale (4pc)',
    bonusVi: '+4,780 HP • +520 ATK • +220 DEF • +25.0% TL Bạo • +58.0% ST Bạo',
    bonusEn: '+4,780 HP • +520 ATK • +220 DEF • +25.0% CRIT Rate • +58.0% CRIT DMG',
    stats: { hp: 4780, atk: 520, def: 220, em: 60, critRate: 25.0, critDmg: 58.0 }
  }
};

const WEAPON_SUBSTATS = {
  homa:             { atk: 608, hp: 5200, critDmg: 66.2, critRate: 0,    em: 0 },
  splendor:         { atk: 542, hp: 4200, critDmg: 88.2, critRate: 0,    em: 0 },
  engulfing:        { atk: 608, hp: 0,    critDmg: 20.0, critRate: 12.0, em: 60 },
  floating_dreams:  { atk: 542, hp: 0,    critDmg: 0,    critRate: 0,    em: 265 },
  six_eyes:         { atk: 608, hp: 0,    critDmg: 66.2, critRate: 11.0, em: 80 },
  wolfs_gravestone: { atk: 608, hp: 0,    critDmg: 24.0, critRate: 10.0, em: 0 },
  skyward_harp:     { atk: 674, hp: 0,    critDmg: 20.0, critRate: 22.1, em: 0 },
  amos_bow:         { atk: 608, hp: 0,    critDmg: 28.0, critRate: 12.0, em: 0 },
  aquila_favonia:   { atk: 674, hp: 0,    critDmg: 20.0, critRate: 10.0, em: 0 },
  lost_prayer:      { atk: 608, hp: 0,    critDmg: 0,    critRate: 33.1, em: 40 },
  dragons_bane:     { atk: 454, hp: 0,    critDmg: 0,    critRate: 0,    em: 221 },
  widsith:          { atk: 510, hp: 0,    critDmg: 55.1, critRate: 0,    em: 0 },
  stringless:       { atk: 510, hp: 0,    critDmg: 0,    critRate: 0,    em: 165 },
  favonius_sword:   { atk: 454, hp: 0,    critDmg: 10.0, critRate: 10.0, em: 40 },
  sacrificial_sword:{ atk: 454, hp: 0,    critDmg: 10.0, critRate: 8.0,  em: 60 },
  favonius_lance:   { atk: 565, hp: 0,    critDmg: 10.0, critRate: 10.0, em: 40 },
  rust:             { atk: 510, hp: 0,    critDmg: 22.0, critRate: 8.0,  em: 0 },
  rainslasher:      { atk: 510, hp: 0,    critDmg: 0,    critRate: 0,    em: 165 }
};

// === AUTHENTIC GENSHIN 5★ ARTIFACT RNG & +20 ENHANCEMENT ===
const ARTIFACT_SLOTS = {
  flower:  { id: 'flower',  icon: '🌸', nameVi: 'Hoa Sự Sống (Ma Nữ)',  nameEn: 'Witch\'s Flower of Blaze' },
  plume:   { id: 'plume',   icon: '🪶', nameVi: 'Lông Vũ (Ma Nữ)',      nameEn: 'Witch\'s Ever-Burning Plume' },
  sands:   { id: 'sands',   icon: '⏳', nameVi: 'Cát Thời Gian (Ma Nữ)',nameEn: 'Witch\'s End Time' },
  goblet:  { id: 'goblet',  icon: '🏺', nameVi: 'Ly Không Gian (Ma Nữ)',nameEn: 'Witch\'s Heart Flames' },
  circlet: { id: 'circlet', icon: '👑', nameVi: 'Nón Lý Trí (Ma Nữ)',   nameEn: 'Witch\'s Scorching Hat' }
};

const STAT_META = {
  hpFlat:   { vi: 'HP',         en: 'HP',         pct: false },
  hpPct:    { vi: 'HP%',        en: 'HP%',        pct: true },
  atkFlat:  { vi: 'Tấn Công',   en: 'ATK',        pct: false },
  atkPct:   { vi: 'Tấn Công%',  en: 'ATK%',       pct: true },
  defPct:   { vi: 'Phòng Ngự%', en: 'DEF%',       pct: true },
  em:       { vi: 'Tinh Thông', en: 'EM',         pct: false },
  pyroPct:  { vi: 'ST Hỏa%',    en: 'Pyro DMG%',  pct: true },
  critRate: { vi: 'TL Bạo%',    en: 'CRIT Rate%', pct: true },
  critDmg:  { vi: 'ST Bạo%',    en: 'CRIT DMG%',  pct: true }
};

const MAIN_STAT_RANGES = {
  hpFlat:   { min: 717,  max: 4780 },
  atkFlat:  { min: 47,   max: 311  },
  hpPct:    { min: 7.0,  max: 46.6 },
  atkPct:   { min: 7.0,  max: 46.6 },
  defPct:   { min: 8.7,  max: 58.3 },
  em:       { min: 28,   max: 187  },
  pyroPct:  { min: 7.0,  max: 46.6 },
  critRate: { min: 4.7,  max: 31.1 },
  critDmg:  { min: 9.3,  max: 62.2 }
};

const SUBSTAT_ROLLS = {
  hpFlat:   [209, 239, 269, 299],
  hpPct:    [4.1, 4.7, 5.3, 5.8],
  atkFlat:  [14,  16,  18,  19],
  atkPct:   [4.1, 4.7, 5.3, 5.8],
  defPct:   [5.1, 5.8, 6.6, 7.3],
  em:       [16,  19,  21,  23],
  critRate: [2.7, 3.1, 3.5, 3.9],
  critDmg:  [5.4, 6.2, 7.0, 7.8]
};

function getArtifactMainValue(mainStat, level) {
  const r = MAIN_STAT_RANGES[mainStat];
  if (!r) return 0;
  const val = r.min + (r.max - r.min) * (Math.min(20, Math.max(0, level)) / 20);
  return STAT_META[mainStat]?.pct ? +val.toFixed(1) : Math.round(val);
}

function generateCrimsonArtifact(forcedSlot = null) {
  const slotKeys = Object.keys(ARTIFACT_SLOTS);
  const slot = forcedSlot || slotKeys[Math.floor(Math.random() * slotKeys.length)];

  const mainPools = {
    flower:  ['hpFlat'],
    plume:   ['atkFlat'],
    sands:   ['hpPct', 'atkPct', 'defPct', 'em'],
    goblet:  ['pyroPct', 'hpPct', 'atkPct', 'defPct', 'em'],
    circlet: ['critRate', 'critDmg', 'hpPct', 'atkPct', 'em']
  };
  const pool = mainPools[slot];
  const mainStat = pool[Math.floor(Math.random() * pool.length)];

  const subKeys = Object.keys(SUBSTAT_ROLLS).filter(k => k !== mainStat);
  // Shuffle substats
  for (let i = subKeys.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [subKeys[i], subKeys[j]] = [subKeys[j], subKeys[i]];
  }
  const initialCount = Math.random() < 0.35 ? 4 : 3;
  const substats = {};
  for (let i = 0; i < initialCount; i++) {
    const k = subKeys[i];
    const rolls = SUBSTAT_ROLLS[k];
    substats[k] = rolls[Math.floor(Math.random() * rolls.length)];
  }

  return {
    uid: 'art_' + Date.now() + '_' + Math.floor(Math.random() * 100000),
    setId: 'crimson',
    slot,
    level: 0,
    mainStat,
    substats
  };
}

function enhanceArtifact(art, addLevels = 4) {
  if (!art || art.level >= 20) return false;
  const prevLvl = art.level;
  const nextLvl = Math.min(20, prevLvl + addLevels);
  const prevTier = Math.floor(prevLvl / 4);
  const nextTier = Math.floor(nextLvl / 4);
  art.level = nextLvl;

  for (let t = prevTier + 1; t <= nextTier; t++) {
    const existing = Object.keys(art.substats);
    if (existing.length < 4) {
      const avail = Object.keys(SUBSTAT_ROLLS).filter(k => k !== art.mainStat && !art.substats[k]);
      const pick = avail[Math.floor(Math.random() * avail.length)];
      const rolls = SUBSTAT_ROLLS[pick];
      art.substats[pick] = rolls[Math.floor(Math.random() * rolls.length)];
    } else {
      const pick = existing[Math.floor(Math.random() * existing.length)];
      const rolls = SUBSTAT_ROLLS[pick];
      const addVal = rolls[Math.floor(Math.random() * rolls.length)];
      art.substats[pick] = STAT_META[pick].pct ? +(art.substats[pick] + addVal).toFixed(1) : art.substats[pick] + addVal;
    }
  }
  return true;
}

function computeArtifactPieceStats(art, baseHp, baseAtk, baseDef) {
  const out = { hp: 0, atk: 0, def: 0, em: 0, critRate: 0, critDmg: 0, pyroPct: 0 };
  if (!art) return out;
  const applyStat = (k, val) => {
    if (k === 'hpFlat') out.hp += val;
    else if (k === 'hpPct') out.hp += Math.round(baseHp * (val / 100));
    else if (k === 'atkFlat') out.atk += val;
    else if (k === 'atkPct') out.atk += Math.round(baseAtk * (val / 100));
    else if (k === 'defPct') out.def += Math.round(baseDef * (val / 100));
    else if (k === 'em') out.em += val;
    else if (k === 'critRate') out.critRate += val;
    else if (k === 'critDmg') out.critDmg += val;
    else if (k === 'pyroPct') out.pyroPct += val;
  };
  applyStat(art.mainStat, getArtifactMainValue(art.mainStat, art.level));
  for (const [k, v] of Object.entries(art.substats)) {
    applyStat(k, v);
  }
  return out;
}

// === BACKPACK MATERIALS ===
const MATERIALS = {
  mat_mora: {
    id: 'mat_mora',
    nameVi: 'Mora',
    nameEn: 'Mora',
    rarity: 3,
    sprite: 'mat_mora',
    descVi: 'Tiền tệ thông dụng của đại lục Teyvat. Rơi ra khi đánh quái và mở rương.',
    descEn: 'Common currency of Teyvat. Dropped by monsters and chests.'
  },
  mat_ore: {
    id: 'mat_ore',
    nameVi: 'Ma Khoáng Tinh Đúc',
    nameEn: 'Mystic Enhancement Ore',
    rarity: 3,
    sprite: 'mat_ore',
    descVi: 'Khoáng thạch cường hóa vũ khí & trang bị. Rơi ra từ Rương Báu.',
    descEn: 'Enhancement ore found in Treasure Chests.'
  },
  mat_mask: {
    id: 'mat_mask',
    nameVi: 'Mặt Nạ Vỡ',
    nameEn: 'Damaged Mask',
    rarity: 2,
    sprite: 'mat_mask',
    descVi: 'Chiến lợi phẩm rơi ra từ Hilichurl.',
    descEn: 'Dropped by Hilichurls.'
  },
  mat_slime: {
    id: 'mat_slime',
    nameVi: 'Dịch Slime',
    nameEn: 'Slime Condensate',
    rarity: 2,
    sprite: 'mat_slime',
    descVi: 'Nguyên liệu rơi ra khi đánh bại các loại Slime.',
    descEn: 'Dropped by Slimes.'
  },
  mat_branch: {
    id: 'mat_branch',
    nameVi: 'Nhành Cây Địa Mạch',
    nameEn: 'Dead Ley Line Branch',
    rarity: 4,
    sprite: 'mat_branch',
    descVi: 'Rơi ra từ Pháp Sư Vực Sâu và Boss Geovishap trong Bí Cảnh.',
    descEn: 'Dropped by Abyss Mages and Geovishap.'
  },
  mat_core: {
    id: 'mat_core',
    nameVi: 'Hạt Nhân Hỗn Độn',
    nameEn: 'Chaos Core',
    rarity: 4,
    sprite: 'mat_core',
    descVi: 'Linh kiện quý hiếm rơi ra khi hạ Boss Lãnh Chúa Kobold Illfang.',
    descEn: 'Dropped by Illfang the Kobold Lord Boss.'
  }
};
