// Online accounts and the co-op relay client.
const AUTH_SESSION_KEY = 'genshin2d_online_session_v1';

class AuthManager {
  constructor(request) {
    this.request = request;
    this.currentUser = this.loadSession();
  }

  loadSession() {
    try {
      const legacyKeys = [
        'genshin2d_accounts_v1', 'genshin2d_accounts_v2', 'genshin2d_session_v1', 'genshin2d_session_v2'
      ];
      this.legacyReset = legacyKeys.some(key => localStorage.getItem(key) !== null);
      for (const key of legacyKeys) localStorage.removeItem(key);
      const session = JSON.parse(localStorage.getItem(AUTH_SESSION_KEY));
      return session && typeof session.token === 'string' ? session : null;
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
    return this.currentUser?.username || 'Nhà Lữ Hành';
  }

  getUid() {
    return this.currentUser?.uid || '—';
  }

  getCoopToken() {
    if (!this.currentUser) throw new Error('Đăng nhập để chơi Co-op.');
    return this.currentUser.token;
  }

  async authenticate(type, username, password) {
    try {
      const { user } = await this.request(type, { username, password });
      this.saveSession(user);
      this.legacyReset = false;
      return { ok: true, user };
    } catch (error) {
      return { ok: false, msgVi: error.message };
    }
  }

  register(username, password) { return this.authenticate('auth_register', username, password); }
  login(username, password) { return this.authenticate('auth_login', username, password); }

  async restore() {
    const token = this.currentUser?.token;
    if (!token) return false;
    try {
      const { user } = await this.request('auth_session', { token });
      if (this.currentUser?.token === token) this.saveSession({ ...user, token });
    } catch (error) {
      if (error.code === 'session_expired' && this.currentUser?.token === token) {
        this.saveSession(null);
        return true;
      }
    }
    return false;
  }

  logout() {
    const token = this.currentUser?.token;
    this.saveSession(null);
    if (token) this.request('auth_logout', { token }).catch(() => {});
  }
}

const COOP_ERRORS = {
  invalid_request: 'Yêu cầu Co-op không hợp lệ.',
  invalid_uid: 'Nhập UID hợp lệ, bắt đầu từ 80000.',
  invalid_username: 'Tên đăng nhập phải từ 4–15 ký tự, gồm chữ, số hoặc dấu gạch dưới.',
  invalid_account_password: 'Mật khẩu tài khoản phải từ 4–32 ký tự.',
  invalid_credentials: 'Tên đăng nhập hoặc mật khẩu không đúng.',
  username_taken: 'Tên đăng nhập đã được sử dụng.',
  auth_pending: 'Đang xử lý yêu cầu tài khoản.',
  session_expired: 'Phiên đăng nhập đã hết hạn. Hãy đăng nhập lại.',
  invalid_name: 'Nhập tên phòng từ 1 đến 32 ký tự.',
  invalid_code: 'Nhập mã phòng gồm 6 chữ số.',
  invalid_password: 'Mật khẩu phòng tối đa 32 ký tự.',
  room_not_found: 'Phòng đã đóng hoặc mã phòng không đúng.',
  room_full: 'Phòng đã đủ 4 người.',
  password_required: 'Phòng yêu cầu mật khẩu.',
  bad_password: 'Sai mật khẩu phòng.',
  already_joined: 'Hãy rời phòng hiện tại trước.',
  uid_in_use: 'UID này đang ở trong một phòng trên tab hoặc thiết bị khác.',
  slow_down: 'Bạn thao tác quá nhanh. Hãy thử lại sau vài giây.',
  server_error: 'Máy chủ game gặp lỗi. Hãy thử lại.'
};

class CoopManager {
  constructor(callbacks = {}) {
    this.callbacks = callbacks;
    this.members = new Map();
    this.requests = new Map();
    this.nextRequestId = 0;
    this.socket = null;
    this.connecting = null;
    this.room = null;
    this.selfId = null;
    this.statusText = '';
  }

  get roomCode() { return this.room?.code || null; }
  get connected() { return this.room !== null; }

  getMemberCount() {
    return this.room ? 1 + this.members.size : 0;
  }

  setStatus(text) {
    this.statusText = text;
    this.callbacks.onStatusChange?.();
  }

  getEndpoint() {
    const setting = document.querySelector('meta[name="coop-server"]');
    const configured = setting?.content.trim();
    if (!configured && setting?.dataset.external === 'true') {
      throw new Error('Trang này chưa được nối với máy chủ tài khoản và Co-op.');
    }
    const loopback = ['localhost', '127.0.0.1', '[::1]'];
    if (!configured && location.protocol !== 'https:' && !loopback.includes(location.hostname)) {
      throw new Error('Mở game qua HTTPS hoặc localhost để kết nối máy chủ.');
    }
    const fallback = location.protocol === 'https:' ? `wss://${location.host}/coop` : 'ws://127.0.0.1:8787/coop';
    const url = new URL(configured || fallback);
    if (url.protocol !== 'wss:' && !(url.protocol === 'ws:' && loopback.includes(url.hostname))) {
      throw new Error('Máy chủ Co-op cần địa chỉ WSS công khai.');
    }
    return url;
  }

  async connect() {
    if (this.socket?.readyState === WebSocket.OPEN) return this.socket;
    if (this.connecting) return this.connecting;
    const endpoint = this.getEndpoint();
    const socket = new WebSocket(endpoint);
    this.socket = socket;
    this.connecting = new Promise((resolve, reject) => {
      const timeout = setTimeout(() => socket.close(), 8000);
      socket.addEventListener('open', () => {
        clearTimeout(timeout);
        if (this.socket === socket) this.connecting = null;
        resolve(socket);
      }, { once: true });
      socket.addEventListener('close', () => {
        clearTimeout(timeout);
        const msg = 'Mất kết nối máy chủ game. Kiểm tra máy chủ rồi thử lại.';
        reject(new Error(msg));
        if (this.socket !== socket) return;
        this.socket = null;
        this.connecting = null;
        this.rejectRequests(msg);
        this.clearRoom(this.room ? 'Mất kết nối. Bạn đã rời phòng Co-op.' : '');
      }, { once: true });
      socket.addEventListener('message', event => {
        if (this.socket !== socket) return;
        let message;
        try { message = JSON.parse(event.data); } catch { return; }
        this.receive(message);
      });
    });
    return this.connecting;
  }

  async request(type, fields) {
    const socket = await this.connect();
    if (socket !== this.socket || socket.readyState !== WebSocket.OPEN) throw new Error('Kết nối Co-op đã đóng.');
    const requestId = ++this.nextRequestId;
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        this.requests.delete(requestId);
        // A timed-out join or create may have completed on the server.
        if (type !== 'lookup') socket.close();
        reject(new Error('Máy chủ game phản hồi quá chậm. Hãy thử lại.'));
      }, 8000);
      this.requests.set(requestId, { type, resolve, reject, timer });
      socket.send(JSON.stringify({ type, ...fields, requestId }));
    });
  }

  createRoom(name, password, token) {
    return this.request('create', { name, password, token });
  }

  joinRoom(code, password, token) {
    return this.request('join', { code, password, token });
  }

  findRoom(uid) {
    return this.request('lookup', { uid });
  }

  receive(message) {
    if (!message || typeof message !== 'object') return;
    if (Number.isSafeInteger(message.requestId)) {
      const pending = this.requests.get(message.requestId);
      if (!pending) return;
      this.requests.delete(message.requestId);
      clearTimeout(pending.timer);
      if (message.error) {
        const error = new Error(COOP_ERRORS[message.error] || COOP_ERRORS.server_error);
        error.code = message.error;
        pending.reject(error);
      } else {
        if (pending.type === 'create' || pending.type === 'join') {
          this.room = message.room;
          this.selfId = message.selfId;
          this.setStatus('');
        }
        pending.resolve(pending.type.startsWith('auth_') ? message : message.room);
      }
      return;
    }
    if (!this.room) return;
    if (message.type === 'room_closed') {
      this.clearRoom(message.reason === 'session_expired'
        ? COOP_ERRORS.session_expired : 'Chủ phòng đã rời. Phòng Co-op đã đóng.');
    } else if (message.type === 'members') {
      const members = new Map(message.members.filter(member => member.id !== this.selfId).map(member => [member.id, member]));
      for (const id of this.members.keys()) {
        if (!members.has(id)) this.callbacks.onPeerLeave?.(id);
      }
      this.members = members;
      this.setStatus('');
    } else if (message.type === 'state') {
      this.callbacks.onRemoteState?.(message);
    } else if (message.type === 'action') {
      this.callbacks.onRemoteAction?.(message);
    } else if (message.type === 'chat') {
      this.callbacks.onRemoteChat?.(message);
    }
  }

  broadcast(message) {
    if (!this.connected || this.socket?.readyState !== WebSocket.OPEN) return false;
    if (message.type === 'state' && this.socket.bufferedAmount > 32_768) return false;
    this.socket.send(JSON.stringify(message));
    return true;
  }

  sendState(state) {
    if (!this.connected) return;
    const snapshot = JSON.stringify({ type: 'state', ...state });
    const now = performance.now();
    // Refresh idle players before remote avatars expire, without sending every idle frame.
    if (snapshot === this.lastSnapshot && now - this.lastSnapshotAt < 3000) return;
    if (this.socket?.readyState !== WebSocket.OPEN || this.socket.bufferedAmount > 32_768) return;
    this.socket.send(snapshot);
    this.lastSnapshot = snapshot;
    this.lastSnapshotAt = now;
  }
  sendAction(action, fields) { this.broadcast({ type: 'action', ...fields, action }); }
  sendChat(text) { return this.broadcast({ type: 'chat', text }); }

  clearRoom(status) {
    const hadRoom = this.room !== null;
    this.room = null;
    this.selfId = null;
    this.lastSnapshot = null;
    this.members.clear();
    if (hadRoom) this.callbacks.onRoomLeave?.();
    this.setStatus(status);
  }

  rejectRequests(reason) {
    for (const { reject, timer } of this.requests.values()) {
      clearTimeout(timer);
      reject(new Error(reason));
    }
    this.requests.clear();
  }

  leave() {
    const socket = this.socket;
    this.socket = null;
    this.connecting = null;
    socket?.close();
    this.rejectRequests('Đã rời Co-op.');
    this.clearRoom('');
  }
}
