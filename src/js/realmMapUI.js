// === M-KEY WORLD & REALM MAP UI + FOG OF WAR + SEQUENTIAL PROGRESSION + 1-WAYPOINT FAST TRAVEL ===

const WAYPOINT_STORAGE_KEY = 'genshin2d_unlocked_waypoints_v2';
const REALM_PROGRESS_KEY = 'genshin2d_realm_progress_v2';

class RealmMapSystem {
  constructor(worldMap) {
    this.world = worldMap;
    this.unlockedWaypoints = this.loadSet(WAYPOINT_STORAGE_KEY, []);
    const prog = this.loadProgress();
    this.unlockedRealms = new Set(prog.realms || ['mondstadt']);
    this.explored = prog.explored || { mondstadt: [], frostvale: [], ashenveil: [] };
    this.exploredSets = {
      mondstadt: new Set(this.explored.mondstadt || []),
      frostvale: new Set(this.explored.frostvale || []),
      ashenveil: new Set(this.explored.ashenveil || [])
    };
    this.isOpen = false;
    this.tab = 'realm';
    this.inspectedRealm = 'mondstadt';
    this.bannerTimer = null;
    this.fadeTimer = null;
    this.saveCooldown = 0;
    this.bindUI();
  }

  loadSet(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      const arr = raw ? JSON.parse(raw) : fallback;
      return new Set(Array.isArray(arr) ? arr : fallback);
    } catch { return new Set(fallback); }
  }

  loadProgress() {
    try {
      const raw = localStorage.getItem(REALM_PROGRESS_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch { return {}; }
  }

  saveAll() {
    try {
      localStorage.setItem(WAYPOINT_STORAGE_KEY, JSON.stringify([...this.unlockedWaypoints]));
      localStorage.setItem(REALM_PROGRESS_KEY, JSON.stringify({
        realms: [...this.unlockedRealms],
        explored: {
          mondstadt: [...this.exploredSets.mondstadt],
          frostvale: [...this.exploredSets.frostvale],
          ashenveil: [...this.exploredSets.ashenveil]
        }
      }));
    } catch {}
  }

  markRealmUnlocked(mapId) {
    if (!getRealmMeta(mapId)) return;
    if (!this.unlockedRealms.has(mapId)) {
      this.unlockedRealms.add(mapId);
      this.saveAll();
    }
  }

  // Reveal 4x4 tile Fog-of-War cells around player position
  revealAround(mapId, wx, wy) {
    const set = this.exploredSets[mapId];
    if (!set) return;
    const cx = Math.floor(wx / 64);
    const cy = Math.floor(wy / 64);
    let changed = false;
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (dx * dx + dy * dy > 5) continue;
        const k = `${cx + dx},${cy + dy}`;
        if (!set.has(k)) { set.add(k); changed = true; }
      }
    }
    if (changed) {
      this.saveCooldown++;
      if (this.saveCooldown >= 4) { this.saveCooldown = 0; this.saveAll(); }
    }
  }

  isCellExplored(mapId, tx, ty) {
    const set = this.exploredSets[mapId];
    if (!set) return true;
    return set.has(`${Math.floor(tx / 4)},${Math.floor(ty / 4)}`);
  }

  isWaypointUnlocked(id) {
    return this.unlockedWaypoints.has(id);
  }

  unlockWaypoint(wp) {
    if (!wp || this.unlockedWaypoints.has(wp.id)) return false;
    this.unlockedWaypoints.add(wp.id);
    this.saveAll();
    const lang = this.world.engine.state.lang;
    const name = lang === 'vi' ? (wp.nameVi || wp.labelVi) : (wp.nameEn || wp.labelEn);
    this.world.spawnElementalBurst(wp.x, wp.y - 8, 'anemo', 20);
    this.world.addFloatingText(wp.x, wp.y - 26, lang === 'vi' ? '✦ ĐÃ MỞ ĐIỂM DỊCH CHUYỂN! ✦' : '✦ WAYPOINT UNLOCKED! ✦', '#7ee8ff');
    pixelAudio.chest();
    if (this.world.callbacks.onNotice) {
      this.world.callbacks.onNotice(lang === 'vi' ? `Đã mở khóa điểm dịch chuyển: ${name}` : `Unlocked Waypoint: ${name}`);
    }
    return true;
  }

  showRealmBanner(mapId) {
    const meta = getRealmMeta(mapId);
    const el = document.getElementById('realm-banner');
    if (!meta || !el) return;
    const lang = this.world.engine.state.lang;
    el.className = `realm-banner theme-${meta.theme} show`;
    const crest = document.getElementById('realm-banner-crest');
    const title = document.getElementById('realm-banner-title');
    const sub = document.getElementById('realm-banner-sub');
    if (crest) crest.textContent = meta.theme === 'aetheria' ? '🌿' : meta.theme === 'frostvale' ? '❄' : '🔥';
    if (title) title.textContent = meta.titleEn;
    if (sub) sub.textContent = lang === 'vi' ? meta.subtitleVi : meta.subtitleEn;

    clearTimeout(this.bannerTimer);
    this.bannerTimer = setTimeout(() => el.classList.remove('show'), 3000);
  }

  playTransition(onMidpoint) {
    const overlay = document.getElementById('realm-transition');
    if (!overlay) { onMidpoint(); return; }
    overlay.classList.add('active');
    clearTimeout(this.fadeTimer);
    this.fadeTimer = setTimeout(() => {
      onMidpoint();
      setTimeout(() => overlay.classList.remove('active'), 180);
    }, 240);
  }

  bindUI() {
    const closeBtn = document.getElementById('btn-close-worldmap');
    const tabRealm = document.getElementById('tab-map-realm');
    const tabWorld = document.getElementById('tab-map-world');
    const openBtn = document.getElementById('btn-open-worldmap');
    if (closeBtn) closeBtn.addEventListener('click', () => this.close());
    if (openBtn) openBtn.addEventListener('click', () => this.toggle());
    if (tabRealm) tabRealm.addEventListener('click', () => { this.tab = 'realm'; this.render(); });
    if (tabWorld) tabWorld.addEventListener('click', () => { this.tab = 'world'; this.render(); });

    const canvas = document.getElementById('worldmap-modal-canvas');
    if (canvas) canvas.addEventListener('click', (e) => this.handleCanvasClick(e, canvas));
  }

  toggle(forceTab = null) {
    if (this.isOpen && !forceTab) this.close();
    else this.open(forceTab || 'realm');
  }

  open(tab = 'realm') {
    const modal = document.getElementById('worldmap-modal');
    if (!modal) return;
    this.isOpen = true;
    this.tab = tab;
    this.inspectedRealm = this.world.currentMapId === 'domain' ? 'mondstadt' : this.world.currentMapId;
    modal.classList.remove('hidden');
    this.render();
  }

  close() {
    const modal = document.getElementById('worldmap-modal');
    if (modal) modal.classList.add('hidden');
    this.isOpen = false;
  }

  teleportToWaypoint(realmId, wp) {
    const lang = this.world.engine.state.lang;
    if (this.world.bossArenaLocked) {
      this.world.callbacks.onNotice?.(lang === 'vi' ? 'Không thể dịch chuyển khi đang chiến đấu với Boss!' : 'Cannot teleport during Boss combat!');
      return;
    }
    if (realmId !== this.world.currentMapId) {
      this.world.callbacks.onNotice?.(lang === 'vi' ? 'Chỉ dịch chuyển nhanh trong cùng lãnh thổ! Hãy đi qua Cổng Chuyển Vùng.' : 'Fast travel is restricted to the current realm! Use the Realm Portal.');
      return;
    }
    if (!this.isWaypointUnlocked(wp.id)) {
      this.world.callbacks.onNotice?.(lang === 'vi' ? 'Hãy trực tiếp tìm đến Điểm Dịch Chuyển và bấm F để mở khóa!' : 'Find this Waypoint and press F to unlock it first!');
      return;
    }
    this.world.player.x = wp.x;
    this.world.player.y = wp.y + 12;
    this.world.player.targetX = null;
    this.world.player.targetY = null;
    this.world.spawnElementalBurst(wp.x, wp.y, 'anemo', 22);
    pixelAudio.chest();
    this.close();
  }

  render() {
    const canvas = document.getElementById('worldmap-modal-canvas');
    const listEl = document.getElementById('worldmap-sidebar-list');
    const titleEl = document.getElementById('worldmap-modal-title');
    const tabRealm = document.getElementById('tab-map-realm');
    const tabWorld = document.getElementById('tab-map-world');
    if (!canvas || !listEl) return;

    const lang = this.world.engine.state.lang;
    if (tabRealm) tabRealm.classList.toggle('active', this.tab === 'realm');
    if (tabWorld) tabWorld.classList.toggle('active', this.tab === 'world');

    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    this._hitTargets = [];

    if (this.tab === 'world') {
      if (titleEl) titleEl.textContent = lang === 'vi' ? '✦ BẢN ĐỒ THẾ GIỚI (AETHERIA → FROSTVALE → ASHENVEIL) ✦' : '✦ WORLD MAP (AETHERIA → FROSTVALE → ASHENVEIL) ✦';
      this.renderWorldOverview(ctx, canvas, listEl, lang);
    } else {
      const meta = getRealmMeta(this.inspectedRealm) || REALM_META.mondstadt;
      if (titleEl) titleEl.textContent = `✦ ${meta.titleEn} — ${lang === 'vi' ? meta.subtitleVi : meta.subtitleEn} ✦`;
      this.renderRealmDetail(ctx, canvas, listEl, lang, this.inspectedRealm);
    }
  }

  renderWorldOverview(ctx, canvas, listEl, lang) {
    const W = canvas.width, H = canvas.height;
    const bg = ctx.createRadialGradient(W * 0.5, H * 0.5, 30, W * 0.5, H * 0.5, W * 0.7);
    bg.addColorStop(0, '#1e324a');
    bg.addColorStop(1, '#0c1524');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    const realms = [
      { id: 'mondstadt', cx: 105, cy: 190, rx: 78, ry: 66, fill: '#3f7854', border: '#9cf2b8', label: '1. AETHERIA', sub: lang === 'vi' ? 'Vương Quốc Thiên Nhiên' : 'Kingdom of Nature' },
      { id: 'frostvale', cx: 260, cy: 115, rx: 82, ry: 58, fill: '#5d8eb5', border: '#a8ebff', label: '2. FROSTVALE', sub: lang === 'vi' ? 'Vùng Đất Băng Giá' : 'The Frozen Frontier' },
      { id: 'ashenveil', cx: 415, cy: 195, rx: 78, ry: 66, fill: '#6b3b42', border: '#ff8a5c', label: '3. ASHENVEIL', sub: lang === 'vi' ? 'Vùng Đất Núi Lửa' : 'The Land of Ruins' }
    ];

    // Strict Sequential Route: MAP 1 -> MAP 2 -> MAP 3 (NO direct skip 1 -> 3!)
    ctx.save();
    ctx.setLineDash([7, 5]);
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#ffd87a';
    ctx.beginPath();
    ctx.moveTo(realms[0].cx, realms[0].cy);
    ctx.lineTo(realms[1].cx, realms[1].cy);
    ctx.stroke();
    ctx.strokeStyle = this.unlockedRealms.has('frostvale') ? '#ff9d5c' : 'rgba(160,170,190,0.35)';
    ctx.beginPath();
    ctx.moveTo(realms[1].cx, realms[1].cy);
    ctx.lineTo(realms[2].cx, realms[2].cy);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    for (const r of realms) {
      const unlocked = this.unlockedRealms.has(r.id);
      const isCur = this.world.currentMapId === r.id;
      ctx.save();
      ctx.fillStyle = unlocked ? r.fill : '#232836';
      ctx.strokeStyle = isCur ? '#ffd87a' : unlocked ? r.border : '#525c73';
      ctx.lineWidth = isCur ? 3.5 : 2;
      ctx.beginPath();
      for (let i = 0; i < 16; i++) {
        const ang = (i / 16) * Math.PI * 2;
        const wob = 1 + Math.sin(i * 2.7 + r.cx) * 0.12;
        const px = r.cx + Math.cos(ang) * r.rx * wob;
        const py = r.cy + Math.sin(ang) * r.ry * wob;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = unlocked ? '#ffffff' : '#8b95ad';
      ctx.font = 'bold 12px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(unlocked ? r.label : `🔒 ${r.label}`, r.cx, r.cy - 8);
      ctx.fillStyle = unlocked ? '#d9e6f2' : '#6b7280';
      ctx.font = '10px monospace';
      ctx.fillText(unlocked ? r.sub : (lang === 'vi' ? 'Chưa khám phá' : 'Undiscovered'), r.cx, r.cy + 14);
      if (isCur) {
        ctx.fillStyle = '#ffef96';
        ctx.font = 'bold 10px monospace';
        ctx.fillText(lang === 'vi' ? '▼ HIỆN TẠI' : '▼ CURRENT', r.cx, r.cy + 30);
      }
      ctx.restore();
      if (unlocked) this._hitTargets.push({ kind: 'realm_select', realmId: r.id, x: r.cx, y: r.cy, r: 65 });
    }

    listEl.innerHTML = `<div class="wm-section-hdr">${lang === 'vi' ? 'Lộ Trình Tuần Tự' : 'Sequential Route'}</div>` + realms.map(r => {
      const unlocked = this.unlockedRealms.has(r.id);
      const isCur = this.world.currentMapId === r.id;
      const meta = getRealmMeta(r.id);
      return `<button class="wm-item ${isCur ? 'current' : unlocked ? 'unlocked' : 'locked'}" data-realm="${r.id}" ${unlocked ? '' : 'disabled'}>
        <div class="wm-item-title">${unlocked ? '◆' : '🔒'} ${r.label}</div>
        <div class="wm-item-sub">${unlocked ? `${lang === 'vi' ? meta.cityNameVi : meta.cityNameEn}` : (lang === 'vi' ? 'Đi qua cổng vùng trước để mở' : 'Reach via previous realm portal')}</div>
      </button>`;
    }).join('');
    listEl.querySelectorAll('[data-realm]').forEach(btn => {
      btn.addEventListener('click', () => {
        if (!this.unlockedRealms.has(btn.dataset.realm)) return;
        this.inspectedRealm = btn.dataset.realm;
        this.tab = 'realm';
        this.render();
      });
    });
  }

  renderRealmDetail(ctx, canvas, listEl, lang, realmId) {
    const def = MAP_DEFINITIONS[realmId] || MAP_DEFINITIONS.mondstadt;
    const grid = def.grid;
    const pal = def.minimap || {};
    const rows = grid.length, cols = grid[0].length;
    const pad = 12;
    const scale = Math.min((canvas.width - pad * 2) / cols, (canvas.height - pad * 2) / rows);
    const ox = Math.floor((canvas.width - cols * scale) / 2);
    const oy = Math.floor((canvas.height - rows * scale) / 2);

    ctx.fillStyle = '#0b101b';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw terrain with Fog of War over unexplored 4x4 cells
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const revealed = this.isCellExplored(realmId, c, r);
        ctx.fillStyle = revealed ? (pal[grid[r][c]] || '#3a4a3f') : '#121826';
        ctx.fillRect(Math.floor(ox + c * scale), Math.floor(oy + r * scale), Math.ceil(scale), Math.ceil(scale));
      }
    }

    const toPx = (wx, wy) => ({ x: ox + (wx / 16) * scale, y: oy + (wy / 16) * scale });

    // Boss Sanctum marker (revealed once explored)
    const boss = (def.enemies || []).find(e => e.kind === 'boss');
    if (boss && this.isCellExplored(realmId, (boss.homeX || boss.x) / 16, (boss.homeY || boss.y) / 16)) {
      const bp = toPx(boss.homeX || boss.x, boss.homeY || boss.y);
      ctx.fillStyle = '#ff3b5c';
      ctx.beginPath(); ctx.arc(bp.x, bp.y, 6.5, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#ffd87a'; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.font = 'bold 9px monospace'; ctx.textAlign = 'center';
      ctx.fillText('BOSS', bp.x, bp.y - 9);
    }

    // Inter-Realm Portals (revealed once explored)
    const realmPortals = (def.portals || []).filter(p => p.kind === 'realm_portal');
    for (const p of realmPortals) {
      if (!this.isCellExplored(realmId, p.x / 16, p.y / 16)) continue;
      const pp = toPx(p.x, p.y);
      ctx.fillStyle = p.targetMap === 'frostvale' ? '#7ee8ff' : p.targetMap === 'ashenveil' ? '#ff6b3d' : '#6ef29e';
      ctx.beginPath(); ctx.arc(pp.x, pp.y, 6, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.stroke();
    }

    // 1 Fast-Travel Waypoint per realm
    const waypoints = (def.portals || []).filter(p => p.kind === 'waypoint');
    for (const wp of waypoints) {
      const unlocked = this.isWaypointUnlocked(wp.id);
      if (!unlocked && !this.isCellExplored(realmId, wp.x / 16, wp.y / 16)) continue;
      const wpp = toPx(wp.x, wp.y);
      ctx.fillStyle = unlocked ? '#4be3ff' : '#6b7280';
      ctx.beginPath();
      ctx.moveTo(wpp.x, wpp.y - 7); ctx.lineTo(wpp.x + 5, wpp.y); ctx.lineTo(wpp.x, wpp.y + 7); ctx.lineTo(wpp.x - 5, wpp.y);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = unlocked ? '#ffffff' : '#1f2937'; ctx.lineWidth = 1.4; ctx.stroke();
      this._hitTargets.push({ kind: 'waypoint', realmId, wp, x: wpp.x, y: wpp.y, r: 14 });
    }

    // Player marker
    if (this.world.currentMapId === realmId) {
      const pl = toPx(this.world.player.x, this.world.player.y);
      ctx.fillStyle = '#ffe566';
      ctx.beginPath(); ctx.arc(pl.x, pl.y, 5, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#000'; ctx.lineWidth = 1.5; ctx.stroke();
    }

    const sameRealm = this.world.currentMapId === realmId;
    let html = `<div class="wm-section-hdr">${lang === 'vi' ? 'Điểm Dịch Chuyển (1/Vùng)' : 'Realm Waypoint (1/Realm)'}</div>`;
    for (const wp of waypoints) {
      const unlocked = this.isWaypointUnlocked(wp.id);
      const name = lang === 'vi' ? (wp.nameVi || wp.labelVi) : (wp.nameEn || wp.labelEn);
      html += `<button class="wm-item ${unlocked && sameRealm ? 'unlocked' : 'locked'}" data-wp="${wp.id}">
        <div class="wm-item-title">${unlocked ? '◆' : '🔒'} ${name}</div>
        <div class="wm-item-sub">${!unlocked ? (lang === 'vi' ? 'Hãy tự khám phá & bấm F để mở' : 'Explore & press F to unlock') : sameRealm ? (lang === 'vi' ? 'Bấm để dịch chuyển nhanh' : 'Click to fast-travel') : (lang === 'vi' ? 'Chỉ dùng trong cùng lãnh thổ' : 'Same realm only')}</div>
      </button>`;
    }
    html += `<div class="wm-section-hdr">${lang === 'vi' ? 'Sương Mù Khám Phá' : 'Fog of War'}</div>`;
    html += `<div class="wm-portal-note">${lang === 'vi' ? 'Di chuyển khám phá để mở dần bản đồ, tìm điểm dịch chuyển và Cổng Chuyển Vùng.' : 'Explore to lift Fog of War, unlock the Waypoint, and reach the next Realm Portal.'}</div>`;
    listEl.innerHTML = html;
    listEl.querySelectorAll('[data-wp]').forEach(btn => {
      btn.addEventListener('click', () => {
        const wp = waypoints.find(w => w.id === btn.dataset.wp);
        if (wp) this.teleportToWaypoint(realmId, wp);
      });
    });
  }

  handleCanvasClick(e, canvas) {
    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX - rect.left) * (canvas.width / rect.width);
    const y = (e.clientY - rect.top) * (canvas.height / rect.height);
    for (const t of this._hitTargets || []) {
      if (Math.hypot(x - t.x, y - t.y) <= t.r) {
        if (t.kind === 'realm_select') { this.inspectedRealm = t.realmId; this.tab = 'realm'; this.render(); return; }
        if (t.kind === 'waypoint') { this.teleportToWaypoint(t.realmId, t.wp); return; }
      }
    }
  }
}
