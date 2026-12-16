// Genshin Impact 2D Pixel Wish Simulator - Main Application Controller

const I18N = {
  vi: {
    gameTitle: 'GENSHIN WISH 2D',
    gameSub: 'PIXEL ART SIMULATOR',
    epitomized: 'ĐỊNH CHUẨN THẦN ĐÚC',
    pity5: 'Pity 5★',
    rate5: 'Tỉ lệ 5★',
    pity4: 'Pity 4★',
    status5050: 'Trạng thái',
    shop: 'Cửa Hàng',
    details: 'Chi Tiết & Tỉ Lệ',
    history: 'Lịch Sử',
    inventory: 'Balo',
    baloBtn: 'Balo (B)',
    earnPrimo: 'Kiếm Nguyên Thạch',
    wish1: 'Cầu Nguyện x1',
    wish10: 'Cầu Nguyện x10',
    skip: 'Bỏ qua >>',
    summaryTitle: 'KẾT QUẢ CẦU NGUYỆN',
    confirm: 'Xác Nhận',
    guaranteed: 'Bảo Hiểm 100%',
    charWishBadge: 'CẦU NGUYỆN NHÂN VẬT UP',
    wpnWishBadge: 'CẦU NGUYỆN VŨ KHÍ UP',
    stdWishBadge: 'CẦU NGUYỆN THƯỜNG',
    notEnoughTitle: 'Không đủ Nguyên Thạch!',
    notEnoughBody: 'Bạn cần thêm {need} Nguyên Thạch để thực hiện lượt Cầu Nguyện này. Bạn có thể nhận miễn phí trong "Kiếm Nguyên Thạch", đổi tại "Cửa Hàng", hoặc bật chế độ ∞ FREE!',
    gotoFarm: 'Kiếm Nguyên Thạch',
    gotoShop: 'Mở Cửa Hàng',
    enableFree: 'Bật ∞ FREE',
    fatePoints: 'Điểm Định Mệnh',
    enterTown: 'Mondstadt',
    enterWish: 'Cầu Nguyện',
    townTitle: 'THÀNH MONDSTADT',
    townHint: 'WASD: Đi • Space/J: Đánh thường • K/Chuột phải: Trọng kích • E: Kỹ năng • Q: Nộ • F: Tương tác • 1-4: Đổi nhân vật',
    interact: 'F: Tương Tác',
    attackBtn: 'Đánh (J)',
    chargedBtn: 'Trọng Kích (K)',
    rolledRoster: 'NHÂN VẬT ĐÃ ROLL (Nhấn để chọn hoặc phím 1-4)',
    charDetailBtn: '★ Thông Tin Nhân Vật (C)',
    backToWish: '✦ Quay Lại Cầu Nguyện'
  },
  en: {
    gameTitle: 'GENSHIN WISH 2D',
    gameSub: 'PIXEL ART SIMULATOR',
    epitomized: 'EPITOMIZED PATH',
    pity5: '5★ Pity',
    rate5: '5★ Rate',
    pity4: '4★ Pity',
    status5050: 'Status',
    shop: "Paimon's Bargains",
    details: 'Details & Rates',
    history: 'History',
    inventory: 'Backpack',
    baloBtn: 'Backpack (B)',
    earnPrimo: 'Earn Primogems',
    wish1: 'Wish x1',
    wish10: 'Wish x10',
    skip: 'Skip >>',
    summaryTitle: 'WISH SUMMARY',
    confirm: 'Confirm',
    guaranteed: 'Guaranteed 100%',
    charWishBadge: 'CHARACTER EVENT WISH',
    wpnWishBadge: 'WEAPON EVENT WISH',
    stdWishBadge: 'STANDARD WISH',
    notEnoughTitle: 'Not Enough Primogems!',
    notEnoughBody: 'You need {need} more Primogems for this wish. Claim free Primogems in "Earn Primogems", visit "Paimon\'s Bargains", or toggle ∞ FREE mode!',
    gotoFarm: 'Earn Primogems',
    gotoShop: 'Open Shop',
    enableFree: 'Enable ∞ FREE',
    fatePoints: 'Fate Points',
    enterTown: 'Mondstadt',
    enterWish: 'Wish Screen',
    townTitle: 'MONDSTADT CITY',
    townHint: 'WASD: Move • Space/J: Attack • K/Right-Click: Charged • E: Skill • Q: Burst • F: Interact • 1-4: Switch',
    interact: 'F: Interact',
    attackBtn: 'Attack (J)',
    chargedBtn: 'Charged (K)',
    rolledRoster: 'ROLLED CHARACTERS (Click or press 1-4 to switch)',
    charDetailBtn: '★ Character Info (C)',
    baloBtn: 'Backpack (B)',
    backToWish: '✦ Back to Wish'
  }
};

class App {
  constructor() {
    this.engine = new GachaEngine();
    this.auth = new AuthManager((type, fields) => this.coop.request(type, fields));
    this.engine.switchAccountSave(this.auth.currentUser?.key || 'guest');
    this.authMode = 'login';
    this.pendingStartAfterAuth = false;
    this.coop = new CoopManager({
      onStatusChange: () => this.updateCoopUI(),
      onRemoteState: (msg) => this.worldMap?.updateRemotePlayer(msg),
      onRemoteAction: (msg) => this.worldMap?.spawnRemoteAction(msg),
      onRemoteChat: (msg) => {
        this.appendCoopChat(msg.name || 'Player', msg.text || '');
        this.worldMap?.showRemoteChat(msg.senderId, msg.text || '');
      },
      onPeerLeave: (id) => this.worldMap?.removeRemotePlayer(id),
      onRoomLeave: () => {
        this.worldMap?.remotePlayers.clear();
        document.getElementById('coop-chat-log')?.replaceChildren();
      }
    });
    this.activeBannerIndex = 0;
    this.mode = 'wish';
    this.bannerRenderer = new BannerSceneRenderer(document.getElementById('banner-canvas'));
    this.wishAnim = new WishMeteorAnimation(document.getElementById('wish-anim-canvas'));
    this.worldMap = new StarterWorldMap(document.getElementById('world-canvas'), this.engine, {
      onCurrencyUpdate: () => this.updateUI(),
      onPartyUpdate: () => this.renderWorldPartyList(),
      onPartyPortraitUpdate: id => this.updatePartyPortrait(id),
      onOpenWish: () => this.setMode('wish'),
      onNotice: (msg) => this.showWorldNotice(msg),
      onInteractHint: (target) => this.updateInteractButton(target),
      onCombatHudUpdate: () => this.updateCombatHud(),
      onMapChange: (mapDef) => this.updateWorldMapBadge(mapDef),
      onBossChestOpen: (onDone) => this.openBossChestSpinnerModal(onDone),
      onRegularChestOpen: () => this.openRegularChestSpinnerModal(),
      onSilverChestOpen: () => this.openSilverChestSpinnerModal(),
      onPetrifiedTreeClaim: (onDone) => this.openPetrifiedTreeModal(onDone),
      onCoopState: (state) => this.coop.sendState(state),
      onCoopAction: (action, extra) => this.coop.sendAction(action, extra)
    });
    this.currentPulls = [];
    this.revealIndex = 0;
    this.inWishFlow = false;
    this.revealSpriteAnim = null;
    this.noticeTimeout = null;

    pixelAudio.muted = this.engine.state.muted;

    this.initStaticIcons();
    this.bindEvents();
    this.renderBannerTabs();
    this.applyLanguage();
    this.updateUI();
    this.updateAuthUI();
    this.updateCoopUI();
    if (this.auth.currentUser) {
      this.auth.restore().then(expired => {
        if (expired) {
          this.returnToLogin('Phiên đăng nhập đã hết hạn. Hãy đăng nhập lại.');
          return;
        }
        this.updateAuthUI();
        this.updateCoopUI();
      });
    }
    this.startLoop();
  }

  bindAuthAndCoopEvents() {
    document.getElementById('btn-auth')?.addEventListener('click', () => this.openAuthModal());
    document.getElementById('btn-hud-auth')?.addEventListener('click', () => this.openAuthModal());
    document.getElementById('btn-close-auth')?.addEventListener('click', () => this.closeAuthModal());
    document.getElementById('tab-auth-login')?.addEventListener('click', () => {
      this.authMode = 'login';
      document.getElementById('tab-auth-login')?.classList.add('px-btn-gold');
      document.getElementById('tab-auth-register')?.classList.remove('px-btn-gold');
      const submitBtn = document.getElementById('btn-auth-submit');
      if (submitBtn) submitBtn.textContent = 'Đăng Nhập';
      document.getElementById('auth-error')?.classList.add('hidden');
    });
    document.getElementById('tab-auth-register')?.addEventListener('click', () => {
      this.authMode = 'register';
      document.getElementById('tab-auth-register')?.classList.add('px-btn-gold');
      document.getElementById('tab-auth-login')?.classList.remove('px-btn-gold');
      const submitBtn = document.getElementById('btn-auth-submit');
      if (submitBtn) submitBtn.textContent = 'Đăng Ký Tài Khoản';
      document.getElementById('auth-error')?.classList.add('hidden');
    });
    const authSubmit = document.getElementById('btn-auth-submit');
    const submitAuth = async () => {
      if (authSubmit.disabled) return;
      authSubmit.disabled = true;
      const userEl = document.getElementById('auth-username');
      const passEl = document.getElementById('auth-password');
      const errEl = document.getElementById('auth-error');
      const username = userEl ? userEl.value : '';
      const password = passEl ? passEl.value : '';
      const registering = this.authMode === 'register';
      const res = registering
        ? await this.auth.register(username, password)
        : await this.auth.login(username, password);
      authSubmit.disabled = false;
      if (!res.ok) {
        if (errEl) {
          errEl.style.color = '#ff6b4a';
          errEl.textContent = res.msgVi || (registering ? 'Đăng ký thất bại!' : 'Đăng nhập thất bại!');
          errEl.classList.remove('hidden');
        }
        return;
      }
      if (passEl) passEl.value = '';
      this.engine.switchAccountSave(res.user.key);
      this.worldMap.setPartyIds(this.worldMap.getStarterParty());
      this.updateUI();
      this.updateAuthUI();
      this.updateCoopUI();
      if (registering && errEl) {
        errEl.style.color = '#5cf29e';
        errEl.textContent = 'Đăng ký thành công!';
        errEl.classList.remove('hidden');
        this.showWorldNotice(`Đăng ký thành công! Xin chào ${res.user.username} (UID: ${res.user.uid})`);
        setTimeout(() => {
          this.closeAuthModal();
          if (this.pendingStartAfterAuth) {
            this.pendingStartAfterAuth = false;
            this.enterGameFlow();
          }
        }, 850);
      } else {
        if (errEl) errEl.classList.add('hidden');
        this.closeAuthModal();
        this.showWorldNotice(`Xin chào ${res.user.username}! (UID: ${res.user.uid})`);
        if (this.pendingStartAfterAuth) {
          this.pendingStartAfterAuth = false;
          this.enterGameFlow();
        }
      }
    };
    authSubmit.addEventListener('click', submitAuth);
    document.getElementById('auth-password')?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') submitAuth();
    });
    document.getElementById('btn-auth-logout')?.addEventListener('click', () => {
      this.returnToLogin('Đã đăng xuất. Hãy đăng nhập để tiếp tục.');
    });

    document.getElementById('btn-save-traveler-name')?.addEventListener('click', () => {
      const inp = document.getElementById('auth-traveler-name-input');
      const nextName = (inp ? inp.value : '').trim();
      if (!nextName || nextName.length > 12) {
        this.showWorldNotice('Tên Nhà Lữ Hành phải từ 1 đến 12 ký tự!');
        return;
      }
      const firstName = !this.engine.state.travelerName;
      this.engine.setTravelerName(nextName);
      if (firstName) this.worldMap.setPartyIds(this.worldMap.getStarterParty());
      this.renderWorldPartyList();
      this.updateCombatHud();
      this.showWorldNotice(`Đã đổi tên Nhà Lữ Hành thành: ${nextName}`);
    });

    document.getElementById('btn-start-game')?.addEventListener('click', () => {
      pixelAudio.click();
      if (!this.auth.currentUser) {
        this.pendingStartAfterAuth = true;
        this.openAuthModal();
        return;
      }
      this.enterGameFlow();
    });

    document.getElementById('btn-title-switch-auth')?.addEventListener('click', () => {
      this.pendingStartAfterAuth = false;
      this.openAuthModal();
    });

    document.getElementById('traveler-name-form').addEventListener('submit', event => {
      event.preventDefault();
      const errEl = document.getElementById('traveler-name-error');
      const cleanName = document.getElementById('traveler-name-input').value.trim();
      if (!cleanName || cleanName.length > 12) {
        errEl.textContent = 'Tên Nhà Lữ Hành phải từ 1 đến 12 ký tự!';
        return;
      }
      errEl.textContent = '';
      this.engine.setTravelerName(cleanName);
      this.worldMap.setPartyIds(this.worldMap.getStarterParty());
      this.enterGameFlow();
      this.updateAuthUI();
      this.showWorldNotice(`Chào mừng ${cleanName} đến Thành Mondstadt!`);
    });

    this.bindCoopEvents();
  }

  bindCoopEvents() {
    const element = id => document.getElementById(id);
    const feedback = message => { element('coop-feedback').textContent = message; };
    const controls = element('coop-room-controls');
    const submitButtons = controls.querySelectorAll('button[type=submit]');
    const roomInput = element('coop-room-input');
    const passwordInput = element('coop-join-pass-input');
    const joinForm = element('coop-join-form');
    const uidInput = element('coop-uid-search-input');
    const result = element('coop-search-result');
    const detail = element('coop-uid-result');
    const useResult = element('btn-coop-use-result');
    let foundRoom = null;
    let pending = false;

    const resetLookup = () => {
      foundRoom = null;
      result.classList.add('hidden');
      useResult.classList.add('hidden');
    };
    const run = async (message, action) => {
      if (pending) return;
      pending = true;
      for (const button of submitButtons) button.disabled = true;
      feedback(message);
      try {
        await action();
        feedback('');
      } catch (error) {
        feedback(error.message || 'Lỗi kết nối Co-op.');
      } finally {
        pending = false;
        for (const button of submitButtons) button.disabled = false;
      }
    };
    const copy = async (value, label) => {
      if (!value) return;
      try {
        await navigator.clipboard.writeText(value);
        feedback('Đã sao chép ' + label + '.');
      } catch {
        feedback(label + ' ' + value);
      }
    };

    element('btn-hud-coop').addEventListener('click', () => this.openCoopModal());
    element('btn-close-coop').addEventListener('click', () => this.closeCoopModal());
    element('btn-coop-copy-uid').addEventListener('click', () => copy(this.auth.currentUser?.uid, 'UID'));
    element('btn-coop-copy').addEventListener('click', () => copy(this.coop.roomCode, 'mã phòng'));
    element('btn-coop-leave').addEventListener('click', () => {
      this.coop.leave();
      resetLookup();
      feedback('Đã rời phòng Co-op.');
    });

    element('coop-create-form').addEventListener('submit', event => {
      event.preventDefault();
      const form = event.currentTarget;
      const name = element('coop-room-name-input').value.trim();
      const password = element('coop-room-pass-input').value;
      if (!name) { feedback('Vui lòng nhập tên phòng.'); return; }
      run('Đang mở phòng…', async () => {
        const room = await this.coop.createRoom(name, password, this.auth.getCoopToken());
        form.reset();
        resetLookup();
        this.showWorldNotice('Đã mở phòng ' + room.name + ' • #' + room.code);
      });
    });

    joinForm.addEventListener('submit', event => {
      event.preventDefault();
      const code = roomInput.value.trim();
      const password = passwordInput.value;
      run('Đang vào phòng…', async () => {
        const room = await this.coop.joinRoom(code, password, this.auth.getCoopToken());
        joinForm.reset();
        resetLookup();
        this.showWorldNotice('Đã vào phòng ' + room.name);
      });
    });

    uidInput.addEventListener('input', resetLookup);
    element('coop-search-form').addEventListener('submit', event => {
      event.preventDefault();
      const uid = uidInput.value.trim();
      resetLookup();
      run('Đang tìm phòng…', async () => {
        const room = await this.coop.findRoom(uid);
        if (uidInput.value.trim() !== uid) return;
        foundRoom = room;
        result.classList.remove('hidden');
        useResult.classList.toggle('hidden', !room || room.memberCount >= 4);
        detail.textContent = room
          ? room.name + ' • #' + room.code + ' • ' + room.memberCount + '/4 • ' + (room.hasPassword ? 'Có mật khẩu' : 'Phòng mở')
          : 'UID ' + uid + ' hiện không mở phòng.';
      });
    });

    useResult.addEventListener('click', () => {
      if (!foundRoom || pending) return;
      roomInput.value = foundRoom.code;
      passwordInput.value = '';
      if (foundRoom.hasPassword) {
        feedback('Nhập mật khẩu của phòng ' + foundRoom.name + ' để tham gia.');
        passwordInput.focus();
      } else {
        joinForm.requestSubmit();
      }
    });

    const sendChat = () => {
      const input = element('coop-chat-input');
      const text = input.value.trim();
      if (!text || !this.coop.sendChat(text)) return;
      input.value = '';
      this.appendCoopChat(this.auth.getDisplayName(), text);
    };
    element('btn-coop-send').addEventListener('click', sendChat);
    element('coop-chat-input').addEventListener('keydown', event => {
      if (event.key === 'Enter') sendChat();
    });
  }

  enterGameFlow() {
    if (!this.engine.state.travelerName) {
      this.openTravelerNamingModal();
      return;
    }
    if (window.matchMedia?.('(pointer: coarse)')?.matches) {
      screen.orientation?.lock?.('landscape')?.catch?.(() => {});
    }
    document.getElementById('title-cover-screen')?.classList.add('hidden');
    document.getElementById('traveler-select-backdrop')?.classList.add('hidden');
    if (this.worldMap) {
      this.worldMap.syncRolledCharacters();
      this.worldMap.loadMap('mondstadt');
    }
    this.setMode('world');
  }

  isCharacterCompleted(id) {
    return this.worldMap.isCompletedChar(id);
  }

  openTravelerNamingModal() {
    document.getElementById('traveler-aether-img').src = getSpriteDataUrl('char_aether', 5);
    document.getElementById('traveler-lumine-img').src = getSpriteDataUrl('char_lumine', 5);
    const input = document.getElementById('traveler-name-input');
    input.value = this.engine.state.travelerName;
    document.getElementById('traveler-name-error').textContent = '';
    document.getElementById('traveler-select-backdrop').classList.remove('hidden');
    input.focus();
  }

  openAuthModal() {
    pixelAudio.click();
    this.updateAuthUI();
    document.getElementById('auth-backdrop')?.classList.remove('hidden');
  }

  closeAuthModal() {
    document.getElementById('auth-backdrop')?.classList.add('hidden');
  }

  updateAuthUI() {
    const user = this.auth.currentUser;
    const label = document.getElementById('auth-btn-label');
    if (label) label.textContent = user ? user.username : 'Đăng Nhập';
    const uidEl = document.getElementById('hud-uid');
    if (uidEl) uidEl.textContent = `UID: ${this.auth.getUid()}`;
    const loggedInView = document.getElementById('auth-logged-in-view');
    const formView = document.getElementById('auth-form-view');
    const titleBadge = document.getElementById('title-account-badge');
    if (user) {
      loggedInView?.classList.remove('hidden');
      formView?.classList.add('hidden');
      const nameEl = document.getElementById('auth-user-display');
      const uidProfileEl = document.getElementById('auth-uid-display');
      if (nameEl) nameEl.textContent = user.username;
      if (uidProfileEl) uidProfileEl.textContent = user.uid;
      const tNameInp = document.getElementById('auth-traveler-name-input');
      if (tNameInp) tNameInp.value = this.engine.state.travelerName || '';
      if (titleBadge) titleBadge.textContent = `✦ Đã đăng nhập: ${user.username} (UID: ${user.uid})`;
    } else {
      loggedInView?.classList.add('hidden');
      formView?.classList.remove('hidden');
      if (titleBadge) titleBadge.textContent = this.auth.legacyReset
        ? 'Tài khoản cũ đã được đặt lại. Hãy đăng ký tài khoản mới.'
        : 'Chưa đăng nhập — Ấn Bắt Đầu để đăng nhập';
    }
  }

  returnToLogin(message) {
    this.coop.leave();
    this.auth.logout();
    this.engine.switchAccountSave('guest');
    this.worldMap.syncRolledCharacters();
    this.updateUI();
    this.updateAuthUI();
    this.updateCoopUI();
    this.closeAuthModal();
    document.getElementById('title-cover-screen')?.classList.remove('hidden');
    this.showWorldNotice(message);
  }

  openCoopModal() {
    pixelAudio.click();
    this.updateCoopUI();
    document.getElementById('coop-backdrop')?.classList.remove('hidden');
  }

  closeCoopModal() {
    document.getElementById('coop-backdrop')?.classList.add('hidden');
  }

  updateCoopUI() {
    const { room, members, statusText } = this.coop;
    const count = this.coop.getMemberCount();
    const uid = this.auth.currentUser?.uid;
    const status = document.getElementById('coop-status-label');
    status.textContent = room
      ? room.name + ' • #' + room.code + ' • ' + count + '/4' + (room.hasPassword ? ' • Có mật khẩu' : '')
      : statusText || 'Chưa vào phòng';
    document.getElementById('coop-own-uid').textContent = uid ? 'UID của bạn ' + uid : 'Đăng nhập để có UID Co-op.';
    document.getElementById('btn-coop-copy-uid').classList.toggle('hidden', !uid);
    document.getElementById('coop-room-controls').classList.toggle('hidden', Boolean(room));
    document.getElementById('coop-current-room').classList.toggle('hidden', !room);
    document.getElementById('coop-chat-box').classList.toggle('hidden', !room);
    document.getElementById('hud-ping-text').textContent = room ? 'Co-op (' + count + ')' : '18 ms';

    const list = document.getElementById('coop-members-list');
    list.replaceChildren();
    if (!room) return;
    for (const member of [{ uid, name: this.auth.getDisplayName() + ' (Bạn)' }, ...members.values()]) {
      const row = document.createElement('div');
      row.textContent = member.name + ' • ' + member.uid + (member.uid === room.hostUid ? ' • Chủ phòng' : '');
      list.appendChild(row);
    }
  }

  appendCoopChat(sender, text) {
    const log = document.getElementById('coop-chat-log');
    if (!log) return;
    const row = document.createElement('div');
    const strong = document.createElement('strong');
    strong.style.color = '#ffd166';
    strong.textContent = `${sender}: `;
    row.appendChild(strong);
    row.appendChild(document.createTextNode(text));
    log.appendChild(row);
    log.scrollTop = log.scrollHeight;
  }

  t(key) {
    const lang = this.engine.state.lang;
    return (I18N[lang] && I18N[lang][key]) || I18N.vi[key] || key;
  }

  getItemName(item) {
    if (TRAVELER_IDS.includes(item.id) && this.engine.state.travelerName) {
      return this.engine.state.travelerName;
    }
    if (this.engine.state.lang === 'vi' && item.nameVi) return item.nameVi;
    return item.name;
  }

  getItemNameHtml(item) {
    return this.getItemName(item).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
  }

  initStaticIcons() {
    drawPixelLandscape(document.getElementById('title-pixel-landscape'), TITLE_PIXEL_COLORS, 24);
    for (const icon of document.querySelectorAll('img[data-pixel-sprite]')) {
      icon.src = getSpriteDataUrl(icon.dataset.pixelSprite, 2);
    }
    document.getElementById('icon-primo').src = getSpriteDataUrl('primogem', 2);
    document.getElementById('icon-intertwined').src = getSpriteDataUrl('intertwined', 2);
    document.getElementById('icon-acquaint').src = getSpriteDataUrl('acquaint', 2);
    document.getElementById('icon-starglitter').src = getSpriteDataUrl('starglitter', 2);
    document.getElementById('icon-stardust').src = getSpriteDataUrl('stardust', 2);
    document.getElementById('btn-icon-shop').src = getSpriteDataUrl('starglitter', 2);
    document.getElementById('btn-icon-chest').src = getSpriteDataUrl('chest', 2);
    document.getElementById('icon-map-mode').src = getSpriteDataUrl('map_compass', 2);
    document.getElementById('btn-icon-bag').src = getSpriteDataUrl('bag_icon', 2);
    document.getElementById('btn-world-bag-icon').src = getSpriteDataUrl('bag_icon', 2);
  }

  getActiveBanner() {
    return BANNERS[this.activeBannerIndex];
  }

  bindEvents() {
    document.getElementById('btn-mute').addEventListener('click', () => {
      this.engine.state.muted = !this.engine.state.muted;
      pixelAudio.muted = this.engine.state.muted;
      this.engine.save();
      this.updateUI();
      if (!pixelAudio.muted) pixelAudio.click();
    });

    document.getElementById('btn-lang').addEventListener('click', () => {
      pixelAudio.click();
      this.engine.state.lang = this.engine.state.lang === 'vi' ? 'en' : 'vi';
      this.engine.save();
      this.applyLanguage();
      this.renderBannerTabs();
      this.updateUI();
      if (this.mode === 'world') this.renderWorldPartyList();
    });

    document.getElementById('btn-fullscreen')?.addEventListener('click', () => {
      pixelAudio.click();
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen?.().catch(() => {});
      } else {
        document.exitFullscreen?.().catch(() => {});
      }
      setTimeout(() => this.worldMap?.resizeViewport(), 120);
    });

    document.getElementById('btn-mode-toggle').addEventListener('click', () => {
      pixelAudio.click();
      this.setMode(this.mode === 'wish' ? 'world' : 'wish');
    });

    document.getElementById('btn-back-to-wish').addEventListener('click', () => {
      pixelAudio.click();
      this.setMode('wish');
    });

    document.getElementById('btn-world-balo').addEventListener('click', () => {
      pixelAudio.click();
      this.openInventoryModal('weapon');
    });

    document.getElementById('btn-char-detail').addEventListener('click', () => {
      pixelAudio.click();
      this.openCharacterDetailModal(this.worldMap.getActiveChar().id);
    });

    document.getElementById('btn-party-setup')?.addEventListener('click', () => {
      this.openPartySetupModal();
    });
    document.getElementById('btn-close-party-setup')?.addEventListener('click', () => this.closePartySetupModal());
    document.getElementById('btn-party-deploy')?.addEventListener('click', () => this.closePartySetupModal());
    document.getElementById('btn-party-quick')?.addEventListener('click', () => {
      const roster = this.worldMap.getPartyRoster().filter(c => this.isCharacterCompleted(c.id));
      this.worldMap.setPartyIds(roster.slice(0, 4).map(c => c.id));
      this.renderPartySetupModal();
    });
    document.getElementById('btn-party-remove')?.addEventListener('click', () => {
      const ids = [...this.worldMap.partyIds];
      if (ids.length <= 1) {
        this.showWorldNotice('Đội hình phải có ít nhất 1 nhân vật!');
        return;
      }
      if (this.setupSelectedSlot < ids.length) {
        ids.splice(this.setupSelectedSlot, 1);
        this.worldMap.setPartyIds(ids);
        this.setupSelectedSlot = Math.max(0, Math.min(this.setupSelectedSlot, ids.length - 1));
        this.renderPartySetupModal();
      }
    });

    window.addEventListener('keydown', (e) => {
      if (e.code === 'F3') {
        e.preventDefault();
        const cover = document.getElementById('title-cover-screen');
        const travelerSel = document.getElementById('traveler-select-backdrop');
        if ((cover && !cover.classList.contains('hidden')) || (travelerSel && !travelerSel.classList.contains('hidden'))) return;
        pixelAudio.click();
        this.setMode(this.mode === 'wish' ? 'world' : 'wish');
        return;
      }
      if (document.activeElement && ['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) return;
      if (this.mode === 'world' && document.getElementById('modal-backdrop').classList.contains('hidden')) {
        if (e.code === 'KeyC') {
          pixelAudio.click();
          this.openCharacterDetailModal(this.worldMap.getActiveChar().id);
        } else if (e.code === 'KeyB') {
          pixelAudio.click();
          this.openInventoryModal('weapon');
        } else if (e.code === 'KeyL') {
          const bd = document.getElementById('party-setup-backdrop');
          if (bd && !bd.classList.contains('hidden')) this.closePartySetupModal();
          else this.openPartySetupModal();
        }
      }
    });

    const bindActionBtn = (id, fn) => {
      const el = document.getElementById(id);
      if (!el) return;
      let lastTouch = 0;
      el.addEventListener('pointerdown', (e) => {
        if (e.pointerType === 'touch') {
          e.preventDefault();
          lastTouch = Date.now();
          fn();
        }
      });
      el.addEventListener('click', () => {
        if (Date.now() - lastTouch < 400) return;
        fn();
      });
    };

    bindActionBtn('btn-world-interact', () => this.worldMap.interact());
    bindActionBtn('btn-world-attack', () => this.worldMap.normalAttack());
    bindActionBtn('btn-world-charged', () => this.worldMap.chargedAttack());

    const skillE = document.getElementById('btn-world-skill-e');
    let aimPointerId = null;
    let handledNahidaPress = false;
    let lastSkillETouch = 0;
    skillE.addEventListener('pointerdown', (event) => {
      if (event.button !== 0 && event.pointerType !== 'touch') return;
      handledNahidaPress = aimPointerId === null && this.worldMap.startNahidaAim('pointer');
      if (handledNahidaPress) {
        aimPointerId = event.pointerId;
        if (event.isTrusted) skillE.setPointerCapture(event.pointerId);
        return;
      }
      if (event.pointerType === 'touch') {
        event.preventDefault();
        lastSkillETouch = Date.now();
        this.worldMap.castSkillE();
      }
    });
    skillE.addEventListener('pointermove', (event) => {
      if (event.pointerId !== aimPointerId || this.worldMap.player.nahidaAimInput !== 'pointer') return;
      const r = skillE.getBoundingClientRect();
      if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) {
        this.worldMap.player.nahidaAimPointer = { clientX: event.clientX, clientY: event.clientY };
      }
    });
    skillE.addEventListener('pointerup', (event) => {
      if (event.pointerId !== aimPointerId) return;
      aimPointerId = null;
      if (this.worldMap.player.nahidaAimInput === 'pointer') this.worldMap.finishNahidaAim();
    });
    const cancelAimPress = (event) => {
      if (event.pointerId !== aimPointerId) return;
      aimPointerId = null;
      if (this.worldMap.player.nahidaAimInput === 'pointer') this.worldMap.cancelNahidaAim();
    };
    skillE.addEventListener('pointercancel', cancelAimPress);
    skillE.addEventListener('lostpointercapture', cancelAimPress);
    skillE.addEventListener('click', (event) => {
      if ((handledNahidaPress && event.detail > 0) || Date.now() - lastSkillETouch < 400) return;
      this.worldMap.castSkillE();
    });

    bindActionBtn('btn-world-skill-q', () => this.worldMap.castBurstQ());

    // Hovering any HUD combat button previews its range circle & directional aim bar
    for (const [btnId, slot] of [
      ['btn-world-attack', 'attack'],
      ['btn-world-charged', 'charged'],
      ['btn-world-skill-e', 'skillE'],
      ['btn-world-skill-q', 'burstQ']
    ]) {
      const el = document.getElementById(btnId);
      if (!el) continue;
      el.addEventListener('pointerenter', (e) => {
        if (e.pointerType !== 'touch') this.worldMap.skillHoverSlot = slot;
      });
      el.addEventListener('pointerleave', () => {
        if (this.worldMap.skillHoverSlot === slot) this.worldMap.skillHoverSlot = null;
      });
    }

    // Top-left & Top-right Genshin HUD quick buttons
    const goWish = () => this.setMode('wish');
    document.getElementById('btn-hud-paimon')?.addEventListener('click', goWish);
    document.getElementById('btn-hud-wish')?.addEventListener('click', goWish);
    document.getElementById('btn-hud-party')?.addEventListener('click', () => this.openPartySetupModal());
    document.getElementById('btn-hud-fullscreen')?.addEventListener('click', () => {
      pixelAudio.click();
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen?.().catch(() => {});
      } else {
        document.exitFullscreen?.().catch(() => {});
      }
      setTimeout(() => this.worldMap?.resizeViewport(), 120);
    });
    document.getElementById('btn-hud-bag')?.addEventListener('click', () => this.openInventoryModal('weapon'));
    document.getElementById('btn-hud-char')?.addEventListener('click', () => this.openCharacterDetailModal(this.worldMap.getActiveChar().id));
    document.getElementById('btn-hud-char-quick')?.addEventListener('click', () => this.openCharacterDetailModal(this.worldMap.getActiveChar().id));
    document.getElementById('btn-hud-teleport')?.addEventListener('click', () => {
      if (this.worldMap.currentMapId === 'domain') {
        this.worldMap.loadMap('mondstadt', MONDSTADT_LANDING.x, MONDSTADT_LANDING.y);
        this.showWorldNotice('Đã rời Bí Cảnh về Mondstadt!');
        return;
      }
      const { y } = this.worldMap.player;
      const portalId = y >= MONDSTADT_VALLEY_ROW * MONDSTADT_TILE ? 'wp_valley_return'
        : y >= MONDSTADT_SOUTH_SHORE ? 'wp_south' : 'wp_plaza';
      const portal = this.worldMap.portals.find(p => p.id === portalId);
      if (portal) this.worldMap.teleportThroughPortal(portal);
    });
    document.getElementById('btn-hud-guide')?.addEventListener('click', () => {
      this.showWorldNotice(this.engine.state.lang === 'vi'
        ? 'Qua cầu tới Bờ Nam rồi theo đường đất giữa Bí Cảnh và đấu trường để vào Thung Lũng Gió Bạc.'
        : 'Cross to the South Shore, then follow the dirt road between the domain and the arena to Silverwind Valley.');
    });

    this.bindAuthAndCoopEvents();

    // Circular virtual joystick bindings
    const joy = document.getElementById('mobile-joystick');
    const knob = document.getElementById('joystick-knob');
    if (joy && knob) {
      let activePid = null;
      const maxR = 25;
      const updateJoy = (clientX, clientY) => {
        const rect = joy.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dx = clientX - cx;
        const dy = clientY - cy;
        const dist = Math.hypot(dx, dy);
        const clamped = Math.min(maxR, dist);
        const ang = Math.atan2(dy, dx);
        const kx = dist > 0 ? Math.cos(ang) * clamped : 0;
        const ky = dist > 0 ? Math.sin(ang) * clamped : 0;
        knob.style.transform = `translate(${kx.toFixed(1)}px, ${ky.toFixed(1)}px)`;
        if (dist < 6) {
          this.worldMap.setDpad(0, 0);
        } else {
          this.worldMap.setDpad(dx / dist, dy / dist);
        }
      };
      const resetJoy = () => {
        activePid = null;
        knob.style.transform = 'translate(0px, 0px)';
        this.worldMap.setDpad(0, 0);
      };
      joy.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        activePid = e.pointerId;
        joy.setPointerCapture?.(e.pointerId);
        updateJoy(e.clientX, e.clientY);
      });
      joy.addEventListener('pointermove', (e) => {
        if (activePid !== e.pointerId) return;
        updateJoy(e.clientX, e.clientY);
      });
      joy.addEventListener('pointerup', (e) => {
        if (activePid === e.pointerId) resetJoy();
      });
      joy.addEventListener('pointercancel', resetJoy);
    }

    // Mobile landscape rotation helper
    const rotateOverlay = document.getElementById('mobile-rotate-overlay');
    document.getElementById('btn-mobile-landscape')?.addEventListener('click', async () => {
      try {
        if (!document.fullscreenElement) await document.documentElement.requestFullscreen?.();
      } catch {}
      try {
        await screen.orientation?.lock?.('landscape');
      } catch {}
      rotateOverlay?.classList.add('dismissed');
    });
    document.getElementById('btn-mobile-dismiss-rotate')?.addEventListener('click', () => {
      rotateOverlay?.classList.add('dismissed');
    });

    document.getElementById('btn-sandbox').addEventListener('click', () => {
      pixelAudio.click();
      this.engine.state.sandboxMode = !this.engine.state.sandboxMode;
      this.engine.save();
      this.updateUI();
    });

    document.getElementById('btn-quick-primo').addEventListener('click', () => {
      pixelAudio.click();
      this.openFarmModal();
    });

    document.getElementById('btn-wish-1').addEventListener('click', () => this.startWish(1));
    document.getElementById('btn-wish-10').addEventListener('click', () => this.startWish(10));

    document.getElementById('btn-shop').addEventListener('click', () => { pixelAudio.click(); this.openShopModal(); });
    document.getElementById('btn-details').addEventListener('click', () => { pixelAudio.click(); this.openDetailsModal(); });
    document.getElementById('btn-history').addEventListener('click', () => { pixelAudio.click(); this.openHistoryModal(); });
    document.getElementById('btn-inventory').addEventListener('click', () => { pixelAudio.click(); this.openInventoryModal(); });
    document.getElementById('btn-farm').addEventListener('click', () => { pixelAudio.click(); this.openFarmModal(); });
    document.getElementById('btn-epitomized').addEventListener('click', () => { pixelAudio.click(); this.openEpitomizedModal(); });

    document.getElementById('modal-close').addEventListener('click', () => {
      pixelAudio.click();
      this.closeModal();
    });
    document.getElementById('modal-backdrop').addEventListener('click', (e) => {
      if (e.target.id === 'modal-backdrop') {
        pixelAudio.click();
        this.closeModal();
      }
    });

    document.getElementById('btn-skip-wish').addEventListener('click', (e) => {
      e.stopPropagation();
      pixelAudio.click();
      this.skipToEnd();
    });

    document.getElementById('reveal-stage').addEventListener('click', () => {
      this.advanceReveal();
    });

    document.getElementById('btn-close-summary').addEventListener('click', () => {
      pixelAudio.click();
      this.finishWishOverlay();
    });

    window.addEventListener('keydown', (e) => {
      if (this.inWishFlow && (e.code === 'Space' || e.code === 'Enter')) {
        const revealVisible = !document.getElementById('reveal-stage').classList.contains('hidden');
        const summaryVisible = !document.getElementById('summary-stage').classList.contains('hidden');
        if (revealVisible) {
          e.preventDefault();
          this.advanceReveal();
        } else if (summaryVisible) {
          e.preventDefault();
          this.finishWishOverlay();
        }
      }
    });
  }

  applyLanguage() {
    document.querySelectorAll('[data-i18n]').forEach(el => {
      el.textContent = this.t(el.dataset.i18n);
    });
    document.getElementById('btn-lang').textContent = this.engine.state.lang.toUpperCase();
    const modeLbl = document.getElementById('mode-toggle-label');
    if (modeLbl) {
      modeLbl.textContent = this.mode === 'wish' ? this.t('enterTown') : this.t('enterWish');
    }
  }

  setMode(mode) {
    this.mode = mode;
    const isWorld = mode === 'world';
    if (!isWorld) this.worldMap?.cancelNahidaAim();
    document.getElementById('app').classList.toggle('world-active', isWorld);
    document.getElementById('wish-view').classList.toggle('hidden', isWorld);
    document.getElementById('world-view').classList.toggle('hidden', !isWorld);
    document.getElementById('mode-toggle-label').textContent = isWorld ? this.t('enterWish') : this.t('enterTown');
    if (isWorld) {
      this.worldMap.syncRolledCharacters();
      this.renderWorldPartyList();
      requestAnimationFrame(() => this.worldMap.resizeViewport());
    }
  }

  showWorldNotice(msg) {
    const el = document.getElementById('world-notice');
    el.textContent = msg;
    clearTimeout(this.noticeTimeout);
    this.noticeTimeout = setTimeout(() => {
      el.textContent = '';
    }, 4500);
  }

  updateInteractButton(target) {
    const btn = document.getElementById('btn-world-interact');
    const lbl = document.getElementById('world-interact-label');
    const lang = this.engine.state.lang;
    if (!target) {
      btn.disabled = true;
      lbl.textContent = this.t('interact');
      return;
    }
    btn.disabled = false;
    if (target.type === 'tree') {
      lbl.textContent = lang === 'vi' ? 'F: Nhận Thánh Di Vật' : 'F: Claim Artifacts';
    } else if (target.type === 'portal') {
      lbl.textContent = lang === 'vi' ? 'F: Vào Cổng' : 'F: Enter Portal';
    } else if (target.type === 'chest') {
      lbl.textContent = lang === 'vi' ? 'F: Mở Rương' : 'F: Open Chest';
    } else if (target.data.id === 'paimon') {
      lbl.textContent = lang === 'vi' ? 'F: Tượng Thần' : 'F: Statue';
    } else {
      lbl.textContent = lang === 'vi' ? 'F: Nói Chuyện' : 'F: Talk';
    }
  }

  updateWorldMapBadge(mapDef) {
    const el = document.getElementById('world-map-badge');
    if (el && mapDef) {
      el.textContent = this.engine.state.lang === 'vi' ? mapDef.nameVi : mapDef.nameEn;
    }
  }

  updateCombatHud() {
    const ch = this.worldMap.getActiveChar();
    const wpn = this.worldMap.getEquippedWeapon(ch);
    const p = this.worldMap.player;
    const lang = this.engine.state.lang;

    document.getElementById('hud-char-name').textContent = this.getItemName(ch);
    const hpPct = Math.max(0, Math.min(100, (p.hp / p.maxHp) * 100));
    const fillEl = document.getElementById('hud-hp-fill');
    fillEl.style.width = `${hpPct}%`;
    fillEl.classList.toggle('low', hpPct <= 50);
    document.getElementById('hud-hp-text').textContent = `${p.hp.toLocaleString()} / ${p.maxHp.toLocaleString()}`;

    const stam = Math.floor(p.stamina ?? 240);
    const maxStam = p.maxStamina ?? 240;
    const stamPct = Math.max(0, Math.min(100, (stam / maxStam) * 100));
    const stamFill = document.getElementById('hud-stamina-fill');
    if (stamFill) {
      stamFill.style.width = `${stamPct}%`;
      stamFill.classList.toggle('low', stamPct < 25);
      document.getElementById('hud-stamina-text').textContent = `${stam} / ${maxStam}`;
    }

    const wIcon = document.getElementById('hud-weapon-icon');
    const wSrc = getSpriteDataUrl(wpn.sprite, 2, wpn);
    if (wIcon.getAttribute('src') !== wSrc) wIcon.src = wSrc;
    document.getElementById('hud-weapon-name').textContent = this.getItemName(wpn);

    const elementSprite = `elem_${ch.element}`;
    const skillSprite = ch.id === 'gojo' ? ['elem_pyro', 'elem_hydro', 'elem_electro'][p.gojoEStage || 0] : elementSprite;
    const kakashi = ch.id === 'kakashi' ? this.worldMap.kakashi : null;
    const naruto = ch.id === 'naruto' ? this.worldMap.naruto : null;
    const broly = ch.id === 'broly' ? this.worldMap.broly : null;
    const sukuna = ch.id === 'sukuna' ? this.worldMap.sukuna : null;
    const sasuke = ch.id === 'sasuke' ? this.worldMap.sasuke : null;
    const emilia = ch.id === 'emilia' ? this.worldMap.emilia : null;
    const eren = ch.id === 'eren' ? this.worldMap.eren : null;
    const asuna = ch.id === 'asuna' ? this.worldMap.asuna : null;
    const frieren = ch.id === 'frieren' ? this.worldMap.frieren : null;
    const kaguya = ch.id === 'kaguya' ? this.worldMap.kaguya : null;
    const aatrox = ch.id === 'aatrox' ? this.worldMap.aatrox : null;
    const kirito = ch.id === 'kirito' ? this.worldMap.kirito : null;
    document.getElementById('skill-ca-label').textContent = kakashi
      ? (kakashi.showSusanoo ? (lang === 'vi' ? 'Trảm Kích (K)' : 'Blade Rush (K)') : 'Chidori (K)')
      : naruto ? (naruto.showSage ? (lang === 'vi' ? 'Bom Vĩ Thú (K)' : 'Beast Bomb (K)') : 'Rasengan (K)')
      : broly ? (broly.showSuper ? (lang === 'vi' ? 'Húc Vai (K)' : 'Ki Rush (K)')
        : (lang === 'vi' ? 'Đấm Xung Kích (K)' : 'Body Blow (K)'))
      : sukuna ? (lang === 'vi' ? 'Nhát Chém Thế Giới (K)' : 'World Slash (K)')
      : sasuke ? (sasuke.showSusanoo ? (lang === 'vi' ? 'Trảm Kích (K)' : 'Blade Wave (K)') : 'Chidori (K)')
      : emilia ? (lang === 'vi' ? 'Búa Băng (K)' : 'Ice Hammer (K)')
      : eren ? (lang === 'vi' ? 'Đấm Hóa Cứng (K)' : 'Hardened Punch (K)')
      : asuna ? (lang === 'vi' ? 'Xuyên Phá Tia Chớp (K)' : 'Flashing Penetrator (K)')
      : frieren ? (lang === 'vi' ? 'Phòng Ngự Lục Giác (K)' : 'Defensive Magic (K)')
      : kaguya ? (lang === 'vi' ? 'Cộng Sát Hôi Cốt (K)' : 'All-Killing Ash Bones (K)')
      : aatrox ? (lang === 'vi' ? 'Xiềng Xích Địa Ngục (K)' : 'Infernal Chains (K)')
      : kirito ? 'Vorpal Strike (K)'
      : ch.id === 'gojo' ? (lang === 'vi' ? 'Hắc Thiểm (K)' : 'Black Flash (K)')
      : ch.id === 'furina' ? `${lang === 'vi' ? 'Đổi' : 'Switch to'} ${p.furinaPneuma ? 'Ousia' : 'Pneuma'} (K)`
      : ch.id === 'hutao' && p.eTimer > 0 ? (lang === 'vi' ? 'Thương Hỏa (K)' : 'Pyro Thrust (K)')
      : this.t('chargedBtn');
    for (const [id, sprite] of [['skill-e-icon', skillSprite], ['skill-q-icon', elementSprite]]) {
      const icon = document.getElementById(id);
      if (icon.dataset.pixelSprite !== sprite) {
        icon.dataset.pixelSprite = sprite;
        icon.src = getSpriteDataUrl(sprite, 2);
      }
    }
    const eBtn = document.getElementById('btn-world-skill-e');
    const eLbl = document.getElementById('skill-e-label');
    const eActive = emilia ? emilia.guarding : sasuke ? sasuke.showSusanoo
      : sukuna ? sukuna.effects.some(effect => effect.action === 'skillE' && effect.profile)
      : kakashi ? kakashi.actions.some(effect => effect.profile && (effect.type === 'vortex' || effect.type === 'shuriken'))
      : naruto ? naruto.showSage || naruto.clones.some(clone => clone.profile)
      : eren ? eren.castingPillar : broly ? broly.showSuper : ch.id === 'nahida' ? p.nahidaHoldE :
      p.eTimer > 0 || p.salonTimer > 0 || p.singerTimer > 0 || p.raidenEyeTimer > 0;
    eBtn.classList.toggle('active-infusion', eActive);
    if (eren) {
      eLbl.textContent = lang === 'vi' ? 'E: Cột Hóa Cứng' : 'E: Hardening Pillar';
    } else if (asuna) {
      eLbl.textContent = lang === 'vi' ? 'E: Mưa Sao Băng' : 'E: Star Splash';
    } else if (frieren) {
      eLbl.textContent = lang === 'vi' ? 'E: Lôi Phạt Judradjim' : 'E: Judradjim';
    } else if (kaguya) {
      eLbl.textContent = lang === 'vi' ? 'E: Thố Mao Châm' : 'E: Rabbit Hair Needle';
    } else if (aatrox) {
      eLbl.textContent = lang === 'vi' ? 'E: Bộ Pháp Hắc Ám' : 'E: Umbral Dash';
    } else if (kirito) {
      eLbl.textContent = lang === 'vi' ? 'E: Nhảy Siêu Thanh' : 'E: Sonic Leap';
    } else if (emilia) {
      const time = emilia.guarding ? ` ${((emilia.guardEnd - this.worldMap.tick) / 60).toFixed(1)}s` : '';
      eLbl.textContent = `E: ${lang === 'vi' ? 'Khiên Băng' : 'Ice Shield'}${time}`;
    } else if (sasuke) {
      const label = sasuke.showSusanoo ? (lang === 'vi' ? 'Cung Chakra' : 'Chakra Bow')
        : (lang === 'vi' ? 'Hào Hỏa Cầu' : 'Fireball');
      eLbl.textContent = `E: ${label}`;
    } else if (sukuna) {
      eLbl.textContent = lang === 'vi' ? 'E: Hỏa Tiễn' : 'E: Fuga';
    } else if (kakashi) {
      eLbl.textContent = kakashi.showSusanoo ? (lang === 'vi' ? 'E: Song Phi Tiêu' : 'E: Twin Shuriken') : 'E: Kamui';
    } else if (naruto) {
      const label = naruto.showSage ? (lang === 'vi' ? 'Tay Chakra' : 'Chakra Arm')
        : (lang === 'vi' ? 'Phân Thân' : 'Clones');
      eLbl.textContent = `E: ${label}`;
    } else if (broly) {
      const label = broly.showSuper ? (lang === 'vi' ? 'Tia Ki' : 'Ki Beam') : 'Eraser Cannon';
      eLbl.textContent = `E: ${label}`;
    } else if (ch.id === 'nahida') {
      eLbl.textContent = p.nahidaHoldE
        ? `E: Akasha (${p.nahidaAimTargets.size}/8)`
        : (lang === 'vi' ? 'E: Lắng Nghe' : 'E: Schemes');
    } else if (ch.id === 'furina') {
      const time = p.furinaPneuma ? p.singerTimer : p.salonTimer;
      const mode = p.furinaPneuma ? 'Pneuma' : 'Ousia';
      eLbl.textContent = `E: ${mode}${time > 0 ? ` ${(time / 60).toFixed(1)}s` : ''}`;
    } else if (ch.id === 'hutao') {
      const name = lang === 'vi' ? 'Điệp Dẫn' : 'Papilio';
      eLbl.textContent = `E: ${name}${p.eTimer > 0 ? ` ${(p.eTimer / 60).toFixed(1)}s` : ''}`;
    } else if (p.singerTimer > 0 && p.eTimer === 0) {
      eLbl.textContent = `E: ${lang === 'vi' ? 'Ca Sĩ' : 'Singer'} ${(p.singerTimer / 60).toFixed(1)}s`;
    } else if (p.raidenEyeTimer > 0 && (ch.id === 'raiden' || p.eTimer === 0)) {
      eLbl.textContent = `E: ${lang === 'vi' ? 'Lôi Nhãn' : 'Eye'} ${(p.raidenEyeTimer / 60).toFixed(1)}s`;
    } else if (p.eTimer > 0) {
      eLbl.textContent = `E: ${(p.eTimer / 60).toFixed(1)}s`;
    } else if (ch.id === 'raiden') {
      eLbl.textContent = lang === 'vi' ? 'E: Ánh Chớp' : 'E: Baleful Omen';
    } else if (ch.id === 'aether' || ch.id === 'lumine') {
      eLbl.textContent = lang === 'vi' ? 'E: Kiếm Gió' : 'E: Vortex';
    } else if (ch.id === 'gojo') {
      const stages = lang === 'vi' ? ['Hách', 'Thương', 'Hư Thức Tử'] : ['Red', 'Blue', 'Purple'];
      eLbl.textContent = `E: ${stages[p.gojoEStage || 0]}`;
    } else {
      eLbl.textContent = lang === 'vi' ? 'E: Kỹ Năng' : 'E: Skill';
    }
    const transforming = !!eren?.transforming || (naruto?.sageTimer > 0 && !naruto.showSage) ||
      (broly?.superTimer > 0 && !broly.showSuper);
    eBtn.disabled = transforming || !!broly?.locksMovement || !!eren?.castingPillar;

    const qBtn = document.getElementById('btn-world-skill-q');
    const qLbl = document.getElementById('skill-q-label');
    const qActive = kakashi ? kakashi.showSusanoo
      : naruto ? naruto.sageTimer > 0
      : broly ? broly.superTimer > 0
      : sukuna ? sukuna.domainTimer > 0
      : sasuke ? sasuke.susanooTimer > 0
      : emilia ? emilia.gardenTimer > 0
      : eren ? eren.showTitan
      : asuna ? asuna.flashActive
      : frieren ? frieren.manaReleaseActive
      : kaguya ? kaguya.shiftActive
      : aatrox ? aatrox.worldEnderActive
      : kirito ? kirito.awakenActive
      : ch.id === 'raiden' ? p.musouTimer > 0
      : p.fanfareTimer > 0 || p.nahidaShrineTimer > 0 || (ch.id === 'gojo' && (p.infiniteVoidTimer || 0) > 0);
    qBtn.classList.toggle('active-infusion', qActive);
    if (eren) {
      const time = eren.showTitan ? ` ${(eren.titanTimer / 60).toFixed(1)}s` : '';
      qLbl.textContent = `Q: ${lang === 'vi' ? 'Titan Tiến Công' : 'Attack Titan'}${time}`;
    } else if (asuna) {
      const time = asuna.flashActive ? ` ${(asuna.flashTimer / 60).toFixed(1)}s` : '';
      qLbl.textContent = `Q: ${lang === 'vi' ? 'Thánh Mẫu Mân Côi' : "Mother's Rosario"}${time}`;
    } else if (frieren) {
      const time = frieren.manaReleaseActive ? ` ${(frieren.manaReleaseTimer / 60).toFixed(1)}s` : '';
      qLbl.textContent = `Q: ${lang === 'vi' ? 'Địa Ngục Hỏa Vollzanbel' : 'Vollzanbel'}${time}`;
    } else if (kaguya) {
      const time = kaguya.shiftActive ? ` ${(kaguya.shiftTimer / 60).toFixed(1)}s` : '';
      qLbl.textContent = `Q: ${lang === 'vi' ? 'Cầu Đạo Ngọc' : 'Truth-Seeking Ball'}${time}`;
    } else if (aatrox) {
      const time = aatrox.worldEnderActive ? ` ${(aatrox.worldEnderTimer / 60).toFixed(1)}s` : '';
      qLbl.textContent = `Q: ${lang === 'vi' ? 'Chiến Binh Tận Thế' : 'World Ender'}${time}`;
    } else if (kirito) {
      const time = kirito.awakenActive ? ` ${(kirito.awakenTimer / 60).toFixed(1)}s` : '';
      qLbl.textContent = `Q: ${lang === 'vi' ? 'Tinh Bộc Khí Lưu' : 'Starburst Stream'}${time}`;
    } else if (emilia) {
      const time = emilia.gardenTimer > 0 ? ` ${(emilia.gardenTimer / 60).toFixed(1)}s` : '';
      qLbl.textContent = `Q: ${lang === 'vi' ? 'Kết Giới' : 'Icicle Line'}${time}`;
    } else if (sasuke) {
      qLbl.textContent = sasuke.showSusanoo ? `Q: Susanoo ${(sasuke.susanooTimer / 60).toFixed(1)}s`
        : 'Q: Susanoo';
    } else if (sukuna) {
      const label = lang === 'vi' ? 'Phục Ma' : 'Shrine';
      qLbl.textContent = sukuna.domainTimer > 0 ? `Q: ${label} ${(sukuna.domainTimer / 60).toFixed(1)}s`
        : `Q: ${label}`;
    } else if (kakashi) {
      qLbl.textContent = kakashi.showSusanoo ? `Q: Susanoo ${(kakashi.susanooTimer / 60).toFixed(1)}s` : 'Q: Susanoo';
    } else if (naruto) {
      const label = lang === 'vi' ? 'Lục Đạo' : 'Six Paths';
      qLbl.textContent = naruto.sageTimer > 0 ? `Q: ${label} ${(naruto.sageTimer / 60).toFixed(1)}s`
        : `Q: ${label}`;
    } else if (broly) {
      const label = lang === 'vi' ? 'Siêu Xayda' : 'Super Saiyan';
      qLbl.textContent = broly.superTimer > 0 ? `Q: ${label} ${(broly.superTimer / 60).toFixed(1)}s`
        : `Q: ${label}`;
    } else if (ch.id === 'gojo' && (p.infiniteVoidTimer || 0) > 0) {
      qLbl.textContent = `Q: Vô Lượng ${(p.infiniteVoidTimer / 60).toFixed(1)}s ∞`;
    } else if (ch.id === 'raiden' && p.musouTimer > 0) {
      qLbl.textContent = `Q: ${lang === 'vi' ? 'Nhất Tâm' : 'Musou'} ${(p.musouTimer / 60).toFixed(1)}s`;
    } else if (p.nahidaShrineTimer > 0 && ch.id === 'nahida') {
      qLbl.textContent = `Q: ${lang === 'vi' ? 'Đền Maya' : 'Shrine'} ${(p.nahidaShrineTimer / 60).toFixed(1)}s`;
    } else if (ch.id === 'raiden') {
      const res = p.raidenResolve || 0;
      qLbl.textContent = lang === 'vi' ? `Q: Chân Thuyết (${res}/60)` : `Q: Shinsetsu (${res}/60)`;
    } else if (p.fanfareTimer > 0) {
      qLbl.textContent = `Q: Hoan Ca ${(p.fanfareTimer / 60).toFixed(1)}s (${p.fanfareStacks || 0}★)`;
    } else if (ch.id === 'hutao') {
      qLbl.textContent = lang === 'vi' ? 'Q: An Thần' : 'Q: Soother';
    } else if (ch.id === 'furina') {
      qLbl.textContent = lang === 'vi' ? 'Q: Hoan Ca' : 'Q: Rejoice';
    } else if (ch.id === 'nahida') {
      qLbl.textContent = lang === 'vi' ? 'Q: Ảo Ảnh' : 'Q: Illusory';
    } else if (ch.id === 'aether' || ch.id === 'lumine') {
      qLbl.textContent = lang === 'vi' ? 'Q: Gió Lốc' : 'Q: Gust Surge';
    } else if (ch.id === 'gojo') {
      const hasSixEyes = this.engine.getEquippedWeapon(ch)?.id === 'six_eyes';
      qLbl.textContent = hasSixEyes
        ? (lang === 'vi' ? 'Q: Vô Lượng ∞' : 'Q: Infinite Void ∞')
        : (lang === 'vi' ? 'Q: Cần Lục Nhãn' : 'Q: Need Six Eyes');
    } else {
      qLbl.textContent = lang === 'vi' ? 'Q: Nộ' : 'Q: Burst';
    }
    qBtn.disabled = transforming || !!eren?.showTitan || !!eren?.castingPillar ||
      (ch.id === 'gojo' && this.engine.getEquippedWeapon(ch)?.id !== 'six_eyes');

    const boss = this.worldMap.getActiveBoss();
    const bossHud = document.getElementById('boss-hud');
    const shieldTrack = document.getElementById('boss-shield-track');
    if (boss) {
      const defeated = boss.hp <= 0 || boss.bossState === 'death';
      bossHud.classList.remove('hidden');
      bossHud.classList.toggle('boss-defeated', defeated);
      const bpct = Math.max(0, Math.min(100, (boss.hp / boss.maxHp) * 100));
      const crestEl = document.getElementById('boss-crest');
      const subEl = document.getElementById('boss-subtitle');
      const badgeEl = document.getElementById('boss-status-badge');
      const pctEl = document.getElementById('boss-hp-pct');
      const fillEl = document.getElementById('boss-hp-fill');
      const trailEl = document.getElementById('boss-hp-trail');

      document.getElementById('boss-name').textContent = (lang === 'vi' ? boss.nameVi : boss.nameEn).replace(/\s*\(BOSS\)/i, '');
      if (crestEl) crestEl.textContent = boss.isIllfang ? '🐺' : boss.isGeovishap ? '🪨' : '⚔';
      if (subEl) {
        subEl.textContent = boss.isIllfang
          ? (lang === 'vi' ? 'BOSS TẦNG 1 • AINCRAD' : 'FLOOR 1 BOSS • AINCRAD')
          : boss.isGeovishap
            ? (lang === 'vi' ? 'BOSS BÍ CẢNH • NGUYÊN TỐ NHAM' : 'DOMAIN BOSS • GEO')
            : (lang === 'vi' ? 'BOSS THẾ GIỚI' : 'WORLD BOSS');
      }
      if (badgeEl) {
        if (defeated) {
          badgeEl.textContent = lang === 'vi' ? 'ĐÃ HẠ GỤC' : 'DEFEATED';
          badgeEl.className = 'boss-status-badge';
        } else if (boss.isIllfang && boss.bossState === 'stagger') {
          badgeEl.textContent = lang === 'vi' ? 'CHOÁNG ×1.25' : 'STAGGER ×1.25';
          badgeEl.className = 'boss-status-badge stagger';
        } else if (boss.isIllfang && bpct <= 50) {
          badgeEl.textContent = lang === 'vi' ? 'CUỒNG NỘ' : 'ENRAGED';
          badgeEl.className = 'boss-status-badge';
        } else if (boss.isGeovishap && boss.weakenedTimer > 0) {
          badgeEl.textContent = `${lang === 'vi' ? 'SUY YẾU ×1.5' : 'WEAKENED ×1.5'} ${(boss.weakenedTimer / 60).toFixed(1)}s`;
          badgeEl.className = 'boss-status-badge stagger';
        } else {
          badgeEl.className = 'boss-status-badge hidden';
        }
      }
      if (pctEl) pctEl.textContent = `${Math.ceil(bpct)}%`;
      fillEl.style.width = `${bpct}%`;
      fillEl.classList.toggle('enraged', !!boss.isIllfang && bpct <= 50);
      if (trailEl) trailEl.style.width = `${bpct}%`;
      document.getElementById('boss-hp-text').textContent = `${Math.max(0, boss.hp).toLocaleString()} / ${boss.maxHp.toLocaleString()}`;

      if (boss.isGeovishap) {
        shieldTrack.classList.remove('hidden');
        const spct = Math.max(0, Math.min(100, (boss.shield / boss.maxShield) * 100));
        document.getElementById('boss-shield-fill').style.width = `${spct}%`;
        document.getElementById('boss-shield-text').textContent = boss.shield > 0
          ? `${lang === 'vi' ? 'Giáp Vật Lý' : 'Physical Shield'}: ${boss.shield.toLocaleString()} / ${boss.maxShield.toLocaleString()}`
          : (lang === 'vi' ? 'VỠ GIÁP — ĐANG SUY YẾU (×1.5 ST)!' : 'SHIELD BROKEN — WEAKENED (×1.5 DMG)!');
      } else {
        shieldTrack.classList.add('hidden');
      }
    } else {
      bossHud.classList.add('hidden');
      bossHud.classList.remove('boss-defeated');
    }

    // Update 10-minute Day/Night Clock pill in top-right HUD
    const clockEl = document.getElementById('hud-day-clock');
    if (clockEl && this.worldMap.dayNight) {
      const ds = this.worldMap.dayNight.getState();
      clockEl.textContent = `${ds.icon} ${lang === 'vi' ? ds.nameVi : ds.nameEn} ${ds.timeStr}`;
    }

    // Update Minimap, Quest Tracker & Active Slot HP in 4-Slot Sidebar
    this.worldMap.renderMinimap(document.getElementById('world-minimap'));
    const qText = document.getElementById('hud-quest-text');
    if (qText) {
      if (this.worldMap.currentMapId === 'domain') {
        qText.textContent = lang === 'vi'
          ? `Bí Cảnh Vô Vọng Uyển • Ải ${this.worldMap.domainStage || 1}/3`
          : `Hidden Palace Domain • Stage ${this.worldMap.domainStage || 1}/3`;
      } else {
        const qSum = this.worldMap.dialogue?.getActiveQuestSummary(this.worldMap.currentMapId, lang);
        const meta = getRealmMeta(this.worldMap.currentMapId);
        qText.textContent = qSum || (meta ? (lang === 'vi' ? meta.cityNameVi : meta.cityNameEn) : '');
      }
    }
    document.querySelectorAll('.hud-party-slot').forEach(slotEl => {
      const cid = slotEl.dataset.charId;
      const fill = slotEl.querySelector('.slot-hp-fill');
      if (cid && fill) {
        const hpInfo = this.worldMap.getSlotHp(cid);
        const pct = Math.max(0, Math.min(100, (hpInfo.hp / hpInfo.maxHp) * 100));
        fill.style.width = `${pct}%`;
        fill.classList.toggle('low', pct <= 50);
      }
    });
  }

  getCharacterPortrait(character, scale) {
    const unmasked = character.id === 'gojo' && this.engine.getEquippedWeapon(character)?.id === 'six_eyes';
    const sage = character.id === 'naruto' && this.worldMap.naruto.showSage;
    const superMode = character.id === 'broly' && this.worldMap.broly.showSuper;
    const susanoo = character.id === 'sasuke' && this.worldMap.sasuke.showSusanoo;
    const sprite = susanoo ? 'char_sasuke_susanoo'
      : unmasked ? 'char_gojo_unmasked' : sage ? 'char_naruto_sage' : superMode ? 'char_broly_super' : character.sprite;
    return getSpriteDataUrl(sprite, scale, character);
  }

  updatePartyPortrait(id) {
    const roster = document.querySelector(`#world-party-list [data-char-id="${id}"] img`);
    const slot = document.querySelector(`#hud-party-slots [data-char-id="${id}"] .slot-avatar`);
    if (roster) roster.src = this.getCharacterPortrait(ITEMS[id], 3);
    if (slot) slot.src = this.getCharacterPortrait(ITEMS[id], 2);
  }

  renderWorldPartyList() {
    const container = document.getElementById('world-party-list');
    container.innerHTML = '';
    const lang = this.engine.state.lang;
    const rolled = this.worldMap.getPartyRoster();

    if (rolled.length === 0) {
      const card = document.createElement('button');
      card.className = 'party-card active';
      card.innerHTML = `
        <span class="party-slot-num">1</span>
        <img src="${getSpriteDataUrl('char_traveler', 3)}" />
        <div class="party-name">${lang === 'vi' ? 'Nhà Lữ Hành' : 'Traveler'}</div>
        <div style="font-size:11px;color:var(--text-muted)">${lang === 'vi' ? '(Chưa roll nhân vật)' : '(Starter)'}</div>
      `;
      card.onclick = () => this.worldMap.selectCharacter('traveler');
      container.appendChild(card);

      const hint = document.createElement('div');
      hint.style.display = 'flex';
      hint.style.alignItems = 'center';
      hint.style.padding = '0 10px';
      hint.style.color = 'var(--text-muted)';
      hint.style.fontSize = '13px';
      hint.textContent = lang === 'vi'
        ? 'Hãy qua màn Cầu Nguyện để roll nhân vật 4★ / 5★ rồi quay lại đây điều khiển họ!'
        : 'Wish for 4★ / 5★ characters and bring them into Mondstadt!';
      container.appendChild(hint);
      this.renderHudPartySlots();
      return;
    }

    rolled.forEach(ch => {
      const con = this.engine.getConstellation(ch.id);
      const shards = this.engine.getConstellationShards(ch.id);
      const isActive = this.worldMap.activeCharId === ch.id;
      const slotIdx = this.worldMap.partyIds.indexOf(ch.id);
      const slotBadge = slotIdx >= 0 ? `<span class="party-slot-num">${slotIdx + 1}</span>` : '';
      const elColor = (ELEMENTS[ch.element] || ELEMENTS.anemo).color;
      const shardTxt = (shards > 0 && con < 6) ? ` <span class="gold">(+${shards}★)</span>` : '';

      const card = document.createElement('button');
      card.className = `party-card r${ch.rarity} ${isActive ? 'active' : ''}`;
      card.dataset.charId = ch.id;
      card.innerHTML = `
        ${slotBadge}
        <img src="${this.getCharacterPortrait(ch, 3)}" />
        <div class="party-name" style="color:${isActive ? 'var(--gold)' : '#fff'}">${this.getItemNameHtml(ch)}</div>
        <div style="font-size:11px;color:${elColor}">★${ch.rarity} • C${con}${shardTxt}</div>
      `;
      card.onclick = () => this.worldMap.selectCharacter(ch.id);
      container.appendChild(card);
    });

    // Populate Right-Side 4-Slot Genshin Party Sidebar
    this.renderHudPartySlots();
  }

  renderHudPartySlots() {
    const slotsEl = document.getElementById('hud-party-slots');
    if (!slotsEl) return;
    slotsEl.innerHTML = '';
    const ids = this.worldMap.partyIds.length > 0 ? this.worldMap.partyIds.slice(0, 4) : ['traveler'];
    ids.forEach((cid, idx) => {
      const ch = ITEMS[cid] || STARTER_TRAVELER;
      const isActive = this.worldMap.activeCharId === ch.id;
      const hpInfo = this.worldMap.getSlotHp(ch.id);
      const pct = Math.max(0, Math.min(100, (hpInfo.hp / hpInfo.maxHp) * 100));

      const btn = document.createElement('button');
      btn.className = `hud-party-slot ${isActive ? 'active' : ''}`;
      btn.dataset.charId = ch.id;
      btn.title = ch.name;
      btn.innerHTML = `
        <div class="slot-info">
          <div class="slot-name">${this.getItemNameHtml(ch)}</div>
          <div class="slot-hp-track"><div class="slot-hp-fill ${pct <= 50 ? 'low' : ''}" style="width:${pct}%"></div></div>
        </div>
        <img class="slot-avatar" src="${this.getCharacterPortrait(ch, 2)}" alt="" />
        <span class="slot-num">${idx + 1}</span>
      `;
      let lastTouch = 0;
      btn.addEventListener('pointerdown', (e) => {
        if (e.pointerType === 'touch') {
          e.preventDefault();
          lastTouch = Date.now();
          this.worldMap.selectCharacter(ch.id);
        }
      });
      btn.addEventListener('click', () => {
        if (Date.now() - lastTouch < 400) return;
        this.worldMap.selectCharacter(ch.id);
      });
      slotsEl.appendChild(btn);
    });
  }

  openPartySetupModal() {
    this.worldMap.syncRolledCharacters();
    this.setupSelectedSlot = this.setupSelectedSlot ?? 0;
    document.getElementById('party-setup-backdrop').classList.remove('hidden');
    this.renderPartySetupModal();
    pixelAudio.click();
  }

  closePartySetupModal() {
    document.getElementById('party-setup-backdrop').classList.add('hidden');
    pixelAudio.click();
  }

  renderPartySetupModal() {
    const stage = document.getElementById('party-stage-grid');
    const rosterGrid = document.getElementById('party-roster-grid');
    if (!stage || !rosterGrid) return;

    const lang = this.engine.state.lang;
    const ids = [...this.worldMap.partyIds];
    if (this.setupSelectedSlot >= 4) this.setupSelectedSlot = 0;

    stage.innerHTML = '';
    for (let i = 0; i < 4; i++) {
      const cid = ids[i];
      const ch = cid ? ITEMS[cid] : null;
      const ped = document.createElement('div');
      ped.className = `party-pedestal ${this.setupSelectedSlot === i ? 'selected' : ''}`;
      ped.onclick = () => {
        this.setupSelectedSlot = i;
        this.renderPartySetupModal();
        pixelAudio.click();
      };

      if (ch) {
        const elInfo = ELEMENTS[ch.element] || ELEMENTS.anemo;
        ped.innerHTML = `
          <span class="pedestal-slot-tag">${i + 1}</span>
          <div style="font-size:12px;font-weight:700;color:${elInfo.color}">✦ ${this.getItemNameHtml(ch)}</div>
          <div style="font-size:11px;color:#b8d0f2">Lv.90</div>
          <img class="pedestal-sprite" src="${this.getCharacterPortrait(ch, 3)}" alt="" />
          <div class="pedestal-plate"></div>
          <div class="pedestal-arrows">
            <button class="px-btn px-btn-sm" data-move="-1" ${i === 0 ? 'disabled' : ''}>◀</button>
            <button class="px-btn px-btn-sm" data-move="1" ${i >= ids.length - 1 ? 'disabled' : ''}>▶</button>
          </div>
        `;
        ped.querySelectorAll('button[data-move]').forEach(btn => {
          btn.addEventListener('click', (ev) => {
            ev.stopPropagation();
            const dir = parseInt(btn.dataset.move, 10);
            const targetIdx = i + dir;
            if (targetIdx >= 0 && targetIdx < ids.length) {
              const tmp = ids[i];
              ids[i] = ids[targetIdx];
              ids[targetIdx] = tmp;
              this.setupSelectedSlot = targetIdx;
              this.worldMap.setPartyIds(ids);
              this.renderPartySetupModal();
              pixelAudio.click();
            }
          });
        });
      } else {
        ped.innerHTML = `
          <span class="pedestal-slot-tag">${i + 1}</span>
          <div style="font-size:12px;color:#7d98bf;margin-top:26px">${lang === 'vi' ? 'Ô Trống' : 'Empty Slot'}</div>
          <div style="font-size:11px;color:#5f789e">${lang === 'vi' ? 'Chọn nhân vật bên dưới' : 'Pick below'}</div>
          <div class="pedestal-plate" style="margin-top:auto"></div>
        `;
      }
      stage.appendChild(ped);
    }

    rosterGrid.innerHTML = '';
    const roster = this.worldMap.getPartyRoster();
    roster.forEach(ch => {
      const completed = this.isCharacterCompleted(ch.id);
      const owned = this.worldMap.isOwnedChar(ch.id);
      const inIdx = ids.indexOf(ch.id);
      const elInfo = ELEMENTS[ch.element] || ELEMENTS.anemo;
      const card = document.createElement('button');
      card.className = `party-roster-card ${inIdx >= 0 ? 'in-party' : ''} ${completed && owned ? '' : 'locked-wip'}`;
      card.dataset.charId = ch.id;
      card.title = ch.name;
      const subText = !completed
        ? '⊘ Chưa hoàn thiện'
        : !owned
          ? (lang === 'vi' ? 'Chưa sở hữu' : 'Not Owned')
          : (inIdx >= 0 ? `Ô ${inIdx + 1}` : 'Lv.90');
      const subColor = !completed ? '#ff8585' : !owned ? '#94a3b8' : '#c9dbf5';
      card.innerHTML = `
        <img src="${this.getCharacterPortrait(ch, 2)}" alt="" />
        <div>
          <div style="font-size:12px;font-weight:700;color:${elInfo.color}">${this.getItemNameHtml(ch)}</div>
          <div style="font-size:11px;color:${subColor}">${subText}</div>
        </div>
      `;
      card.onclick = () => {
        if (!completed) {
          this.showWorldNotice(`${this.getItemName(ch)} chưa hoàn thiện — chưa thể ra trận!`);
          return;
        }
        if (!owned) {
          this.showWorldNotice(lang === 'vi'
            ? `Chưa sở hữu ${this.getItemName(ch)} — hãy vào Cầu Nguyện để quay!`
            : `You don't own ${this.getItemName(ch)} yet — pull in Wish!`);
          return;
        }
        const next = [...this.worldMap.partyIds];
        const slot = this.setupSelectedSlot;
        const existingIdx = next.indexOf(ch.id);
        if (existingIdx >= 0 && existingIdx !== slot && slot < next.length) {
          const tmp = next[slot];
          next[slot] = ch.id;
          next[existingIdx] = tmp;
        } else if (existingIdx < 0) {
          if (slot < next.length) {
            next[slot] = ch.id;
          } else {
            next.push(ch.id);
          }
        }
        this.worldMap.setPartyIds(next);
        this.renderPartySetupModal();
        pixelAudio.click();
      };
      rosterGrid.appendChild(card);
    });
  }

  renderBannerTabs() {
    const container = document.getElementById('banner-tabs');
    const scrollLeft = container.scrollLeft;
    container.innerHTML = '';
    BANNERS.forEach((b, idx) => {
      const btn = document.createElement('button');
      btn.className = `banner-tab ${idx === this.activeBannerIndex ? 'active' : ''}`;
      const leadId = b.featured5[0];
      const leadItem = ITEMS[leadId];
      const thumb = document.createElement('img');
      thumb.src = getSpriteDataUrl(leadItem.sprite, 2, leadItem);
      const span = document.createElement('span');
      span.textContent = this.engine.state.lang === 'vi' ? b.titleVi : b.titleEn;
      btn.appendChild(thumb);
      btn.appendChild(span);
      btn.addEventListener('click', () => {
        pixelAudio.click();
        this.activeBannerIndex = idx;
        this.bannerRenderer.setBanner(b);
        this.renderBannerTabs();
        this.updateUI();
      });
      container.appendChild(btn);
    });
    container.scrollLeft = scrollLeft;
  }

  updateUI() {
    const s = this.engine.state;
    const b = this.getActiveBanner();
    const multiverse = b.pityGroup === 'multiverse';
    this.bannerRenderer.setBanner(b, multiverse ? s.chartedCrossover : null);

    // Top HUD
    document.getElementById('val-primo').textContent = s.primogems.toLocaleString();
    document.getElementById('val-intertwined').textContent = s.intertwinedFates.toLocaleString();
    document.getElementById('val-acquaint').textContent = s.acquaintFates.toLocaleString();
    document.getElementById('val-starglitter').textContent = s.starglitter.toLocaleString();
    document.getElementById('val-stardust').textContent = s.stardust.toLocaleString();

    document.getElementById('btn-mute').textContent = s.muted ? '🔇' : '🔊';
    const sbBtn = document.getElementById('btn-sandbox');
    sbBtn.classList.toggle('active-toggle', s.sandboxMode);
    document.getElementById('sandbox-label').textContent = s.sandboxMode ? '∞ FREE: ON' : '∞ FREE: OFF';

    // Banner Overlay Info
    const badgeMap = { character: 'charWishBadge', weapon: 'wpnWishBadge', standard: 'stdWishBadge' };
    document.getElementById('banner-type-badge').textContent = multiverse
      ? (s.lang === 'vi' ? b.subtitleVi : b.subtitleEn).toUpperCase()
      : this.t(badgeMap[b.type]);
    document.getElementById('banner-title').textContent = s.lang === 'vi' ? b.titleVi : b.titleEn;

    // Rate-up chips
    const rateBox = document.getElementById('banner-rateup-box');
    rateBox.innerHTML = '';

    const r5Row = document.createElement('div');
    r5Row.className = 'rateup-row';
    const feat5List = b.type === 'standard' ? b.featured5.slice(0, 3) : b.featured5;
    feat5List.forEach(id => {
      const it = ITEMS[id];
      const chip = document.createElement('span');
      chip.className = 'rateup-chip r5';
      chip.innerHTML = `★5 ${this.getItemName(it)}`;
      r5Row.appendChild(chip);
    });
    rateBox.appendChild(r5Row);

    const r4Row = document.createElement('div');
    r4Row.className = 'rateup-row';
    b.featured4.slice(0, 3).forEach(id => {
      const it = ITEMS[id];
      const chip = document.createElement('span');
      chip.className = 'rateup-chip r4';
      chip.innerHTML = `★4 ${this.getItemName(it)}`;
      r4Row.appendChild(chip);
    });
    rateBox.appendChild(r4Row);

    // Epitomized Path
    const epBtn = document.getElementById('btn-epitomized');
    if (b.type === 'weapon' || multiverse) {
      epBtn.classList.remove('hidden');
      const chartedItem = multiverse ? ITEMS[s.chartedCrossover] : ITEMS[s.chartedWeapon] || ITEMS[b.featured5[0]];
      epBtn.querySelector('.ep-title').textContent = multiverse
        ? (s.lang === 'vi' ? 'ĐỊNH CHUẨN NHÂN VẬT' : 'CHARACTER PATH') : this.t('epitomized');
      document.getElementById('ep-target-name').textContent = chartedItem ? this.getItemName(chartedItem)
        : (s.lang === 'vi' ? 'Chọn nhân vật' : 'Select a character');
      document.getElementById('ep-points').textContent = `${this.t('fatePoints')}: ${s.pity[b.pityGroup].fatePoints} / 1`;
    } else {
      epBtn.classList.add('hidden');
    }

    // Live Pity & Rate HUD
    const group = b.pityGroup;
    const pityState = s.pity[group];
    const cfg = RATE_CONFIG[group];
    const nextRate5 = this.engine.getNext5StarRate(group) * 100;

    const p5El = document.getElementById('hud-pity5');
    p5El.textContent = `${pityState.pity5} / ${cfg.hardPity5}`;
    p5El.className = `pity-val ${pityState.pity5 + 1 >= cfg.softPity5Start ? 'red' : 'gold'}`;

    const r5El = document.getElementById('hud-rate5');
    r5El.textContent = `${nextRate5.toFixed(2)}%${pityState.pity5 + 1 >= cfg.softPity5Start ? ' (SOFT PITY!)' : ''}`;
    r5El.className = `pity-val ${pityState.pity5 + 1 >= cfg.softPity5Start ? 'green' : ''}`;

    document.getElementById('hud-pity4').textContent = `${pityState.pity4} / ${cfg.hardPity4}`;

    const gEl = document.getElementById('hud-guarantee');
    if (group === 'standard') {
      gEl.textContent = 'Standard';
      gEl.className = 'pity-val blue';
    } else if (multiverse) {
      gEl.textContent = pityState.fatePoints === 1 ? this.t('guaranteed') : (s.lang === 'vi' ? 'Đa Vũ Trụ' : 'Multiverse');
      gEl.className = pityState.fatePoints === 1 ? 'pity-val green' : 'pity-val';
    } else if (pityState.guaranteed5) {
      gEl.textContent = this.t('guaranteed');
      gEl.className = 'pity-val green';
    } else if (group === 'char') {
      const streak = pityState.lossStreak5;
      gEl.textContent = streak > 0 ? `50/50 (CR+${streak})` : '50/50';
      gEl.className = 'pity-val';
    } else {
      gEl.textContent = '75/25';
      gEl.className = 'pity-val';
    }

    // Wish buttons icons
    const fateSprite = b.fateType === 'intertwined' ? 'intertwined' : 'acquaint';
    const fateUrl = getSpriteDataUrl(fateSprite, 2);
    document.getElementById('wish1-fate-icon').src = fateUrl;
    document.getElementById('wish10-fate-icon').src = fateUrl;

    document.getElementById('wish1-cost-text').textContent = s.sandboxMode ? 'FREE' : '× 1';
    document.getElementById('wish10-cost-text').textContent = s.sandboxMode ? 'FREE' : '× 10';
  }

  startLoop() {
    const loop = () => {
      if (this.mode === 'world') {
        this.worldMap.update();
        this.worldMap.render();
      } else {
        this.bannerRenderer.render();
      }
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }

  // === WISH FLOW ===
  startWish(count) {
    pixelAudio.click();
    const banner = this.getActiveBanner();
    if (!this.engine.canAfford(banner, count)) {
      const missing = this.engine.getMissingPrimos(banner, count);
      this.openNotEnoughModal(missing);
      return;
    }

    const pulls = this.engine.performWish(banner, count);
    if (!pulls) return;

    this.updateUI();
    this.currentPulls = pulls;
    this.revealIndex = 0;
    this.inWishFlow = true;

    const maxRarity = Math.max(...pulls.map(p => p.rarity));
    const hasRadiance = pulls.some(p => p.isRadiance);

    const overlay = document.getElementById('wish-overlay');
    overlay.classList.remove('hidden');
    document.getElementById('wish-anim-canvas').classList.remove('hidden');
    document.getElementById('btn-skip-wish').classList.remove('hidden');
    document.getElementById('reveal-stage').classList.add('hidden');
    document.getElementById('summary-stage').classList.add('hidden');

    pixelAudio.wishLaunch(maxRarity, hasRadiance);
    this.wishAnim.play(maxRarity, hasRadiance, count, () => {
      this.showRevealStage();
    });
  }

  showRevealStage() {
    document.getElementById('wish-anim-canvas').classList.add('hidden');
    document.getElementById('reveal-stage').classList.remove('hidden');
    this.renderRevealItem();
  }

  renderRevealItem() {
    if (this.revealSpriteAnim) {
      cancelAnimationFrame(this.revealSpriteAnim);
      this.revealSpriteAnim = null;
    }

    const rec = this.currentPulls[this.revealIndex];
    const item = ITEMS[rec.itemId];
    const lang = this.engine.state.lang;

    pixelAudio.reveal(rec.rarity, rec.isRadiance);

    const glow = document.getElementById('reveal-glow');
    glow.className = `reveal-glow ${rec.isRadiance ? 'radiance' : 'r' + rec.rarity}`;

    const radBanner = document.getElementById('reveal-radiance-banner');
    radBanner.classList.toggle('hidden', !rec.isRadiance);

    // Badges
    const badgeRow = document.getElementById('reveal-badge-row');
    badgeRow.innerHTML = '';
    if (rec.isNew) {
      badgeRow.innerHTML += `<span class="px-tag tag-new">NEW!</span>`;
    } else if (item.type === 'character') {
      badgeRow.innerHTML += `<span class="px-tag tag-const">C${rec.constellation}</span>`;
    }
    if (rec.resultTag === 'won5050' || rec.resultTag === 'radiance' || rec.resultTag === 'guaranteed' || rec.resultTag === 'epitomized') {
      const lbl = rec.resultTag === 'guaranteed' ? (lang === 'vi' ? 'BẢO HIỂM' : 'GUARANTEED')
        : rec.resultTag === 'epitomized' ? (lang === 'vi' ? 'ĐỊNH CHUẨN' : 'EPITOMIZED')
        : rec.resultTag === 'radiance' ? 'RADIANCE'
        : (lang === 'vi' ? 'THẮNG 50/50' : 'WON 50/50');
      badgeRow.innerHTML += `<span class="px-tag tag-won">${lbl}</span>`;
    } else if (rec.resultTag === 'lost5050') {
      badgeRow.innerHTML += `<span class="px-tag tag-lost">${lang === 'vi' ? 'LỆCH RATE (50/50)' : 'LOST 50/50'}</span>`;
    }
    if (rec.pityUsed) {
      badgeRow.innerHTML += `<span class="px-tag tag-const">Pity ${rec.pityUsed}</span>`;
    }
    if (item.type === 'character' && !this.isCharacterCompleted(item.id)) {
      badgeRow.innerHTML += `<span class="wip-ban-badge" title="Chưa hoàn thiện">⊘ ${lang === 'vi' ? 'CHƯA HOÀN THIỆN' : 'INCOMPLETE'}</span>`;
    }

    // Stars & Name
    const starsEl = document.getElementById('reveal-stars');
    starsEl.textContent = '★ '.repeat(rec.rarity).trim();
    starsEl.className = `reveal-stars ${rec.rarity === 5 ? 'gold' : rec.rarity === 4 ? 'purple' : 'blue'}`;

    document.getElementById('reveal-name').textContent = this.getItemName(item);

    const subEl = document.getElementById('reveal-sub');
    if (item.type === 'character') {
      const elInfo = ELEMENTS[item.element];
      const elName = lang === 'vi' ? elInfo.nameVi : elInfo.nameEn;
      const title = lang === 'vi' ? item.titleVi : item.titleEn;
      subEl.innerHTML = `<span style="color:${elInfo.color}">[${elName}]</span> • ${title}`;
    } else {
      subEl.textContent = item.weaponType.toUpperCase();
    }

    const quoteEl = document.getElementById('reveal-quote');
    const quote = lang === 'vi' ? item.quoteVi : item.quoteEn;
    if (quote) {
      quoteEl.textContent = `"${quote}"`;
      quoteEl.classList.remove('hidden');
    } else {
      quoteEl.classList.add('hidden');
    }

    const bonusEl = document.getElementById('reveal-bonus');
    if (rec.bonusAmount > 0) {
      const iconUrl = getSpriteDataUrl(rec.bonusType, 2);
      const bName = rec.bonusType === 'starglitter'
        ? (lang === 'vi' ? 'Tinh Huy Vô Chủ' : 'Masterless Starglitter')
        : (lang === 'vi' ? 'Tinh Trần Vô Chủ' : 'Masterless Stardust');
      bonusEl.innerHTML = `<img src="${iconUrl}" class="px-icon" /> +${rec.bonusAmount} ${bName}`;
    } else {
      bonusEl.innerHTML = '';
    }

    const hintEl = document.querySelector('.reveal-hint');
    hintEl.textContent = lang === 'vi'
      ? `Nhấn vào màn hình hoặc Space để tiếp tục (${this.revealIndex + 1}/${this.currentPulls.length})`
      : `Click or press Space to continue (${this.revealIndex + 1}/${this.currentPulls.length})`;

    // Animated pixel sprite on canvas
    const sprCanvas = document.getElementById('reveal-sprite-canvas');
    sprCanvas.width = 192;
    sprCanvas.height = 192;
    let tick = 0;
    const animSprite = () => {
      tick++;
      const sCtx = sprCanvas.getContext('2d');
      sCtx.clearRect(0, 0, 192, 192);
      const bob = Math.round(Math.sin(tick * 0.08) * 4);
      const scale = item.type === 'character' ? 6 : 8;
      drawSpriteToCanvas(sprCanvas, item.sprite, item, scale, bob);
      this.revealSpriteAnim = requestAnimationFrame(animSprite);
    };
    animSprite();
  }

  advanceReveal() {
    pixelAudio.click();
    if (this.revealIndex + 1 < this.currentPulls.length) {
      this.revealIndex++;
      this.renderRevealItem();
    } else if (this.currentPulls.length > 1) {
      this.showSummaryStage();
    } else {
      this.finishWishOverlay();
    }
  }

  skipToEnd() {
    this.wishAnim.stop();
    if (this.currentPulls.length === 1) {
      this.showRevealStage();
    } else {
      this.showSummaryStage();
    }
  }

  showSummaryStage() {
    if (this.revealSpriteAnim) {
      cancelAnimationFrame(this.revealSpriteAnim);
      this.revealSpriteAnim = null;
    }
    document.getElementById('wish-anim-canvas').classList.add('hidden');
    document.getElementById('reveal-stage').classList.add('hidden');
    document.getElementById('btn-skip-wish').classList.add('hidden');
    document.getElementById('summary-stage').classList.remove('hidden');

    const sorted = [...this.currentPulls].sort((a, b) => b.rarity - a.rarity);
    const grid = document.getElementById('summary-grid');
    grid.innerHTML = '';

    sorted.forEach(rec => {
      const item = ITEMS[rec.itemId];
      const card = document.createElement('div');
      card.className = `sum-card r${rec.rarity}`;
      const imgUrl = getSpriteDataUrl(item.sprite, 3, item);
      const starCol = rec.rarity === 5 ? 'gold' : rec.rarity === 4 ? 'purple' : 'blue';
      const tag = rec.isNew ? '<span class="px-tag tag-new">NEW</span>'
        : item.type === 'character' ? `<span class="px-tag tag-const">C${rec.constellation}</span>`
        : '';

      const wipBan = item.type === 'character' && !this.isCharacterCompleted(item.id)
        ? `<div class="sum-wip-ban" title="${this.engine.state.lang === 'vi' ? 'Chưa hoàn thiện' : 'Incomplete'}">⊘</div>`
        : '';

      card.innerHTML = `
        ${wipBan}
        <img src="${imgUrl}" alt="${this.getItemName(item)}" />
        <div class="sum-stars ${starCol}">${'★'.repeat(rec.rarity)}</div>
        <div class="sum-name">${this.getItemName(item)}</div>
        ${tag}
      `;
      grid.appendChild(card);
    });
  }

  finishWishOverlay() {
    this.wishAnim.stop();
    if (this.revealSpriteAnim) {
      cancelAnimationFrame(this.revealSpriteAnim);
      this.revealSpriteAnim = null;
    }
    this.inWishFlow = false;
    document.getElementById('wish-overlay').classList.add('hidden');
    this.worldMap.syncRolledCharacters();
    this.updateUI();
  }

  // === MODALS ===
  openModal(title, htmlOrNode) {
    document.getElementById('modal-title').textContent = title;
    const body = document.getElementById('modal-body');
    body.innerHTML = '';
    if (typeof htmlOrNode === 'string') {
      body.innerHTML = htmlOrNode;
    } else {
      body.appendChild(htmlOrNode);
    }
    document.getElementById('modal-backdrop').classList.remove('hidden');
  }

  closeModal() {
    document.getElementById('modal-backdrop').classList.add('hidden');
  }

  openNotEnoughModal(missing) {
    const wrap = document.createElement('div');
    wrap.style.display = 'flex';
    wrap.style.flexDirection = 'column';
    wrap.style.gap = '14px';
    wrap.innerHTML = `<p>${this.t('notEnoughBody').replace('{need}', missing.toLocaleString())}</p>`;
    const btns = document.createElement('div');
    btns.className = 'px-tabs';

    const b1 = document.createElement('button');
    b1.className = 'px-btn px-btn-accent';
    b1.textContent = this.t('gotoFarm');
    b1.onclick = () => { pixelAudio.click(); this.openFarmModal(); };

    const b2 = document.createElement('button');
    b2.className = 'px-btn px-btn-gold';
    b2.textContent = this.t('gotoShop');
    b2.onclick = () => { pixelAudio.click(); this.openShopModal(); };

    const b3 = document.createElement('button');
    b3.className = 'px-btn';
    b3.textContent = this.t('enableFree');
    b3.onclick = () => {
      pixelAudio.click();
      this.engine.state.sandboxMode = true;
      this.engine.save();
      this.updateUI();
      this.closeModal();
    };

    btns.append(b1, b2, b3);
    wrap.appendChild(btns);
    this.openModal(this.t('notEnoughTitle'), wrap);
  }

  openEpitomizedModal() {
    const lang = this.engine.state.lang;
    const b = this.getActiveBanner();
    const multiverse = b.pityGroup === 'multiverse';
    if (b.type !== 'weapon' && !multiverse) return;
    const selected = multiverse ? this.engine.state.chartedCrossover : this.engine.state.chartedWeapon;
    const wrap = document.createElement('div');
    const help = multiverse ? (lang === 'vi'
      ? 'Chọn một nhân vật 5★. Khi ra nhân vật 5★ khác, bạn nhận 1 Điểm Định Mệnh và lần 5★ tiếp theo chắc chắn là nhân vật đã chọn. Đổi hoặc hủy mục tiêu sẽ xóa điểm. Pity Đa Vũ Trụ được tính riêng.'
      : 'Choose a 5★ character. Pulling a different 5★ grants 1 Fate Point and guarantees your choice on the next 5★. Changing or clearing a target resets the point. Multiverse has its own pity.')
      : (lang === 'vi'
      ? 'Chọn vũ khí 5★ mục tiêu. Nếu bạn nhận được vũ khí 5★ không phải mục tiêu đã chọn, bạn sẽ nhận 1 Điểm Định Mệnh (tối đa 1/1), đảm bảo vũ khí 5★ tiếp theo là món bạn đã chọn!'
      : 'Chart a course for a featured 5★ weapon. Reaching 1/1 Fate Points guarantees your next 5★ weapon is the charted one!');
    const explanation = document.createElement('p');
    explanation.textContent = help;
    if (multiverse) explanation.className = 'path-help';
    wrap.appendChild(explanation);

    const grid = document.createElement('div');
    grid.className = multiverse ? 'shop-grid multiverse-path-grid' : 'shop-grid';
    b.featured5.forEach(id => {
      const item = ITEMS[id];
      const active = selected === id;
      const card = document.createElement('div');
      card.className = 'shop-card';
      if (active) card.style.borderColor = 'var(--gold)';
      card.innerHTML = `
        <div class="shop-row">
          <img src="${getSpriteDataUrl(item.sprite, 3, item)}" style="width:48px;height:48px;" />
          <div>
            <div class="gold" style="font-weight:700">${this.getItemName(item)}</div>
            <div style="font-size:12px;color:var(--text-muted)">${multiverse ? (lang === 'vi' ? item.titleVi : item.titleEn) : item.weaponType.toUpperCase()} ★5</div>
          </div>
        </div>
      `;
      const btn = document.createElement('button');
      btn.className = `px-btn ${active ? 'px-btn-gold' : ''}`;
      btn.textContent = active ? (lang === 'vi' ? '✓ Đang Chọn' : '✓ Selected') : (lang === 'vi' ? 'Chọn Định Chuẩn' : 'Select');
      btn.onclick = () => {
        pixelAudio.click();
        if (multiverse) {
          this.engine.setCrossoverTarget(id);
        } else if (selected !== id) {
          this.engine.state.chartedWeapon = id;
          this.engine.state.pity.weapon.fatePoints = 0;
          this.engine.save();
        }
        this.updateUI();
        this.closeModal();
      };
      card.appendChild(btn);
      grid.appendChild(card);
    });
    wrap.appendChild(grid);
    if (multiverse && selected) {
      const clear = document.createElement('button');
      clear.className = 'px-btn';
      clear.style.marginTop = '12px';
      clear.textContent = lang === 'vi' ? 'Hủy định chuẩn' : 'Clear target';
      clear.onclick = () => {
        pixelAudio.click();
        this.engine.setCrossoverTarget(null);
        this.updateUI();
        this.closeModal();
      };
      wrap.appendChild(clear);
    }
    const title = multiverse ? (lang === 'vi' ? 'Định Chuẩn Đa Vũ Trụ' : 'Multiverse Path') : this.t('epitomized');
    this.openModal(title, wrap);
  }

  openDetailsModal() {
    const lang = this.engine.state.lang;
    const b = this.getActiveBanner();
    const cfg = RATE_CONFIG[b.pityGroup];
    const nextRate5 = (this.engine.getNext5StarRate(b.pityGroup) * 100).toFixed(2);
    const wrap = document.createElement('div');

    // Rate Summary Table
    const consolidated5 = b.pityGroup === 'weapon' ? '1.850%' : '1.600%';
    const consolidated4 = b.pityGroup === 'weapon' ? '14.500%' : '13.000%';
    wrap.innerHTML = `
      <table class="px-table">
        <thead>
          <tr>
            <th>${lang === 'vi' ? 'Độ Hiếm' : 'Rarity'}</th>
            <th>${lang === 'vi' ? 'Tỉ Lệ Cơ Bản' : 'Base Rate'}</th>
            <th>${lang === 'vi' ? 'Tỉ Lệ Tổng Hợp (gồm Pity)' : 'Consolidated Rate'}</th>
            <th>${lang === 'vi' ? 'Soft Pity / Hard Pity' : 'Soft / Hard Pity'}</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td class="gold">★5 (5 Sao)</td>
            <td>${(cfg.base5 * 100).toFixed(1)}%</td>
            <td>${consolidated5}</td>
            <td>${cfg.softPity5Start} (+${(cfg.softPity5Step * 100).toFixed(0)}%/pull) / ${cfg.hardPity5}</td>
          </tr>
          <tr>
            <td class="purple">★4 (4 Sao)</td>
            <td>${(cfg.base4 * 100).toFixed(1)}%</td>
            <td>${consolidated4}</td>
            <td>${cfg.softPity4Start} / ${cfg.hardPity4}</td>
          </tr>
          <tr>
            <td class="blue">★3 (3 Sao)</td>
            <td>${(100 - cfg.base5 * 100 - cfg.base4 * 100).toFixed(1)}%</td>
            <td>~85.4%</td>
            <td>-</td>
          </tr>
        </tbody>
      </table>
      <div>
        <strong>${lang === 'vi' ? 'Biểu Đồ Đường Cong Soft Pity 5★ (Pull 70 → 90):' : '5★ Soft Pity Curve:'}</strong>
        <span style="color:var(--text-muted);font-size:12px"> (${lang === 'vi' ? 'Tỉ lệ lượt tiếp theo của bạn' : 'Your next pull rate'}: <b class="green">${nextRate5}%</b>)</span>
      </div>
    `;
    if (b.pityGroup === 'multiverse') {
      const summary = document.createElement('p');
      summary.textContent = lang === 'vi'
        ? 'Mỗi lượt ra 5★ luôn cho một nhân vật crossover trong danh sách. Điểm Định Mệnh bảo đảm mục tiêu 5★ tiếp theo khi đạt 1/1.'
        : 'Each 5★ drop is a featured crossover character. At 1/1 Fate Points, the next 5★ is your selected target.';
      wrap.prepend(summary);
    }

    // Soft Pity Pixel Bar Chart
    const chart = document.createElement('div');
    chart.className = 'pity-chart';
    const startPlot = Math.max(1, cfg.softPity5Start - 4);
    for (let p = startPlot; p <= cfg.hardPity5; p++) {
      let rate = cfg.base5;
      if (p >= cfg.hardPity5) rate = 1.0;
      else if (p >= cfg.softPity5Start) rate = Math.min(1, cfg.base5 + (p - cfg.softPity5Start + 1) * cfg.softPity5Step);

      const barWrap = document.createElement('div');
      barWrap.className = 'pity-bar-wrap';
      barWrap.title = `Pull ${p}: ${(rate * 100).toFixed(1)}%`;
      const bar = document.createElement('div');
      bar.className = 'pity-bar';
      bar.style.height = `${Math.max(3, Math.round(rate * 85))}px`;
      if (p === this.engine.state.pity[b.pityGroup].pity5 + 1) {
        bar.style.background = '#6ef29e';
      }
      barWrap.appendChild(bar);
      chart.appendChild(barWrap);
    }
    wrap.appendChild(chart);

    // Pool Breakdown
    const poolInfo = document.createElement('div');
    const f5Names = b.featured5.map(id => this.getItemName(ITEMS[id])).join(', ');
    const f4Names = b.featured4.map(id => this.getItemName(ITEMS[id])).join(', ');
    poolInfo.innerHTML = `
      <div style="margin-top:6px"><b class="gold">★5 UP:</b> ${f5Names}</div>
      <div><b class="purple">★4 UP:</b> ${f4Names}</div>
      <div style="color:var(--text-muted);margin-top:4px;font-size:13px">
        ${b.type === 'character'
          ? (lang === 'vi' ? 'Cơ chế 50/50 + Capturing Radiance (Genshin 5.0+): Nếu lệch rate 50/50, có cơ hội kích hoạt Capturing Radiance để ra thẳng nhân vật UP!' : '50/50 + Capturing Radiance enabled: Consecutive 50/50 losses increase Capturing Radiance chance up to 100%!')
          : b.type === 'weapon'
          ? (lang === 'vi' ? 'Banner Vũ Khí: 75% ra 1 trong 2 vũ khí 5★ UP, kèm Định Chuẩn Thần Đúc tối đa 1 điểm.' : 'Weapon Banner: 75/25 featured split with 1-point Epitomized Path.')
          : (lang === 'vi' ? 'Banner Thường: 50% Nhân Vật 5★ Thường, 50% Vũ Khí 5★ Thường.' : 'Standard Banner: Equal 50/50 split between Standard 5★ Characters and Weapons.')}
      </div>
    `;
    wrap.appendChild(poolInfo);

    this.openModal(this.t('details'), wrap);
  }

  openHistoryModal(filterGroup = null) {
    const lang = this.engine.state.lang;
    const activeGroup = filterGroup || this.getActiveBanner().pityGroup;
    const wrap = document.createElement('div');

    const tabs = document.createElement('div');
    tabs.className = 'px-tabs';
    [
      { g: 'char', vi: 'Nhân Vật UP', en: 'Character Event' },
      { g: 'multiverse', vi: 'Đa Vũ Trụ', en: 'Multiverse' },
      { g: 'weapon', vi: 'Vũ Khí UP', en: 'Weapon Event' },
      { g: 'standard', vi: 'Thường', en: 'Standard' }
    ].forEach(t => {
      const btn = document.createElement('button');
      btn.className = `px-btn px-btn-sm ${activeGroup === t.g ? 'px-btn-gold' : ''}`;
      btn.textContent = lang === 'vi' ? t.vi : t.en;
      btn.onclick = () => { pixelAudio.click(); this.openHistoryModal(t.g); };
      tabs.appendChild(btn);
    });
    wrap.appendChild(tabs);

    const rows = this.engine.state.history.filter(h => h.pityGroup === activeGroup).slice(0, 60);
    if (rows.length === 0) {
      const empty = document.createElement('p');
      empty.style.color = 'var(--text-muted)';
      empty.textContent = lang === 'vi' ? 'Chưa có lịch sử Cầu Nguyện cho loại banner này.' : 'No wish history yet for this banner type.';
      wrap.appendChild(empty);
    } else {
      const table = document.createElement('table');
      table.className = 'px-table';
      table.innerHTML = `
        <thead>
          <tr>
            <th>${lang === 'vi' ? 'Vật Phẩm' : 'Item'}</th>
            <th>${lang === 'vi' ? 'Sao' : 'Rarity'}</th>
            <th>Pity / Tag</th>
            <th>${lang === 'vi' ? 'Thời Gian' : 'Time'}</th>
          </tr>
        </thead>
        <tbody></tbody>
      `;
      const tbody = table.querySelector('tbody');
      rows.forEach(r => {
        const it = ITEMS[r.itemId];
        const cls = r.rarity === 5 ? 'gold' : r.rarity === 4 ? 'purple' : 'blue';
        const tag = r.pityUsed ? `Pity ${r.pityUsed} (${r.resultTag})` : '-';
        const timeStr = new Date(r.timestamp).toLocaleTimeString();
        const tr = document.createElement('tr');
        tr.innerHTML = `
          <td class="${cls}"><b>${this.getItemName(it)}</b></td>
          <td class="${cls}">${'★'.repeat(r.rarity)}</td>
          <td>${tag}</td>
          <td style="color:var(--text-muted)">${timeStr}</td>
        `;
        tbody.appendChild(tr);
      });
      wrap.appendChild(table);
    }

    this.openModal(this.t('history'), wrap);
  }

  openInventoryModal(filter = 'weapon', slotFilter = 'all') {
    const lang = this.engine.state.lang;
    const s = this.engine.state;
    const wrap = document.createElement('div');

    // Stats summary bar
    const avgPity = s.stats.fiveStarPities.length > 0
      ? (s.stats.fiveStarPities.reduce((a, b) => a + b, 0) / s.stats.fiveStarPities.length).toFixed(1)
      : '-';
    const winRate = (s.stats.won5050 + s.stats.lost5050) > 0
      ? Math.round((s.stats.won5050 / (s.stats.won5050 + s.stats.lost5050)) * 100) + '%'
      : '-';

    const statBar = document.createElement('div');
    statBar.className = 'curr-pill';
    statBar.style.justifyContent = 'space-around';
    statBar.style.flexWrap = 'wrap';
    statBar.innerHTML = `
      <span>${lang === 'vi' ? 'Tổng Roll' : 'Total Pulls'}: <b class="gold">${s.stats.totalPulls}</b></span>
      <span>★5: <b class="gold">${s.stats.fiveStars}</b></span>
      <span>★4: <b class="purple">${s.stats.fourStars}</b></span>
      <span>Avg ★5 Pity: <b class="green">${avgPity}</b></span>
      <span>50/50 Win: <b class="blue">${winRate}</b></span>
      <span>Mora: <b class="gold">${(s.materials?.mat_mora || 0).toLocaleString()}</b></span>
    `;
    wrap.appendChild(statBar);

    // 4-Tab Backpack Controls + Reset
    const controls = document.createElement('div');
    controls.className = 'px-tabs';
    controls.style.justifyContent = 'space-between';

    const leftTabs = document.createElement('div');
    leftTabs.className = 'px-tabs';
    [
      { f: 'weapon', vi: '⚔ Vũ Khí', en: '⚔ Weapons' },
      { f: 'artifacts', vi: `💎 Thánh Di Vật (${s.artifacts.length})`, en: `💎 Artifacts (${s.artifacts.length})` },
      { f: 'materials', vi: '🎒 Nguyên Liệu', en: '🎒 Materials' },
      { f: 'character', vi: '★ Nhân Vật', en: '★ Characters' }
    ].forEach(t => {
      const btn = document.createElement('button');
      btn.className = `px-btn px-btn-sm ${filter === t.f ? 'px-btn-gold' : ''}`;
      btn.textContent = lang === 'vi' ? t.vi : t.en;
      btn.onclick = () => { pixelAudio.click(); this.openInventoryModal(t.f, 'all'); };
      leftTabs.appendChild(btn);
    });

    const resetBtn = document.createElement('button');
    resetBtn.className = 'px-btn px-btn-sm';
    resetBtn.style.borderColor = '#ff6b6b';
    resetBtn.textContent = lang === 'vi' ? 'Reset Dữ Liệu' : 'Reset Save';
    resetBtn.onclick = () => {
      if (confirm(lang === 'vi' ? 'Bạn có chắc muốn xóa toàn bộ dữ liệu và bắt đầu lại?' : 'Reset all wish data?')) {
        this.engine.reset();
        this.worldMap.syncRolledCharacters();
        this.updateUI();
        if (this.mode === 'world') this.renderWorldPartyList();
        this.closeModal();
      }
    };
    controls.append(leftTabs, resetBtn);
    wrap.appendChild(controls);

    if (filter === 'artifacts') {
      // Artifact Slot Filter Bar
      const slotBar = document.createElement('div');
      slotBar.className = 'px-tabs';
      [
        { k: 'all', vi: 'Tất Cả', en: 'All' },
        { k: 'flower', vi: 'Hoa', en: 'Flower' },
        { k: 'plume', vi: 'Lông', en: 'Plume' },
        { k: 'sands', vi: 'Cát', en: 'Sands' },
        { k: 'goblet', vi: 'Ly', en: 'Goblet' },
        { k: 'circlet', vi: 'Nón', en: 'Circlet' }
      ].forEach(sf => {
        const b = document.createElement('button');
        b.className = `px-btn px-btn-sm ${slotFilter === sf.k ? 'px-btn-accent' : ''}`;
        b.textContent = lang === 'vi' ? sf.vi : sf.en;
        if (sf.k !== 'all') {
          const icon = document.createElement('img');
          icon.src = getSpriteDataUrl(`art_${sf.k}`, 2);
          icon.alt = '';
          icon.className = 'artifact-pixel-icon';
          b.prepend(icon);
        }
        b.onclick = () => { pixelAudio.click(); this.openInventoryModal('artifacts', sf.k); };
        slotBar.appendChild(b);
      });
      wrap.appendChild(slotBar);

      const list = s.artifacts.filter(a => slotFilter === 'all' || a.slot === slotFilter);
      if (list.length === 0) {
        const empty = document.createElement('p');
        empty.style.color = 'var(--text-muted)';
        empty.textContent = lang === 'vi'
          ? 'Chưa có Thánh Di Vật nào. Hãy vào Bí Cảnh ở Mondstadt để farm từ Cổ Thụ Hóa Thạch!'
          : 'No artifacts yet. Clear the Hidden Palace Domain in Mondstadt to farm!';
        wrap.appendChild(empty);
      } else {
        const activeCh = this.worldMap.getActiveChar();
        const artGrid = document.createElement('div');
        artGrid.className = 'art-grid';
        list.forEach(piece => {
          const sl = ARTIFACT_SLOTS[piece.slot];
          const eqPiece = this.engine.getEquippedArtifactPiece(activeCh.id, piece.slot);
          const isEq = eqPiece && eqPiece.uid === piece.uid;
          const mMeta = STAT_META[piece.mainStat];
          const mVal = getArtifactMainValue(piece.mainStat, piece.level);
          const subsHtml = Object.entries(piece.substats).map(([sk, sv]) => {
            const sm = STAT_META[sk];
            return `<div style="color:var(--text-muted)">• ${lang === 'vi' ? sm.vi : sm.en}: +${sv}${sm.pct ? '%' : ''}</div>`;
          }).join('');

          const card = document.createElement('div');
          card.className = `art-card ${isEq ? 'equipped' : ''}`;
          card.innerHTML = `
            <div style="display:flex;justify-content:space-between;align-items:center">
              <span class="gold" style="font-weight:700"><img class="artifact-pixel-icon" src="${getSpriteDataUrl(`art_${piece.slot}`, 2)}" alt=""> ${lang === 'vi' ? sl.nameVi : sl.nameEn}</span>
              <span class="px-tag tag-const">+${piece.level}</span>
            </div>
            <div style="font-weight:700;color:#ffe27a">${lang === 'vi' ? mMeta.vi : mMeta.en}: +${mVal}${mMeta.pct ? '%' : ''}</div>
            <div>${subsHtml}</div>
          `;

          const btnRow = document.createElement('div');
          btnRow.style.display = 'flex';
          btnRow.style.flexWrap = 'wrap';
          btnRow.style.gap = '6px';
          btnRow.style.marginTop = '4px';

          const eqBtn = document.createElement('button');
          eqBtn.className = `px-btn px-btn-sm ${isEq ? 'px-btn-gold' : ''}`;
          eqBtn.style.padding = '3px 8px';
          eqBtn.style.fontSize = '11px';
          eqBtn.textContent = isEq
            ? (lang === 'vi' ? `Đang mặc (${this.getItemName(activeCh)}) ✓` : `Equipped ✓`)
            : (lang === 'vi' ? `Trang bị (${this.getItemName(activeCh)})` : `Equip`);
          eqBtn.onclick = () => {
            pixelAudio.click();
            this.engine.equipArtifactPiece(activeCh.id, piece.slot, piece.uid);
            this.worldMap.syncActiveStats();
            this.openInventoryModal('artifacts', slotFilter);
          };
          btnRow.appendChild(eqBtn);

          if (piece.level < 20) {
            const up4 = document.createElement('button');
            up4.className = 'px-btn px-btn-sm px-btn-accent';
            up4.style.padding = '3px 8px';
            up4.style.fontSize = '11px';
            up4.textContent = '+4';
            up4.onclick = () => {
              pixelAudio.chest();
              this.engine.enhanceOwnedArtifact(piece.uid, 4);
              this.worldMap.syncActiveStats();
              this.openInventoryModal('artifacts', slotFilter);
            };
            const upMax = document.createElement('button');
            upMax.className = 'px-btn px-btn-sm px-btn-gold';
            upMax.style.padding = '3px 8px';
            upMax.style.fontSize = '11px';
            upMax.textContent = 'Max +20';
            upMax.onclick = () => {
              pixelAudio.chest();
              this.engine.enhanceOwnedArtifact(piece.uid, 20);
              this.worldMap.syncActiveStats();
              this.openInventoryModal('artifacts', slotFilter);
            };
            btnRow.append(up4, upMax);
          } else {
            btnRow.innerHTML += `<span class="px-tag tag-new">MAX +20</span>`;
          }

          card.appendChild(btnRow);
          artGrid.appendChild(card);
        });
        wrap.appendChild(artGrid);
      }
    } else if (filter === 'materials') {
      const mGrid = document.createElement('div');
      mGrid.className = 'shop-grid';
      const matList = [
        ...Object.values(MATERIALS).map(m => ({
          sprite: m.sprite,
          name: lang === 'vi' ? m.nameVi : m.nameEn,
          desc: lang === 'vi' ? m.descVi : m.descEn,
          rarity: m.rarity,
          qty: s.materials?.[m.id] || 0
        })),
        {
          sprite: 'starglitter',
          name: lang === 'vi' ? 'Tinh Huy Vô Chủ' : 'Masterless Starglitter',
          desc: lang === 'vi' ? 'Nhận được khi roll trùng nhân vật hoặc vũ khí 4★/5★.' : 'Obtained from 4★/5★ wishes.',
          rarity: 5,
          qty: s.starglitter || 0
        },
        {
          sprite: 'stardust',
          name: lang === 'vi' ? 'Tinh Trần Vô Chủ' : 'Masterless Stardust',
          desc: lang === 'vi' ? 'Nhận được khi roll ra vũ khí 3★.' : 'Obtained from 3★ wishes.',
          rarity: 4,
          qty: s.stardust || 0
        }
      ];

      matList.forEach(mat => {
        const card = document.createElement('div');
        card.className = 'shop-card';
        card.style.borderColor = mat.rarity >= 4 ? 'var(--purple)' : 'var(--border-light)';
        card.innerHTML = `
          <div class="shop-row">
            <img src="${getSpriteDataUrl(mat.sprite, 3)}" style="width:44px;height:44px" />
            <div>
              <div class="${mat.rarity === 5 ? 'gold' : mat.rarity === 4 ? 'purple' : 'blue'}" style="font-weight:700">${mat.name}</div>
              <div style="font-size:12px;color:var(--text-muted)">${mat.desc}</div>
            </div>
          </div>
          <div style="text-align:right;font-weight:700;font-size:15px" class="gold">× ${mat.qty.toLocaleString()}</div>
        `;
        mGrid.appendChild(card);
      });
      wrap.appendChild(mGrid);
    } else {
      // Weapon or Character Grid
      const grid = document.createElement('div');
      grid.className = 'card-grid';
      const allItems = Object.values(ITEMS)
        .filter(it => it.type === filter)
        .sort((a, b) => b.rarity - a.rarity || (s.inventory[b.id] ? 1 : 0) - (s.inventory[a.id] ? 1 : 0));

      allItems.forEach(it => {
        const count = s.inventory[it.id] || 0;
        const card = document.createElement('div');
        card.className = `inv-card r${it.rarity} ${count === 0 ? 'locked' : ''}`;
        const imgUrl = it.type === 'character' && count > 0
          ? this.getCharacterPortrait(it, 3) : getSpriteDataUrl(it.sprite, 3, it);
        let badge = `<span style="font-size:11px;color:var(--text-muted)">${lang === 'vi' ? 'Chưa có' : 'Locked'}</span>`;
        if (count > 0) {
          if (it.type === 'character') {
            const con = this.engine.getConstellation(it.id);
            const shards = this.engine.getConstellationShards(it.id);
            badge = `<span class="px-tag tag-const">C${con}${shards > 0 && con < 6 ? ` (+${shards}★)` : ''}</span>`;
            card.style.cursor = 'pointer';
            card.onclick = () => { pixelAudio.click(); this.openCharacterDetailModal(it.id); };
          } else {
            const wSub = WEAPON_SUBSTATS[it.id];
            const subTxt = wSub ? `ATK ${wSub.atk}` : it.weaponType.toUpperCase();
            badge = `<span class="px-tag tag-won">×${count}</span><div style="font-size:10px;color:var(--text-muted)">${subTxt}</div>`;
          }
        }
        card.innerHTML = `
          <img src="${imgUrl}" />
          <div class="${it.rarity === 5 ? 'gold' : it.rarity === 4 ? 'purple' : 'blue'}" style="font-size:11px">${'★'.repeat(it.rarity)}</div>
          <div style="font-size:13px;font-weight:700">${this.getItemNameHtml(it)}</div>
          ${badge}
        `;
        grid.appendChild(card);
      });
      wrap.appendChild(grid);
    }

    this.openModal(this.t('inventory'), wrap);
  }

  openShopModal() {
    const lang = this.engine.state.lang;
    const s = this.engine.state;
    const wrap = document.createElement('div');

    // Exchange Section
    const exTitle = document.createElement('h4');
    exTitle.className = 'gold';
    exTitle.textContent = lang === 'vi' ? 'Đổi Mối Duyên (Cửa Hàng Paimon)' : "Paimon's Bargains Exchange";
    wrap.appendChild(exTitle);

    const grid = document.createElement('div');
    grid.className = 'shop-grid';

    const offers = [
      {
        title: lang === 'vi' ? 'Mối Duyên Vương Vấn ×1' : 'Intertwined Fate ×1',
        icon: 'intertwined',
        costIcon: 'primogem',
        costText: '160',
        can: s.primogems >= 160,
        buy: () => { s.primogems -= 160; s.intertwinedFates += 1; }
      },
      {
        title: lang === 'vi' ? 'Mối Duyên Vương Vấn ×10' : 'Intertwined Fate ×10',
        icon: 'intertwined',
        costIcon: 'primogem',
        costText: '1,600',
        can: s.primogems >= 1600,
        buy: () => { s.primogems -= 1600; s.intertwinedFates += 10; }
      },
      {
        title: lang === 'vi' ? 'Đổi Tinh Huy → Duyên Vương Vấn' : 'Starglitter → Intertwined Fate',
        icon: 'intertwined',
        costIcon: 'starglitter',
        costText: '5',
        can: s.starglitter >= 5,
        buy: () => { s.starglitter -= 5; s.intertwinedFates += 1; }
      },
      {
        title: lang === 'vi' ? 'Đổi Tinh Trần → Duyên Vương Vấn' : 'Stardust → Intertwined Fate',
        icon: 'intertwined',
        costIcon: 'stardust',
        costText: '75',
        can: s.stardust >= 75,
        buy: () => { s.stardust -= 75; s.intertwinedFates += 1; }
      },
      {
        title: lang === 'vi' ? 'Mối Duyên Tương Ngộ ×1' : 'Acquaint Fate ×1',
        icon: 'acquaint',
        costIcon: 'primogem',
        costText: '160',
        can: s.primogems >= 160,
        buy: () => { s.primogems -= 160; s.acquaintFates += 1; }
      }
    ];

    offers.forEach(o => {
      const card = document.createElement('div');
      card.className = 'shop-card';
      card.innerHTML = `
        <div class="shop-row">
          <img src="${getSpriteDataUrl(o.icon, 3)}" style="width:40px;height:40px" />
          <div style="font-weight:700">${o.title}</div>
        </div>
      `;
      const btn = document.createElement('button');
      btn.className = `px-btn px-btn-sm ${o.can ? 'px-btn-gold' : ''}`;
      btn.disabled = !o.can;
      btn.style.opacity = o.can ? '1' : '0.45';
      btn.innerHTML = `<img src="${getSpriteDataUrl(o.costIcon, 2)}" class="px-icon-sm" /> ${o.costText}`;
      btn.onclick = () => {
        pixelAudio.chest();
        o.buy();
        this.engine.save();
        this.updateUI();
        this.openShopModal();
      };
      card.appendChild(btn);
      grid.appendChild(card);
    });
    wrap.appendChild(grid);

    // Simulated Top-Up Section
    const topTitle = document.createElement('h4');
    topTitle.className = 'blue';
    topTitle.style.marginTop = '8px';
    topTitle.textContent = lang === 'vi' ? 'Nạp Nguyên Thạch Mô Phỏng (Miễn Phí - Có x2 Lần Đầu!)' : 'Simulated Genesis Crystal Top-Up (Free)';
    wrap.appendChild(topTitle);

    const topGrid = document.createElement('div');
    topGrid.className = 'shop-grid';
    [60, 300, 980, 1980, 3280, 6480].forEach(amt => {
      const firstTime = !s.topUpUsed[amt];
      const totalGain = firstTime ? amt * 2 : amt;
      const card = document.createElement('div');
      card.className = 'shop-card';
      card.innerHTML = `
        <div class="shop-row">
          <img src="${getSpriteDataUrl('primogem', 3)}" style="width:40px;height:40px" />
          <div>
            <div class="gold" style="font-weight:700">+${totalGain.toLocaleString()}</div>
            <div style="font-size:12px;color:var(--text-muted)">${firstTime ? (lang === 'vi' ? 'Thưởng x2 lần đầu!' : '2x First-Time Bonus!') : (lang === 'vi' ? 'Gói tiêu chuẩn' : 'Standard Pack')}</div>
          </div>
        </div>
      `;
      const btn = document.createElement('button');
      btn.className = 'px-btn px-btn-sm px-btn-accent';
      btn.textContent = lang === 'vi' ? 'Nhận Miễn Phí' : 'Claim Free';
      btn.onclick = () => {
        pixelAudio.chest();
        s.primogems += totalGain;
        s.topUpUsed[amt] = true;
        this.engine.save();
        this.updateUI();
        this.openShopModal();
      };
      card.appendChild(btn);
      topGrid.appendChild(card);
    });
    wrap.appendChild(topGrid);

    this.openModal(this.t('shop'), wrap);
  }

  openFarmModal() {
    const lang = this.engine.state.lang;
    const s = this.engine.state;
    const wrap = document.createElement('div');

    const stage = document.createElement('div');
    stage.className = 'farm-stage';
    stage.innerHTML = `
      <div class="gold" style="font-size:18px;font-weight:700">
        ${lang === 'vi' ? 'MỞ RƯƠNG BÁU TEYVAT 2D' : 'TEYVAT PIXEL TREASURE CHEST'}
      </div>
      <p style="color:var(--text-muted)">
        ${lang === 'vi' ? 'Nhấn vào Rương Báu để cày Nguyên Thạch miễn phí (mỗi lần +160 Nguyên Thạch, có tỉ lệ nổ Rương Siêu Cấp +1,600)!' : 'Click the Pixel Chest to farm Primogems (+160 per click, chance for +1,600 Luxurious Chest)!'}
      </p>
    `;

    const chestBtn = document.createElement('button');
    chestBtn.className = 'chest-btn';
    chestBtn.innerHTML = `
      <img src="${getSpriteDataUrl('chest', 4)}" />
      <span>${lang === 'vi' ? 'MỞ RƯƠNG (+160)' : 'OPEN CHEST (+160)'}</span>
    `;

    const feedback = document.createElement('div');
    feedback.style.minHeight = '22px';
    feedback.style.fontWeight = '700';

    chestBtn.onclick = () => {
      pixelAudio.chest();
      const lucky = Math.random() < 0.12;
      const reward = lucky ? 1600 : 160;
      s.primogems += reward;
      s.dailyClaims++;
      this.engine.save();
      this.updateUI();
      feedback.className = lucky ? 'gold' : 'green';
      feedback.textContent = lucky
        ? (lang === 'vi' ? `★ RƯƠNG SIÊU CẤP! +${reward.toLocaleString()} Nguyên Thạch!` : `★ LUXURIOUS CHEST! +${reward.toLocaleString()} Primogems!`)
        : `+${reward} ${lang === 'vi' ? 'Nguyên Thạch!' : 'Primogems!'}`;
    };

    stage.append(chestBtn, feedback);
    wrap.appendChild(stage);

    this.openModal(this.t('earnPrimo'), wrap);
  }

  openChestSpinnerModal(cfg) {
    const lang = this.engine.state.lang;
    const wrap = document.createElement('div');
    wrap.className = 'boss-spinner-wrap';

    const reelsHtml = Array.from({ length: cfg.reels }, (_, i) => `
      <div class="reel-box" id="c-reel-${i}">
        <div class="reel-lbl">${lang === 'vi' ? `Vòng ${i + 1}` : `Spin ${i + 1}`}</div>
        <div class="reel-val">---</div>
      </div>
    `).join('');

    wrap.innerHTML = `
      <div style="text-align:center">
        <img src="${getSpriteDataUrl(cfg.sprite, 4)}" style="width:60px;height:60px" />
        <div class="gold" style="font-size:16px;font-weight:700;margin-top:6px">${cfg.subtitle}</div>
      </div>
      <div class="reel-row" style="grid-template-columns:repeat(${cfg.reels}, minmax(110px, 1fr))">
        ${reelsHtml}
      </div>
      <div id="c-reel-total" class="reel-total">${lang === 'vi' ? 'Đang quay...' : 'Spinning...'}</div>
      <div style="display:flex;justify-content:center">
        <button id="btn-c-reel-confirm" class="px-btn px-btn-gold hidden">${this.t('confirm')}</button>
      </div>
    `;

    this.openModal(cfg.title, wrap);

    const finalVals = Array.from({ length: cfg.reels }, () => cfg.rollFn());
    const locked = Array.from({ length: cfg.reels }, () => false);
    const stopTimes = Array.from({ length: cfg.reels }, (_, i) => 850 + i * 700);
    let claimed = false;

    const finalize = () => {
      if (claimed) return;
      claimed = true;
      const total = finalVals.reduce((a, b) => a + b, 0);
      const oreGain = cfg.reels === 3 ? 5 : cfg.reels === 2 ? 3 : 1;
      const moraGain = cfg.reels === 3 ? 5000 : cfg.reels === 2 ? 2500 : 1000;
      this.engine.state.primogems += total;
      this.engine.addMaterial('mat_ore', oreGain);
      this.engine.addMaterial('mat_mora', moraGain);
      this.engine.save();
      this.updateUI();
      pixelAudio.chest();
      const totalEl = document.getElementById('c-reel-total');
      if (totalEl) {
        totalEl.innerHTML = lang === 'vi'
          ? `Tổng cộng: <span class="gold">+${total.toLocaleString()} Nguyên Thạch</span> • +${oreGain} Ma Khoáng • +${moraGain.toLocaleString()} Mora!`
          : `Total: <span class="gold">+${total.toLocaleString()} Primogems</span> • +${oreGain} Ore • +${moraGain.toLocaleString()} Mora!`;
      }
      const btn = document.getElementById('btn-c-reel-confirm');
      if (btn) {
        btn.classList.remove('hidden');
        btn.onclick = () => { pixelAudio.click(); this.closeModal(); };
      }
      if (cfg.onDone) cfg.onDone();
    };

    const startTime = performance.now();
    let lastTick = 0;
    const spinStep = (now) => {
      if (document.getElementById('modal-backdrop').classList.contains('hidden')) {
        finalize();
        return;
      }
      const elapsed = now - startTime;
      if (elapsed - lastTick > 75) {
        lastTick = elapsed;
        if (!locked[cfg.reels - 1]) {
          pixelAudio.playTone(480 + Math.random() * 240, 0.04, 'square', 0.03, 0);
        }
      }

      for (let i = 0; i < cfg.reels; i++) {
        const box = document.getElementById(`c-reel-${i}`);
        if (!box) continue;
        const valEl = box.querySelector('.reel-val');
        if (!locked[i]) {
          if (elapsed >= stopTimes[i]) {
            locked[i] = true;
            box.classList.add('locked-in');
            valEl.textContent = `+${finalVals[i].toLocaleString()}`;
            pixelAudio.playTone(660 + i * 160, 0.14, 'square', 0.06, 0);
          } else {
            valEl.textContent = cfg.fakeFn().toLocaleString();
          }
        }
      }

      if (locked.every(Boolean)) {
        finalize();
      } else {
        requestAnimationFrame(spinStep);
      }
    };
    requestAnimationFrame(spinStep);
  }

  openRegularChestSpinnerModal() {
    const lang = this.engine.state.lang;
    this.openChestSpinnerModal({
      sprite: 'chest_wood',
      reels: 1,
      title: lang === 'vi' ? '✦ Rương Gỗ Thường (Hồi 10s) ✦' : '✦ Wooden Chest (10s Respawn) ✦',
      subtitle: lang === 'vi' ? 'MỞ RƯƠNG GỖ — 1 VÒNG QUAY (2 – 20 NGUYÊN THẠCH)' : 'WOODEN CHEST — 1 SPIN (2 – 20 PRIMOGEMS)',
      rollFn: () => {
        const r = Math.random();
        if (r < 0.60) return 2 + Math.floor(Math.random() * 6);   // 60%: 2 - 7
        if (r < 0.90) return 8 + Math.floor(Math.random() * 7);   // 30%: 8 - 14
        return 15 + Math.floor(Math.random() * 6);                // 10%: 15 - 20
      },
      fakeFn: () => 2 + Math.floor(Math.random() * 19)
    });
  }

  openSilverChestSpinnerModal() {
    const lang = this.engine.state.lang;
    this.openChestSpinnerModal({
      sprite: 'chest_silver',
      reels: 2,
      title: lang === 'vi' ? '✦ Rương Bạc Cao Cấp (Hồi 26s) ✦' : '✦ Silver Exquisite Chest (26s Respawn) ✦',
      subtitle: lang === 'vi' ? 'MỞ RƯƠNG BẠC — 2 VÒNG QUAY (20 – 500 NGUYÊN THẠCH)' : 'SILVER CHEST — 2 SPINS (20 – 500 PRIMOGEMS)',
      rollFn: () => {
        const r = Math.random();
        if (r < 0.55) return 10 + Math.floor(Math.random() * 51);   // 55%: 10 - 60
        if (r < 0.85) return 61 + Math.floor(Math.random() * 80);   // 30%: 61 - 140
        if (r < 0.97) return 141 + Math.floor(Math.random() * 70);  // 12%: 141 - 210
        return 211 + Math.floor(Math.random() * 40);                //  3%: 211 - 250
      },
      fakeFn: () => 10 + Math.floor(Math.random() * 241)
    });
  }

  openBossChestSpinnerModal(onDone) {
    const lang = this.engine.state.lang;
    this.openChestSpinnerModal({
      sprite: 'chest_purple',
      reels: 3,
      title: lang === 'vi' ? '✦ Rương Tím Huyền Bí (Boss) ✦' : '✦ Mystic Purple Boss Chest ✦',
      subtitle: lang === 'vi' ? 'MỞ RƯƠNG BOSS — 3 VÒNG QUAY (TỐI ĐA 3,600 NGUYÊN THẠCH)' : 'MYSTIC BOSS CHEST — 3 SPINS (MAX 3,600 PRIMOGEMS)',
      rollFn: () => {
        const r = Math.random();
        if (r < 0.55) return 10 + Math.floor(Math.random() * 151);   // 55%: 10 - 160
        if (r < 0.85) return 161 + Math.floor(Math.random() * 340);  // 30%: 161 - 500
        if (r < 0.97) return 501 + Math.floor(Math.random() * 400);  // 12%: 501 - 900
        return 901 + Math.floor(Math.random() * 300);                //  3%: 901 - 1,200
      },
      fakeFn: () => 10 + Math.floor(Math.random() * 1191),
      onDone
    });
  }

  // === 5-TAB CHARACTER DETAIL SHEET MODAL ===
  openCharacterDetailModal(charId, activeTab = 'stats') {
    const ch = ITEMS[charId] || STARTER_TRAVELER;
    const lang = this.engine.state.lang;
    const st = this.engine.getCharacterStats(ch);
    const wpn = this.engine.getEquippedWeapon(ch);
    const art = this.engine.getEquippedArtifact(ch.id);
    const elInfo = ELEMENTS[ch.element] || ELEMENTS.anemo;
    const shards = this.engine.getConstellationShards(ch.id);

    const wrap = document.createElement('div');
    wrap.className = 'char-sheet';

    // Left Character Portrait Panel
    const left = document.createElement('div');
    left.className = 'char-sheet-left';
    left.innerHTML = `
      <img src="${this.getCharacterPortrait(ch, 4)}" />
      <div class="${ch.rarity === 5 ? 'gold' : 'purple'}" style="font-size:16px">${'★'.repeat(ch.rarity)}</div>
      <div style="font-size:20px;font-weight:700">${this.getItemNameHtml(ch)}</div>
      <div style="font-size:13px;color:${elInfo.color}">${lang === 'vi' ? elInfo.nameVi : elInfo.nameEn} • ${(ch.weaponType || 'sword').toUpperCase()}</div>
      <div class="px-tag tag-const">C${st.constLevel} (+${Math.round(st.constDmgBonus * 100)}% ST)</div>
      <div style="font-size:12px;color:var(--text-muted)">${lang === 'vi' ? 'Chòm sao có sẵn' : 'Stella Fortuna'}: <b class="gold">${shards}</b></div>
    `;

    // Right 5-Tab Area
    const right = document.createElement('div');
    right.className = 'char-sheet-right';

    const tabDefs = [
      { id: 'stats', vi: '1. Thuộc Tính', en: '1. Stats' },
      { id: 'weapon', vi: '2. Vũ Khí', en: '2. Weapon' },
      { id: 'artifacts', vi: '3. Thánh Di Vật', en: '3. Artifacts' },
      { id: 'talents', vi: '4. Kỹ Năng', en: '4. Talents' },
      { id: 'constellation', vi: `5. Cung Mệnh${shards > 0 && st.constLevel < 6 ? ' ★' : ''}`, en: `5. Constellation${shards > 0 && st.constLevel < 6 ? ' ★' : ''}` }
    ];

    const tabBar = document.createElement('div');
    tabBar.className = 'px-tabs';
    tabDefs.forEach(tb => {
      const b = document.createElement('button');
      b.className = `px-btn px-btn-sm ${activeTab === tb.id ? 'px-btn-gold' : ''}`;
      b.textContent = lang === 'vi' ? tb.vi : tb.en;
      b.onclick = () => { pixelAudio.click(); this.openCharacterDetailModal(ch.id, tb.id); };
      tabBar.appendChild(b);
    });
    right.appendChild(tabBar);

    const content = document.createElement('div');
    content.style.display = 'flex';
    content.style.flexDirection = 'column';
    content.style.gap = '10px';

    if (activeTab === 'stats') {
      content.innerHTML = `
        <div class="stat-grid">
          <div class="stat-row"><span>${lang === 'vi' ? 'HP Tối Đa' : 'Max HP'}</span><b>${st.hp.toLocaleString()}</b></div>
          <div class="stat-row"><span>${lang === 'vi' ? 'Tấn Công (ATK)' : 'ATK'}</span><b>${st.atk.toLocaleString()}</b></div>
          <div class="stat-row"><span>${lang === 'vi' ? 'Phòng Ngự (DEF)' : 'DEF'}</span><b>${st.def.toLocaleString()}</b></div>
          <div class="stat-row"><span>${lang === 'vi' ? 'Tinh Thông Nguyên Tố' : 'Elemental Mastery'}</span><b>${st.em}</b></div>
          <div class="stat-row"><span>${lang === 'vi' ? 'Tỉ Lệ Bạo Kích' : 'CRIT Rate'}</span><b>${st.critRate}%</b></div>
          <div class="stat-row"><span>${lang === 'vi' ? 'Sát Thương Bạo Kích' : 'CRIT DMG'}</span><b>${st.critDmg}%</b></div>
        </div>
        <div class="stat-row" style="border-color:var(--gold)">
          <span>${lang === 'vi' ? 'Cường Hóa Sát Thương Cung Mệnh' : 'Constellation DMG Bonus'}</span>
          <b class="green">+${Math.round(st.constDmgBonus * 100)}% ST (C${st.constLevel})</b>
        </div>
      `;
    } else if (activeTab === 'weapon') {
      const wSub = WEAPON_SUBSTATS[wpn.id] || { atk: 454, critDmg: 0, critRate: 0, em: 0, hp: 0 };
      content.innerHTML = `
        <div class="shop-card" style="border-color:var(--gold)">
          <div class="shop-row">
            <img src="${getSpriteDataUrl(wpn.sprite, 3, wpn)}" style="width:48px;height:48px" />
            <div>
              <div class="${wpn.rarity === 5 ? 'gold' : wpn.rarity === 4 ? 'purple' : 'blue'}" style="font-weight:700">${this.getItemName(wpn)} (${'★'.repeat(wpn.rarity)})</div>
              <div style="font-size:12px;color:var(--text-muted)">ATK +${wSub.atk}${wSub.critDmg ? ` • ST Bạo +${wSub.critDmg}%` : ''}${wSub.critRate ? ` • TL Bạo +${wSub.critRate}%` : ''}${wSub.em ? ` • Tinh Thông +${wSub.em}` : ''}${wSub.hp ? ` • HP +${wSub.hp}` : ''}</div>
            </div>
          </div>
        </div>
        <div style="font-size:13px;color:var(--text-muted)">${lang === 'vi' ? 'Vũ khí đã roll cùng loại (nhấn để trang bị):' : 'Owned matching weapons:'}</div>
      `;
      const wGrid = document.createElement('div');
      wGrid.className = 'shop-grid';
      const ownedWpns = Object.values(ITEMS).filter(it => it.type === 'weapon' && it.weaponType === (ch.weaponType || 'sword') && (this.engine.state.inventory[it.id] || 0) > 0);
      if (ownedWpns.length === 0) {
        wGrid.innerHTML = `<div style="color:var(--text-muted)">${lang === 'vi' ? 'Chưa roll thêm vũ khí cùng loại (đang dùng vũ khí mặc định).' : 'No extra rolled weapons of this type yet.'}</div>`;
      } else {
        ownedWpns.forEach(ow => {
          const isEq = ow.id === wpn.id;
          const card = document.createElement('button');
          card.className = `px-btn px-btn-sm ${isEq ? 'px-btn-gold' : ''}`;
          card.innerHTML = `<img src="${getSpriteDataUrl(ow.sprite, 2, ow)}" class="px-icon-sm" /> ${this.getItemName(ow)} (${ow.rarity}★)${isEq ? ' ✓' : ''}`;
          card.onclick = () => {
            pixelAudio.click();
            this.engine.setEquippedWeapon(ch.id, ow.id);
            if (this.worldMap.activeCharId === ch.id) this.worldMap.syncActiveStats();
            if (ch.id === 'gojo' && this.mode === 'world') this.renderWorldPartyList();
            this.openCharacterDetailModal(ch.id, 'weapon');
          };
          wGrid.appendChild(card);
        });
      }
      content.appendChild(wGrid);
    } else if (activeTab === 'artifacts') {
      const ownedArts = this.engine.state.artifacts;
      const customNote = st.usingCustomPieces
        ? (lang === 'vi' ? 'Đang dùng Thánh Di Vật farm được từ Bí Cảnh!' : 'Using farmed Domain Artifacts!')
        : `${lang === 'vi' ? art.nameVi : art.nameEn} (${lang === 'vi' ? 'Mặc định' : 'Preset'})`;

      content.innerHTML = `
        <div class="shop-card" style="border-color:var(--gold)">
          <div class="gold" style="font-weight:700">${customNote}</div>
          <div style="font-size:12px;color:var(--text-muted)">${lang === 'vi' ? 'Thánh Di Vật Ma Nữ đã farm được' : 'Farmed Crimson Witch Artifacts'}: <b>${ownedArts.length}</b> (${lang === 'vi' ? 'Đi Bí Cảnh Vô Vọng Uyển để farm thêm!' : 'Farm in Hidden Palace Domain!'})</div>
        </div>
      `;

      // Show Preset quick switch
      const presetBar = document.createElement('div');
      presetBar.className = 'px-tabs';
      Object.values(ARTIFACT_SETS).forEach(aset => {
        const isEq = !st.usingCustomPieces && aset.id === art.id;
        const btn = document.createElement('button');
        btn.className = `px-btn px-btn-sm ${isEq ? 'px-btn-gold' : ''}`;
        btn.textContent = `${lang === 'vi' ? aset.nameVi : aset.nameEn}${isEq ? ' ✓' : ''}`;
        btn.onclick = () => {
          pixelAudio.click();
          this.engine.setEquippedArtifact(ch.id, aset.id);
          if (this.worldMap.activeCharId === ch.id) this.worldMap.syncActiveStats();
          this.openCharacterDetailModal(ch.id, 'artifacts');
        };
        presetBar.appendChild(btn);
      });
      content.appendChild(presetBar);

      if (ownedArts.length > 0) {
        const artGrid = document.createElement('div');
        artGrid.className = 'art-grid';
        ownedArts.slice(0, 20).forEach(piece => {
          const sl = ARTIFACT_SLOTS[piece.slot];
          const eqPiece = this.engine.getEquippedArtifactPiece(ch.id, piece.slot);
          const isEq = eqPiece && eqPiece.uid === piece.uid;
          const mMeta = STAT_META[piece.mainStat];
          const mVal = getArtifactMainValue(piece.mainStat, piece.level);
          const subsHtml = Object.entries(piece.substats).map(([sk, sv]) => {
            const sm = STAT_META[sk];
            return `<div style="color:var(--text-muted)">• ${lang === 'vi' ? sm.vi : sm.en}: +${sv}${sm.pct ? '%' : ''}</div>`;
          }).join('');

          const card = document.createElement('div');
          card.className = `art-card ${isEq ? 'equipped' : ''}`;
          card.innerHTML = `
            <div style="display:flex;justify-content:space-between;align-items:center">
              <span class="gold" style="font-weight:700"><img class="artifact-pixel-icon" src="${getSpriteDataUrl(`art_${piece.slot}`, 2)}" alt=""> ${lang === 'vi' ? sl.nameVi : sl.nameEn}</span>
              <span class="px-tag tag-const">+${piece.level}</span>
            </div>
            <div style="font-weight:700;color:#ffe27a">${lang === 'vi' ? mMeta.vi : mMeta.en}: +${mVal}${mMeta.pct ? '%' : ''}</div>
            <div>${subsHtml}</div>
          `;
          const btnRow = document.createElement('div');
          btnRow.style.display = 'flex';
          btnRow.style.gap = '6px';
          btnRow.style.marginTop = '4px';

          const eqBtn = document.createElement('button');
          eqBtn.className = `px-btn px-btn-sm ${isEq ? 'px-btn-gold' : ''}`;
          eqBtn.style.padding = '3px 8px';
          eqBtn.style.fontSize = '11px';
          eqBtn.textContent = isEq ? (lang === 'vi' ? 'Đang Mặc ✓' : 'Equipped ✓') : (lang === 'vi' ? 'Trang Bị' : 'Equip');
          eqBtn.onclick = () => {
            pixelAudio.click();
            this.engine.equipArtifactPiece(ch.id, piece.slot, piece.uid);
            if (this.worldMap.activeCharId === ch.id) this.worldMap.syncActiveStats();
            this.openCharacterDetailModal(ch.id, 'artifacts');
          };
          btnRow.appendChild(eqBtn);

          if (piece.level < 20) {
            const up4 = document.createElement('button');
            up4.className = 'px-btn px-btn-sm px-btn-accent';
            up4.style.padding = '3px 8px';
            up4.style.fontSize = '11px';
            up4.textContent = '+4';
            up4.onclick = () => {
              pixelAudio.chest();
              this.engine.enhanceOwnedArtifact(piece.uid, 4);
              if (this.worldMap.activeCharId === ch.id) this.worldMap.syncActiveStats();
              this.openCharacterDetailModal(ch.id, 'artifacts');
            };
            const upMax = document.createElement('button');
            upMax.className = 'px-btn px-btn-sm px-btn-gold';
            upMax.style.padding = '3px 8px';
            upMax.style.fontSize = '11px';
            upMax.textContent = 'Max +20';
            upMax.onclick = () => {
              pixelAudio.chest();
              this.engine.enhanceOwnedArtifact(piece.uid, 20);
              if (this.worldMap.activeCharId === ch.id) this.worldMap.syncActiveStats();
              this.openCharacterDetailModal(ch.id, 'artifacts');
            };
            btnRow.append(up4, upMax);
          } else {
            btnRow.innerHTML += `<span class="px-tag tag-new">MAX +20</span>`;
          }
          card.appendChild(btnRow);
          artGrid.appendChild(card);
        });
        content.appendChild(artGrid);
      }
    } else if (activeTab === 'talents') {
      const skills = ch.id === 'kakashi' ? [
        {
          k: lang === 'vi' ? 'Đánh Thường (Space/J)' : 'Normal Attack (Space/J)',
          n: lang === 'vi' ? 'Kunai Liên Kích' : 'Kunai Combo',
          d: lang === 'vi' ? 'Cầm kunai bằng một tay để chém hai nhát, rồi ném kunai theo hướng nhìn. Dạng Susanoo tung ba nhát kiếm chakra.' : 'Slash twice with one kunai, then throw it in the facing direction. Susanoo uses three chakra sword strikes.'
        },
        {
          k: lang === 'vi' ? 'Trọng Kích (K)' : 'Charged Attack (K)',
          n: lang === 'vi' ? 'Chidori / Trảm Kích' : 'Chidori / Blade Rush',
          d: lang === 'vi' ? 'Tốn 25 thể lực để tụ điện trong tay, lao tới và đánh địch trước mặt. Dạng Susanoo lướt tới rồi tung một nhát kiếm cường hóa.' : 'Spend 25 stamina to gather lightning in your hand and dash into a strike. Susanoo dashes forward and delivers an empowered sword slash.'
        },
        {
          k: lang === 'vi' ? 'Kỹ Năng Nguyên Tố (E)' : 'Elemental Skill (E)',
          n: lang === 'vi' ? 'Kamui / Song Phi Tiêu' : 'Kamui / Twin Shuriken',
          d: lang === 'vi' ? 'Mở xoáy không gian ở phía trước, hút quái thường và gây sát thương khi xoáy khép lại. Dạng Susanoo ném hai phi tiêu Kamui xé gió.' : 'Warp space ahead, pulling regular enemies inward before the vortex collapses. Susanoo throws two wind-trailing Kamui shuriken.'
        },
        {
          k: lang === 'vi' ? 'Kỹ Năng Nộ (Q)' : 'Elemental Burst (Q)',
          n: 'Susanoo',
          d: lang === 'vi' ? 'Hóa Susanoo xanh trong 12 giây và chuyển sang bộ đòn dùng kiếm chakra. Dùng lại Q để làm mới thời gian.' : 'Manifest the blue Susanoo for 12 seconds and switch to its chakra sword moves. Recast Q to refresh the duration.'
        }
      ] : ch.id === 'emilia' ? [
        { k: lang === 'vi' ? 'Đánh Thường (Space/J)' : 'Normal Attack (Space/J)', n: lang === 'vi' ? 'Băng Tiễn' : 'Ice Shards', d: lang === 'vi' ? 'Đổi tay phóng hai mảnh băng theo hướng nhìn, rồi kết chuỗi bằng một mũi băng lớn có thể trúng nhiều địch đứng gần nhau.' : 'Alternate hands to cast two shards, then finish with a larger ice lance that can hit clustered enemies.' },
        { k: lang === 'vi' ? 'Trọng Kích (K)' : 'Charged Attack (K)', n: lang === 'vi' ? 'Búa Băng' : 'Ice Hammer', d: lang === 'vi' ? 'Tốn 25 thể lực để triệu hồi búa băng lơ lửng. Emilia điều khiển búa xoay rồi nện theo hướng nhìn, gây sát thương Băng và đóng băng ngắn quái thường.' : 'Spend 25 stamina to conjure a floating ice hammer. Guide it into a slam in the facing direction to deal Cryo damage and briefly freeze regular enemies.' },
        { k: lang === 'vi' ? 'Kỹ Năng (E)' : 'Skill (E)', n: lang === 'vi' ? 'Khiên Băng' : 'Ice Shield', d: lang === 'vi' ? 'Dựng khiên tinh thể trong 5 giây và phát sóng băng quanh Emilia. Khiên chuyển sang nhân vật vào sân và được làm mới khi dùng lại E.' : 'Raise a crystalline shield for 5 seconds and release a Cryo pulse around Emilia. The shield follows the active teammate and refreshes on recast.' },
        { k: lang === 'vi' ? 'Kỹ Năng Nộ (Q)' : 'Burst (Q)', n: lang === 'vi' ? 'Kết Giới Băng Tiễn' : 'Icicle Line', d: lang === 'vi' ? 'Dựng kết giới trong 4 giây. Tinh thể ở rìa phóng băng vào trong qua 4 đợt, gây sát thương Băng và đóng băng ngắn quái thường. Bấm Q lần nữa để đặt lại vùng băng.' : 'Create a 4-second barrier that fires ice inward in four pulses, dealing Cryo damage and briefly freezing regular enemies. Recast to reposition it.' }
      ] : ch.id === 'sasuke' ? [
        { k: lang === 'vi' ? 'Đánh Thường (Space/J)' : 'Normal Attack (Space/J)', n: lang === 'vi' ? 'Thể Thuật / Kiếm Susanoo' : 'Taijutsu / Susanoo Sword', d: lang === 'vi' ? 'Nối đấm thẳng, đấm móc và đá trước. Susanoo dùng hai nhát chém ngang và một nhát bổ mạnh, gây sát thương Lôi.' : 'Chain a jab, hook and front kick. Susanoo uses two horizontal sword cuts and a heavy overhead strike for Electro damage.' },
        { k: lang === 'vi' ? 'Trọng Kích (K)' : 'Charged Attack (K)', n: lang === 'vi' ? 'Chidori / Trảm Kích Susanoo' : 'Chidori / Susanoo Blade Wave', d: lang === 'vi' ? 'Tốn 25 thể lực. Dạng thường tụ Lôi trong tay rồi lao tới đâm. Susanoo tụ lực và phóng lưỡi kiếm chakra về phía địch trước mặt.' : 'Spend 25 stamina to charge lightning in your hand and lunge with Chidori. Susanoo winds up and launches a chakra blade toward enemies ahead.' },
        { k: lang === 'vi' ? 'Kỹ Năng (E)' : 'Skill (E)', n: lang === 'vi' ? 'Hào Hỏa Cầu / Cung Chakra' : 'Fireball Jutsu / Chakra Bow', d: lang === 'vi' ? 'Phun cầu lửa từ miệng, thiêu đốt mục tiêu trong 4 giây. Susanoo dựng cung và bắn mũi tên chakra phát nổ khi va chạm.' : 'Breathe a fireball that burns targets for four seconds. Susanoo draws a chakra bow and fires an arrow that explodes on impact.' },
        { k: lang === 'vi' ? 'Kỹ Năng Nộ (Q)' : 'Burst (Q)', n: 'Susanoo', d: lang === 'vi' ? 'Biến hình ngay khi bấm Q, làm nền tối nhẹ và phát sóng xung kích Lôi. Dạng Susanoo tồn tại 12 giây, giảm 25% sát thương nhận vào và kết thúc khi đổi nhân vật. Bấm Q lần nữa để làm mới thời gian giáp.' : 'Transform immediately on Q. The ground briefly dims as an Electro shockwave spreads. Susanoo lasts 12 seconds, reduces incoming damage by 25%, and ends on character switch. Recast Q to refresh the armor.' }
      ] : ch.id === 'sukuna' ? [
        { k: lang === 'vi' ? 'Đánh Thường (Space/J)' : 'Normal Attack (Space/J)', n: lang === 'vi' ? 'Liên Kích Chú Lực' : 'Cursed Combo', d: lang === 'vi' ? 'Tung ba cú đấm vật lý theo hướng nhìn. Đòn cuối mạnh hơn và vươn xa hơn.' : 'Throw three physical punches in the facing direction. The finisher hits harder and reaches farther.' },
        { k: lang === 'vi' ? 'Trọng Kích (K)' : 'Charged Attack (K)', n: lang === 'vi' ? 'Nhát Chém Thế Giới' : 'World Cutting Slash', d: lang === 'vi' ? 'Tốn 25 thể lực để phóng một tia chém đỏ thẳng về phía trước, gây bạo kích lên các mục tiêu trên đường chém.' : 'Spend 25 stamina to send a straight crimson cut forward that critically hits targets along its path.' },
        { k: lang === 'vi' ? 'Kỹ Năng (E)' : 'Skill (E)', n: lang === 'vi' ? 'Khai: Hỏa Tiễn' : 'Open: Fuga', d: lang === 'vi' ? 'Tụ lửa trong tay rồi bắn một mũi tên. Mũi tên phát nổ diện rộng khi chạm địch, địa hình hoặc hết tầm.' : 'Gather flame at your hand and fire an arrow that explodes on impact or at the end of its range.' },
        { k: lang === 'vi' ? 'Kỹ Năng Nộ (Q)' : 'Burst (Q)', n: lang === 'vi' ? 'Phục Ma Ngự Trù Tử' : 'Malevolent Shrine', d: lang === 'vi' ? 'Triệu hồi đền và tung nhiều nhát chém trong lãnh địa suốt 6 giây. Lãnh địa tiếp tục hoạt động khi đổi nhân vật.' : 'Manifest a shrine and unleash repeated slashes throughout the domain for 6 seconds. The shrine persists after switching characters.' }
      ] : ch.id === 'broly' ? [
        { k: lang === 'vi' ? 'Đánh Thường (Space/J)' : 'Normal Attack (Space/J)', n: lang === 'vi' ? 'Quyền Xayda' : 'Saiyan Brawler', d: lang === 'vi' ? 'Nối đấm thẳng, đấm móc và nện tay theo hướng nhìn. Dạng Siêu Xayda tăng tầm và sát thương cho cả ba đòn.' : 'Chain a straight punch, hook and hammerfist. Super Saiyan increases the reach and damage of all three strikes.' },
        { k: lang === 'vi' ? 'Trọng Kích (K)' : 'Charged Attack (K)', n: lang === 'vi' ? 'Đấm Xung Kích / Húc Vai' : 'Body Blow / Ki Rush', d: lang === 'vi' ? 'Tốn 25 thể lực. Dạng thường hạ vai, bước tới và đấm mạnh vào mục tiêu trước mặt. Dạng Siêu Xayda bọc Ki quanh vai, lao xa hơn và phát sóng xung kích ra phía trước khi va trúng địch.' : 'Spend 25 stamina to step in and land a heavy body blow. In Super Saiyan, charge farther with a ki-covered shoulder and send a shockwave forward on contact.' },
        { k: lang === 'vi' ? 'Kỹ Năng (E)' : 'Skill (E)', n: lang === 'vi' ? 'Eraser Cannon / Tia Ki' : 'Eraser Cannon / Ki Beam', d: lang === 'vi' ? 'Duỗi một tay bắn cầu khí xanh phát nổ khi chạm địch. Dạng Siêu Xayda phóng tia Ki lớn, gây ba đợt sát thương dọc đường chưởng. Cả hai dạng đều đứng trụ đến hết động tác.' : 'Fire an explosive green ki sphere from one palm. In Super Saiyan, channel a large ki beam that hits enemies in its path up to three times. Both casts hold Broly in place through the motion.' },
        { k: lang === 'vi' ? 'Kỹ Năng Nộ (Q)' : 'Burst (Q)', n: lang === 'vi' ? 'Siêu Xayda Huyền Thoại' : 'Legendary Super Saiyan', d: lang === 'vi' ? 'Bùng khí xanh, đẩy sóng năng lượng ra xung quanh và biến hình trong 14 giây. Đổi nhân vật kết thúc trạng thái.' : 'Unleash a green shockwave and transform for 14 seconds. Switching characters ends the form.' }
      ] : ch.id === 'naruto' ? [
        { k: lang === 'vi' ? 'Đánh Thường (Space/J)' : 'Normal Attack (Space/J)', n: lang === 'vi' ? 'Thể Thuật Làng Lá' : 'Leaf Taijutsu', d: lang === 'vi' ? 'Đấm thẳng, đấm móc, đá trước rồi đá quét. Từng đòn chạm địch theo nhịp ra tay. Dạng Lục Đạo tăng tầm và chuyển sát thương sang Phong.' : 'Chain a jab, hook, front kick and sweeping kick. Hits land as the limbs extend. Six Paths increases reach and converts the strikes to Anemo.' },
        { k: lang === 'vi' ? 'Trọng Kích (K)' : 'Charged Attack (K)', n: lang === 'vi' ? 'Rasengan / Bom Vĩ Thú' : 'Rasengan / Tailed Beast Bomb', d: lang === 'vi' ? 'Tốn 25 thể lực. Dạng thường tụ Rasengan trong tay rồi lao tới. Dạng Lục Đạo bắn Bom Vĩ Thú phát nổ khi chạm mục tiêu, gây sát thương lan.' : 'Spend 25 stamina to gather a Rasengan in your palm and rush forward. In Six Paths, fire a Tailed Beast Bomb that explodes on impact for area damage.' },
        { k: lang === 'vi' ? 'Kỹ Năng (E)' : 'Skill (E)', n: lang === 'vi' ? 'Ảnh Phân Thân / Tay Chakra Cửu Vĩ' : 'Shadow Clones / Nine-Tails Chakra Arm', d: lang === 'vi' ? 'Gọi hai phân thân trong 8 giây. Mỗi phân thân có 70% chỉ số của Naruto, bám theo bản chính, tự lao vào quái gần rồi quay về. Dạng Lục Đạo đứng trụ, vươn tay chakra túm và làm choáng địch, kéo lại gần rồi tự lao tới đấm. Boss bị choáng và có thể bị đấm tại chỗ.' : 'Summon two clones for eight seconds with 70% of Naruto’s stats. They follow Naruto, rush nearby enemies and then return. In Six Paths, plant your feet and grab, stun and pull a target with a chakra arm, then dash in for a punch. Bosses are stunned and can be punched in place.' },
        { k: lang === 'vi' ? 'Kỹ Năng Nộ (Q)' : 'Burst (Q)', n: lang === 'vi' ? 'Tiên Nhân Lục Đạo' : 'Six Paths Sage Mode', d: lang === 'vi' ? 'Bùng chakra và biến đổi trong 12 giây, tăng tốc di chuyển, cường hóa đòn thường và đổi E/K. Bấm Q lần nữa để làm mới thời lượng.' : 'Transform for 12 seconds to move faster, empower normal attacks and change E/K. Cast again to refresh the form.' }
      ] : ch.id === 'hutao' ? [
        { k: 'Đánh Thường (Space/J) / Trọng Kích (K)', n: 'Bí Truyền Thương Pháp Vãng Sinh', d: 'Đánh sáu đòn thương theo hướng nhìn. Đòn cuối mạnh và quét rộng hơn. Trọng kích tốn 25 thể lực để lao tới đâm thương.' },
        { k: 'Kỹ Năng Nguyên Tố (E)', n: 'Điệp Dẫn Lai Sinh', d: 'Tiêu hao 30% HP hiện tại, truyền Hỏa vào thương trong 9 giây. Trọng kích để lại đường bướm lửa và gắn Huyết Mai Hương, gây sát thương Hỏa theo thời gian trong 4 giây.' },
        { k: 'Kỹ Năng Nộ (Q)', n: 'An Thần Bí Pháp', d: 'Gọi Boo Tao gây sát thương Hỏa diện rộng và hồi máu theo số địch trúng chiêu. Sát thương tăng khi Hu Tao còn tối đa 50% HP.' }
      ] : ch.id === 'furina' ? [
        { k: 'Đánh Thường (Space/J) / Trọng Kích (K)', n: 'Độc Diễn Sân Khấu (Ousia ⇄ Pneuma)', d: 'Đánh chuỗi bốn nhát kiếm theo hướng nhìn. Trọng kích tốn 25 thể lực để đổi Arkhe và đổi loại triệu hồi đang hoạt động trong phần thời gian còn lại.' },
        { k: 'Kỹ Năng Nguyên Tố (E)', n: 'Salon Cô Độc / Ca Sĩ Nước Nguồn', d: 'Ousia gọi ba thành viên Salon tự đánh trong 12 giây. Pneuma gọi Ca Sĩ Nước Nguồn hồi máu cho nhân vật đang đứng sân trong 15 giây.' },
        { k: 'Kỹ Năng Nộ (Q)', n: 'Hãy Để Dân Chúng Hoan Ca', d: 'Mở sân khấu Fontaine trong 15 giây, gây sát thương Thủy và hồi tối đa 25% HP. Điểm Náo Nhiệt tích đến 300 và tăng tối đa 75% sát thương.' }
      ] : ch.id === 'raiden' ? [
        { k: 'Đánh Thường (Space/J) / Trọng Kích (K)', n: 'Nguyên Tắc: Nguyên Thủy', d: 'Đánh 5 đòn theo hướng nhìn. Đòn cuối mạnh và rộng hơn. Trọng Kích tốn 25 thể lực để lao tới đâm thương hoặc chém hai nhát khi dùng kiếm Lôi.' },
        { k: 'Kỹ Năng Nguyên Tố (E)', n: 'Thần Biến: Ánh Chớp Tà Ác', d: 'Gây sát thương Lôi và mở Lôi Nhãn trong 25 giây. Sau khi Raiden hoặc đồng đội đánh trúng địch, Lôi Nhãn giáng sét diện rộng và cho 2 tầng Ước Nguyện, tối đa một lần mỗi 0,9 giây. Khi Lôi Nhãn còn hiệu lực, sát thương Nộ tăng 25%.' },
        { k: 'Kỹ Năng Nộ (Q)', n: 'Bí Kỹ: Mộng Tưởng Chân Thuyết', d: 'Dùng toàn bộ Ước Nguyện để tăng sát thương thêm 1,5% mỗi tầng. Tung Nhất Đao Tương Tư rồi rút kiếm Lôi trong 7 giây. Đòn kiếm tính là sát thương Nộ và có thể hồi HP tối đa 5 lần. Đổi nhân vật sẽ kết thúc trạng thái kiếm.' },
        { k: 'Thiên Phú Cố Định', n: 'Vòng Ý Chí (Chakra Desiderata)', d: 'Khi đồng đội khác tung Nộ Q (+15 tầng) hoặc Con Mắt Lôi Phạt kích hoạt (+2 tầng), vòng Lôi Luân sau lưng Raiden sẽ sáng dần đến tối đa 60 tầng.' }
      ] : ch.id === 'nahida' ? [
        { k: 'Đánh Thường (Space/J) / Trọng Kích (K)', n: 'Akara (Pháp Khí Thảo)', d: 'Phóng bốn đòn Thảo liên tiếp, đòn thứ tư mạnh hơn. Trọng kích tốn 25 thể lực và làm nổ ấn Thảo diện rộng ở mục tiêu.' },
        { k: 'Kỹ Năng Nguyên Tố (E)', n: 'Lắng Nghe Thế Gian', d: 'Bấm E để đánh dấu kẻ địch quanh Nahida. Giữ E rồi quét chuột, hoặc giữ và kéo nút E trên màn hình, để chọn tối đa 8 mục tiêu mỗi lần. Hạt Giống Skandha tồn tại 25 giây. Đánh trúng một mục tiêu có ấn kích hoạt Diệt Nghiệp Tam Nghiệp lên các mục tiêu liên kết.' },
        { k: 'Kỹ Năng Nộ (Q)', n: 'Ảo Ảnh Tâm Can (Đền Maya)', d: 'Gây sát thương Thảo, gieo ấn và mở Đền Maya trong 15 giây. Đứng trong đền tăng 20% sát thương nguyên tố. Đồng đội hệ Hỏa tăng 35% sát thương Tam Nghiệp, hệ Lôi giảm khoảng cách giữa các lần kích hoạt xuống 1,5 giây và hệ Thủy kéo dài đền thêm 5 giây.' }
      ] : ch.id === 'gojo' ? [
        { k: 'Đánh Thường (Space/J)', n: 'Liên Hoàn Quyền', d: 'Đấm hai tay luân phiên rồi kết thúc bằng cú chưởng hai tay. Mỗi đòn đánh trúng kẻ địch ở phía Gojo đang hướng tới.' },
        { k: 'Trọng Kích (K)', n: 'Hắc Thiểm', d: 'Tốn 25 thể lực để lao tới và tung một cú đấm chắc chắn bạo kích. Có 3 lượt hoặc 5 lượt khi trang bị Đôi Mắt Lục Nhãn.' },
        { k: 'Kỹ Năng Nguyên Tố (E)', n: 'Hách, Thương và Hư Thức: Tử', d: 'Tụ chú lực và bắn bằng một tay theo thứ tự Đỏ, Xanh và Tím. Đạn xanh hút quái thường xung quanh. Bấm E tiếp trong vòng 6 giây để nối chuỗi.' },
        { k: 'Kỹ Năng Nộ (Q)', n: 'Bành Trướng Lãnh Địa: Vô Lượng Không Xứ', d: 'Trang bị Đôi Mắt Lục Nhãn để mở lãnh địa và giữ chân kẻ địch bên trong trong 5 giây.' }
      ] : (ch.id === 'aether' || ch.id === 'lumine') ? [
        { k: 'Đánh Thường (Space/J)', n: 'Dị Bang Thiết Kiếm', d: 'Kiếm thuật lưu lạc nhanh nhẹn (10,000 ST cơ bản + Bạo Kích). Trọng kích tung nhát chém đôi.' },
        { k: 'Kỹ Năng Nguyên Tố (E)', n: 'Kiếm Gió (Palm Vortex)', d: 'Tạo xoáy Phong hút nhẹ kẻ địch trước mặt và kích nổ ST Phong diện rộng theo Tinh Thông, đồng thời truyền ấn Phong 6s.' },
        { k: 'Kỹ Năng Nộ (Q)', n: 'Gió Lốc Hồi Sinh (Gust Surge)', d: 'Triệu hồi cơn lốc Phong lớn tiến về phía trước trong 2.7s, cuốn theo kẻ địch và gây ST Phong liên tục.' }
      ] : [
        { k: 'Đánh Thường (Space/J)', n: 'Tấn Công Thường', d: 'Thực hiện đòn đánh vũ khí (10,000 ST cơ bản + Bạo Kích).' },
        { k: 'Kỹ Năng Nguyên Tố (E)', n: `Kỹ Năng ${elInfo.nameVi}`, d: `Gây ST nguyên tố ${elInfo.nameVi} xung quanh và truyền nguyên tố cho vũ khí.` },
        { k: 'Kỹ Năng Nộ (Q)', n: `Bí Pháp ${elInfo.nameVi}`, d: `Bùng nổ năng lượng ${elInfo.nameVi} diện rộng gây sát thương cực lớn.` }
      ];
      const cooldownNote = document.createElement('p');
      cooldownNote.textContent = lang === 'vi' ? 'Kỹ năng E và Q có hồi chiêu 0 giây.' : 'E and Q have a 0-second cooldown.';
      content.appendChild(cooldownNote);
      skills.forEach(sk => {
        const card = document.createElement('div');
        card.className = 'talent-card';
        card.innerHTML = `<div class="gold" style="font-size:12px;font-weight:700">${sk.k} — ${sk.n}</div><div style="font-size:13px">${sk.d}</div>`;
        content.appendChild(card);
      });
    } else if (activeTab === 'constellation') {
      const pcts = [10, 22, 36, 44, 51, 100];
      const list = document.createElement('div');
      list.className = 'const-list';
      for (let c = 1; c <= 6; c++) {
        const unlocked = st.constLevel >= c;
        const isNext = st.constLevel + 1 === c;
        const node = document.createElement('div');
        node.className = `const-node ${unlocked ? 'unlocked' : ''}`;
        node.innerHTML = `
          <div>
            <div class="${unlocked ? 'gold' : ''}" style="font-weight:700">✦ C${c} — ${lang === 'vi' ? `Cung Mệnh ${c}` : `Constellation ${c}`}</div>
            <div style="font-size:12px;color:#96f2c8">+${pcts[c - 1]}% ST</div>
          </div>
          <span class="px-tag ${unlocked ? 'tag-const' : ''}">${unlocked ? '✓' : '🔒'}</span>
        `;
        list.appendChild(node);
      }
      content.appendChild(list);

      const actionRow = document.createElement('div');
      actionRow.style.display = 'flex';
      actionRow.style.justifyContent = 'space-between';
      actionRow.style.alignItems = 'center';
      actionRow.style.flexWrap = 'wrap';
      actionRow.style.gap = '10px';
      actionRow.innerHTML = `<span style="font-size:13px">${lang === 'vi' ? 'Chòm sao có sẵn từ roll trùng:' : 'Available Stella Fortuna:'} <b class="gold">${shards}</b></span>`;

      if (st.constLevel < 6) {
        const upgBtn = document.createElement('button');
        upgBtn.className = `px-btn px-btn-sm ${shards > 0 ? 'px-btn-gold' : ''}`;
        upgBtn.disabled = shards <= 0;
        upgBtn.style.opacity = shards > 0 ? '1' : '0.45';
        upgBtn.textContent = shards > 0
          ? (lang === 'vi' ? `Nâng Cấp C${st.constLevel + 1} (+${pcts[st.constLevel]}% ST)` : `Activate C${st.constLevel + 1} (+${pcts[st.constLevel]}% DMG)`)
          : (lang === 'vi' ? 'Roll trùng để nhận Chòm Sao' : 'Roll duplicate to unlock');
        upgBtn.onclick = () => {
          if (this.engine.upgradeConstellation(ch.id)) {
            pixelAudio.chest();
            if (this.mode === 'world') this.renderWorldPartyList();
            this.openCharacterDetailModal(ch.id, 'constellation');
          }
        };
        actionRow.appendChild(upgBtn);
      } else {
        actionRow.innerHTML += `<span class="px-tag tag-new">MAX C6 (+100% ST)</span>`;
      }
      content.appendChild(actionRow);
    }

    right.appendChild(content);
    wrap.append(left, right);
    this.openModal(`${lang === 'vi' ? 'Thông Tin Nhân Vật' : 'Character Details'} — ${this.getItemName(ch)}`, wrap);
  }

  openPetrifiedTreeModal(onDone) {
    const lang = this.engine.state.lang;
    const dropped = Array.from({ length: 5 }, () => generateCrimsonArtifact());
    this.engine.addArtifacts(dropped);

    const wrap = document.createElement('div');
    wrap.className = 'boss-spinner-wrap';
    wrap.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px">
        <div style="display:flex;align-items:center;gap:10px">
          <img src="${getSpriteDataUrl('petrified_tree', 3)}" style="width:48px;height:56px" />
          <div>
            <div class="gold" style="font-size:17px;font-weight:700">${lang === 'vi' ? 'CỔ THỤ HÓA THẠCH — 5 MÓN MA NỮ CHÁY RỰC (5★)' : 'PETRIFIED TREE — 5 CRIMSON WITCH ARTIFACTS (5★)'}</div>
            <div style="font-size:12px;color:var(--text-muted)">${lang === 'vi' ? 'Đã lưu vào Kho Thánh Di Vật (có thể cường hóa max +20 trong Thông Tin Nhân Vật)' : 'Saved to your Artifact inventory (enhance up to +20 in Character Info)'}</div>
          </div>
        </div>
        <button id="btn-tree-skip" class="px-btn px-btn-sm">${this.t('skip')}</button>
      </div>
      <div id="tree-art-grid" class="art-grid"></div>
      <div style="display:flex;justify-content:center;gap:10px">
        <button id="btn-tree-confirm" class="px-btn px-btn-gold hidden">${lang === 'vi' ? 'Xác Nhận (Khiêu Chiến Lại)' : 'Confirm (Restart Domain)'}</button>
      </div>
    `;

    this.openModal(lang === 'vi' ? '✦ Cổ Thụ Hóa Thạch — Bí Cảnh ✦' : '✦ Petrified Tree Rewards ✦', wrap);

    const grid = document.getElementById('tree-art-grid');
    let revealed = 0;
    let finished = false;
    let timer = null;

    const renderPieceCard = (piece) => {
      const sl = ARTIFACT_SLOTS[piece.slot];
      const mMeta = STAT_META[piece.mainStat];
      const mVal = getArtifactMainValue(piece.mainStat, piece.level);
      const subsHtml = Object.entries(piece.substats).map(([sk, sv]) => {
        const sm = STAT_META[sk];
        return `<div style="color:var(--text-muted)">• ${lang === 'vi' ? sm.vi : sm.en}: +${sv}${sm.pct ? '%' : ''}</div>`;
      }).join('');

      const card = document.createElement('div');
      card.className = 'art-card equipped';
      card.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center">
          <span class="gold" style="font-weight:700"><img class="artifact-pixel-icon" src="${getSpriteDataUrl(`art_${piece.slot}`, 2)}" alt=""> ${lang === 'vi' ? sl.nameVi : sl.nameEn}</span>
          <span class="px-tag tag-const">5★ +0</span>
        </div>
        <div style="font-weight:700;color:#ffe27a">${lang === 'vi' ? mMeta.vi : mMeta.en}: +${mVal}${mMeta.pct ? '%' : ''}</div>
        <div>${subsHtml}</div>
      `;
      grid.appendChild(card);
    };

    const finishAll = () => {
      if (finished) return;
      finished = true;
      if (timer) clearInterval(timer);
      while (revealed < dropped.length) {
        renderPieceCard(dropped[revealed++]);
      }
      pixelAudio.chest();
      const skipBtn = document.getElementById('btn-tree-skip');
      if (skipBtn) skipBtn.classList.add('hidden');
      const confBtn = document.getElementById('btn-tree-confirm');
      if (confBtn) {
        confBtn.classList.remove('hidden');
        confBtn.onclick = () => {
          pixelAudio.click();
          this.closeModal();
          if (onDone) onDone();
        };
      }
    };

    document.getElementById('btn-tree-skip').onclick = () => {
      pixelAudio.click();
      finishAll();
    };

    timer = setInterval(() => {
      if (document.getElementById('modal-backdrop').classList.contains('hidden')) {
        clearInterval(timer);
        if (onDone) onDone();
        return;
      }
      if (revealed < dropped.length) {
        renderPieceCard(dropped[revealed++]);
        pixelAudio.playTone(580 + revealed * 80, 0.08, 'triangle', 0.05, 0);
      } else {
        finishAll();
      }
    }, 320);
  }
}

window.addEventListener('DOMContentLoaded', () => {
  window.genshinApp = new App();
});
