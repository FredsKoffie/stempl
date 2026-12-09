// Spaarstempel: digital stamp cards for many businesses in one small web server, no external packages.
const http = require('node:http');
const fs = require('node:fs');
const crypto = require('node:crypto');
const db = require('./db');
const apple = require('./apple');
const google = require('./google');
const pages = require('./pages');

const PORT = +process.env.PORT || 3000;
const PUBLIC_URL = (process.env.PUBLIC_URL || process.env.RENDER_EXTERNAL_URL || `http://localhost:${PORT}`).replace(/\/+$/, '');
const ADMIN_PASSWORD = (process.env.ADMIN_PASSWORD || '').trim();
const SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const SECURE = PUBLIC_URL.startsWith('https://');
const DAY = 86400e3;
const OG_PNG = require('node:fs').readFileSync(require('node:path').join(__dirname, 'og.png'));
const APP_ICON_PNG = require('node:fs').readFileSync(require('node:path').join(__dirname, 'app-icon.png'));

/* ---------- helpers ---------- */
function send(res, status, body, headers = {}) {
  res.writeHead(status, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', 'referrer-policy': 'same-origin', ...headers });
  res.end(body);
}
const redirect = (res, to, headers = {}) => send(res, 303, '', { location: to, ...headers });
const json = (res, status, obj) => send(res, status, JSON.stringify(obj), { 'content-type': 'application/json' });
const notFound = (res, msg = 'Deze pagina bestaat niet.') => send(res, 404, pages.errorPage(msg));

function readBody(req, limit = 64 * 1024) {
  return new Promise((resolve, reject) => {
    let size = 0; const chunks = [];
    req.on('data', (c) => { size += c.length; if (size > limit) { reject(Object.assign(new Error('too large'), { tooLarge: true })); req.destroy(); } else chunks.push(c); });
    req.on('end', () => resolve(Buffer.concat(chunks).toString()));
    req.on('error', reject);
  });
}
async function form(req) { return Object.fromEntries(new URLSearchParams(await readBody(req))); }

function cookies(req) {
  const out = {};
  for (const part of (req.headers.cookie || '').split(';')) { const i = part.indexOf('='); if (i > 0) out[part.slice(0, i).trim()] = decodeURIComponent(part.slice(i + 1).trim()); }
  return out;
}
const cookie = (name, value, maxAgeSec) => `${name}=${encodeURIComponent(value)}; Path=/; Max-Age=${maxAgeSec}; HttpOnly; SameSite=Lax${SECURE ? '; Secure' : ''}`;
const clear = (name) => cookie(name, '', 0);

/* ---------- sessions (signed cookies) ---------- */
// The "key" is part of the signature: changing a PIN, owner code or admin password logs those sessions out.
const hmac = (v) => crypto.createHmac('sha256', SECRET).update(v).digest('base64url');
function makeToken(kind, id, key, days = 30) {
  const exp = String(Date.now() + days * DAY);
  return `${id}.${exp}.${hmac(`${kind}|${id}|${exp}|${key}`)}`;
}
function checkToken(token, kind, key) {
  const [id, exp, sig] = String(token || '').split('.');
  if (!id || !exp || !sig || +exp < Date.now() || !key) return null;
  const good = hmac(`${kind}|${id}|${exp}|${key}`);
  return sig.length === good.length && crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(good)) ? id : null;
}
const BOT_RE = /bot|crawl|spider|slurp|preview|facebookexternalhit|whatsapp|telegram|curl|wget|python|node-fetch|headless|lighthouse|render|monitor|uptime|scan/i;
const VISIT_SALT = require('node:crypto').randomBytes(16).toString('hex');
// Called by a small script on the sales page (POST /tel) once a real browser has shown the page
// for two seconds or the visitor scrolled or tapped. Link scanners and bots never run it.
function countVisit(req, p, params, ref) {
  try {
    const ua = String(req.headers['user-agent'] || '');
    if (!ua || BOT_RE.test(ua) || isAdmin(req)) return;
    const day = new Date().toISOString().slice(0, 10);
    const visitor = require('node:crypto').createHash('sha256').update(`${VISIT_SALT}|${day}|${ipOf(req)}|${ua}`).digest('hex').slice(0, 16);
    let source = 'Direct of e-mail';
    const tag = params.get('bron') || params.get('utm_source');
    ref = String(ref || '');
    if (tag) source = 'Link: ' + tag.slice(0, 30);
    else if (ref) {
      let host = '';
      try { host = new URL(ref).hostname.replace(/^www\./, ''); } catch (e) {}
      if (/spaarstempel\.nl|onrender\.com/.test(host)) return; // clicks within the site are not new visits
      if (/google\./.test(host)) source = 'Google';
      else if (/bing\.|duckduckgo|ecosia|yahoo/.test(host)) source = 'Andere zoekmachine';
      else if (/mail\.|outlook|live\.com/.test(host)) source = 'E-mail';
      else if (host) source = host;
    }
    db.addVisit(day, p, source, visitor);
  } catch (e) { console.warn('visit', e.message); }
}
const isAdmin = (req) => !!ADMIN_PASSWORD && checkToken(cookies(req).ad, 'admin', ADMIN_PASSWORD) === 'admin';
const isStaff = (req, biz) => isAdmin(req) || checkToken(cookies(req)[`st${biz.id}`], 'staff', biz.pin_hash) === String(biz.id);
function ownerBiz(req) {
  const t = cookies(req).ow; if (!t) return null;
  const biz = db.getBusinessById(+String(t).split('.')[0]);
  return biz && checkToken(t, 'owner', biz.owner_code) === String(biz.id) ? biz : null;
}

// Brute-force protection: 8 tries per 15 minutes per IP and screen.
const tries = new Map();
const ipOf = (req) => String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').split(',')[0].trim();
function tooMany(key) { const t = Date.now(), list = (tries.get(key) || []).filter((x) => t - x < 15 * 60e3); tries.set(key, list); return list.length >= 8; }
const failed = (key) => tries.get(key).push(Date.now());
const safeNext = (n, fallback) => (/^\/[\w\-/]*$/.test(n || '') ? n : fallback);

/* ---------- wallet sync ---------- */
function syncCard(biz, card) {
  apple.pushUpdate(db.pushTokensFor(card.id), (tok) => db.removePushToken(tok)).catch((e) => console.warn('push', e.message));
  google.updateCard(biz, card, PUBLIC_URL);
}
// After a business changes its design or texts: refresh every card of that business.
async function syncBusiness(biz) {
  db.touchAllCards(biz.id);
  apple.pushUpdate(db.pushTokensForBusiness(biz.id), (tok) => db.removePushToken(tok)).catch((e) => console.warn('push', e.message));
  if (!google.enabled()) return;
  await google.ensureClass(biz, PUBLIC_URL);
  for (const card of db.cardsOf(biz.id).filter((c) => c.platform === 'google')) await google.updateCard(biz, card, PUBLIC_URL);
}

function sendPkpass(res, biz, card) {
  const buf = apple.buildPkpass(biz, card, PUBLIC_URL);
  res.writeHead(200, { 'content-type': 'application/vnd.apple.pkpass', 'content-disposition': `attachment; filename="${biz.slug}.pkpass"`, 'last-modified': new Date(card.updated_at * 1000).toUTCString(), 'cache-control': 'no-store' });
  res.end(buf);
}

/* ---------- Apple Wallet web service (called by iPhones) ---------- */
async function appleService(req, res, parts) {
  const auth = (req.headers.authorization || '').replace(/^ApplePass\s+/i, '');
  const authed = (card) => card && auth && auth.length === card.auth_token.length && crypto.timingSafeEqual(Buffer.from(auth), Buffer.from(card.auth_token));
  const [kind] = parts;
  if (kind === 'log' && req.method === 'POST') { try { console.log('Apple Wallet log:', (await readBody(req)).slice(0, 2000)); } catch {} return send(res, 200, ''); }
  if (kind === 'devices' && parts[2] === 'registrations') {
    const device = parts[1], typeId = parts[3], serial = parts[4];
    if (typeId !== apple.passTypeId()) return send(res, 404, '');
    if (serial) {
      const card = db.getCard(serial);
      if (!authed(card)) return send(res, 401, '');
      if (req.method === 'POST') {
        let body = {}; try { body = JSON.parse(await readBody(req) || '{}'); } catch {}
        if (!body.pushToken) return send(res, 400, '');
        return send(res, db.registerDevice(device, serial, body.pushToken) ? 201 : 200, '');
      }
      if (req.method === 'DELETE') { db.unregisterDevice(device, serial); return send(res, 200, ''); }
    } else if (req.method === 'GET') {
      const since = +(new URL(req.url, PUBLIC_URL).searchParams.get('passesUpdatedSince') || 0) || 0;
      const rows = db.serialsUpdatedSince(device, since);
      if (!rows.length) return send(res, 204, '');
      return json(res, 200, { serialNumbers: rows.map((r) => r.serial), lastUpdated: String(Math.max(...rows.map((r) => r.updated_at))) });
    }
  }
  if (kind === 'passes' && req.method === 'GET') {
    const card = parts[1] === apple.passTypeId() && db.getCard(parts[2]);
    if (!authed(card)) return send(res, 401, '');
    const ims = Date.parse(req.headers['if-modified-since'] || '');
    if (ims && Math.floor(ims / 1000) >= card.updated_at) return send(res, 304, '');
    return sendPkpass(res, db.getBusinessById(card.business_id), card);
  }
  return send(res, 404, '');
}

/* ---------- admin: saving a business ---------- */
const HEX = /^#[0-9a-fA-F]{6}$/;
function decodePng(dataUrl) {
  const m = /^data:image\/png;base64,([A-Za-z0-9+/=]+)$/.exec(String(dataUrl || ''));
  if (!m) return null;
  const buf = Buffer.from(m[1], 'base64');
  return buf.length > 8 && buf.length < 3 * 1024 * 1024 && buf.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])) ? buf : null;
}
function requiredImages(n) {
  const out = ['app-icon.png', 'google-logo.png'];
  for (const sfx of ['', '@2x', '@3x']) { out.push(`icon${sfx}.png`, `logo${sfx}.png`); for (let k = 0; k <= n; k++) out.push(`strip-${k}${sfx}.png`); }
  for (let k = 0; k <= n; k++) out.push(`hero-${k}.png`);
  return out;
}
async function saveBusiness(req, res) {
  let d;
  try { d = JSON.parse(await readBody(req, 30 * 1024 * 1024)); } catch (e) { return json(res, 400, { error: e.tooLarge ? 'Te veel data. Gebruik een kleiner logo.' : 'Ongeldige gegevens.' }); }
  const existing = d.id ? db.getBusinessById(+d.id) : null;
  if (d.id && !existing) return json(res, 404, { error: 'Deze zaak bestaat niet meer.' });
  const name = String(d.name || '').trim().slice(0, 40);
  const slug = existing ? existing.slug : String(d.slug || '').trim().toLowerCase();
  const n = parseInt(d.stampsForReward, 10);
  const err = (m) => json(res, 400, { error: m });
  if (!name) return err('Vul de naam van de zaak in.');
  if (!/^[a-z0-9-]{2,40}$/.test(slug) || ['admin', 'eigenaar'].includes(slug)) return err('De korte naam mag alleen kleine letters, cijfers en - bevatten (2 tot 40 tekens).');
  if (!existing && db.getBusiness(slug)) return err('Die korte naam is al in gebruik. Kies een andere.');
  if (!(n >= 3 && n <= 12)) return err('Het aantal stempels moet tussen 3 en 12 liggen.');
  if (![d.background, d.foreground, d.label].every((c) => HEX.test(c || ''))) return err('Kies drie geldige kleuren.');
  const pin = String(d.pin || '').trim();
  if (pin && !/^\d{4,8}$/.test(pin)) return err('De pincode moet uit 4 tot 8 cijfers bestaan.');
  if (!existing && !pin) return err('Kies een pincode voor het barista-scherm.');
  let location = null;
  if (String(d.latitude || '').trim() || String(d.longitude || '').trim()) {
    const lat = parseFloat(String(d.latitude).replace(',', '.')), lng = parseFloat(String(d.longitude).replace(',', '.'));
    if (!(Math.abs(lat) <= 90 && Math.abs(lng) <= 180)) return err('De coördinaten kloppen niet. Voorbeeld: 52.3667 en 4.8694.');
    location = { latitude: lat, longitude: lng, text: String(d.locationText || '').trim().slice(0, 80) };
  }
  const images = {};
  for (const want of requiredImages(n)) {
    const buf = decodePng(d.images && d.images[want]);
    if (!buf) return err(`Afbeelding ${want} ontbreekt. Kies het logo opnieuw en probeer het nog eens.`);
    images[want] = buf;
  }
  if (d.images && d.images['source.png']) { const b = decodePng(d.images['source.png']); if (b) images['source.png'] = b; }
  if (!existing && !images['source.png']) return err('Kies een logo.');

  const settings = {
    ...(existing ? existing.settings : {}),   // keeps hidden settings such as googleClassSuffix
    language: d.language === 'en' ? 'en' : 'nl',
    stampsForReward: n,
    rewardText: String(d.rewardText || '').trim().slice(0, 40) || 'Gratis koffie',
    stampButtons: [1, 2, 3],
    colors: { background: d.background, foreground: d.foreground, label: d.label },
    location,
    contactEmail: String(d.contactEmail || '').trim().slice(0, 100),
  };
  let biz;
  if (existing) biz = db.updateBusiness(existing.id, { name, settings, pin: pin || null, active: d.active !== false && d.active !== 'false' });
  else biz = db.createBusiness({ slug, name, settings, pin });
  db.replaceImages(biz.id, images);
  biz = db.getBusinessById(biz.id);
  console.log(`${existing ? 'Zaak bijgewerkt' : 'Nieuwe zaak'}: ${biz.name} (${biz.slug})`);
  syncBusiness(biz).catch((e) => console.warn('sync', e.message));
  return json(res, 200, { ok: true, redirect: `/admin?ok=${encodeURIComponent(existing ? `${biz.name} is opgeslagen. Alle kaarten worden bijgewerkt.` : `${biz.name} is aangemaakt. Eigenaarscode: ${biz.owner_code}`)}` });
}

/* ---------- routes ---------- */
async function handle(req, res) {
  const url = new URL(req.url, 'http://x');
  const p = url.pathname.replace(/\/+$/, '') || '/';
  const parts = p.split('/').filter(Boolean).map(decodeURIComponent);
  const ua = req.headers['user-agent'] || '';
  const status = () => ({ apple: apple.status(), google: google.status() });

  if (p === '/health') return send(res, 200, 'ok', { 'content-type': 'text/plain' });
  if (p === '/favicon.svg' || p === '/logo.svg' || p === '/logo-wit.svg') {
    const brand = require('./brand');
    return send(res, 200, { '/favicon.svg': brand.icon, '/logo.svg': brand.logo, '/logo-wit.svg': brand.white }[p], { 'content-type': 'image/svg+xml', 'cache-control': 'public, max-age=86400' });
  }
  if (p === '/og.png') return send(res, 200, OG_PNG, { 'content-type': 'image/png', 'cache-control': 'public, max-age=86400' });
  if (p === '/robots.txt') return send(res, 200, `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /eigenaar\nDisallow: /s/\nDisallow: /b/\nDisallow: /apple/\n\nSitemap: ${PUBLIC_URL}/sitemap.xml\n`, { 'content-type': 'text/plain; charset=utf-8' });
  if (p === '/llms.txt') return send(res, 200, require('./guides').llmsTxt(PUBLIC_URL), { 'content-type': 'text/plain; charset=utf-8' });
  if (p === '/sitemap.xml') {
    const slugs = ['', ...Object.keys(require('./sales').NICHES)];
    const urls = [...slugs, ...slugs.map((x) => (x ? 'en/' + x : 'en')), ...require('./guides').GUIDES.map((g) => g.slug)].map((x) => `<url><loc>${PUBLIC_URL}/${x}</loc><changefreq>monthly</changefreq><priority>${x === '' ? '1.0' : x === 'en' ? '0.9' : '0.8'}</priority></url>`).join('');
    return send(res, 200, `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`, { 'content-type': 'application/xml; charset=utf-8' });
  }
  // Sales pages: / and /<niche> in Dutch, /en and /en/<niche> in English.
  const salesLang = parts[0] === 'en' ? 'en' : 'nl';
  const salesSlug = salesLang === 'en' ? parts.slice(1).join('/') : p.slice(1);
  const isSales = parts.length <= (salesLang === 'en' ? 2 : 1) && (salesSlug === '' || require('./sales').NICHES[salesSlug]);
  if (req.method === 'GET' && parts.length === 1) {
    const html = require('./guides').guidePage(parts[0], { publicUrl: PUBLIC_URL, verify: process.env.GOOGLE_SITE_VERIFICATION, demoSlug: (db.getBusiness('demo') || db.getBusiness('freds-koffie') || {}).slug });
    if (html) return send(res, 200, html);
  }
  if (p === '/tel' && req.method === 'POST') {
    let d = {}; try { d = JSON.parse(await readBody(req, 4096) || '{}'); } catch {}
    const tp = String(d.p || '').replace(/\/+$/, '') || '/';
    const tparts = tp.split('/').filter(Boolean);
    const tl = tparts[0] === 'en' ? 'en' : 'nl', ts = tl === 'en' ? tparts.slice(1).join('/') : tp.slice(1);
    const ok = (tparts.length <= (tl === 'en' ? 2 : 1) && (ts === '' || require('./sales').NICHES[ts])) || (tparts.length === 1 && require('./guides').GUIDES.some((g) => g.slug === tparts[0]));
    if (ok) countVisit(req, tp, new URLSearchParams(String(d.q || '').slice(0, 300)), String(d.r || '').slice(0, 500));
    return send(res, 204, '');
  }
  if (isSales && (salesSlug || salesLang === 'en')) return send(res, 200, pages.salesPage({ niche: salesSlug || undefined, lang: salesLang, sent: url.searchParams.has('bedankt'), verify: process.env.GOOGLE_SITE_VERIFICATION, demo: db.getBusiness('demo') || db.getBusiness('freds-koffie'), publicUrl: PUBLIC_URL }));
  if (p === '/app-icon.png' || p === '/favicon.ico') return send(res, 200, APP_ICON_PNG, { 'content-type': 'image/png', 'cache-control': 'public, max-age=86400' });
  if (p === '/') return send(res, 200, pages.salesPage({ sent: url.searchParams.has('bedankt'), verify: process.env.GOOGLE_SITE_VERIFICATION, demo: db.getBusiness('demo') || db.getBusiness('freds-koffie'), publicUrl: PUBLIC_URL }));
  if (p === '/aanvraag' && req.method === 'POST') {
    const key = 'lead|' + ipOf(req);
    if (tooMany(key)) return redirect(res, '/?bedankt=1#contact');
    const f = await form(req);
    const done = f.lang === 'en' ? '/en?bedankt=1#contact' : '/?bedankt=1#contact';
    if (f.website) return redirect(res, done);   // hidden field: only bots fill it in
    const clip = (v, n) => String(v || '').trim().slice(0, n);
    const lead = { name: clip(f.name, 80), business: clip(f.business, 120), contact: clip(f.contact, 120), message: clip(f.message, 1000) };
    if (f.lang === 'en') lead.message = ('[EN] ' + lead.message).trim();
    if (lead.contact) { db.addLead(lead); failed(key); console.log('Nieuwe aanvraag:', lead.business || lead.name); }
    return redirect(res, done);
  }
  if (parts[0] === 'apple' && parts[1] === 'v1') return appleService(req, res, parts.slice(2));

  // Images of a business (logos, stamp rows)
  if (parts[0] === 'img' && parts.length === 3) {
    const biz = db.getBusiness(parts[1]);
    const buf = biz && /^[\w@.-]+\.png$/.test(parts[2]) && db.getImage(biz.id, parts[2]);
    if (!buf) return send(res, 404, 'Not found', { 'content-type': 'text/plain' });
    return send(res, 200, buf, { 'content-type': 'image/png', 'cache-control': 'public, max-age=3600' });
  }

  /* ----- admin ----- */
  if (parts[0] === 'admin') {
    if (p === '/admin/login') {
      if (!ADMIN_PASSWORD) return send(res, 503, pages.adminLoginPage({ error: 'Er is nog geen ADMIN_PASSWORD ingesteld op de server.' }));
      if (req.method === 'POST') {
        const key = 'admin|' + ipOf(req);
        if (tooMany(key)) return send(res, 429, pages.adminLoginPage({ error: 'Te veel pogingen. Probeer het over 15 minuten opnieuw.' }));
        const f = await form(req);
        const a = crypto.createHash('sha256').update(String(f.password || '')).digest(), b = crypto.createHash('sha256').update(ADMIN_PASSWORD).digest();
        if (crypto.timingSafeEqual(a, b)) { tries.delete(key); return redirect(res, '/admin', { 'set-cookie': cookie('ad', makeToken('admin', 'admin', ADMIN_PASSWORD, 14), 14 * 86400) }); }
        failed(key);
        return send(res, 401, pages.adminLoginPage({ error: 'Onjuist wachtwoord.' }));
      }
      return send(res, 200, pages.adminLoginPage({}));
    }
    if (p === '/admin/logout') return redirect(res, '/admin/login', { 'set-cookie': clear('ad') });
    if (!isAdmin(req)) return redirect(res, '/admin/login');

    if (p === '/admin') {
      const rows = db.allBusinesses().map((biz) => ({ biz, stats: db.stats(biz.id, biz.settings.stampsForReward) }));
      return send(res, 200, pages.adminHome({ visits: db.visitStats(), leads: db.allLeads(), rows, backups: db.listBackups(), flash: url.searchParams.get('ok'), publicUrl: PUBLIC_URL, status: { ...status(), appleExpires: apple.certExpires() } }));
    }
    if (p === '/admin/nieuw') return send(res, 200, pages.adminBizForm(null));
    if (p === '/admin/opslaan' && req.method === 'POST') return saveBusiness(req, res);
    if (p === '/admin/backup' && req.method === 'POST') { const name = db.backup(); return redirect(res, `/admin?ok=${encodeURIComponent('Back-up gemaakt: ' + name)}`); }
    if (parts[1] === 'backup' && parts[2]) {
      const f = db.backupPath(parts[2]);
      if (!f || !fs.existsSync(f)) return notFound(res);
      res.writeHead(200, { 'content-type': 'application/octet-stream', 'content-disposition': `attachment; filename="${parts[2]}"`, 'cache-control': 'no-store' });
      return fs.createReadStream(f).pipe(res);
    }
    if (parts[1] === 'b' && parts[2]) {
      const biz = db.getBusiness(parts[2]);
      if (!biz) return notFound(res, 'Deze zaak bestaat niet.');
      if (parts.length === 3) return send(res, 200, pages.adminBizForm(biz, { googleStatus: google.enabled() ? google.classStatus(biz.slug) : 'Google Wallet staat uit' }));
      if (parts[3] === 'import' && req.method === 'GET') return send(res, 200, pages.adminImportPage(biz, {}));
      if (parts[3] === 'import' && req.method === 'POST') {
        let data;
        try { data = JSON.parse(await readBody(req, 20 * 1024 * 1024)); } catch { return json(res, 400, { error: 'Dit bestand kon niet worden gelezen.' }); }
        if (!data || data.format !== 'freds-stempelkaart-export' || !Array.isArray(data.cards)) return json(res, 400, { error: 'Dit is geen export van de oude stempelkaart.' });
        if (data.googleClass && !biz.settings.googleClassSuffix) db.updateBusiness(biz.id, { settings: { ...biz.settings, googleClassSuffix: String(data.googleClass).replace(/[^A-Za-z0-9_]/g, '') } });
        const r = db.importCards(biz.id, data);
        const fresh = db.getBusinessById(biz.id);
        console.log(`Import ${biz.slug}:`, r);
        syncBusiness(fresh).catch((e) => console.warn('sync', e.message));
        return json(res, 200, { ok: true, redirect: `/admin?ok=${encodeURIComponent(`Import ${fresh.name}: ${r.cards} kaarten, ${r.events} gebeurtenissen en ${r.regs} iPhone-koppelingen overgezet${r.skipped ? ` (${r.skipped} stonden er al)` : ''}. Alle kaarten worden nu bijgewerkt.`)}` });
      }
      if (parts[3] === 'nieuwe-code' && req.method === 'POST') { const b = db.newOwnerCode(biz.id); return redirect(res, `/admin?ok=${encodeURIComponent(`Nieuwe eigenaarscode voor ${b.name}: ${b.owner_code}`)}`); }
    }
    return notFound(res);
  }

  /* ----- owner dashboard ----- */
  if (parts[0] === 'eigenaar') {
    if (p === '/eigenaar' && req.method === 'POST') {
      const key = 'owner|' + ipOf(req);
      if (tooMany(key)) return send(res, 429, pages.ownerLoginPage({ error: 'Te veel pogingen. Probeer het over 15 minuten opnieuw.' }));
      const biz = db.getBusinessByOwnerCode((await form(req)).code);
      if (!biz) { failed(key); return send(res, 401, pages.ownerLoginPage({ error: 'Deze code klopt niet.' })); }
      tries.delete(key);
      return redirect(res, `/eigenaar/${biz.slug}`, { 'set-cookie': cookie('ow', makeToken('owner', biz.id, biz.owner_code), 30 * 86400) });
    }
    if (p === '/eigenaar') { const b = ownerBiz(req); return b ? redirect(res, `/eigenaar/${b.slug}`) : send(res, 200, pages.ownerLoginPage({})); }
    if (p === '/eigenaar/uitloggen') return redirect(res, '/eigenaar', { 'set-cookie': clear('ow') });
    const biz = db.getBusiness(parts[1]);
    const admin = isAdmin(req), mine = ownerBiz(req);
    if (!biz || !(admin || (mine && mine.id === biz.id))) return redirect(res, '/eigenaar');
    if (parts.length === 2) {
      return send(res, 200, pages.ownerDashboard(biz, { msg: url.searchParams.get('msg'), stats: db.stats(biz.id, biz.settings.stampsForReward), days: db.daily(biz.id), recent: db.recentActivity(biz.id), publicUrl: PUBLIC_URL, isAdmin: admin, status: status() }));
    }
    if (parts[2] === 'actie' && req.method === 'POST') {
      const f = await form(req);
      const text = String(f.text || '').trim().slice(0, 120);
      const last = biz.settings.news && biz.settings.news.at;
      const back = (m) => redirect(res, `/eigenaar/${biz.slug}?msg=${encodeURIComponent(m)}#actie`);
      if (!text) return back('Typ eerst een bericht.');
      if (last && Date.now() - last < 20 * 3600e3 && !admin) return back('Je kunt één actie per dag versturen. Probeer het morgen opnieuw.');
      const fresh = db.updateBusiness(biz.id, { settings: { ...biz.settings, news: { text, at: Date.now() } } });
      db.touchAllCards(fresh.id);
      apple.pushUpdate(db.pushTokensForBusiness(fresh.id), (tok) => db.removePushToken(tok)).catch((e) => console.warn('push', e.message));
      google.sendNews(fresh, text);
      console.log(`Actie ${fresh.slug}: ${text}`);
      return back('Verstuurd! Je klanten krijgen het bericht binnen een paar minuten op hun telefoon.');
    }
    if (parts[2] === 'bordje') return send(res, 200, pages.counterSign(biz, PUBLIC_URL));
    if (parts[2] === 'uitleg') return send(res, 200, pages.staffSheet(biz, PUBLIC_URL));
    if (parts[2] === 'export.csv') {
      const d = (t) => new Date(t * 1000).toISOString();
      const csv = ['code,naam,wallet,stempels,beloningen,aangemaakt,laatste_wijziging',
        ...db.allCards(biz.id).map((r) => [r.short_code, `"${String(r.name || '').replace(/"/g, '""')}"`, r.platform || '', r.stamps, r.rewards_redeemed, d(r.created_at), d(r.updated_at)].join(','))].join('\n');
      return send(res, 200, '﻿' + csv, { 'content-type': 'text/csv; charset=utf-8', 'content-disposition': `attachment; filename="${biz.slug}-kaarten.csv"` });
    }
    return notFound(res);
  }

  /* ----- a business: customers and staff ----- */
  if (parts[0] === 'b' && parts[1]) {
    const biz = db.getBusiness(parts[1]);
    if (!biz) return notFound(res, 'Deze stempelkaart bestaat niet.');
    const sub = parts.slice(2).join('/');
    const cardCookie = `c${biz.id}`;

    if (sub === '') return send(res, 200, pages.joinPage(biz, { apple: biz.active && apple.enabled(), google: biz.active && google.enabled(), ua, hasCard: !!db.getCard(cookies(req)[cardCookie] || '') }));
    if (sub === 'privacy') return send(res, 200, pages.privacyPage(biz));
    if (sub === 'join' && req.method === 'POST') {
      const f = await form(req);
      const platform = f.platform === 'google' ? 'google' : 'apple';
      if (!biz.active || (platform === 'apple' && !apple.enabled()) || (platform === 'google' && !google.enabled())) {
        return send(res, 503, pages.joinPage(biz, { apple: biz.active && apple.enabled(), google: biz.active && google.enabled(), ua, error: 'Not available right now.' }));
      }
      let card = db.getCard(cookies(req)[cardCookie] || '');
      if (!card || card.business_id !== biz.id) card = db.createCard(biz.id, { name: String(f.name || '').trim().slice(0, 20) || null, platform });
      const keep = cookie(cardCookie, card.id, 400 * 86400);
      if (platform === 'google') return redirect(res, google.saveUrl(biz, card, PUBLIC_URL), { 'set-cookie': keep });
      res.setHeader('set-cookie', keep);
      return sendPkpass(res, biz, card);
    }

    if (sub === 'staff/login') {
      if (!biz.pin_hash) return send(res, 503, pages.staffLoginPage(biz, { error: 'Er is nog geen pincode ingesteld.' }));
      const home = `/b/${biz.slug}/staff`;
      if (req.method === 'POST') {
        const key = `staff|${biz.id}|${ipOf(req)}`;
        if (tooMany(key)) return send(res, 429, pages.staffLoginPage(biz, { error: 'Te veel pogingen. Probeer het over 15 minuten opnieuw.' }));
        const f = await form(req);
        const next = safeNext(f.next, home);
        if (db.checkPin(biz, String(f.pin || '').trim())) { tries.delete(key); return redirect(res, next, { 'set-cookie': cookie(`st${biz.id}`, makeToken('staff', biz.id, biz.pin_hash), 30 * 86400) }); }
        failed(key);
        return send(res, 401, pages.staffLoginPage(biz, { error: 'Onjuiste pincode.', next }));
      }
      return send(res, 200, pages.staffLoginPage(biz, { next: safeNext(url.searchParams.get('next'), home) }));
    }
    if (sub === 'staff/logout') return redirect(res, `/b/${biz.slug}/staff/login`, { 'set-cookie': clear(`st${biz.id}`) });
    if (sub.startsWith('staff')) {
      if (!isStaff(req, biz)) return redirect(res, `/b/${biz.slug}/staff/login?next=${encodeURIComponent(p)}`);
      if (sub === 'staff') return send(res, 200, pages.staffHome(biz, {}));
      if (sub === 'staff/code') {
        const card = db.getByCode(biz.id, url.searchParams.get('code'));
        if (!card) return send(res, 404, pages.staffHome(biz, { error: 'Geen kaart gevonden met die code.' }));
        return redirect(res, `/s/${card.id}`);
      }
    }
    return notFound(res);
  }

  /* ----- scanned QR code: staff get the stamp screen, customers see their card ----- */
  if (parts[0] === 's' && parts[1]) {
    const card = db.getCard(parts[1]);
    const biz = card && db.getBusinessById(card.business_id);
    if (!biz) return notFound(res, 'Deze kaart bestaat niet (meer).');
    const staff = isStaff(req, biz);
    if (req.method === 'GET' && parts.length === 2) {
      if (!staff) return send(res, 200, pages.customerCardPage(biz, card));
      return send(res, 200, pages.staffCardPage(biz, card, db.recentEvents(card.id), url.searchParams.get('ok')));
    }
    if (req.method === 'POST' && parts.length === 3) {
      if (!staff) return redirect(res, `/b/${biz.slug}/staff/login?next=/s/${card.id}`);
      const f = await form(req);
      let updated = null, flash = '';
      if (parts[2] === 'stamp') { const n = Math.max(1, Math.min(10, parseInt(f.n, 10) || 1)); updated = db.addStamps(card.id, n); flash = 'stamp'; }
      else if (parts[2] === 'redeem') { updated = db.redeem(card.id, biz.settings.stampsForReward); flash = 'redeem'; }
      else if (parts[2] === 'undo') { updated = db.undoLast(card.id); flash = updated ? 'undo' : 'noundo'; }
      if (updated) syncCard(biz, updated);
      return redirect(res, `/s/${card.id}?ok=${flash}`);
    }
  }
  return notFound(res);
}

/* ---------- start ---------- */
(async () => {
  await apple.init();
  google.init();
  http.createServer((req, res) => {
    handle(req, res).catch((e) => { console.error(e); if (!res.headersSent) send(res, 500, pages.errorPage('Er ging iets mis. Probeer het opnieuw.')); else res.end(); });
  }).listen(PORT, () => {
    console.log(`Spaarstempel draait op ${PUBLIC_URL} (poort ${PORT})`);
    console.log('Apple Wallet:', apple.status(), apple.certExpires() ? `(certificaat geldig tot ${apple.certExpires().toISOString().slice(0, 10)})` : '');
    console.log('Google Wallet:', google.status());
    if (!ADMIN_PASSWORD) console.warn('LET OP: ADMIN_PASSWORD is niet ingesteld, de admin is uitgeschakeld.');
    if (!process.env.SESSION_SECRET) console.warn('LET OP: SESSION_SECRET is niet ingesteld; iedereen moet na elke herstart opnieuw inloggen.');
    // Google downloads logos from this site while creating card designs, so wait until it is reachable.
    if (google.enabled()) {
      let attempt = 0;
      const tryClasses = async () => {
        attempt++;
        let allOk = true;
        for (const biz of db.allBusinesses()) if (!(await google.ensureClass(biz, PUBLIC_URL))) allOk = false;
        if (!allOk && attempt < 8) setTimeout(tryClasses, 30000);
      };
      setTimeout(tryClasses, 20000);
    }
    // Daily backup of the whole database (the last 14 are kept on the disk).
    const doBackup = () => { try { console.log('Back-up gemaakt:', db.backup()); } catch (e) { console.warn('Back-up mislukt:', e.message); } };
    setTimeout(doBackup, 60e3);
    setInterval(doBackup, DAY);
  });
})();
