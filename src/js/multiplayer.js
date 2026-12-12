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
const PEER_CONFIG = {
  debug: 1,
  config: {
    iceServers: [
      { urls: 'stun:stun.l.google.com:19302' },
      { urls: 'stun:stun1.l.google.com:19302' },
      { urls: 'stun:stun2.l.google.com:19302' },
      { urls: 'stun:stun.cloudflare.com:3478' }
    ]
  }
};

class CoopManager {
  constructor(callbacks = {}) {
    this.callbacks = callbacks;
    this.localId = 'p_' + Math.random().toString(36).slice(2, 9);
    this.roomCode = null;
    this.isHost = false;
    this.connected = false;
    this.peer = null;
    this.conns = new Map(); // remotePeerId -> DataConnection (host tracks all clients; client tracks host)
    this.bc = null;
    this.members = new Map(); // id -> { id, name, uid, charId }
    this.statusText = 'Chưa kết nối Co-op';
    this.retryTimer = null;
  }

  setStatus(text) {
    this.statusText = text;
    if (this.callbacks.onStatusChange) this.callbacks.onStatusChange(text);
  }

  getMemberCount() {
    return 1 + this.members.size;
  }

  createRoom(localInfo, retryAttempt = 0) {
    this.leave();
    const code = String(Math.floor(100000 + Math.random() * 899999));
    this.roomCode = code;
    this.isHost = true;
    this.connected = false;
    this.localInfo = localInfo;
    this.setupBroadcastChannel(code);
    this.setStatus(`Đang mở phòng #${code} trên máy chủ P2P...`);

    if (typeof Peer !== 'undefined') {
      try {
        this.peer = new Peer(PEER_ROOM_PREFIX + code, PEER_CONFIG);
        this.peer.on('open', () => {
          this.connected = true;
          this.setStatus(`Phòng Co-op #${code} đã mở (1/4 người)`);
        });
        this.peer.on('connection', (conn) => {
          this.attachPeerConn(conn);
        });
        this.peer.on('error', (err) => {
          if (err && err.type === 'unavailable-id' && retryAttempt < 3) {
            this.createRoom(localInfo, retryAttempt + 1);
            return;
          }
          this.connected = true;
          this.setStatus(`Phòng #${code} (Lỗi P2P: ${err?.type || 'mạng'}, chỉ đồng bộ cùng trình duyệt)`);
        });
      } catch {
        this.connected = true;
        this.setStatus(`Phòng #${code} (Local Tab Sync)`);
      }
    } else {
      this.connected = true;
      this.setStatus(`Phòng #${code} (Local Tab Sync)`);
    }
    return code;
  }

  joinRoom(codeInput, localInfo) {
    const code = (codeInput || '').trim().replace(/[^0-9A-Za-z]/g, '');
    if (!code) return false;
    this.leave();
    this.roomCode = code;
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
      this.connected = true;
      this.conns.set(conn.peer, conn);
      this.setStatus(`Phòng #${this.roomCode} (${this.getMemberCount()}/4 người)`);
      if (this.localInfo) {
        try { conn.send({ type: 'state', senderId: this.localId, ...this.localInfo }); } catch {}
      }
    });
    conn.on('data', (msg) => {
      if (!msg || msg.senderId === this.localId) return;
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
      this.setStatus(`Phòng #${this.roomCode} (${this.getMemberCount()}/4 người)`);
    });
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
    if (this.bc) {
      try { this.bc.close(); } catch {}
      this.bc = null;
    }
    this.setStatus('Chưa kết nối Co-op');
  }
}
