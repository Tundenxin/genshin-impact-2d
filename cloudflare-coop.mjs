import { DurableObject } from 'cloudflare:workers';
import { AccountStore } from './accounts.cjs';
import { createRelay } from './coop-relay.cjs';

function sqliteAdapter(sql) {
  return {
    exec: query => sql.exec(query),
    prepare(query) {
      const execute = (...args) => sql.exec(query, ...args.map(arg =>
        ArrayBuffer.isView(arg) ? arg.buffer.slice(arg.byteOffset, arg.byteOffset + arg.byteLength) : arg));
      return {
        get: (...args) => execute(...args).next().value,
        run: (...args) => execute(...args).toArray()
      };
    }
  };
}

function persistClient(client) {
  if (client.socket.readyState !== WebSocket.OPEN) return;
  const room = client.room;
  client.socket.serializeAttachment({
    id: client.id,
    profile: client.profile,
    sessionHash: client.sessionHash,
    sessionExpiresAt: client.sessionExpiresAt,
    room: room ? {
      code: room.code,
      name: room.name,
      hostId: room.host.id,
      salt: room.salt,
      password: room.password
    } : null
  });
}

export class CoopLobby extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    const accounts = new AccountStore(sqliteAdapter(ctx.storage.sql), action => ctx.storage.transactionSync(action));
    this.relay = createRelay(accounts, persistClient);
    this.relay.restoreSockets(ctx.getWebSockets());
  }

  fetch() {
    if (this.ctx.getWebSockets().length >= 256) return new Response('Lobby capacity reached', { status: 503 });
    const [browser, server] = Object.values(new WebSocketPair());
    this.ctx.acceptWebSocket(server);
    this.relay.addSocket(server);
    return new Response(null, { status: 101, webSocket: browser });
  }

  webSocketMessage(socket, message) {
    return this.relay.receive(socket, message);
  }

  webSocketClose(socket, code) {
    this.relay.closeSocket(socket);
    if (code === 1000 || (code >= 3000 && code <= 4999)) socket.close(code);
    else if (code !== 1006) socket.close();
  }

  webSocketError(socket) {
    this.relay.closeSocket(socket);
  }
}

export default {
  fetch(request, env) {
    const url = new URL(request.url);
    const { pathname } = url;
    if (request.method === 'GET' && pathname === '/health') return new Response('ok');
    if (pathname === '/coop') {
      if (request.method !== 'GET') return new Response('Method not allowed', { status: 405 });
      if (request.headers.get('Upgrade')?.toLowerCase() !== 'websocket') {
        return new Response('WebSocket upgrade required', { status: 426 });
      }
      const origin = request.headers.get('Origin') || '';
      const origins = (env.COOP_ORIGINS || '').split(',').map(value => value.trim()).filter(Boolean);
      if (origin !== url.origin && !origins.includes(origin)) {
        return new Response('Forbidden', { status: 403 });
      }
      return env.COOP_LOBBY.getByName('mondstadt').fetch(request);
    }
    if (env.ASSETS) return env.ASSETS.fetch(request);
    return new Response('Not found', { status: 404 });
  }
};
