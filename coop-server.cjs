const { createReadStream, mkdirSync } = require('node:fs');
const { stat } = require('node:fs/promises');
const { createServer } = require('node:http');
const { dirname, extname, resolve } = require('node:path');
const { DatabaseSync } = require('node:sqlite');
const { WebSocket, WebSocketServer } = require('ws');
const { AccountStore } = require('./accounts.cjs');
const { createRelay } = require('./coop-relay.cjs');

const accountPath = resolve(process.env.ACCOUNTS_DB_PATH || resolve(__dirname, '.data/accounts.sqlite'));
mkdirSync(dirname(accountPath), { recursive: true });
const db = new DatabaseSync(accountPath);
db.exec('PRAGMA busy_timeout = 3000; PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');
const accounts = new AccountStore(db, action => {
  db.exec('BEGIN IMMEDIATE');
  try {
    const result = action();
    db.exec('COMMIT');
    return result;
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
});
const relay = createRelay(accounts);

const origins = new Set((process.env.COOP_ORIGINS || '').split(',').map(value => value.trim()).filter(Boolean));
const mime = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml',
  '.ogg': 'audio/ogg', '.mp3': 'audio/mpeg', '.wav': 'audio/wav', '.ico': 'image/x-icon'
};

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
  const client = relay.addSocket(socket);
  client.alive = true;
  socket.coopClient = client;
  socket.on('pong', () => { client.alive = true; });
  socket.on('error', () => socket.terminate());
  socket.on('close', () => relay.closeSocket(socket));
  socket.on('message', (raw, binary) => {
    if (!binary) relay.receive(socket, raw.toString());
  });
});

const heartbeat = setInterval(() => {
  for (const socket of wss.clients) {
    const client = socket.coopClient;
    relay.expireSession(client, Date.now());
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
