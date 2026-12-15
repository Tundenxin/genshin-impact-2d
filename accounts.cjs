const { createHash, randomBytes, randomUUID, scrypt, timingSafeEqual } = require('node:crypto');
const { Buffer } = require('node:buffer');
const { promisify } = require('node:util');

const derivePassword = promisify(scrypt);
const usernamePattern = /^[a-zA-Z0-9_\u00C0-\u024F\u1E00-\u1EFF]{4,15}$/;
const sessionLifetime = 30 * 24 * 60 * 60 * 1000;
const firstUid = 80000;

function sessionHash(token) {
  if (typeof token !== 'string' || !/^[0-9a-f]{64}$/.test(token)) return null;
  return createHash('sha256').update(token).digest('hex');
}

function publicAccount(account) {
  return { uid: String(firstUid + account.id - 1), key: account.save_key, username: account.username };
}

class AccountStore {
  constructor(db, transaction) {
    this.db = db;
    this.transaction = transaction;
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS accounts (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT NOT NULL,
        username_key TEXT NOT NULL UNIQUE,
        password_salt BLOB NOT NULL,
        password_hash BLOB NOT NULL,
        save_key TEXT NOT NULL UNIQUE
      );
      CREATE TABLE IF NOT EXISTS sessions (
        token_hash TEXT PRIMARY KEY,
        account_id INTEGER NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
        expires_at INTEGER NOT NULL
      );
      CREATE INDEX IF NOT EXISTS sessions_expiry ON sessions(expires_at);
    `);
    this.findAccount = this.db.prepare('SELECT * FROM accounts WHERE username_key = ?');
    this.insertAccount = this.db.prepare(`
      INSERT INTO accounts (username, username_key, password_salt, password_hash, save_key)
      VALUES (?, ?, ?, ?, ?) RETURNING id, username, save_key
    `);
    this.insertSession = this.db.prepare('INSERT INTO sessions VALUES (?, ?, ?)');
    this.findSession = this.db.prepare(`
      SELECT a.id, a.username, a.save_key, s.token_hash, s.expires_at
      FROM sessions AS s JOIN accounts AS a ON a.id = s.account_id
      WHERE s.token_hash = ? AND s.expires_at > ?
    `);
    this.deleteSession = this.db.prepare('DELETE FROM sessions WHERE token_hash = ?');
    this.deleteExpired = this.db.prepare('DELETE FROM sessions WHERE expires_at <= ?');
  }

  issueSession(account) {
    const token = randomBytes(32).toString('hex');
    const now = Date.now();
    this.deleteExpired.run(now);
    this.insertSession.run(sessionHash(token), account.id, now + sessionLifetime);
    return { ...publicAccount(account), token };
  }

  async authenticate(type, username, password) {
    const name = typeof username === 'string' ? username.trim() : '';
    if (!usernamePattern.test(name)) return { error: 'invalid_username' };
    if (typeof password !== 'string' || password.length < 4 || password.length > 32) {
      return { error: 'invalid_account_password' };
    }
    const key = name.toLowerCase();
    if (type === 'auth_login') {
      const account = this.findAccount.get(key);
      const salt = account ? Buffer.from(account.password_salt) : Buffer.alloc(16);
      const candidate = await derivePassword(password, salt, 32);
      if (!account || !timingSafeEqual(Buffer.from(account.password_hash), candidate)) return { error: 'invalid_credentials' };
      return { user: this.issueSession(account) };
    }

    if (this.findAccount.get(key)) return { error: 'username_taken' };
    const salt = randomBytes(16);
    const hash = await derivePassword(password, salt, 32);
    return this.transaction(() => {
      // Check again under the write lock so rejected requests never consume a UID.
      if (this.findAccount.get(key)) return { error: 'username_taken' };
      const account = this.insertAccount.get(name, key, salt, hash, randomUUID());
      return { user: this.issueSession(account) };
    });
  }

  getSession(token) {
    const hash = sessionHash(token);
    const account = hash && this.findSession.get(hash, Date.now());
    if (!account) return null;
    return { ...publicAccount(account), hash, expiresAt: account.expires_at };
  }

  revokeSession(token) {
    const hash = sessionHash(token);
    if (hash) this.deleteSession.run(hash);
    return hash;
  }
}

module.exports = { AccountStore };
