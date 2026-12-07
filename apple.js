// Apple Wallet: build and sign .pkpass files, and push updates to iPhones.
// Uses the openssl command-line tool (present on Render and most Linux hosts) for signing.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const crypto = require('node:crypto');
const http2 = require('node:http2');
const { execFileSync } = require('node:child_process');
const { zip } = require('./zip');
const db = require('./db');
const { texts } = require('./texts');

const WWDR_URL = 'https://www.apple.com/certificateauthority/AppleWWDRCAG4.cer';

let creds = null;          // { certPem, keyPem, wwdrPem, files: {cert,key,wwdr} }
let status = 'not configured';
let certExpires = null;   // Date the Apple certificate stops working (renew before!)

const env = (k) => (process.env[k] || '').trim();
function enabled() { return !!creds; }
function passTypeId() { return env('APPLE_PASS_TYPE_ID'); }

function openssl(args, input) {
  return execFileSync('openssl', args, { input, stdio: ['pipe', 'pipe', 'pipe'], env: { ...process.env } });
}

// Called once at startup. Reads the .p12 certificate from the environment.
async function init() {
  const p12b64 = env('APPLE_P12_BASE64');
  if (!p12b64 || !passTypeId() || !env('APPLE_TEAM_ID')) {
    status = 'not configured (APPLE_P12_BASE64, APPLE_PASS_TYPE_ID and APPLE_TEAM_ID are needed)';
    return;
  }
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'apple-'));
  const p12 = path.join(dir, 'pass.p12');
  fs.writeFileSync(p12, Buffer.from(p12b64.replace(/\s+/g, ''), 'base64'));
  process.env.__P12PW = env('APPLE_P12_PASSWORD');
  const extract = (extra) => {
    for (const legacy of [[], ['-legacy']]) {
      try { return openssl(['pkcs12', '-in', p12, '-passin', 'env:__P12PW', '-nodes', ...legacy, ...extra]).toString(); }
      catch (e) { if (legacy.length) throw e; }
    }
  };
  try {
    const certPem = extract(['-clcerts', '-nokeys']);
    const keyPem = extract(['-nocerts']);
    let wwdrPem;
    if (env('APPLE_WWDR_PEM_BASE64')) wwdrPem = Buffer.from(env('APPLE_WWDR_PEM_BASE64'), 'base64').toString();
    else {
      const der = Buffer.from(await (await fetch(WWDR_URL)).arrayBuffer());
      wwdrPem = openssl(['x509', '-inform', 'der', '-outform', 'pem'], der).toString();
    }
    const files = { cert: path.join(dir, 'cert.pem'), key: path.join(dir, 'key.pem'), wwdr: path.join(dir, 'wwdr.pem') };
    fs.writeFileSync(files.cert, certPem); fs.writeFileSync(files.key, keyPem, { mode: 0o600 }); fs.writeFileSync(files.wwdr, wwdrPem);
    fs.unlinkSync(p12);
    creds = { certPem, keyPem, files };
    try { certExpires = new Date(openssl(['x509', '-noout', '-enddate'], certPem).toString().split('=')[1].trim()); } catch {}
    status = 'ready';
  } catch (e) {
    status = 'error reading the certificate: ' + String(e.stderr || e.message).split('\n')[0];
  } finally {
    delete process.env.__P12PW;
  }
}

// Business colours are stored as #RRGGBB; Apple wants rgb(r,g,b).
function rgb(hex) {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex || '');
  if (!m) return 'rgb(0,0,0)';
  const n = parseInt(m[1], 16);
  return `rgb(${n >> 16},${(n >> 8) & 255},${n & 255})`;
}

function passJson(biz, card, publicUrl) {
  const t = texts(biz), s = biz.settings, N = s.stampsForReward;
  const ready = card.stamps >= N;
  const pass = {
    formatVersion: 1,
    passTypeIdentifier: passTypeId(),
    teamIdentifier: env('APPLE_TEAM_ID'),
    serialNumber: card.id,
    organizationName: biz.name,
    description: t('cardDescription'),
    foregroundColor: rgb(s.colors.foreground),
    backgroundColor: rgb(s.colors.background),
    labelColor: rgb(s.colors.label),
    webServiceURL: `${publicUrl}/apple`,
    authenticationToken: card.auth_token,
    sharingProhibited: true,
    barcodes: [{ format: 'PKBarcodeFormatQR', message: `${publicUrl}/s/${card.id}`, messageEncoding: 'iso-8859-1', altText: card.short_code }],
    storeCard: {
      headerFields: [{ key: 'stamps', label: t('stampsLabel'), value: card.stamps, ...(ready ? {} : { changeMessage: t('stampChange').replace('%@', `%@/${N}`) }) }],
      secondaryFields: [
        { key: 'name', label: t('nameLabel'), value: card.name || t('guestName') },
        { key: 'reward', label: t('rewardLabel'), value: ready ? t('rewardReady') : s.rewardText, ...(ready ? { changeMessage: '%@' } : {}) },
      ],
      backFields: [
        ...(s.news && s.news.text ? [{ key: 'news', label: t('newsLabel'), value: s.news.text, changeMessage: '%@' }] : []),
        { key: 'how', label: t('howItWorksLabel'), value: t('howItWorks') },
        { key: 'code', label: t('cardCode'), value: card.short_code },
        { key: 'privacy', label: 'Privacy', value: `${publicUrl}/b/${biz.slug}/privacy` },
      ],
    },
  };
  if (s.location && s.location.latitude) {
    // Personal lock-screen text: the shop's line plus how many stamps this customer still needs.
    const left = Math.max(0, N - card.stamps);
    const extra = left === 0 ? t('rewardReady') : t('stillToGo').replace('%X', left + ' ' + (left === 1 ? t('stamp1') : t('stampN'))).replace('%W', String(s.rewardText || '').replace(/^./, (c) => c.toLowerCase()));
    pass.locations = [{ latitude: +s.location.latitude, longitude: +s.location.longitude, relevantText: [s.location.text, extra].filter(Boolean).join(' ') }];
  }
  return pass;
}

function buildPkpass(biz, card, publicUrl) {
  if (!creds) throw new Error('Apple Wallet is not configured: ' + status);
  const n = Math.min(card.stamps, biz.settings.stampsForReward);
  const files = { 'pass.json': Buffer.from(JSON.stringify(passJson(biz, card, publicUrl))) };
  const want = ['icon.png', 'icon@2x.png', 'icon@3x.png', 'logo.png', 'logo@2x.png', 'logo@3x.png'];
  for (const name of want) { const b = db.getImage(biz.id, name); if (b) files[name] = b; }
  for (const sfx of ['', '@2x', '@3x']) { const b = db.getImage(biz.id, `strip-${n}${sfx}.png`); if (b) files[`strip${sfx}.png`] = b; }
  if (!files['icon.png']) throw new Error('This business has no images yet. Upload a logo in the admin.');
  const manifest = {};
  for (const [name, data] of Object.entries(files)) manifest[name] = crypto.createHash('sha1').update(data).digest('hex');
  const manifestBuf = Buffer.from(JSON.stringify(manifest));
  const signature = openssl(['smime', '-binary', '-sign', '-certfile', creds.files.wwdr, '-signer', creds.files.cert,
    '-inkey', creds.files.key, '-outform', 'DER'], manifestBuf);
  return zip([...Object.entries(files).map(([name, data]) => ({ name, data })),
    { name: 'manifest.json', data: manifestBuf }, { name: 'signature', data: signature }]);
}

// Tell every registered iPhone that this card changed; the phone then downloads the new pass.
let session = null;
function apnsSession() {
  if (session && !session.closed && !session.destroyed) return session;
  session = http2.connect('https://api.push.apple.com', { cert: creds.certPem, key: creds.keyPem });
  session.on('error', () => { session = null; });
  session.setTimeout(60000, () => { try { session.close(); } catch {} session = null; });
  return session;
}
function pushUpdate(tokens, onGone) {
  if (!creds || !tokens.length) return Promise.resolve();
  return Promise.all(tokens.map((token) => new Promise((resolve) => {
    try {
      const req = apnsSession().request({ ':method': 'POST', ':path': `/3/device/${token}`, 'apns-topic': passTypeId(), 'content-type': 'application/json' });
      req.on('response', (h) => { const s = h[':status']; if (s === 410 || s === 400) onGone(token); if (s !== 200) console.warn('APNs status', s); });
      req.on('error', (e) => { console.warn('APNs error', e.message); resolve(); });
      req.on('close', resolve);
      req.end('{}');
    } catch (e) { console.warn('APNs error', e.message); resolve(); }
  })));
}

module.exports = { certExpires: () => certExpires, init, enabled, status: () => status, passTypeId, buildPkpass, pushUpdate, passJson };
