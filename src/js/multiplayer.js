// Authentication (Register / Login) & Real-Time Co-op Multiplayer (PeerJS + BroadcastChannel)

const AUTH_ACCOUNTS_KEY = 'genshin2d_accounts_v2';
const AUTH_SESSION_KEY = 'genshin2d_session_v2';
const AUTH_RESET_FLAG = 'genshin2d_reset_v2_done';

async function hashPassword(pw) {
  try {
    if (window.crypto && window.crypto.subtle) {
      const buf = new TextEncoder().encode('g2d_salt_' + pw);
      const hash = await window.crypto.subtle.digest('SHA-256', buf);
      return Array.from(new Uint8Array(hash)).map(b => b.toString(16).padStart(2, '0')).join('');
    }
  } catch {}
  let h = 2166136261;
  for (let i = 0; i < pw.length; i++) {
    h ^= pw.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return 'h_' + (h >>> 0).toString(16);
}

class AuthManager {
  constructor() {
    this.resetLegacyAccountsOnce();
    this.accounts = this.loadAccounts();
    this.currentUser = this.loadSession();
  }

  resetLegacyAccountsOnce() {
    try {
      if (localStorage.getItem(AUTH_RESET_FLAG)) return;
      localStorage.removeItem('genshin2d_accounts_v1');
      localStorage.removeItem('genshin2d_session_v1');
      const keysToRemove = [];
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && k.startsWith('genshin_2d_pixel_wish_save_')) keysToRemove.push(k);
      }
      keysToRemove.forEach(k => localStorage.removeItem(k));
      localStorage.setItem(AUTH_RESET_FLAG, '1');
    } catch {}
  }

  loadAccounts() {
    try {
      const raw = localStorage.getItem(AUTH_ACCOUNTS_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  }

  saveAccounts() {
    try {
      localStorage.setItem(AUTH_ACCOUNTS_KEY, JSON.stringify(this.accounts));
    } catch {}
  }

  loadSession() {
    try {
      const raw = localStorage.getItem(AUTH_SESSION_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  saveSession(user) {
    this.currentUser = user;
    try {
      if (user) localStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(user));
      else localStorage.removeItem(AUTH_SESSION_KEY);
    } catch {}
  }

  getDisplayName() {
    return this.currentUser ? this.currentUser.username : 'Nhà Lữ Hành';
  }

  getUid() {
    return this.currentUser ? this.currentUser.uid : '840022295';
  }

  generateNextUid() {
    let maxUid = 799999;
    for (const acc of Object.values(this.accounts)) {
      const n = Number(acc && acc.uid);
      if (Number.isInteger(n) && n >= 800000 && n < 10000000) {
        if (n > maxUid) maxUid = n;
      }
    }
    return String(maxUid + 1);
  }

  async register(username, password) {
    const clean = (username || '').trim();
    if (clean.length < 4 || clean.length > 15) {
      return { ok: false, msgVi: 'Đăng ký thất bại! Tên tài khoản phải từ 4–15 ký tự.', msgEn: 'Registration failed! Username must be 4–15 chars.' };
    }
    if (!/^[a-zA-Z0-9_\u00C0-\u024F\u1E00-\u1EFF]+$/.test(clean)) {
      return { ok: false, msgVi: 'Đăng ký thất bại! Tên chỉ được chứa chữ, số hoặc dấu gạch dưới _', msgEn: 'Registration failed! Alphanumeric or _ only.' };
    }
    if (!password || password.length < 4) {
      return { ok: false, msgVi: 'Đăng ký thất bại! Mật khẩu phải ít nhất 4 ký tự.', msgEn: 'Registration failed! Password min 4 chars.' };
    }
    const key = clean.toLowerCase();
    if (this.accounts[key]) {
      return { ok: false, msgVi: 'Tài khoản đã tồn tại!', msgEn: 'Account already exists!' };
    }
    const pwHash = await hashPassword(password);
    const uid = this.generateNextUid();
    this.accounts[key] = { username: clean, pwHash, uid, createdAt: Date.now() };
    this.saveAccounts();
    const session = { username: clean, key, uid };
    this.saveSession(session);
    return { ok: true, user: session };
  }

  async login(username, password) {
    const clean = (username || '').trim();
    const key = clean.toLowerCase();
    const acc = this.accounts[key];
    if (!acc) {
      return { ok: false, msgVi: 'Không tìm thấy tài khoản!', msgEn: 'Account not found!' };
    }
    const pwHash = await hashPassword(password || '');
    if (acc.pwHash !== pwHash) {
      return { ok: false, msgVi: 'Sai mật khẩu!', msgEn: 'Incorrect password!' };
    }
    const session = { username: acc.username, key, uid: acc.uid };
    this.saveSession(session);
    return { ok: true, user: session };
  }

  logout() {
    this.saveSession(null);
  }
}

const PEER_ROOM_PREFIX = 'g2d_teyvat_room_';
const PEER_UID_PREFIX = 'g2d_teyvat_uid_';
const PEER_CONFIG = {
  debug: 1,
  config: {
    iceTransportPolicy: 'all',
    iceServers: [
      { urls: 'stun:stun.l.google.com:19302' },
      { urls: 'stun:stun1.l.google.com:19302' },
      { urls: 'stun:stun.cloudflare.com:3478' },
      {
        urls: 'turn:openrelay.metered.ca:80',
        username: 'openrelayproject',
        credential: 'openrelayproject'
      },
      {
        urls: 'turn:openrelay.metered.ca:443',
        username: 'openrelayproject',
        credential: 'openrelayproject'
      },
      {
        urls: 'turn:openrelay.metered.ca:443?transport=tcp',
        username: 'openrelayproject',
        credential: 'openrelayproject'
      }
    ]
  }
};

class CoopManager {
  constructor(callbacks = {}) {
    this.callbacks = callbacks;
    this.localId = 'p_' + Math.random().toString(36).slice(2, 9);
    this.roomCode = null;
    this.roomName = '';
    this.roomPassword = '';
    this.hasPassword = false;
    this.isHost = false;
    this.connected = false;
    this.peer = null;
    this.uidPeer = null;
    this.lookupPeer = null;
    this.conns = new Map(); // remotePeerId -> DataConnection (host tracks all clients; client tracks host)
    this.bc = null;
    this.members = new Map(); // id -> { id, name, uid, charId }
    this.statusText = 'Chưa kết nối Co-op';
    this.retryTimer = null;
    this.joinPassword = '';
  }

  setStatus(text) {
    this.statusText = text;
    if (this.callbacks.onStatusChange) this.callbacks.onStatusChange(text);
  }

  getMemberCount() {
    return 1 + this.members.size;
  }

  getRoomSummary() {
    return {
      open: !!this.roomCode && this.isHost,
      roomCode: this.roomCode,
      roomName: this.roomName || `Phòng #${this.roomCode}`,
      hasPassword: !!this.roomPassword,
      hostName: this.localInfo?.name || 'Host',
      hostUid: this.localInfo?.uid || '',
      memberCount: this.getMemberCount(),
      maxMembers: 4
    };
  }

  createRoom(localInfo, opts = {}, retryAttempt = 0) {
    const roomName = (opts.roomName || '').trim().slice(0, 24);
    const roomPassword = (opts.password || '').trim().slice(0, 20);
    if (!roomName) return { ok: false, error: 'missing_name' };

    this.leave();
    const code = String(Math.floor(100000 + Math.random() * 899999));
    this.roomCode = code;
    this.roomName = roomName;
    this.roomPassword = roomPassword;
    this.hasPassword = !!roomPassword;
    this.isHost = true;
    this.connected = false;
    this.localInfo = localInfo;
    this.setupBroadcastChannel(code);
    this.setupUidBeacon(localInfo?.uid);
    this.setStatus(`Đang mở "${roomName}" (#${code}) trên mạng P2P...`);

    if (typeof Peer !== 'undefined') {
      try {
        this.peer = new Peer(PEER_ROOM_PREFIX + code, PEER_CONFIG);
        this.peer.on('open', () => {
          this.connected = true;
          const lockTag = this.hasPassword ? '🔒 Có MK' : '🌐 Công khai';
          this.setStatus(`"${this.roomName}" (#${code}) • ${this.getMemberCount()}/4 • ${lockTag}`);
        });
        this.peer.on('connection', (conn) => {
          this.attachPeerConn(conn);
        });
        this.peer.on('error', (err) => {
          if (err && err.type === 'unavailable-id' && retryAttempt < 3) {
            this.createRoom(localInfo, { roomName, password: roomPassword }, retryAttempt + 1);
            return;
          }
          this.connected = true;
          this.setStatus(`"${this.roomName}" (#${code}) — P2P: ${err?.type || 'mạng'}`);
        });
      } catch {
        this.connected = true;
        this.setStatus(`"${this.roomName}" (#${code}) (Local Sync)`);
      }
    } else {
      this.connected = true;
      this.setStatus(`"${this.roomName}" (#${code}) (Local Sync)`);
    }
    return { ok: true, code, roomName };
  }

  setupUidBeacon(uid) {
    const cleanUid = String(uid || '').trim().replace(/[^0-9A-Za-z]/g, '');
    if (!cleanUid || typeof Peer === 'undefined') return;
    try {
      this.uidPeer = new Peer(PEER_UID_PREFIX + cleanUid, PEER_CONFIG);
      this.uidPeer.on('connection', (conn) => {
        conn.on('open', () => {
          try {
            conn.send({ type: 'uid_info', ...this.getRoomSummary() });
          } catch {}
          setTimeout(() => { try { conn.close(); } catch {} }, 250);
        });
      });
      this.uidPeer.on('error', () => {});
    } catch {}
  }

  lookupByUid(targetUid) {
    const cleanUid = String(targetUid || '').trim().replace(/[^0-9A-Za-z]/g, '');
    if (!cleanUid) return Promise.resolve({ open: false, uid: '', error: 'empty' });
    if (this.isHost && this.roomCode && String(this.localInfo?.uid || '') === cleanUid) {
      return Promise.resolve(this.getRoomSummary());
    }
    return new Promise((resolve) => {
      let settled = false;
      const done = (res) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        if (this.lookupPeer) {
          try { this.lookupPeer.destroy(); } catch {}
          this.lookupPeer = null;
        }
        resolve(res);
      };
      const timer = setTimeout(() => done({ open: false, uid: cleanUid }), 5500);
      if (typeof Peer === 'undefined') {
        done({ open: false, uid: cleanUid });
        return;
      }
      try {
        if (this.lookupPeer) {
          try { this.lookupPeer.destroy(); } catch {}
        }
        const p = new Peer(PEER_CONFIG);
        this.lookupPeer = p;
        p.on('open', () => {
          const conn = p.connect(PEER_UID_PREFIX + cleanUid, { reliable: true });
          conn.on('data', (msg) => {
            if (msg && msg.type === 'uid_info') {
              done({ ...msg, uid: cleanUid });
            }
          });
          conn.on('error', () => done({ open: false, uid: cleanUid }));
        });
        p.on('error', () => done({ open: false, uid: cleanUid }));
      } catch {
        done({ open: false, uid: cleanUid });
      }
    });
  }

  joinRoom(codeInput, localInfo, password = '') {
    const code = (codeInput || '').trim().replace(/[^0-9A-Za-z]/g, '');
    if (!code) return false;
    this.leave();
    this.roomCode = code;
    this.roomName = `Phòng #${code}`;
    this.joinPassword = (password || '').trim();
    this.isHost = false;
    this.connected = false;
    this.localInfo = localInfo;
    this.setupBroadcastChannel(code);
    this.setStatus(`Đang kết nối P2P tới phòng #${code}...`);

    if (typeof Peer !== 'undefined') {
      let retries = 0;
      const tryConnect = () => {
        if (!this.peer || this.peer.destroyed || this.roomCode !== code) return;
        const conn = this.peer.connect(PEER_ROOM_PREFIX + code, { reliable: true });
        this.attachPeerConn(conn);
      };
      try {
        this.peer = new Peer(PEER_CONFIG);
        this.peer.on('open', () => {
          tryConnect();
        });
        this.peer.on('error', (err) => {
          if (err && err.type === 'peer-unavailable' && retries < 3 && this.roomCode === code) {
            retries++;
            this.setStatus(`Đang thử kết nối lại phòng #${code} (${retries}/3)...`);
            clearTimeout(this.retryTimer);
            this.retryTimer = setTimeout(tryConnect, 1200);
            return;
          }
          this.setStatus(`Không tìm thấy phòng #${code} (${err?.type || 'P2P error'})`);
        });
      } catch {
        this.setStatus(`Phòng #${code} (Local Tab Sync)`);
      }
    } else {
      this.connected = true;
      this.setStatus(`Phòng #${code} (Local Tab Sync)`);
    }
    return true;
  }

  setupBroadcastChannel(code) {
    try {
      if (typeof BroadcastChannel !== 'undefined') {
        this.bc = new BroadcastChannel('genshin2d_coop_' + code);
        this.bc.onmessage = (ev) => {
          const msg = ev.data;
          if (!msg || msg.senderId === this.localId) return;
          this.handleIncoming(msg);
        };
      }
    } catch {}
  }

  attachPeerConn(conn) {
    conn.on('open', () => {
      if (this.isHost) {
        conn._authed = !this.roomPassword;
        if (conn._authed) {
          this.acceptClientConn(conn);
        }
      } else {
        try {
          conn.send({
            type: 'auth',
            senderId: this.localId,
            password: this.joinPassword || '',
            ...(this.localInfo || {})
          });
        } catch {}
      }
    });
    conn.on('data', (msg) => {
      if (!msg || msg.senderId === this.localId) return;
      if (this.isHost && msg.type === 'auth') {
        if (this.getMemberCount() >= 4 && !this.conns.has(conn.peer)) {
          try { conn.send({ type: 'auth_fail', reason: 'room_full', roomName: this.roomName }); } catch {}
          setTimeout(() => { try { conn.close(); } catch {} }, 150);
          return;
        }
        if (this.roomPassword && (msg.password || '') !== this.roomPassword) {
          const reason = msg.password ? 'wrong_password' : 'password_required';
          try { conn.send({ type: 'auth_fail', reason, roomName: this.roomName }); } catch {}
          setTimeout(() => { try { conn.close(); } catch {} }, 150);
          return;
        }
        conn._authed = true;
        this.acceptClientConn(conn);
        if (msg.name || msg.uid) {
          this.handleIncoming({ type: 'state', ...msg });
        }
        return;
      }
      if (!this.isHost && msg.type === 'auth_ok') {
        this.connected = true;
        this.roomName = msg.roomName || this.roomName;
        this.hasPassword = !!msg.hasPassword;
        this.conns.set(conn.peer, conn);
        const lockTag = this.hasPassword ? '🔒 Có MK' : '🌐 Công khai';
        this.setStatus(`"${this.roomName}" (#${this.roomCode}) • ${this.getMemberCount()}/4 • ${lockTag}`);
        if (this.localInfo) {
          try { conn.send({ type: 'state', senderId: this.localId, ...this.localInfo }); } catch {}
        }
        return;
      }
      if (!this.isHost && msg.type === 'auth_fail') {
        const reason = msg.reason;
        const rn = msg.roomName || `#${this.roomCode}`;
        const errText = reason === 'room_full'
          ? `Phòng "${rn}" đã đầy (4/4)!`
          : reason === 'wrong_password'
            ? `Sai mật khẩu phòng "${rn}"!`
            : `Phòng "${rn}" yêu cầu mật khẩu!`;
        this.leave();
        this.setStatus(errText);
        if (this.callbacks.onAuthError) this.callbacks.onAuthError(reason, errText);
        return;
      }
      if (this.isHost && !conn._authed) return;
      this.handleIncoming(msg);
      // Host relays messages from one client to all other connected clients
      if (this.isHost) {
        for (const [pid, other] of this.conns.entries()) {
          if (pid !== conn.peer && other.open) {
            try { other.send(msg); } catch {}
          }
        }
      }
    });
    conn.on('close', () => {
      this.conns.delete(conn.peer);
      if (!this.isHost && this.conns.size === 0) {
        this.connected = false;
      }
      if (this.roomCode) {
        const lockTag = this.hasPassword ? '🔒 Có MK' : '🌐 Công khai';
        this.setStatus(`"${this.roomName}" (#${this.roomCode}) • ${this.getMemberCount()}/4 • ${lockTag}`);
      }
    });
  }

  acceptClientConn(conn) {
    this.connected = true;
    this.conns.set(conn.peer, conn);
    const lockTag = this.hasPassword ? '🔒 Có MK' : '🌐 Công khai';
    this.setStatus(`"${this.roomName}" (#${this.roomCode}) • ${this.getMemberCount()}/4 • ${lockTag}`);
    try {
      conn.send({
        type: 'auth_ok',
        roomCode: this.roomCode,
        roomName: this.roomName,
        hasPassword: this.hasPassword
      });
      if (this.localInfo) {
        conn.send({ type: 'state', senderId: this.localId, ...this.localInfo });
      }
    } catch {}
  }

  handleIncoming(msg) {
    if (msg.type === 'leave') {
      this.members.delete(msg.senderId);
      if (this.callbacks.onPeerLeave) this.callbacks.onPeerLeave(msg.senderId);
      this.setStatus(`Phòng #${this.roomCode} (${this.getMemberCount()}/4 người)`);
      return;
    }
    if (msg.type === 'state') {
      const isNew = !this.members.has(msg.senderId);
      this.members.set(msg.senderId, { id: msg.senderId, name: msg.name, uid: msg.uid, charId: msg.charId });
      if (isNew) {
        this.setStatus(`Phòng #${this.roomCode} (${this.getMemberCount()}/4 người)`);
      }
      if (this.callbacks.onRemoteState) this.callbacks.onRemoteState(msg);
    } else if (msg.type === 'action') {
      if (this.callbacks.onRemoteAction) this.callbacks.onRemoteAction(msg);
    } else if (msg.type === 'chat') {
      if (this.callbacks.onRemoteChat) this.callbacks.onRemoteChat(msg);
    }
  }

  broadcast(payload) {
    if (!this.connected) return;
    const msg = { ...payload, senderId: this.localId };
    if (this.bc) {
      try { this.bc.postMessage(msg); } catch {}
    }
    for (const conn of this.conns.values()) {
      if (conn.open) {
        try { conn.send(msg); } catch {}
      }
    }
  }

  sendState(state) {
    this.localInfo = state;
    this.broadcast({ type: 'state', ...state });
  }

  sendAction(action, extra = {}) {
    this.broadcast({ type: 'action', action, ...extra });
  }

  sendChat(name, text) {
    this.broadcast({ type: 'chat', name, text });
  }

  leave() {
    clearTimeout(this.retryTimer);
    if (this.connected) {
      this.broadcast({ type: 'leave' });
    }
    this.connected = false;
    this.roomCode = null;
    this.roomName = '';
    this.roomPassword = '';
    this.hasPassword = false;
    this.joinPassword = '';
    this.isHost = false;
    this.members.clear();
    for (const conn of this.conns.values()) {
      try { conn.close(); } catch {}
    }
    this.conns.clear();
    if (this.peer) {
      try { this.peer.destroy(); } catch {}
      this.peer = null;
    }
    if (this.uidPeer) {
      try { this.uidPeer.destroy(); } catch {}
      this.uidPeer = null;
    }
    if (this.lookupPeer) {
      try { this.lookupPeer.destroy(); } catch {}
      this.lookupPeer = null;
    }
    if (this.bc) {
      try { this.bc.close(); } catch {}
      this.bc = null;
    }
    this.setStatus('Chưa kết nối Co-op');
  }
}
