const { randomBytes, randomInt, randomUUID, scrypt, timingSafeEqual } = require('node:crypto');
const { createReadStream } = require('node:fs');
const { stat } = require('node:fs/promises');
const { createServer } = require('node:http');
const { extname, resolve } = require('node:path');
const { promisify } = require('node:util');
const { WebSocket, WebSocketServer } = require('ws');
const { AccountStore } = require('./accounts.cjs');

const hashRoomPassword = promisify(scrypt);
const accounts = new AccountStore(resolve(process.env.ACCOUNTS_DB_PATH || resolve(__dirname, '.data/accounts.sqlite')));
const roomLimit = 4;
const rooms = new Map();
const hosts = new Map();
const joined = new Map();
const roomCodePattern = /^[0-9]{6}$/;
const uidPattern = /^[1-9][0-9]{4,14}$/;
const characterIds = new Set([
  'aether', 'lumine', 'hutao', 'furina', 'raiden', 'nahida', 'gojo', 'kakashi',
  'naruto', 'broly', 'sukuna', 'sasuke', 'emilia', 'frieren'
]);
const directions = new Set(['up', 'down', 'left', 'right']);
const origins = new Set((process.env.COOP_ORIGINS || '').split(',').map(value => value.trim()).filter(Boolean));
const mime = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml',
  '.ogg': 'audio/ogg', '.mp3': 'audio/mpeg', '.wav': 'audio/wav', '.ico': 'image/x-icon'
};

function roomInfo(room) {
  return {
    code: room.code,
    name: room.name,
    hostUid: room.host.profile.uid,
    hasPassword: Boolean(room.password),
    memberCount: room.members.size
  };
}

function send(client, message) {
  const { socket } = client;
  if (socket.readyState !== WebSocket.OPEN) return;
  if (message.type === 'state' && socket.bufferedAmount > 32_768) return;
  if (socket.bufferedAmount > 262_144) {
    socket.terminate();
    return;
  }
  socket.send(JSON.stringify(message));
}

function relay(room, message, except) {
  for (const member of room.members) {
    if (member !== except) send(member, message);
  }
}

function updateMembers(room) {
  relay(room, {
    type: 'members',
    members: [...room.members].map(member => ({ id: member.id, ...member.profile }))
  });
}

function removeMember(client) {
  const room = client.room;
  if (!room) return;
  client.room = null;
  client.state = null;
  client.sessionHash = null;
  room.members.delete(client);
  joined.delete(client.profile.uid);
  if (room.host !== client) {
    updateMembers(room);
    return;
  }
  rooms.delete(room.code);
  hosts.delete(client.profile.uid);
  relay(room, { type: 'room_closed' });
  for (const member of room.members) {
    member.room = null;
    member.state = null;
    member.sessionHash = null;
    joined.delete(member.profile.uid);
  }
  room.members.clear();
}

function enterRoom(client, room, session, requestId) {
  client.room = room;
  client.profile = { uid: session.uid, name: session.username };
  client.sessionHash = session.hash;
  client.sessionExpiresAt = session.expiresAt;
  room.members.add(client);
  joined.set(session.uid, client);
  send(client, { requestId, room: roomInfo(room), selfId: client.id });
  updateMembers(room);
  for (const member of room.members) {
    if (member !== client && member.state) send(client, member.state);
  }
}

async function handleRequest(client, message) {
  const { type, requestId } = message;
  const fail = error => send(client, { requestId, error });
  if (type === 'auth_register' || type === 'auth_login') {
    if (client.pendingAuth) return fail('auth_pending');
    client.pendingAuth = true;
    try {
      const result = await accounts.authenticate(type, message.username, message.password);
      send(client, { requestId, ...result });
    } finally {
      client.pendingAuth = false;
    }
    return;
  }
  if (type === 'auth_session') {
    const session = accounts.getSession(message.token);
    if (!session) return fail('session_expired');
    const { uid, username, key } = session;
    send(client, { requestId, user: { uid, username, key } });
    return;
  }
  if (type === 'auth_logout') {
    const session = accounts.getSession(message.token);
    const hash = accounts.revokeSession(message.token);
    const member = session && joined.get(session.uid);
    if (member && member.sessionHash === hash) {
      removeMember(member);
      send(member, { type: 'room_closed', reason: 'session_expired' });
    }
    send(client, { requestId });
    return;
  }
  if (type === 'lookup') {
    if (typeof message.uid !== 'string' || !uidPattern.test(message.uid) || Number(message.uid) < 80000) {
      return fail('invalid_uid');
    }
    const room = hosts.get(message.uid);
    send(client, { requestId, room: room ? roomInfo(room) : null });
    return;
  }
  if (type !== 'create' && type !== 'join') return fail('invalid_request');
  if (client.room || client.pending) return fail('already_joined');
  const session = accounts.getSession(message.token);
  if (!session) return fail('session_expired');
  if (joined.has(session.uid)) return fail('uid_in_use');
  const { password = '' } = message;
  if (typeof password !== 'string' || password.length > 32) return fail('invalid_password');
  client.pending = true;
  try {
    if (type === 'create') {
      const name = typeof message.name === 'string' ? message.name.trim() : '';
      if (!name || name.length > 32 || /[\p{Cc}\p{Cf}]/u.test(name)) return fail('invalid_name');
      const salt = password ? randomBytes(16) : null;
      const passwordHash = salt ? await hashRoomPassword(password, salt, 32) : null;
      if (client.socket.readyState !== WebSocket.OPEN) return;
      if (!accounts.getSession(message.token)) return fail('session_expired');
      if (joined.has(session.uid)) return fail('uid_in_use');
      let code;
      do { code = String(randomInt(100000, 1000000)); } while (rooms.has(code));
      const room = { name, code, host: client, salt, password: passwordHash, members: new Set() };
      rooms.set(code, room);
      hosts.set(session.uid, room);
      enterRoom(client, room, session, requestId);
      return;
    }
    const { code } = message;
    if (typeof code !== 'string' || !roomCodePattern.test(code)) return fail('invalid_code');
    const room = rooms.get(code);
    if (!room) return fail('room_not_found');
    if (room.members.size >= roomLimit) return fail('room_full');
    if (room.password) {
      if (!password) return fail('password_required');
      const candidate = await hashRoomPassword(password, room.salt, 32);
      if (!timingSafeEqual(room.password, candidate)) return fail('bad_password');
    }
    if (client.socket.readyState !== WebSocket.OPEN) return;
    if (rooms.get(code) !== room) return fail('room_not_found');
    if (room.members.size >= roomLimit) return fail('room_full');
    if (!accounts.getSession(message.token)) return fail('session_expired');
    if (joined.has(session.uid)) return fail('uid_in_use');
    enterRoom(client, room, session, requestId);
  } finally {
    client.pending = false;
  }
}

function relayGameMessage(client, message) {
  if (!client.room) return;
  const { type } = message;
  const identityFields = { senderId: client.id, ...client.profile };
  if (type === 'chat') {
    const text = typeof message.text === 'string' ? message.text.trim().slice(0, 80) : '';
    if (text) relay(client.room, { type, text, ...identityFields }, client);
    return;
  }
  if (type !== 'state' && type !== 'action') return;
  if (!Number.isFinite(message.x) || !Number.isFinite(message.y) ||
      Math.abs(message.x) > 4096 || Math.abs(message.y) > 4096 ||
      !characterIds.has(message.charId) || !['mondstadt', 'domain'].includes(message.mapId)) return;
  if (type === 'action' && (typeof message.action !== 'string' || !/^[A-Za-z]{1,24}$/.test(message.action))) return;
  // Visual state uses scalar fields. The relay supplies identity and routing fields.
  const payload = {};
  for (const [key, value] of Object.entries(message)) {
    if (!/^[A-Za-z][A-Za-z0-9]{0,31}$/.test(key) || key === 'constructor' || key === 'toString') continue;
    if (typeof value === 'boolean' || (typeof value === 'string' && value.length <= 32) ||
        (Number.isFinite(value) && Math.abs(value) <= 4096)) payload[key] = value;
  }
  const event = {
    ...payload,
    ...identityFields,
    facingDir: directions.has(message.facingDir) ? message.facingDir : (message.facingLeft ? 'left' : 'down')
  };
  if (type === 'state') client.state = event;
  relay(client.room, event, client);
}

const server = createServer(async (req, res) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { Allow: 'GET, HEAD' }).end();
    return;
  }
  let path;
  try { path = decodeURIComponent(new URL(req.url, 'http://localhost').pathname); }
  catch { res.writeHead(400).end(); return; }
  if (path === '/health') {
    res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' }).end('ok');
    return;
  }
  if (path === '/') path = '/index.html';
  const isPublic = path === '/index.html' || path.startsWith('/assets/') || path.startsWith('/src/');
  const contentType = mime[extname(path).toLowerCase()];
  if (process.env.COOP_RELAY_ONLY === '1' || !isPublic || !contentType ||
      path.includes('\\') || path.includes('\0') || path.split('/').some(part => part.startsWith('.'))) {
    res.writeHead(404).end();
    return;
  }
  const file = resolve(__dirname, '.' + path);
  try {
    const entry = await stat(file);
    if (!entry.isFile()) { res.writeHead(404).end(); return; }
    res.writeHead(200, {
      'Content-Type': contentType,
      'Content-Length': entry.size,
      'Cache-Control': 'no-cache',
      'X-Content-Type-Options': 'nosniff'
    });
    if (req.method === 'HEAD') res.end();
    else createReadStream(file).on('error', () => res.destroy()).pipe(res);
  } catch { res.writeHead(404).end(); }
});

const wss = new WebSocketServer({ noServer: true, maxPayload: 4096, perMessageDeflate: false });
server.on('upgrade', (req, socket, head) => {
  let allowed = false;
  try {
    const origin = new URL(req.headers.origin);
    const local = ['localhost', '127.0.0.1', '[::1]'];
    const destination = new URL('http://' + req.headers.host);
    allowed = origins.has(origin.origin) || origin.host === destination.host ||
      (local.includes(origin.hostname) && local.includes(destination.hostname));
  } catch {}
  if (req.url !== '/coop' || !allowed || wss.clients.size >= 256) {
    socket.end('HTTP/1.1 403 Forbidden\r\nConnection: close\r\n\r\n');
    return;
  }
  wss.handleUpgrade(req, socket, head, conn => wss.emit('connection', conn));
});

wss.on('connection', socket => {
  const client = { socket, id: randomUUID(), alive: true, room: null, pending: false };
  const rate = { at: Date.now(), messages: 0 };
  const controls = { at: Date.now(), messages: 0 };
  socket.coopClient = client;
  socket.on('pong', () => { client.alive = true; });
  socket.on('error', () => socket.terminate());
  socket.on('close', () => removeMember(client));
  socket.on('message', (raw, binary) => {
    if (binary) return;
    const now = Date.now();
    if (now - rate.at >= 1000) Object.assign(rate, { at: now, messages: 0 });
    if (++rate.messages > 100) return;
    let message;
    try { message = JSON.parse(raw.toString()); } catch { return; }
    if (!message || typeof message !== 'object' || Array.isArray(message)) return;
    if (!Number.isSafeInteger(message.requestId)) {
      relayGameMessage(client, message);
      return;
    }
    if (now - controls.at >= 10_000) Object.assign(controls, { at: now, messages: 0 });
    if (++controls.messages > 12) {
      send(client, { requestId: message.requestId, error: 'slow_down' });
      return;
    }
    handleRequest(client, message).catch(() => send(client, { requestId: message.requestId, error: 'server_error' }));
  });
});

const heartbeat = setInterval(() => {
  for (const socket of wss.clients) {
    const client = socket.coopClient;
    if (client.room && client.sessionExpiresAt <= Date.now()) {
      removeMember(client);
      send(client, { type: 'room_closed', reason: 'session_expired' });
    }
    if (!client.alive) socket.terminate();
    else if (socket.readyState === WebSocket.OPEN) {
      client.alive = false;
      socket.ping();
    }
  }
}, 15_000);
heartbeat.unref();

const port = Number(process.env.PORT || 8787);
const host = process.env.HOST || '127.0.0.1';
server.listen(port, host, () => console.log(`Genshin Co-op listening on http://${host}:${port}`));
