// Google Wallet: "Save to Google Wallet" links and live updates of the stamp count.
const crypto = require('node:crypto');
const { texts } = require('./texts');

const API = 'https://walletobjects.googleapis.com/walletobjects/v1';
let sa = null, issuer = '', status = 'not configured';
let token = null, tokenExp = 0;

const env = (k) => (process.env[k] || '').trim();
const b64url = (b) => Buffer.from(b).toString('base64url');

function init() {
  issuer = env('GOOGLE_ISSUER_ID');
  const raw = env('GOOGLE_SA_JSON_BASE64');
  if (!issuer || !raw) { status = 'not configured (GOOGLE_ISSUER_ID and GOOGLE_SA_JSON_BASE64 are needed)'; return; }
  try {
    sa = JSON.parse(Buffer.from(raw, 'base64').toString());
    if (!sa.client_email || !sa.private_key) throw new Error('missing client_email/private_key');
    status = 'ready';
  } catch (e) { sa = null; status = 'error reading the service account: ' + e.message; }
}
function enabled() { return !!sa; }

function signJwt(payload) {
  const head = b64url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const body = b64url(JSON.stringify(payload));
  const sig = crypto.createSign('RSA-SHA256').update(`${head}.${body}`).sign(sa.private_key);
  return `${head}.${body}.${b64url(sig)}`;
}

async function accessToken() {
  if (token && Date.now() < tokenExp - 60000) return token;
  const t = Math.floor(Date.now() / 1000);
  const assertion = signJwt({ iss: sa.client_email, scope: 'https://www.googleapis.com/auth/wallet_object.issuer', aud: 'https://oauth2.googleapis.com/token', iat: t, exp: t + 3600 });
  const r = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion }),
  });
  const j = await r.json();
  if (!r.ok) throw new Error('Google token error: ' + JSON.stringify(j));
  token = j.access_token; tokenExp = Date.now() + j.expires_in * 1000;
  return token;
}

async function api(method, p, body) {
  const r = await fetch(API + p, { method, headers: { authorization: 'Bearer ' + await accessToken(), 'content-type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
  const text = await r.text();
  return { status: r.status, ok: r.ok, body: text ? JSON.parse(text) : null };
}

// One Google "class" (card design) per business, one "object" per customer card.
const classId = (biz) => `${issuer}.${biz.settings.googleClassSuffix || 'stempl_' + biz.slug.replace(/[^A-Za-z0-9_]/g, '_')}`;
const objectId = (card) => `${issuer}.card_${card.id.replace(/[^A-Za-z0-9_-]/g, '_')}`;
const img = (publicUrl, biz, name) => `${publicUrl}/img/${biz.slug}/${name}?v=${biz.updated_at}`;

function classBody(biz, publicUrl) {
  const s = biz.settings;
  return {
    id: classId(biz),
    issuerName: biz.name,
    programName: s.language === 'en' ? 'Loyalty card' : 'Klantenkaart',
    programLogo: { sourceUri: { uri: img(publicUrl, biz, 'google-logo.png') }, contentDescription: { defaultValue: { language: s.language, value: biz.name } } },
    hexBackgroundColor: s.colors.background,
    reviewStatus: 'UNDER_REVIEW',
    countryCode: 'NL',
    ...(s.location && s.location.latitude ? { locations: [{ latitude: +s.location.latitude, longitude: +s.location.longitude }] } : {}),
  };
}

function objectBody(biz, card, publicUrl) {
  const t = texts(biz), s = biz.settings, N = s.stampsForReward;
  const n = Math.min(card.stamps, N);
  return {
    id: objectId(card),
    classId: classId(biz),
    state: 'ACTIVE',
    accountId: card.short_code,
    accountName: card.name || t('guestName'),
    loyaltyPoints: { label: t('stamps'), balance: { string: `${card.stamps}/${N}` } },
    barcode: { type: 'QR_CODE', value: `${publicUrl}/s/${card.id}`, alternateText: card.short_code },
    heroImage: { sourceUri: { uri: img(publicUrl, biz, `hero-${n}.png`) }, contentDescription: { defaultValue: { language: s.language, value: `${card.stamps}/${N}` } } },
    textModulesData: [
      { id: 'reward', header: t('rewardLabel'), body: card.stamps >= N ? t('rewardReady') : s.rewardText },
      { id: 'how', header: t('howItWorksLabel'), body: t('howItWorks') },
    ],
    linksModuleData: { uris: [{ id: 'privacy', uri: `${publicUrl}/b/${biz.slug}/privacy`, description: 'Privacy' }] },
  };
}

// Make sure the card design exists at Google (and is up to date). Returns true when it worked.
async function ensureClass(biz, publicUrl) {
  if (!sa) return false;
  try {
    const got = await api('GET', `/loyaltyClass/${classId(biz)}`);
    if (got.status === 404) {
      const made = await api('POST', '/loyaltyClass', classBody(biz, publicUrl));
      if (!made.ok) throw new Error(JSON.stringify(made.body));
    } else if (got.ok) {
      // Google requires UNDER_REVIEW on every update of an approved class; it is approved again automatically.
      const r = await api('PATCH', `/loyaltyClass/${classId(biz)}`, classBody(biz, publicUrl));
      if (!r.ok) throw new Error(JSON.stringify(r.body));
    } else throw new Error(JSON.stringify(got.body));
    classStatus.set(biz.slug, 'ready');
    return true;
  } catch (e) {
    classStatus.set(biz.slug, 'fout: ' + e.message.slice(0, 300));
    console.warn(`Google class ${biz.slug}:`, e.message);
    return false;
  }
}
const classStatus = new Map();

function saveUrl(biz, card, publicUrl) {
  if (!sa) throw new Error('Google Wallet is not configured: ' + status);
  const jwt = signJwt({ iss: sa.client_email, aud: 'google', typ: 'savetowallet', origins: [publicUrl], payload: { loyaltyObjects: [objectBody(biz, card, publicUrl)] } });
  return `https://pay.google.com/gp/v/save/${jwt}`;
}

// Send an announcement to everyone who has this card (Google shows it and notifies, max a few per day).
async function sendNews(biz, text) {
  if (!sa) return false;
  try {
    const r = await api('POST', `/loyaltyClass/${classId(biz)}/addMessage`, { message: { header: biz.name, body: text, messageType: 'TEXT_AND_NOTIFY', id: 'news_' + Date.now() } });
    if (!r.ok) console.warn('Google news', r.status, JSON.stringify(r.body));
    return r.ok;
  } catch (e) { console.warn('Google news error', e.message); return false; }
}

// Update the stamp count on the customer's phone. 404 = customer never saved the card: ignore.
async function updateCard(biz, card, publicUrl) {
  if (!sa) return;
  try {
    const { id, classId: _c, ...patch } = objectBody(biz, card, publicUrl);
    const r = await api('PATCH', `/loyaltyObject/${objectId(card)}`, patch);
    if (!r.ok && r.status !== 404) console.warn('Google update failed', r.status, JSON.stringify(r.body));
  } catch (e) { console.warn('Google update error', e.message); }
}

module.exports = { sendNews, classStatus: (slug) => classStatus.get(slug) || 'nog niet aangemaakt', init, enabled, status: () => status, ensureClass, saveUrl, updateCard, objectBody, signJwt };
