// Genshin Impact 2D Pixel Wish Simulator - Exact Wish RNG & Persistence Engine

const SAVE_KEY = 'genshin_2d_pixel_wish_save_v1';
const TRAVELER_IDS = ['aether', 'lumine'];
const LEGACY_CROSSOVER_BANNERS = new Set(['banner_gojo', 'banner_kakashi', 'banner_naruto']);

function grantTravelerPair(inventory) {
  for (const id of TRAVELER_IDS) {
    if (!(inventory[id] > 0)) inventory[id] = 1;
  }
}

function createDefaultSave() {
  return {
    lang: 'vi',
    muted: false,
    sandboxMode: false,
    primogems: 16000,
    intertwinedFates: 20,
    acquaintFates: 10,
    starglitter: 0,
    stardust: 0,
    topUpUsed: {},
    chartedWeapon: 'homa',
    chartedCrossover: null,
    pity: {
      char:     { pity5: 0, pity4: 0, guaranteed5: false, guaranteed4: false, lossStreak5: 0 },
      multiverse: { pity5: 0, pity4: 0, guaranteed4: false, fatePoints: 0 },
      weapon:   { pity5: 0, pity4: 0, guaranteed5: false, guaranteed4: false, fatePoints: 0 },
      standard: { pity5: 0, pity4: 0 }
    },
    inventory: {}, // itemId -> count
    constellations: {},      // charId -> activated constellation level (0..6)
    constellationShards: {}, // charId -> unused Stella Fortuna shards
    equippedWeapons: {},     // charId -> weaponId
    equippedArtifacts: {},   // charId -> artifactSetId
    artifacts: [],           // Farmed 5★ artifacts from Domain Petrified Tree
    equippedArtifactPieces: {}, // charId -> { flower: uid, plume: uid, sands: uid, goblet: uid, circlet: uid }
    materials: { mat_mora: 50000, mat_ore: 20 },
    history: [],   // { id, bannerId, pityGroup, rarity, pityUsed, resultTag, timestamp }
    stats: {
      totalPulls: 0,
      fiveStars: 0,
      fourStars: 0,
      won5050: 0,
      lost5050: 0,
      radianceCount: 0,
      fiveStarPities: []
    },
    dailyClaims: 0,
    travelerChoice: null,
    travelerName: ''
  };
}

class GachaEngine {
  constructor() {
    this.saveKey = localStorage.getItem('genshin2d_active_save_key') || SAVE_KEY;
    this.state = this.load();
  }

  switchAccountSave(accountKey) {
    this.saveKey = accountKey ? `genshin_2d_pixel_save_${accountKey}` : SAVE_KEY;
    try {
      localStorage.setItem('genshin2d_active_save_key', this.saveKey);
    } catch {}
    this.state = this.load();
  }

  load() {
    try {
      const raw = localStorage.getItem(this.saveKey || SAVE_KEY);
      if (!raw) return createDefaultSave();
      const parsed = JSON.parse(raw);
      const def = createDefaultSave();
      const merged = {
        ...def,
        ...parsed,
        inventory: parsed.inventory || {},
        travelerName: typeof parsed.travelerName === 'string' ? parsed.travelerName.trim() : '',
        constellations: parsed.constellations || {},
        constellationShards: parsed.constellationShards || {},
        equippedWeapons: parsed.equippedWeapons || {},
        equippedArtifacts: parsed.equippedArtifacts || {},
        artifacts: Array.isArray(parsed.artifacts) ? parsed.artifacts : [],
        equippedArtifactPieces: parsed.equippedArtifactPieces || {},
        materials: { ...def.materials, ...(parsed.materials || {}) },
        history: Array.isArray(parsed.history) ? parsed.history.map(row =>
          LEGACY_CROSSOVER_BANNERS.has(row?.bannerId) ? { ...row, pityGroup: 'multiverse' } : row) : [],
        pity: {
          char: { ...def.pity.char, ...(parsed.pity?.char || {}) },
          multiverse: { ...def.pity.multiverse, ...(parsed.pity?.multiverse || {}) },
          weapon: { ...def.pity.weapon, ...(parsed.pity?.weapon || {}) },
          standard: { ...def.pity.standard, ...(parsed.pity?.standard || {}) },
        },
        stats: { ...def.stats, ...(parsed.stats || {}) }
      };
      const multiverse = BANNERS.find(banner => banner.pityGroup === 'multiverse');
      if (!multiverse.featured5.includes(merged.chartedCrossover)) merged.chartedCrossover = null;
      merged.pity.multiverse.fatePoints =
        merged.chartedCrossover && Number(merged.pity.multiverse.fatePoints) >= 1 ? 1 : 0;
      // Migrate older saves: convert duplicate inventory counts into selectable Constellation Shards
      if (!parsed.constellations && !parsed.constellationShards && merged.inventory) {
        for (const [id, count] of Object.entries(merged.inventory)) {
          if (ITEMS[id]?.type === 'character' && count > 1) {
            merged.constellationShards[id] = count - 1;
          }
        }
      }
      if (merged.travelerName) grantTravelerPair(merged.inventory);
      return merged;
    } catch {
      return createDefaultSave();
    }
  }

  save() {
    try {
      localStorage.setItem(this.saveKey || SAVE_KEY, JSON.stringify(this.state));
    } catch {
      // Ignore quota issues
    }
  }

  setTravelerName(name) {
    this.state.travelerName = name;
    grantTravelerPair(this.state.inventory);
    this.save();
  }

  reset() {
    const lang = this.state.lang;
    const muted = this.state.muted;
    this.state = createDefaultSave();
    this.state.lang = lang;
    this.state.muted = muted;
    this.save();
  }

  getNext5StarRate(pityGroup) {
    const cfg = RATE_CONFIG[pityGroup];
    const nextPity = this.state.pity[pityGroup].pity5 + 1;
    if (nextPity >= cfg.hardPity5) return 1.0;
    if (nextPity >= cfg.softPity5Start) {
      return Math.min(1.0, cfg.base5 + (nextPity - cfg.softPity5Start + 1) * cfg.softPity5Step);
    }
    return cfg.base5;
  }

  getNext4StarRate(pityGroup) {
    const cfg = RATE_CONFIG[pityGroup];
    const nextPity4 = this.state.pity[pityGroup].pity4 + 1;
    if (nextPity4 >= cfg.hardPity4) return 1.0;
    if (nextPity4 >= cfg.softPity4Start) {
      return Math.min(1.0, cfg.base4 + (nextPity4 - cfg.softPity4Start + 1) * cfg.softPity4Step);
    }
    return cfg.base4;
  }

  canAfford(banner, count) {
    if (this.state.sandboxMode) return true;
    const fateKey = banner.fateType === 'intertwined' ? 'intertwinedFates' : 'acquaintFates';
    const ownedFates = this.state[fateKey];
    if (ownedFates >= count) return true;
    const neededPrimos = (count - ownedFates) * 160;
    return this.state.primogems >= neededPrimos;
  }

  getMissingPrimos(banner, count) {
    const fateKey = banner.fateType === 'intertwined' ? 'intertwinedFates' : 'acquaintFates';
    const ownedFates = this.state[fateKey];
    if (ownedFates >= count) return 0;
    return Math.max(0, (count - ownedFates) * 160 - this.state.primogems);
  }

  consumeCost(banner, count) {
    if (this.state.sandboxMode) return true;
    const fateKey = banner.fateType === 'intertwined' ? 'intertwinedFates' : 'acquaintFates';
    if (this.state[fateKey] >= count) {
      this.state[fateKey] -= count;
      return true;
    }
    const missingFates = count - this.state[fateKey];
    const primoCost = missingFates * 160;
    if (this.state.primogems < primoCost) return false;
    this.state[fateKey] = 0;
    this.state.primogems -= primoCost;
    return true;
  }

  pickRandom(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  setCrossoverTarget(itemId) {
    const banner = BANNERS.find(b => b.pityGroup === 'multiverse');
    if (itemId !== null && !banner.featured5.includes(itemId)) return false;
    if (this.state.chartedCrossover === itemId) return false;
    this.state.chartedCrossover = itemId;
    this.state.pity.multiverse.fatePoints = 0;
    this.save();
    return true;
  }

  rollOnce(banner) {
    const group = banner.pityGroup;
    const pityState = this.state.pity[group];
    const cfg = RATE_CONFIG[group];

    const p5 = this.getNext5StarRate(group);
    const p4 = this.getNext4StarRate(group);
    const roll = Math.random();

    let rarity = 3;
    if (roll < p5) {
      rarity = 5;
    } else if (roll < p5 + p4 || pityState.pity4 + 1 >= cfg.hardPity4) {
      rarity = 4;
    }

    let itemId = null;
    let resultTag = 'standard'; // 'featured', 'guaranteed', 'won5050', 'lost5050', 'radiance', 'epitomized', 'standard'
    let isRadiance = false;
    let pityUsed = pityState.pity5 + 1;

    if (rarity === 5) {
      pityState.pity5 = 0;
      pityState.pity4 = pityState.pity4 + 1; // 4* pity still advances when 5* drops

      if (group === 'char') {
        const featuredId = banner.featured5[0];
        if (pityState.guaranteed5) {
          itemId = featuredId;
          pityState.guaranteed5 = false;
          resultTag = 'guaranteed';
        } else {
          if (Math.random() < 0.5) {
            itemId = featuredId;
            pityState.lossStreak5 = Math.max(0, pityState.lossStreak5 - 1);
            resultTag = 'won5050';
            this.state.stats.won5050++;
          } else {
            // Check Capturing Radiance (Genshin 5.0+ mechanic)
            const radChance = pityState.lossStreak5 >= 3 ? 1.0
              : pityState.lossStreak5 === 2 ? 0.50
              : pityState.lossStreak5 === 1 ? 0.10 : 0.05;
            if (Math.random() < radChance) {
              itemId = featuredId;
              isRadiance = true;
              pityState.lossStreak5 = 0;
              resultTag = 'radiance';
              this.state.stats.radianceCount++;
              this.state.stats.won5050++;
            } else {
              itemId = this.pickRandom(POOLS.standard5Chars);
              pityState.guaranteed5 = true;
              pityState.lossStreak5++;
              resultTag = 'lost5050';
              this.state.stats.lost5050++;
            }
          }
        }
      } else if (group === 'multiverse') {
        const selected = this.state.chartedCrossover;
        const target = banner.featured5.includes(selected) ? selected : null;
        const guaranteed = target !== null && pityState.fatePoints >= 1;
        itemId = guaranteed ? target : this.pickRandom(banner.featured5);
        pityState.fatePoints = target && itemId !== target ? 1 : 0;
        resultTag = guaranteed ? 'epitomized' : 'featured';
      } else if (group === 'weapon') {
        const charted = this.state.chartedWeapon;
        if (charted && pityState.fatePoints >= 1) {
          itemId = charted;
          pityState.fatePoints = 0;
          pityState.guaranteed5 = false;
          resultTag = 'epitomized';
        } else if (pityState.guaranteed5 || Math.random() < 0.75) {
          itemId = this.pickRandom(banner.featured5);
          pityState.guaranteed5 = false;
          if (charted && itemId !== charted) {
            pityState.fatePoints = Math.min(1, pityState.fatePoints + 1);
            resultTag = 'featured';
          } else {
            pityState.fatePoints = 0;
            resultTag = charted ? 'won5050' : 'featured';
          }
        } else {
          itemId = this.pickRandom(POOLS.standard5Weapons);
          pityState.guaranteed5 = true;
          if (charted) pityState.fatePoints = Math.min(1, pityState.fatePoints + 1);
          resultTag = 'lost5050';
        }
      } else {
        // Standard banner: 50% char, 50% weapon
        if (Math.random() < 0.5) {
          itemId = this.pickRandom(POOLS.standard5Chars);
        } else {
          itemId = this.pickRandom(POOLS.standard5Weapons);
        }
        resultTag = 'standard';
      }

      this.state.stats.fiveStars++;
      this.state.stats.fiveStarPities.push(pityUsed);
    } else if (rarity === 4) {
      pityState.pity5 = pityState.pity5 + 1;
      pityState.pity4 = 0;

      if (group === 'char' || group === 'multiverse') {
        if (pityState.guaranteed4 || Math.random() < 0.5) {
          itemId = this.pickRandom(banner.featured4);
          pityState.guaranteed4 = false;
          resultTag = 'featured';
        } else {
          const nonFeatChars = POOLS.standard4Chars.filter(id => !banner.featured4.includes(id));
          if (Math.random() < 0.5 && nonFeatChars.length > 0) {
            itemId = this.pickRandom(nonFeatChars);
          } else {
            itemId = this.pickRandom(POOLS.standard4Weapons);
          }
          pityState.guaranteed4 = true;
          resultTag = 'standard';
        }
      } else if (group === 'weapon') {
        if (pityState.guaranteed4 || Math.random() < 0.75) {
          itemId = this.pickRandom(banner.featured4);
          pityState.guaranteed4 = false;
          resultTag = 'featured';
        } else {
          const nonFeatWpns = POOLS.standard4Weapons.filter(id => !banner.featured4.includes(id));
          if (Math.random() < 0.5 || nonFeatWpns.length === 0) {
            itemId = this.pickRandom(POOLS.standard4Chars);
          } else {
            itemId = this.pickRandom(nonFeatWpns);
          }
          pityState.guaranteed4 = true;
          resultTag = 'standard';
        }
      } else {
        if (Math.random() < 0.5) {
          itemId = this.pickRandom(POOLS.standard4Chars);
        } else {
          itemId = this.pickRandom(POOLS.standard4Weapons);
        }
        resultTag = 'standard';
      }

      this.state.stats.fourStars++;
    } else {
      // 3-star weapon
      pityState.pity5 = pityState.pity5 + 1;
      pityState.pity4 = pityState.pity4 + 1;
      itemId = this.pickRandom(POOLS.threeStarWeapons);
      resultTag = 'standard';
    }

    this.state.stats.totalPulls++;

    // Update inventory & calculate Starglitter / Stardust
    const prevCount = this.state.inventory[itemId] || 0;
    const newCount = prevCount + 1;
    this.state.inventory[itemId] = newCount;

    const item = ITEMS[itemId];
    let bonusType = null;
    let bonusAmount = 0;

    if (item.type === 'character') {
      if (prevCount > 0) {
        this.state.constellationShards[itemId] = (this.state.constellationShards[itemId] || 0) + 1;
        bonusType = 'starglitter';
        if (rarity === 5) {
          bonusAmount = prevCount >= 7 ? 25 : 10;
        } else {
          bonusAmount = prevCount >= 7 ? 5 : 2;
        }
        this.state.starglitter += bonusAmount;
      }
    } else {
      if (rarity === 5) {
        bonusType = 'starglitter';
        bonusAmount = 10;
        this.state.starglitter += 10;
      } else if (rarity === 4) {
        bonusType = 'starglitter';
        bonusAmount = 2;
        this.state.starglitter += 2;
      } else {
        bonusType = 'stardust';
        bonusAmount = 15;
        this.state.stardust += 15;
      }
    }

    const record = {
      itemId,
      bannerId: banner.id,
      pityGroup: group,
      rarity,
      pityUsed: rarity === 5 ? pityUsed : null,
      resultTag,
      isRadiance,
      isNew: prevCount === 0,
      constellation: item.type === 'character' ? Math.min(6, newCount - 1) : null,
      overflow: item.type === 'character' && newCount > 7,
      bonusType,
      bonusAmount,
      timestamp: Date.now()
    };

    this.state.history.unshift(record);
    if (this.state.history.length > 500) {
      this.state.history.length = 500;
    }

    return record;
  }

  performWish(banner, count) {
    if (!this.consumeCost(banner, count)) return null;
    const results = [];
    for (let i = 0; i < count; i++) {
      results.push(this.rollOnce(banner));
    }
    this.save();
    return results;
  }

  // === CHARACTER STATS, WEAPONS, ARTIFACTS & CONSTELLATIONS ===
  getConstellation(charId) {
    return Math.min(6, this.state.constellations[charId] || 0);
  }

  getConstellationShards(charId) {
    return this.state.constellationShards[charId] || 0;
  }

  upgradeConstellation(charId) {
    const cur = this.getConstellation(charId);
    const shards = this.getConstellationShards(charId);
    if (cur >= 6 || shards <= 0) return false;
    this.state.constellations[charId] = cur + 1;
    this.state.constellationShards[charId] = shards - 1;
    this.save();
    return true;
  }

  getEquippedWeapon(charItem) {
    const manualId = this.state.equippedWeapons[charItem.id];
    if (manualId && ITEMS[manualId]) return ITEMS[manualId];

    const inv = this.state.inventory;
    const wType = charItem.weaponType || 'sword';
    if (charItem.id === 'hutao') {
      if ((inv.homa || 0) > 0) return ITEMS.homa;
      if ((inv.dragons_bane || 0) > 0) return ITEMS.dragons_bane;
      if ((inv.favonius_lance || 0) > 0) return ITEMS.favonius_lance;
      if ((inv.black_tassel || 0) > 0) return ITEMS.black_tassel;
      return ITEMS.homa;
    }
    if (charItem.id === 'furina') {
      if ((inv.splendor || 0) > 0) return ITEMS.splendor;
      if ((inv.favonius_sword || 0) > 0) return ITEMS.favonius_sword;
      if ((inv.sacrificial_sword || 0) > 0) return ITEMS.sacrificial_sword;
      if ((inv.cool_steel || 0) > 0) return ITEMS.cool_steel;
      return ITEMS.splendor;
    }

    const matchingOwned = Object.values(ITEMS)
      .filter(it => it.type === 'weapon' && it.weaponType === wType && (inv[it.id] || 0) > 0)
      .sort((a, b) => b.rarity - a.rarity);
    if (matchingOwned.length > 0) return matchingOwned[0];

    const fallbackMap = {
      polearm: ITEMS.black_tassel,
      sword: ITEMS.cool_steel,
      claymore: ITEMS.debate_club,
      bow: ITEMS.slingshot,
      catalyst: ITEMS.thrilling_tales
    };
    return fallbackMap[wType] || ITEMS.cool_steel;
  }

  setEquippedWeapon(charId, weaponId) {
    this.state.equippedWeapons[charId] = weaponId;
    this.save();
  }

  getEquippedArtifact(charId) {
    const saved = this.state.equippedArtifacts[charId];
    if (saved && ARTIFACT_SETS[saved]) return ARTIFACT_SETS[saved];
    if (charId === 'hutao') return ARTIFACT_SETS.crimson;
    if (charId === 'furina') return ARTIFACT_SETS.golden;
    if (charId === 'raiden') return ARTIFACT_SETS.emblem;
    return ARTIFACT_SETS.gladiator;
  }

  setEquippedArtifact(charId, setId) {
    if (!ARTIFACT_SETS[setId]) return;
    this.state.equippedArtifacts[charId] = setId;
    this.state.equippedArtifactPieces[charId] = {};
    this.save();
  }

  addArtifacts(list) {
    this.state.artifacts.unshift(...list);
    if (this.state.artifacts.length > 150) {
      this.state.artifacts.length = 150;
    }
    this.save();
  }

  enhanceOwnedArtifact(uid, addLevels = 4) {
    const art = this.state.artifacts.find(a => a.uid === uid);
    if (!art) return false;
    const ok = enhanceArtifact(art, addLevels);
    if (ok) this.save();
    return ok;
  }

  equipArtifactPiece(charId, slot, uid) {
    if (!this.state.equippedArtifactPieces[charId]) {
      this.state.equippedArtifactPieces[charId] = {};
    }
    this.state.equippedArtifactPieces[charId][slot] = uid;
    this.save();
  }

  addMaterial(matId, amount = 1) {
    if (!this.state.materials) this.state.materials = {};
    this.state.materials[matId] = (this.state.materials[matId] || 0) + amount;
    this.save();
  }

  getEquippedArtifactPiece(charId, slot) {
    const uid = this.state.equippedArtifactPieces[charId]?.[slot];
    if (!uid) return null;
    return this.state.artifacts.find(a => a.uid === uid) || null;
  }

  getCharacterStats(charItem) {
    const is5 = charItem.rarity === 5;
    const baseHp = charItem.id === 'hutao' ? 22500 : charItem.id === 'furina' ? 19800 : is5 ? 16500 : 14200;
    const baseAtk = is5 ? 320 : 250;
    const baseDef = is5 ? 780 : 660;

    const wpn = this.getEquippedWeapon(charItem);
    const wSub = WEAPON_SUBSTATS[wpn.id] || { atk: wpn.rarity === 5 ? 580 : wpn.rarity === 4 ? 454 : 380, hp: 0, critDmg: 0, critRate: 0, em: 0 };

    const eqMap = this.state.equippedArtifactPieces[charItem.id] || {};
    const eqPieces = Object.values(eqMap).map(uid => this.state.artifacts.find(a => a.uid === uid)).filter(Boolean);

    let art = { hp: 0, atk: 0, def: 0, em: 0, critRate: 0, critDmg: 0 };
    if (eqPieces.length > 0) {
      for (const piece of eqPieces) {
        const ps = computeArtifactPieceStats(piece, baseHp, baseAtk, baseDef);
        art.hp += ps.hp;
        art.atk += ps.atk;
        art.def += ps.def;
        art.em += ps.em;
        art.critRate += ps.critRate;
        art.critDmg += ps.critDmg;
      }
      if (eqPieces.length >= 4) art.critRate += 5.0; // 4pc Crimson Witch bonus
    } else {
      art = this.getEquippedArtifact(charItem.id).stats;
    }

    const constLvl = this.getConstellation(charItem.id);
    const sigDmgBonus = wpn.id === 'floating_dreams' ? 0.30 : 0;
    const constDmgBonus = (CONSTELLATION_DMG_BONUSES[constLvl] || 0) + sigDmgBonus;

    // Signature ascension stats (Lv.90)
    const ascCritDmg = charItem.id === 'hutao' ? 38.4 : 0;
    const ascCritRate = charItem.id === 'furina' ? 19.2 : 0;
    const ascEm = charItem.id === 'nahida' ? 115 : 0;

    return {
      hp: baseHp + (wSub.hp || 0) + art.hp,
      atk: baseAtk + wSub.atk + art.atk,
      def: baseDef + art.def,
      em: (wSub.em || 0) + art.em + ascEm,
      critRate: Math.min(100, +(5.0 + ascCritRate + (wSub.critRate || 0) + art.critRate).toFixed(1)),
      critDmg: +(50.0 + ascCritDmg + (wSub.critDmg || 0) + art.critDmg).toFixed(1),
      constLevel: constLvl,
      constDmgBonus,
      usingCustomPieces: eqPieces.length > 0
    };
  }
}
