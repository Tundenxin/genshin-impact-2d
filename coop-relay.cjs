const { randomBytes, randomInt, randomUUID, scrypt, timingSafeEqual } = require('node:crypto');
const { Buffer } = require('node:buffer');
const { promisify } = require('node:util');

const hashRoomPassword = promisify(scrypt);
const OPEN = 1;
const roomLimit = 4;
const roomCodePattern = /^[0-9]{6}$/;
const uidPattern = /^[1-9][0-9]{4,14}$/;
const characterIds = new Set([
  'aether', 'lumine', 'hutao', 'furina', 'raiden', 'nahida', 'gojo', 'kakashi',
  'naruto', 'broly', 'sukuna', 'sasuke', 'emilia', 'frieren', 'eren'
]);
const directions = new Set(['up', 'down', 'left', 'right']);

function createRelay(accounts, persist = () => {}) {
  const rooms = new Map();
  const hosts = new Map();
  const joined = new Map();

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
    if (socket.readyState !== OPEN) return;
    if (message.type === 'state' && socket.bufferedAmount > 32_768) return;
    if (socket.bufferedAmount > 262_144) {
      if (socket.terminate) socket.terminate();
      else socket.close(1013, 'Connection too slow');
      return;
    }
    try { socket.send(JSON.stringify(message)); } catch {}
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
    persist(client);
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
      persist(member);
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
    persist(client);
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
        const salt = password ? randomBytes(16).toString('hex') : null;
        const passwordHash = salt ? await hashRoomPassword(password, salt, 32) : null;
        if (client.socket.readyState !== OPEN) return;
        if (!accounts.getSession(message.token)) return fail('session_expired');
        if (joined.has(session.uid)) return fail('uid_in_use');
        let code;
        do { code = String(randomInt(100000, 1000000)); } while (rooms.has(code));
        const room = { name, code, host: client, salt, password: passwordHash?.toString('hex') || null, members: new Set() };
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
        if (!timingSafeEqual(Buffer.from(room.password, 'hex'), candidate)) return fail('bad_password');
      }
      if (client.socket.readyState !== OPEN) return;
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

  const clients = new Map();

  function addSocket(socket, attachment = null) {
    const client = {
      socket,
      id: attachment?.id || randomUUID(),
      profile: attachment?.profile,
      sessionHash: attachment?.sessionHash,
      sessionExpiresAt: attachment?.sessionExpiresAt,
      room: null,
      rate: { at: Date.now(), messages: 0 },
      controls: { at: Date.now(), messages: 0 }
    };
    clients.set(socket, client);
    if (!attachment) persist(client);
    return client;
  }

  function restoreSockets(sockets) {
    const restored = Array.from(sockets, socket => {
      const attachment = socket.deserializeAttachment();
      return { client: addSocket(socket, attachment), savedRoom: attachment?.room };
    });
    // Rebuild hosts first, then link guests to the same room object.
    for (const { client, savedRoom } of restored) {
      if (!savedRoom || savedRoom.hostId !== client.id || !client.profile) continue;
      const room = { ...savedRoom, host: client, members: new Set() };
      rooms.set(room.code, room);
      hosts.set(client.profile.uid, room);
    }
    for (const { client, savedRoom } of restored) {
      if (!savedRoom || !client.profile) continue;
      const room = rooms.get(savedRoom.code);
      if (room) {
        client.room = room;
        room.members.add(client);
        joined.set(client.profile.uid, client);
      } else {
        client.sessionHash = null;
        persist(client);
        send(client, { type: 'room_closed' });
      }
    }
  }

  function expireSession(client, now) {
    if (!client?.room || client.sessionExpiresAt > now) return;
    removeMember(client);
    send(client, { type: 'room_closed', reason: 'session_expired' });
  }

  function closeSocket(socket) {
    const client = clients.get(socket);
    if (!client) return;
    clients.delete(socket);
    removeMember(client);
  }

  async function receive(socket, raw) {
    const client = clients.get(socket);
    if (!client || typeof raw !== 'string' || Buffer.byteLength(raw) > 4096) return;
    const now = Date.now();
    const { rate, controls } = client;
    expireSession(client, now);
    if (now - rate.at >= 1000) Object.assign(rate, { at: now, messages: 0 });
    if (++rate.messages > 100) return;
    let message;
    try { message = JSON.parse(raw); } catch { return; }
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
    try {
      await handleRequest(client, message);
    } catch (error) {
      console.error('Co-op request failed', error.message);
      send(client, { requestId: message.requestId, error: 'server_error' });
    }
  }

  return { addSocket, restoreSockets, closeSocket, receive, expireSession };
}

module.exports = { createRelay };
