// SQLite database (built into Node 22.13+). One file in DATA_DIR, with daily backups.
const path = require('node:path');
const fs = require('node:fs');
const crypto = require('node:crypto');
const { DatabaseSync } = require('node:sqlite');

const DIR = process.env.DATA_DIR || path.join(__dirname, 'data');
const BACKUPS = path.join(DIR, 'backups');
fs.mkdirSync(BACKUPS, { recursive: true });
const db = new DatabaseSync(path.join(DIR, 'stempl.db'));
db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;
  CREATE TABLE IF NOT EXISTS businesses (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    slug TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    settings TEXT NOT NULL,
    pin_hash TEXT,
    owner_code TEXT UNIQUE NOT NULL,
    active INTEGER NOT NULL DEFAULT 1,
    created_at INTEGER NOT NULL,
    updated_at INTEGER NOT NULL
  );
  CREATE TABLE IF NOT EXISTS images (
    business_id INTEGER NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    data BLOB NOT NULL,
    PRIMARY KEY (business_id, name)
  );
  CREATE TABLE IF NOT EXISTS cards (
    id TEXT PRIMARY KEY,
    business_id INTEGER NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
    short_code TEXT NOT NULL,
    name TEXT,
    platform TEXT,
    stamps INTEGER NOT NULL DEFAULT 0,
    rewards_redeemed INTEGER NOT NULL DEFAULT 0,
    auth_token TEXT NOT NULL,
    created_at INTEGER NOT NULL,
    updated_at INTEGER NOT NULL,
    UNIQUE (business_id, short_code)
  );
  CREATE TABLE IF NOT EXISTS events (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    business_id INTEGER NOT NULL,
    card_id TEXT NOT NULL,
    type TEXT NOT NULL,          -- create | stamp | redeem | undo
    amount INTEGER NOT NULL DEFAULT 0,
    undone INTEGER NOT NULL DEFAULT 0,
    at INTEGER NOT NULL
  );
  CREATE INDEX IF NOT EXISTS events_card ON events(card_id, at);
  CREATE INDEX IF NOT EXISTS events_biz ON events(business_id, at);
  CREATE TABLE IF NOT EXISTS leads (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT, business TEXT, contact TEXT, message TEXT,
    at INTEGER NOT NULL
  );
  CREATE TABLE IF NOT EXISTS visits (
    day TEXT NOT NULL,
    path TEXT NOT NULL,
    source TEXT NOT NULL,
    visitor TEXT NOT NULL,
    at INTEGER NOT NULL
  );
  CREATE INDEX IF NOT EXISTS visits_day ON visits(day);
  CREATE TABLE IF NOT EXISTS apple_regs (
    device_id TEXT NOT NULL,
    serial TEXT NOT NULL,
    push_token TEXT NOT NULL,
    created_at INTEGER NOT NULL,
    PRIMARY KEY (device_id, serial)
  );
`);

const now = () => Math.floor(Date.now() / 1000);
const CODE_CHARS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
function randomCode(len) {
  let s = '';
  const b = crypto.randomBytes(len);
  for (let i = 0; i < len; i++) s += CODE_CHARS[b[i] % CODE_CHARS.length];
  return s;
}
const cleanCode = (c) => String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, '');

/* ---------- businesses ---------- */
const DEFAULTS = {
  language: 'nl',
  stampsForReward: 10,
  rewardText: 'Gratis koffie',
  stampButtons: [1, 2, 3],
  colors: { background: '#501819', foreground: '#F3E8D8', label: '#E2CBB6' },
  location: null,          // { latitude, longitude, text }
  contactEmail: '',
};
function parseBiz(row) {
  if (!row) return null;
  const s = { ...DEFAULTS, ...JSON.parse(row.settings || '{}') };
  s.colors = { ...DEFAULTS.colors, ...(s.colors || {}) };
  return { ...row, settings: s };
}
const qb = {
  bySlug: db.prepare('SELECT * FROM businesses WHERE slug = ?'),
  byId: db.prepare('SELECT * FROM businesses WHERE id = ?'),
  byOwnerCode: db.prepare('SELECT * FROM businesses WHERE owner_code = ?'),
  all: db.prepare('SELECT * FROM businesses ORDER BY name COLLATE NOCASE'),
};
function hashPin(pin) {
  const salt = crypto.randomBytes(16).toString('hex');
  return salt + ':' + crypto.scryptSync(String(pin), salt, 32).toString('hex');
}
function checkPin(biz, pin) {
  if (!biz || !biz.pin_hash || !pin) return false;
  const [salt, h] = biz.pin_hash.split(':');
  const got = crypto.scryptSync(String(pin), salt, 32);
  const want = Buffer.from(h, 'hex');
  return got.length === want.length && crypto.timingSafeEqual(got, want);
}
function createBusiness({ slug, name, settings, pin }) {
  const t = now();
  const code = randomCode(8);
  db.prepare('INSERT INTO businesses (slug, name, settings, pin_hash, owner_code, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)')
    .run(slug, name, JSON.stringify(settings || {}), pin ? hashPin(pin) : null, code, t, t);
  return parseBiz(qb.bySlug.get(slug));
}
function updateBusiness(id, { name, settings, pin, active }) {
  const b = qb.byId.get(id);
  if (!b) return null;
  db.prepare('UPDATE businesses SET name = ?, settings = ?, pin_hash = ?, active = ?, updated_at = ? WHERE id = ?')
    .run(name ?? b.name, settings ? JSON.stringify(settings) : b.settings, pin ? hashPin(pin) : b.pin_hash, active == null ? b.active : (active ? 1 : 0), now(), id);
  return parseBiz(qb.byId.get(id));
}
function newOwnerCode(id) { db.prepare('UPDATE businesses SET owner_code = ? WHERE id = ?').run(randomCode(8), id); return parseBiz(qb.byId.get(id)); }

/* ---------- images ---------- */
const qi = {
  get: db.prepare('SELECT data FROM images WHERE business_id = ? AND name = ?'),
  put: db.prepare('INSERT OR REPLACE INTO images (business_id, name, data) VALUES (?, ?, ?)'),
  clear: db.prepare("DELETE FROM images WHERE business_id = ? AND name <> 'source.png'"),
  names: db.prepare('SELECT name FROM images WHERE business_id = ?'),
};
function getImage(bizId, name) { const r = qi.get.get(bizId, name); return r ? Buffer.from(r.data) : null; }
function replaceImages(bizId, files) {
  db.exec('BEGIN');
  try {
    qi.clear.run(bizId);
    for (const [name, buf] of Object.entries(files)) qi.put.run(bizId, name, buf);
    db.exec('COMMIT');
  } catch (e) { db.exec('ROLLBACK'); throw e; }
}
const imageNames = (bizId) => qi.names.all(bizId).map((r) => r.name);

/* ---------- cards ---------- */
const q = {
  getCard: db.prepare('SELECT * FROM cards WHERE id = ?'),
  getByCode: db.prepare('SELECT * FROM cards WHERE business_id = ? AND short_code = ?'),
  insertCard: db.prepare('INSERT INTO cards (id, business_id, short_code, name, platform, stamps, auth_token, created_at, updated_at) VALUES (?, ?, ?, ?, ?, 0, ?, ?, ?)'),
  setStamps: db.prepare('UPDATE cards SET stamps = ?, rewards_redeemed = ?, updated_at = ? WHERE id = ?'),
  insertEvent: db.prepare('INSERT INTO events (business_id, card_id, type, amount, at) VALUES (?, ?, ?, ?, ?)'),
  lastEvent: db.prepare("SELECT * FROM events WHERE card_id = ? AND type IN ('stamp','redeem') AND undone = 0 ORDER BY id DESC LIMIT 1"),
  markUndone: db.prepare('UPDATE events SET undone = 1 WHERE id = ?'),
  recent: db.prepare('SELECT * FROM events WHERE card_id = ? ORDER BY id DESC LIMIT 8'),
  touchAll: db.prepare('UPDATE cards SET updated_at = ? WHERE business_id = ?'),
  cardsOf: db.prepare('SELECT * FROM cards WHERE business_id = ?'),
};

function createCard(bizId, { name, platform }) {
  for (let attempt = 0; attempt < 6; attempt++) {
    const id = crypto.randomBytes(12).toString('base64url');
    try {
      const t = now();
      q.insertCard.run(id, bizId, randomCode(6), name || null, platform || null, crypto.randomBytes(24).toString('hex'), t, t);
      q.insertEvent.run(bizId, id, 'create', 0, t);
      return q.getCard.get(id);
    } catch (e) {
      if (!String(e.message).includes('UNIQUE')) throw e;
    }
  }
  throw new Error('Could not create a unique card code');
}
function addStamps(id, n) {
  const c = q.getCard.get(id);
  if (!c) return null;
  const t = now();
  q.setStamps.run(c.stamps + n, c.rewards_redeemed, t, id);
  q.insertEvent.run(c.business_id, id, 'stamp', n, t);
  return q.getCard.get(id);
}
function redeem(id, needed) {
  const c = q.getCard.get(id);
  if (!c || c.stamps < needed) return null;
  const t = now();
  q.setStamps.run(c.stamps - needed, c.rewards_redeemed + 1, t, id);
  q.insertEvent.run(c.business_id, id, 'redeem', needed, t);
  return q.getCard.get(id);
}
function undoLast(id) {
  const c = q.getCard.get(id);
  const e = c && q.lastEvent.get(id);
  if (!e || now() - e.at > 600) return null;
  const t = now();
  if (e.type === 'stamp') q.setStamps.run(Math.max(0, c.stamps - e.amount), c.rewards_redeemed, t, id);
  else q.setStamps.run(c.stamps + e.amount, Math.max(0, c.rewards_redeemed - 1), t, id);
  q.markUndone.run(e.id);
  q.insertEvent.run(c.business_id, id, 'undo', e.amount, t);
  return q.getCard.get(id);
}

function stats(bizId, needed) {
  const t = now();
  const day = t - 86400, week = t - 7 * 86400, month = t - 30 * 86400;
  const one = (sql, ...a) => db.prepare(sql).get(bizId, ...a).n;
  return {
    cards: one('SELECT COUNT(*) n FROM cards WHERE business_id = ?'),
    cardsWeek: one('SELECT COUNT(*) n FROM cards WHERE business_id = ? AND created_at >= ?', week),
    active30: one("SELECT COUNT(DISTINCT card_id) n FROM events WHERE business_id = ? AND type = 'stamp' AND undone = 0 AND at >= ?", month),
    stampsToday: one("SELECT COALESCE(SUM(amount),0) n FROM events WHERE business_id = ? AND type = 'stamp' AND undone = 0 AND at >= ?", day),
    stampsWeek: one("SELECT COALESCE(SUM(amount),0) n FROM events WHERE business_id = ? AND type = 'stamp' AND undone = 0 AND at >= ?", week),
    stampsMonth: one("SELECT COALESCE(SUM(amount),0) n FROM events WHERE business_id = ? AND type = 'stamp' AND undone = 0 AND at >= ?", month),
    redeemedWeek: one("SELECT COUNT(*) n FROM events WHERE business_id = ? AND type = 'redeem' AND undone = 0 AND at >= ?", week),
    redeemedTotal: one('SELECT COALESCE(SUM(rewards_redeemed),0) n FROM cards WHERE business_id = ?'),
    ready: one('SELECT COUNT(*) n FROM cards WHERE business_id = ? AND stamps >= ?', needed),
    close: one('SELECT COUNT(*) n FROM cards WHERE business_id = ? AND stamps >= ? AND stamps < ?', Math.max(0, needed - 2), needed),
    apple: one("SELECT COUNT(*) n FROM cards WHERE business_id = ? AND platform = 'apple'"),
    google: one("SELECT COUNT(*) n FROM cards WHERE business_id = ? AND platform = 'google'"),
    lastStamp: db.prepare("SELECT MAX(at) n FROM events WHERE business_id = ? AND type = 'stamp' AND undone = 0").get(bizId).n,
  };
}
// Stamps per day for the last 14 days (Amsterdam time is close enough to UTC+1 for a chart).
function daily(bizId, days = 14) {
  const rows = db.prepare("SELECT (at + 3600) / 86400 d, SUM(amount) n FROM events WHERE business_id = ? AND type = 'stamp' AND undone = 0 AND at >= ? GROUP BY d")
    .all(bizId, now() - days * 86400);
  const map = new Map(rows.map((r) => [r.d, r.n]));
  const today = Math.floor((now() + 3600) / 86400);
  const out = [];
  for (let d = today - days + 1; d <= today; d++) out.push({ day: d * 86400, n: map.get(d) || 0 });
  return out;
}
function recentActivity(bizId, limit = 15) {
  return db.prepare("SELECT e.*, c.short_code, c.name FROM events e JOIN cards c ON c.id = e.card_id WHERE e.business_id = ? AND e.type <> 'create' ORDER BY e.id DESC LIMIT ?").all(bizId, limit);
}
function allCards(bizId) { return db.prepare('SELECT short_code, name, platform, stamps, rewards_redeemed, created_at, updated_at FROM cards WHERE business_id = ? ORDER BY created_at').all(bizId); }

/* ---------- Apple device registrations ---------- */
const reg = {
  add: db.prepare('INSERT OR REPLACE INTO apple_regs (device_id, serial, push_token, created_at) VALUES (?, ?, ?, ?)'),
  exists: db.prepare('SELECT 1 FROM apple_regs WHERE device_id = ? AND serial = ?'),
  remove: db.prepare('DELETE FROM apple_regs WHERE device_id = ? AND serial = ?'),
  removeToken: db.prepare('DELETE FROM apple_regs WHERE push_token = ?'),
  tokensFor: db.prepare('SELECT DISTINCT push_token FROM apple_regs WHERE serial = ?'),
  tokensForBiz: db.prepare('SELECT DISTINCT r.push_token FROM apple_regs r JOIN cards c ON c.id = r.serial WHERE c.business_id = ?'),
  serialsFor: db.prepare('SELECT r.serial, c.updated_at FROM apple_regs r JOIN cards c ON c.id = r.serial WHERE r.device_id = ? AND c.updated_at > ?'),
};

/* ---------- backups ---------- */
function backup() {
  const name = `stempl-${new Date().toISOString().slice(0, 10)}.db`;
  const file = path.join(BACKUPS, name);
  try { fs.unlinkSync(file); } catch {}
  db.exec(`VACUUM INTO '${file.replace(/'/g, "''")}'`);
  const all = fs.readdirSync(BACKUPS).filter((f) => /^stempl-\d{4}-\d\d-\d\d\.db$/.test(f)).sort();
  for (const old of all.slice(0, Math.max(0, all.length - 14))) fs.unlinkSync(path.join(BACKUPS, old));
  return name;
}
function listBackups() {
  return fs.readdirSync(BACKUPS).filter((f) => /^stempl-\d{4}-\d\d-\d\d\.db$/.test(f)).sort().reverse()
    .map((f) => ({ name: f, size: fs.statSync(path.join(BACKUPS, f)).size }));
}
const backupPath = (name) => (/^stempl-\d{4}-\d\d-\d\d\.db$/.test(name) ? path.join(BACKUPS, name) : null);

// Import cards from the old single-shop stamp card (same card ids and tokens, so phones keep working).
function importCards(bizId, data) {
  const insCard = db.prepare('INSERT OR IGNORE INTO cards (id, business_id, short_code, name, platform, stamps, rewards_redeemed, auth_token, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)');
  const insEv = db.prepare('INSERT INTO events (business_id, card_id, type, amount, undone, at) VALUES (?, ?, ?, ?, ?, ?)');
  const insReg = db.prepare('INSERT OR IGNORE INTO apple_regs (device_id, serial, push_token, created_at) VALUES (?, ?, ?, ?)');
  const taken = new Set(db.prepare('SELECT short_code FROM cards WHERE business_id = ?').all(bizId).map((r) => r.short_code));
  let cards = 0, skipped = 0, events = 0, regs = 0;
  db.exec('BEGIN');
  try {
    const added = new Set();
    for (const c of data.cards || []) {
      if (q.getCard.get(c.id)) { skipped++; continue; }
      let code = c.short_code;
      while (taken.has(code)) code = randomCode(6);
      taken.add(code);
      insCard.run(c.id, bizId, code, c.name || null, c.platform || null, c.stamps | 0, c.rewards_redeemed | 0, c.auth_token, c.created_at | 0, now());
      added.add(c.id); cards++;
    }
    for (const e of data.events || []) if (added.has(e.card_id)) { insEv.run(bizId, e.card_id, e.type, e.amount | 0, e.undone | 0, e.at | 0); events++; }
    for (const r of data.apple_regs || []) if (added.has(r.serial)) { insReg.run(r.device_id, r.serial, r.push_token, r.created_at | 0); regs++; }
    db.exec('COMMIT');
  } catch (e) { db.exec('ROLLBACK'); throw e; }
  return { cards, skipped, events, regs };
}

// Website visits, counted without cookies: a visitor is a daily-salted hash of IP + browser, so it can't be traced back.
function addVisit(day, path, source, visitor) {
  db.prepare('INSERT INTO visits (day, path, source, visitor, at) VALUES (?, ?, ?, ?, ?)').run(day, path, source, visitor, now());
}
function visitStats(days = 14) {
  const since = new Date(Date.now() - (days - 1) * 86400e3).toISOString().slice(0, 10);
  const since30 = new Date(Date.now() - 29 * 86400e3).toISOString().slice(0, 10);
  return {
    perDay: db.prepare('SELECT day, COUNT(DISTINCT visitor) AS visitors, COUNT(*) AS views FROM visits WHERE day >= ? GROUP BY day ORDER BY day DESC').all(since),
    pages: db.prepare('SELECT path, COUNT(DISTINCT visitor || day) AS visitors FROM visits WHERE day >= ? GROUP BY path ORDER BY visitors DESC LIMIT 10').all(since30),
    sources: db.prepare('SELECT source, COUNT(DISTINCT visitor || day) AS visitors FROM visits WHERE day >= ? GROUP BY source ORDER BY visitors DESC LIMIT 10').all(since30),
    total30: (db.prepare('SELECT COUNT(DISTINCT visitor || day) AS n FROM visits WHERE day >= ?').get(since30) || {}).n || 0,
  };
}

module.exports = {
  addVisit, visitStats,
  addLead: (l) => db.prepare('INSERT INTO leads (name, business, contact, message, at) VALUES (?, ?, ?, ?, ?)').run(l.name, l.business, l.contact, l.message, now()),
  allLeads: () => db.prepare('SELECT * FROM leads ORDER BY id DESC LIMIT 100').all(),
  importCards,
  db, now, cleanCode, randomCode,
  // businesses
  getBusiness: (slug) => parseBiz(qb.bySlug.get(String(slug || '').toLowerCase())),
  getBusinessById: (id) => parseBiz(qb.byId.get(id)),
  getBusinessByOwnerCode: (code) => parseBiz(qb.byOwnerCode.get(cleanCode(code))),
  allBusinesses: () => qb.all.all().map(parseBiz),
  createBusiness, updateBusiness, newOwnerCode, checkPin,
  // images
  getImage, replaceImages, imageNames,
  // cards
  getCard: (id) => q.getCard.get(id),
  getByCode: (bizId, code) => q.getByCode.get(bizId, cleanCode(code)),
  recentEvents: (id) => q.recent.all(id),
  touchAllCards: (bizId) => q.touchAll.run(now(), bizId),
  cardsOf: (bizId) => q.cardsOf.all(bizId),
  createCard, addStamps, redeem, undoLast, stats, daily, recentActivity, allCards,
  // apple
  registerDevice: (device, serial, token) => { const isNew = !reg.exists.get(device, serial); reg.add.run(device, serial, token, now()); return isNew; },
  unregisterDevice: (device, serial) => reg.remove.run(device, serial),
  removePushToken: (token) => reg.removeToken.run(token),
  pushTokensFor: (serial) => reg.tokensFor.all(serial).map((r) => r.push_token),
  pushTokensForBusiness: (bizId) => reg.tokensForBiz.all(bizId).map((r) => r.push_token),
  serialsUpdatedSince: (device, since) => reg.serialsFor.all(device, since),
  // backups
  backup, listBackups, backupPath,
};
