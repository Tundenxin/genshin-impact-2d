// Authentication (Register / Login) & Real-Time Co-op Multiplayer (PeerJS + BroadcastChannel)

const AUTH_ACCOUNTS_KEY = 'genshin2d_accounts_v1';
const AUTH_SESSION_KEY = 'genshin2d_session_v1';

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
    this.accounts = this.loadAccounts();
    this.currentUser = this.loadSession();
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
    if (clean.length < 3 || clean.length > 16) {
      return { ok: false, msgVi: 'Tên đăng nhập phải từ 3–16 ký tự!', msgEn: 'Username must be 3–16 chars!' };
    }
    if (!/^[a-zA-Z0-9_\u00C0-\u024F\u1E00-\u1EFF]+$/.test(clean)) {
      return { ok: false, msgVi: 'Tên chỉ được chứa chữ, số hoặc dấu gạch dưới _', msgEn: 'Alphanumeric or _ only!' };
    }
    if (!password || password.length < 4) {
      return { ok: false, msgVi: 'Mật khẩu phải ít nhất 4 ký tự!', msgEn: 'Password must be at least 4 chars!' };
    }
    const key = clean.toLowerCase();
    if (this.accounts[key]) {
      return { ok: false, msgVi: 'Tài khoản này đã tồn tại!', msgEn: 'Username already exists!' };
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
  }

  setStatus(text) {
    this.statusText = text;
    if (this.callbacks.onStatusChange) this.callbacks.onStatusChange(text);
  }

  getMemberCount() {
    return 1 + this.members.size;
  }

  createRoom(localInfo) {
    this.leave();
    const code = String(Math.floor(1000 + Math.random() * 9000));
    this.roomCode = code;
    this.isHost = true;
    this.connected = true;
    this.localInfo = localInfo;
    this.setupBroadcastChannel(code);

    if (typeof Peer !== 'undefined') {
      try {
        this.peer = new Peer('genshin2d-' + code);
        this.peer.on('open', () => {
          this.setStatus(`Phòng Co-op #${code} (Đang mở • 1/4)`);
        });
        this.peer.on('connection', (conn) => {
          this.attachPeerConn(conn);
        });
        this.peer.on('error', () => {
          this.setStatus(`Phòng #${code} (Chế độ cùng trình duyệt / Local)`);
        });
      } catch {
        this.setStatus(`Phòng #${code} (Local Tab Sync)`);
      }
    } else {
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
    this.connected = true;
    this.localInfo = localInfo;
    this.setupBroadcastChannel(code);
    this.setStatus(`Đang vào phòng #${code}...`);

    if (typeof Peer !== 'undefined') {
      try {
        this.peer = new Peer();
        this.peer.on('open', () => {
          const conn = this.peer.connect('genshin2d-' + code, { reliable: false });
          this.attachPeerConn(conn);
        });
        this.peer.on('error', () => {
          this.setStatus(`Phòng #${code} (Đồng bộ Tab cùng máy)`);
        });
      } catch {
        this.setStatus(`Phòng #${code} (Local Tab Sync)`);
      }
    } else {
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
      this.conns.set(conn.peer, conn);
      this.setStatus(`Phòng #${this.roomCode} (${this.getMemberCount()}/4 người)`);
      if (this.localInfo) {
        conn.send({ type: 'state', senderId: this.localId, ...this.localInfo });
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
