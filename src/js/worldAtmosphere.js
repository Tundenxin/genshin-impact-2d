// === WORLD ATMOSPHERE: PIXEL WEATHER, AMBIENT WILDLIFE, PROCEDURAL AMBIENT AUDIO & WORLD SAVE ===

const WORLD_SAVE_KEY = 'genshin2d_world_save_v1';

class WorldAtmosphere {
  constructor(world) {
    this.world = world;
    this.weatherType = 'clear'; // clear | rain | snow | ash | mist
    this.weatherTimer = 0;
    this.weatherParticles = [];
    this.wildlife = [];
    this.lastRealm = null;
    this.saveTick = 0;
    this.ambientGain = null;
    this.ambientSource = null;
    this.ambientRealm = null;
  }

  onRealmEnter(realmId) {
    this.lastRealm = realmId;
    this.weatherParticles = [];
    this.wildlife = [];
    if (realmId === 'frostvale') this.weatherType = 'snow';
    else if (realmId === 'ashenveil') this.weatherType = 'ash';
    else this.weatherType = 'clear';
    this.weatherTimer = 1800; // 30s before weather cycle check in Aetheria
    this.spawnWildlife(realmId);
    this.initWeatherParticles();
    this.updateAmbientSound(realmId);
  }

  initWeatherParticles() {
    this.weatherParticles = [];
    const count = this.weatherType === 'snow' ? 68 : this.weatherType === 'rain' ? 80 : this.weatherType === 'ash' ? 54 : 24;
    for (let i = 0; i < count; i++) {
      this.weatherParticles.push({
        x: Math.random() * 480,
        y: Math.random() * 320,
        vx: this.weatherType === 'snow' ? -0.35 - Math.random() * 0.45
          : this.weatherType === 'rain' ? -0.9
          : this.weatherType === 'ash' ? (Math.random() - 0.5) * 0.45
          : 0.25 + Math.random() * 0.25,
        vy: this.weatherType === 'snow' ? 0.55 + Math.random() * 0.65
          : this.weatherType === 'rain' ? 3.8 + Math.random() * 1.4
          : this.weatherType === 'ash' ? -0.35 - Math.random() * 0.45
          : 0.15 + Math.random() * 0.2,
        size: this.weatherType === 'snow' ? (i % 3 === 0 ? 2 : 1) : 1.5,
        phase: Math.random() * Math.PI * 2
      });
    }
  }

  spawnWildlife(realmId) {
    if (realmId === 'mondstadt') {
      // Butterflies, gliding birds, and meadow rabbits
      const spots = [[18, 18], [30, 44], [55, 36], [24, 51], [48, 25], [60, 29]];
      spots.forEach(([tx, ty], i) => {
        this.wildlife.push({
          kind: i % 3 === 0 ? 'butterfly' : i % 3 === 1 ? 'bird' : 'rabbit',
          x: tx * 16, y: ty * 16, homeX: tx * 16, homeY: ty * 16,
          vx: 0, vy: 0, phase: i * 1.4,
          color: i % 2 === 0 ? '#ffe57f' : '#9bf6ff'
        });
      });
    } else if (realmId === 'frostvale') {
      // Snow owls & frost wisps
      [[26, 48], [38, 30], [56, 36], [62, 45]].forEach(([tx, ty], i) => {
        this.wildlife.push({
          kind: 'bird', x: tx * 16, y: ty * 16, homeX: tx * 16, homeY: ty * 16,
          vx: 0, vy: 0, phase: i * 1.7, color: '#e2f1fc'
        });
      });
    } else if (realmId === 'ashenveil') {
      // Glowing cinder fireflies
      [[24, 34], [36, 36], [44, 22], [44, 50]].forEach(([tx, ty], i) => {
        this.wildlife.push({
          kind: 'butterfly', x: tx * 16, y: ty * 16, homeX: tx * 16, homeY: ty * 16,
          vx: 0, vy: 0, phase: i * 1.9, color: '#ff8a4c'
        });
      });
    }
  }

  update(tick) {
    const w = this.world;
    if (this.lastRealm !== w.currentMapId) {
      this.onRealmEnter(w.currentMapId);
    }

    // Dynamic Aetheria weather rotation (clear -> gentle rain -> mist -> clear)
    if (w.currentMapId === 'mondstadt') {
      this.weatherTimer--;
      if (this.weatherTimer <= 0) {
        this.weatherType = this.weatherType === 'clear' ? 'rain' : this.weatherType === 'rain' ? 'mist' : 'clear';
        this.weatherTimer = 2400; // 40s per weather phase
        this.initWeatherParticles();
      }
    }

    const vw = w.vw || 384, vh = w.vh || 256;
    for (const p of this.weatherParticles) {
      p.x += p.vx + (this.weatherType === 'snow' ? Math.sin(tick * 0.04 + p.phase) * 0.25 : 0);
      p.y += p.vy;
      if (p.x < 0) p.x += vw;
      if (p.x > vw) p.x -= vw;
      if (p.y < 0) p.y += vh;
      if (p.y > vh) p.y -= vh;
    }

    // Lightweight wildlife movement (culled to active camera neighborhood)
    const px = w.player.x, py = w.player.y;
    for (const crit of this.wildlife) {
      if (Math.hypot(crit.x - px, crit.y - py) > 260) continue;
      crit.phase += 0.06;
      if (crit.kind === 'butterfly') {
        crit.x = crit.homeX + Math.sin(crit.phase * 0.8) * 26;
        crit.y = crit.homeY + Math.cos(crit.phase * 1.1) * 16;
      } else if (crit.kind === 'bird') {
        crit.x = crit.homeX + Math.cos(crit.phase * 0.45) * 48;
        crit.y = crit.homeY + Math.sin(crit.phase * 0.65) * 22;
      } else if (crit.kind === 'rabbit') {
        const hop = Math.max(0, Math.sin(crit.phase * 1.6));
        crit.x = crit.homeX + Math.sin(crit.phase * 0.35) * 20;
        crit.y = crit.homeY + Math.cos(crit.phase * 0.25) * 10 - hop * 3;
      }
    }

    // Periodic safe world state autosave (every 5 seconds)
    this.saveTick++;
    if (this.saveTick >= 300) {
      this.saveTick = 0;
      this.saveWorldState();
    }
  }

  drawWildlife(ctx, view, tick) {
    ctx.save();
    for (const c of this.wildlife) {
      if (c.x < view.left - 16 || c.x > view.right + 16 || c.y < view.top - 16 || c.y > view.bottom + 16) continue;
      const x = Math.floor(c.x), y = Math.floor(c.y);
      const flap = Math.floor(tick / 6) % 2 === 0;
      if (c.kind === 'butterfly') {
        ctx.fillStyle = c.color;
        ctx.fillRect(x - (flap ? 2 : 1), y - 1, flap ? 5 : 3, 2);
      } else if (c.kind === 'bird') {
        ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.fillRect(x - 2, y + 14, 5, 2);
        ctx.fillStyle = c.color || '#ffffff';
        ctx.fillRect(x - 2, y, 5, 2);
        ctx.fillRect(x - 4, flap ? y - 2 : y + 1, 2, 2);
        ctx.fillRect(x + 3, flap ? y - 2 : y + 1, 2, 2);
      } else if (c.kind === 'rabbit') {
        ctx.fillStyle = '#ede4d5'; ctx.fillRect(x - 3, y - 3, 6, 4);
        ctx.fillRect(x + 1, y - 6, 2, 3); // ears
        ctx.fillStyle = '#ffffff'; ctx.fillRect(x - 4, y - 2, 2, 2); // tail
      }
    }
    ctx.restore();
  }

  drawWeather(ctx, camX, camY, vw, vh, tick) {
    if (this.world.currentMapId === 'domain') return;
    ctx.save();
    if (this.weatherType === 'rain') {
      ctx.strokeStyle = 'rgba(170, 222, 255, 0.42)';
      ctx.lineWidth = 1;
      for (const p of this.weatherParticles) {
        const x = Math.floor(camX + p.x), y = Math.floor(camY + p.y);
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 2, y + 7); ctx.stroke();
      }
    } else if (this.weatherType === 'snow') {
      for (const p of this.weatherParticles) {
        ctx.fillStyle = p.size > 1 ? 'rgba(240, 248, 255, 0.85)' : 'rgba(205, 232, 255, 0.65)';
        ctx.fillRect(Math.floor(camX + p.x), Math.floor(camY + p.y), p.size, p.size);
      }
    } else if (this.weatherType === 'ash') {
      for (const p of this.weatherParticles) {
        const ember = Math.sin(tick * 0.1 + p.phase) > 0.4;
        ctx.fillStyle = ember ? 'rgba(255, 130, 55, 0.85)' : 'rgba(195, 180, 185, 0.45)';
        ctx.fillRect(Math.floor(camX + p.x), Math.floor(camY + p.y), ember ? 2 : 1, ember ? 2 : 1);
      }
    } else if (this.weatherType === 'mist') {
      const m = 0.08 + Math.sin(tick * 0.02) * 0.03;
      ctx.fillStyle = `rgba(210, 236, 228, ${m.toFixed(3)})`;
      ctx.fillRect(camX, camY, vw, vh);
    } else {
      // Gentle sunlit drifting petals in clear Aetheria
      for (const p of this.weatherParticles) {
        ctx.fillStyle = 'rgba(255, 244, 186, 0.55)';
        ctx.fillRect(Math.floor(camX + p.x), Math.floor(camY + p.y), 1.5, 1.5);
      }
    }
    ctx.restore();
  }

  // Subtle Web Audio procedural ambient wind/volcano soundscape (safe if audio context not unlocked yet)
  updateAmbientSound(realmId) {
    try {
      if (typeof pixelAudio === 'undefined' || !pixelAudio.ctx || pixelAudio.muted) return;
      if (this.ambientRealm === realmId) return;
      this.ambientRealm = realmId;
      if (this.ambientSource) {
        try { this.ambientSource.stop(); } catch {}
        this.ambientSource = null;
      }
      const ac = pixelAudio.ctx;
      const buf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
      const data = buf.getChannelData(0);
      let last = 0;
      for (let i = 0; i < data.length; i++) {
        const white = Math.random() * 2 - 1;
        last = (last + 0.03 * white) / 1.03;
        data[i] = last * 2.2;
      }
      const src = ac.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      const filter = ac.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = realmId === 'frostvale' ? 620 : realmId === 'ashenveil' ? 140 : 340;
      filter.Q.value = realmId === 'frostvale' ? 1.8 : 0.9;
      const gain = ac.createGain();
      gain.gain.value = 0.018;
      src.connect(filter); filter.connect(gain); gain.connect(ac.destination);
      src.start();
      this.ambientSource = src;
      this.ambientGain = gain;
    } catch {}
  }

  saveWorldState() {
    try {
      const w = this.world;
      if (!w || w.currentMapId === 'domain') return;
      const payload = {
        mapId: w.currentMapId,
        x: Math.round(w.player.x),
        y: Math.round(w.player.y),
        dayMs: Math.round(w.dayNight?.elapsedMs || 45000),
        openedChests: Object.fromEntries(
          Object.entries(w.mapStateCache || {})
        ),
        curOpened: (w.chests || []).filter(c => c.opened && !c.isBossChest).map(c => c.id),
        quests: w.dialogue?.saveData ? w.dialogue.saveData() : {}
      };
      localStorage.setItem(WORLD_SAVE_KEY, JSON.stringify(payload));
    } catch {}
  }

  restoreWorldState() {
    try {
      const raw = localStorage.getItem(WORLD_SAVE_KEY);
      if (!raw) return false;
      const data = JSON.parse(raw);
      const w = this.world;
      if (data.dayMs && w.dayNight) w.dayNight.elapsedMs = data.dayMs % DAY_CYCLE_MS;
      if (data.quests && w.dialogue?.loadData) w.dialogue.loadData(data.quests);
      if (data.mapId && MAP_DEFINITIONS[data.mapId] && !MAP_DEFINITIONS[data.mapId].isDomain) {
        w.loadMap(data.mapId);
        // Safely validate saved position so player NEVER loads inside a solid wall
        if (Number.isFinite(data.x) && Number.isFinite(data.y) && w.canStandAt(data.x, data.y)) {
          w.player.x = data.x;
          w.player.y = data.y;
        }
        if (Array.isArray(data.curOpened)) {
          for (const c of w.chests) {
            if (data.curOpened.includes(c.id)) c.opened = true;
          }
        }
        return true;
      }
    } catch {}
    return false;
  }
}
