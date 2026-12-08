// HTML pages. Customer pages follow the business language; staff, owner and admin pages are Dutch.
const { texts, rawText, esc, LANGS } = require('./texts');
const { qrSvg } = require('./qr');

const BASE_CSS = `
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--fg);font:16px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI",system-ui,sans-serif;-webkit-font-smoothing:antialiased}
main{max-width:var(--w,520px);margin:0 auto;padding:24px 18px calc(40px + env(safe-area-inset-bottom))}
h1{font-family:Georgia,serif;font-weight:400;font-size:2rem;line-height:1.15;margin:.2em 0 .4em}
h2{font-size:1.1rem;margin:1.8em 0 .6em}
p{color:var(--muted);margin:.4em 0 1em}a{color:var(--accent)}
.center{text-align:center}
.btn{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;min-height:54px;padding:12px 18px;margin:10px 0;border:0;border-radius:14px;font-family:inherit;font-size:1.05rem;font-weight:600;line-height:1.2;cursor:pointer;text-decoration:none;-webkit-tap-highlight-color:transparent}
.btn:disabled{opacity:.5}.btn.inline{display:inline-flex;width:auto;min-height:40px;padding:8px 14px;font-size:.95rem;margin:4px 6px 4px 0}
.apple{background:#000;color:#fff;border:1px solid #444}.google{background:#fff;color:#1f1f1f;border:1px solid #ddd}
.primary{background:var(--accent);color:var(--on-accent,#111)}.ghost{background:transparent;color:var(--fg);border:1px solid var(--line)}
.gold{background:#E8C76A;color:#2a1c00}.danger{background:transparent;color:#f0a39a;border:1px solid #6b2f2a}
input,select{width:100%;min-height:50px;padding:10px 14px;border-radius:12px;border:1px solid var(--line);background:transparent;color:var(--fg);font:inherit;font-size:1.05rem}
input[type=color]{padding:4px;min-height:50px}input[type=checkbox]{width:auto;min-height:0;margin-right:8px}
select option{color:#111}
input:focus,select:focus{outline:2px solid var(--accent);border-color:transparent}
label{display:block;font-size:.9rem;color:var(--muted);margin:14px 0 6px}
.check{display:flex;align-items:center;color:var(--fg);font-size:1rem}
.card{background:var(--pass);color:var(--pass-fg);border-radius:18px;padding:18px;margin:14px 0;box-shadow:0 10px 30px rgba(0,0,0,.35)}
.count{font-size:4.2rem;font-weight:700;line-height:1;font-variant-numeric:tabular-nums}
.count small{font-size:1.6rem;opacity:.7;font-weight:500}
.row{display:flex;gap:10px}.row>*{flex:1}
.strip{width:100%;border-radius:10px;display:block;margin-top:12px}
.flash{padding:12px 14px;border-radius:12px;margin:10px 0;font-weight:600}
.flash.ok{background:#173d2a;color:#bff0d3}.flash.err{background:#4a1d1a;color:#ffd2cc}.flash.warn{background:#4a3a12;color:#ffe9a8}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px}.tile{border:1px solid var(--line);border-radius:14px;padding:12px}
.tile b{display:block;font-size:1.8rem;line-height:1.1}.tile span{color:var(--muted);font-size:.85rem}
.small{font-size:.85rem;color:var(--muted)}
.list{list-style:none;padding:0;margin:0}.list li{padding:9px 0;border-bottom:1px solid var(--line);display:flex;justify-content:space-between;gap:12px;color:var(--muted);font-size:.95rem}
.top{display:flex;justify-content:space-between;align-items:center;gap:12px;font-size:.9rem}
.badge{display:inline-block;padding:2px 10px;border-radius:99px;background:#E8C76A;color:#2a1c00;font-weight:700;font-size:.85rem}
.logo{display:block;width:96px;height:96px;margin:6px auto 10px;border-radius:22px;background-size:cover;background-position:center}
table{width:100%;border-collapse:collapse;font-size:.95rem}th,td{text-align:left;padding:10px 8px;border-bottom:1px solid var(--line);vertical-align:top}th{color:var(--muted);font-weight:500;font-size:.85rem}
.bars{display:flex;align-items:flex-end;gap:4px;height:120px;padding-top:8px}.bars div{flex:1;background:var(--accent);border-radius:4px 4px 0 0;min-height:2px;position:relative}
.bars div span{position:absolute;top:-18px;left:0;right:0;text-align:center;font-size:.7rem;color:var(--muted)}
.axis{display:flex;gap:4px;font-size:.7rem;color:var(--muted)}.axis span{flex:1;text-align:center}
code{background:rgba(255,255,255,.08);padding:2px 6px;border-radius:6px;font-size:.95em}
.preview{display:flex;gap:14px;align-items:flex-start;flex-wrap:wrap}.preview canvas,.preview img{border-radius:12px;max-width:100%}
fieldset{border:1px solid var(--line);border-radius:14px;padding:4px 16px 16px;margin:18px 0}legend{padding:0 8px;color:var(--fg);font-weight:600}
`;
const SUBMIT_JS = `<script>document.addEventListener('submit',function(e){if(e.defaultPrevented)return;var b=e.target.querySelectorAll('button');setTimeout(function(){b.forEach(function(x){x.disabled=true})},0);setTimeout(function(){b.forEach(function(x){x.disabled=false})},4000)});</script>`;

// Dark Spaarstempel look for staff, owner and admin pages.
function layout(title, body, { lang = 'nl', wide = false, icon = '' } = {}) {
  return `<!DOCTYPE html><html lang="${lang}"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#111214"><meta name="robots" content="noindex">
<title>${esc(title)}</title><link rel="icon" href="${icon || '/favicon.svg'}"><link rel="apple-touch-icon" href="${icon || '/app-icon.png'}">
<style>:root{--bg:#111214;--fg:#F2F0EC;--muted:#A8A39C;--line:#2E2F33;--accent:#F0A35E;--pass:#1E1F23;--pass-fg:#F2F0EC;${wide ? '--w:980px;' : ''}}${BASE_CSS}</style></head>
<body><main>${body}</main>${SUBMIT_JS}</body></html>`;
}

// Customer pages in the business's own colours.
function bizLayout(biz, title, body) {
  const c = biz.settings.colors;
  return `<!DOCTYPE html><html lang="${biz.settings.language}"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="${esc(c.background)}"><meta name="robots" content="noindex">
<title>${esc(title)}</title>
<link rel="icon" href="/img/${biz.slug}/app-icon.png"><link rel="apple-touch-icon" href="/img/${biz.slug}/app-icon.png">
<style>:root{--bg:#141414;--fg:#F5F2EE;--muted:#BDB6AE;--line:#353331;--accent:${esc(c.foreground)};--on-accent:${esc(c.background)};--pass:${esc(c.background)};--pass-fg:${esc(c.foreground)}}${BASE_CSS}
.logo{background-color:${esc(c.background)};background-image:url(/img/${biz.slug}/app-icon.png?v=${biz.updated_at})}</style></head>
<body><main>${body}</main>${SUBMIT_JS}</body></html>`;
}

const appleSvg = '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M16.4 12.6c0-2.4 2-3.6 2.1-3.7-1.2-1.7-3-1.9-3.6-2-1.5-.2-3 .9-3.8.9-.8 0-2-.9-3.3-.9-1.7 0-3.3 1-4.1 2.5-1.8 3.1-.5 7.6 1.2 10.1.8 1.2 1.8 2.6 3.1 2.5 1.3-.1 1.7-.8 3.2-.8s1.9.8 3.2.8c1.3 0 2.2-1.2 3-2.5.9-1.4 1.3-2.8 1.3-2.9-.1 0-2.6-1-2.3-4zM14 5.4c.7-.8 1.1-1.9 1-3-1 0-2.2.7-2.9 1.5-.6.7-1.2 1.8-1 2.9 1.1.1 2.2-.6 2.9-1.4z"/></svg>';
const googleSvg = '<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M21.6 12.2c0-.7-.1-1.4-.2-2H12v3.8h5.4a4.6 4.6 0 0 1-2 3v2.5h3.2c1.9-1.7 3-4.3 3-7.3z"/><path fill="#34A853" d="M12 22c2.7 0 5-.9 6.6-2.4l-3.2-2.5c-.9.6-2 1-3.4 1-2.6 0-4.8-1.8-5.6-4.1H3.1v2.6A10 10 0 0 0 12 22z"/><path fill="#FBBC05" d="M6.4 14c-.2-.6-.3-1.3-.3-2s.1-1.4.3-2V7.4H3.1A10 10 0 0 0 2 12c0 1.6.4 3.1 1.1 4.6L6.4 14z"/><path fill="#EA4335" d="M12 6c1.5 0 2.8.5 3.8 1.5l2.9-2.9A10 10 0 0 0 3.1 7.4L6.4 10C7.2 7.7 9.4 6 12 6z"/></svg>';

const fmt = (t) => (t ? new Date(t * 1000).toLocaleString('nl-NL', { timeZone: 'Europe/Amsterdam', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '–');
const fmtDay = (t) => new Date(t * 1000).toLocaleDateString('nl-NL', { timeZone: 'UTC', day: 'numeric', month: 'numeric' });
const evLabel = (e) => ({ create: 'Kaart aangemaakt', stamp: `+${e.amount} stempel${e.amount > 1 ? 's' : ''}`, redeem: 'Beloning verzilverd', undo: 'Ongedaan gemaakt' }[e.type] || e.type) + (e.undone ? ' (ongedaan)' : '');
const nlStatus = (x) => (x === 'ready' ? 'werkt' : String(x).startsWith('not configured') ? 'niet ingesteld' : x);
const flashHtml = (kind, msg) => (msg ? `<div class="flash ${kind}">${esc(msg)}</div>` : '');

/* ================= customers ================= */
function joinPage(biz, { apple, google, ua, hasCard, error }) {
  const t = texts(biz), s = biz.settings;
  const ios = /iPhone|iPad|iPod/i.test(ua), android = /Android/i.test(ua);
  const appleBtn = apple ? `<button class="btn apple" name="platform" value="apple">${appleSvg} ${esc(t('addApple'))}</button>` : '';
  const googleBtn = google ? `<button class="btn google" name="platform" value="google">${googleSvg} ${esc(t('addGoogle'))}</button>` : '';
  const buttons = android ? googleBtn + appleBtn : appleBtn + googleBtn;
  return bizLayout(biz, t('joinTitle'), `
<div class="logo" role="img" aria-label="${esc(biz.name)}"></div>
<div class="center"><h1>${esc(t('joinTitle'))}</h1><p>${esc(t('joinIntro'))}</p></div>
<img class="strip" src="/img/${biz.slug}/strip-0@2x.png?v=${biz.updated_at}" alt="${s.stampsForReward} ×">
${flashHtml('err', error)}
${!apple && !google ? flashHtml('err', t('notAvailable')) : `
<form method="post" action="/b/${biz.slug}/join">
  ${hasCard ? `<p class="small center">${esc(t('hasCard'))}</p>` : `
  <label for="name">${esc(t('nameField'))}</label>
  <input id="name" name="name" maxlength="20" autocomplete="given-name" placeholder="${esc(t('namePlaceholder'))}">`}
  ${buttons}
</form>`}
<p class="small center">${ios || android ? '' : esc(t('openOnPhone'))}${t('agree').replace('%P', `/b/${biz.slug}/privacy`)}</p>`);
}

function customerCardPage(biz, card) {
  const t = texts(biz), N = biz.settings.stampsForReward, n = Math.min(card.stamps, N);
  return bizLayout(biz, biz.name, `
<div class="logo"></div>
<div class="card center"><div class="count">${card.stamps}<small>/${N}</small></div>
<img class="strip" src="/img/${biz.slug}/strip-${n}@2x.png?v=${biz.updated_at}" alt="${card.stamps}/${N}">
${card.stamps >= N ? `<p style="color:inherit;font-weight:600">${esc(t('rewardReady'))}</p>` : ''}</div>
<p class="center">${esc(t('showCard'))}</p>
<p class="center small"><a href="/b/${biz.slug}/staff/login?next=/s/${esc(card.id)}">${esc(t('staffLogin'))}</a></p>`);
}

function privacyPage(biz) {
  const t = texts(biz);
  const contact = biz.settings.contactEmail ? `<a href="mailto:${esc(biz.settings.contactEmail)}">${esc(biz.settings.contactEmail)}</a>` : esc(t('askUs'));
  // Trusted HTML template; only the (escaped) business name and contact are inserted.
  const html = rawText(biz, 'privacy').replace(/%S/g, esc(biz.name)).replace('%C', contact);
  return bizLayout(biz, t('privacyTitle'), `<h1>${esc(t('privacyTitle'))}</h1><div style="color:var(--muted)">${html}</div>
<p class="small">Deze kaart draait op Spaarstempel. Spaarstempel verwerkt de gegevens in opdracht van ${esc(biz.name)}.</p>
<p><a href="/b/${biz.slug}">${esc(t('back'))}</a></p>`);
}

/* ================= staff (barista) ================= */
function staffLoginPage(biz, { error, next }) {
  return layout(`Inloggen · ${biz.name}`, `
<div class="logo" style="background-color:${esc(biz.settings.colors.background)};background-image:url(/img/${biz.slug}/app-icon.png)"></div>
<h1 class="center">Barista-scherm</h1><p class="center">${esc(biz.name)}</p>
${flashHtml('err', error)}
<form method="post" action="/b/${biz.slug}/staff/login">
  <input type="hidden" name="next" value="${esc(next || `/b/${biz.slug}/staff`)}">
  <label for="pin">Pincode</label>
  <input id="pin" name="pin" type="password" inputmode="numeric" autocomplete="current-password" required autofocus>
  <button class="btn primary">Inloggen</button>
</form>
<p class="small center">Je blijft 30 dagen ingelogd op dit apparaat.</p>`, { icon: `/img/${biz.slug}/app-icon.png` });
}

function staffHome(biz, { error }) {
  return layout(`Barista · ${biz.name}`, `
<div class="top"><b>${esc(biz.name)}</b><a href="/b/${biz.slug}/staff/logout">Uitloggen</a></div>
<h1>Stempel geven</h1>
<p><b style="color:var(--fg)">Scan de QR-code</b> op de kaart van de klant met de gewone camera van deze telefoon of tablet. De kaart opent dan hier.</p>
${flashHtml('err', error)}
<form method="get" action="/b/${biz.slug}/staff/code">
  <label for="code">Of typ de kaartcode (6 tekens onder de QR-code)</label>
  <input id="code" name="code" maxlength="8" autocapitalize="characters" autocomplete="off" placeholder="bijv. K7QF2M">
  <button class="btn ghost">Kaart openen</button>
</form>
<a class="btn ghost" href="/b/${biz.slug}" target="_blank">Inschrijfpagina voor klanten</a>`, { icon: `/img/${biz.slug}/app-icon.png` });
}

function staffCardPage(biz, card, events, flash) {
  const s = biz.settings, N = s.stampsForReward, n = Math.min(card.stamps, N), ready = card.stamps >= N;
  const msgs = { stamp: 'Stempel toegevoegd ✓', redeem: 'Beloning verzilverd ✓', undo: 'Laatste actie ongedaan gemaakt', noundo: 'Er is niets meer om ongedaan te maken (alleen binnen 10 minuten).' };
  return layout(`Kaart ${card.short_code}`, `
<div class="top"><a href="/b/${biz.slug}/staff">← Terug</a><span class="small">${esc(biz.name)} · kaart ${esc(card.short_code)}</span></div>
${flash ? flashHtml(flash === 'noundo' ? 'err' : 'ok', msgs[flash] || '') : ''}
<div class="card" style="background:${esc(s.colors.background)};color:${esc(s.colors.foreground)}">
  <div class="top"><b style="font-size:1.2rem">${esc(card.name || 'Gast')}</b>${ready ? '<span class="badge">Beloning klaar!</span>' : ''}</div>
  <div class="count" style="margin-top:8px">${card.stamps}<small>/${N}</small></div>
  <img class="strip" src="/img/${biz.slug}/strip-${n}@2x.png?v=${biz.updated_at}" alt="">
</div>
<form method="post" action="/s/${esc(card.id)}/stamp">
  <div class="row">${s.stampButtons.map((k) => `<button class="btn primary" name="n" value="${k}" style="font-size:1.6rem;min-height:72px">+${k}</button>`).join('')}</div>
</form>
${ready ? `<form method="post" action="/s/${esc(card.id)}/redeem"><button class="btn gold">${esc(s.rewardText)} verzilveren (−${N})</button></form>` : ''}
<form method="post" action="/s/${esc(card.id)}/undo"><button class="btn danger">Laatste actie ongedaan maken</button></form>
<h2>Geschiedenis</h2>
<ul class="list">${events.map((e) => `<li><span>${esc(evLabel(e))}</span><span>${fmt(e.at)}</span></li>`).join('')}</ul>
<p class="small">De klant ziet de wijziging binnen enkele seconden tot een minuut in zijn Wallet.</p>`, { icon: `/img/${biz.slug}/app-icon.png` });
}

/* ================= owner dashboard ================= */
function ownerLoginPage({ error }) {
  return layout('Inloggen eigenaar · Spaarstempel', `
<h1 class="center">Jouw stempelkaart</h1>
<p class="center">Log in met de eigenaarscode die je van Spaarstempel hebt gekregen.</p>
${flashHtml('err', error)}
<form method="post" action="/eigenaar">
  <label for="code">Eigenaarscode</label>
  <input id="code" name="code" autocapitalize="characters" autocomplete="off" required autofocus placeholder="bijv. K7QF2MXA">
  <button class="btn primary">Inloggen</button>
</form>
<p class="small center">Je blijft 30 dagen ingelogd op dit apparaat.</p>`);
}

function tiles(s, N) {
  const t = (n, label) => `<div class="tile"><b>${n}</b><span>${label}</span></div>`;
  return `<div class="grid">
${t(s.cards, 'kaarthouders')}${t(s.cardsWeek, 'nieuw deze week')}
${t(s.active30, 'actief (30 dagen)')}${t(s.stampsToday, 'stempels laatste 24 uur')}
${t(s.stampsWeek, 'stempels deze week')}${t(s.stampsMonth, 'stempels 30 dagen')}
${t(s.redeemedWeek, 'beloningen deze week')}${t(s.redeemedTotal, 'beloningen totaal')}
${t(s.ready, `kaarten vol (${N} stempels)`)}${t(s.close, 'bijna vol')}
${t(`${s.apple} / ${s.google}`, 'Apple / Google')}${t(fmt(s.lastStamp), 'laatste stempel')}
</div>`;
}
function bars(days) {
  const max = Math.max(1, ...days.map((d) => d.n));
  return `<div class="bars">${days.map((d) => `<div style="height:${Math.round((d.n / max) * 100)}%" title="${fmtDay(d.day)}: ${d.n}"><span>${d.n || ''}</span></div>`).join('')}</div>
<div class="axis">${days.map((d, i) => `<span>${i % 2 ? '' : fmtDay(d.day)}</span>`).join('')}</div>`;
}

function ownerDashboard(biz, { msg, stats, days, recent, publicUrl, isAdmin, status }) {
  return layout(`Overzicht · ${biz.name}`, `
<div class="top"><b>${esc(biz.name)}</b><span>${isAdmin ? '<a href="/admin">← Admin</a> · ' : ''}<a href="/eigenaar/uitloggen">Uitloggen</a></span></div>
<h1>Hoe gaat het?</h1>
${biz.active ? '' : flashHtml('warn', 'Deze stempelkaart staat op pauze. Klanten kunnen geen nieuwe kaart toevoegen.')}
${tiles(stats, biz.settings.stampsForReward)}
<h2 id="actie">Actie versturen</h2>
<p>Stuur al je klanten met de kaart een bericht, bijvoorbeeld "Deze week dubbele stempels!" of "Nieuw: pompoensoep". Ze krijgen het als melding op hun telefoon. Je kunt één actie per dag versturen.</p>
${msg ? flashHtml(msg.startsWith('Verstuurd') ? 'ok' : 'err', msg) : ''}
<form method="post" action="/eigenaar/${biz.slug}/actie" onsubmit="return confirm('Dit bericht naar al je klanten met de kaart sturen?')">
  <label for="newsText">Bericht (max. 120 tekens)</label>
  <input id="newsText" name="text" maxlength="120" required placeholder="Deze week dubbele stempels op elke cappuccino!">
  <button class="btn primary inline" style="margin-top:12px">Versturen naar ${stats.cards} klanten</button>
</form>
${biz.settings.news ? `<p class="small">Laatste actie: "${esc(biz.settings.news.text)}" (${fmt(Math.floor(biz.settings.news.at / 1000))})</p>` : ''}
<h2>Stempels per dag (laatste 14 dagen)</h2>
${bars(days)}
<h2>Laatste activiteit</h2>
<ul class="list">${recent.length ? recent.map((e) => `<li><span>${esc(e.name || 'Gast')} <span class="small">(${esc(e.short_code)})</span> · ${esc(evLabel(e))}</span><span>${fmt(e.at)}</span></li>`).join('') : '<li>Nog geen activiteit.</li>'}</ul>
<h2>Handig</h2>
<p>Inschrijfpagina voor klanten (zet deze in een QR-code bij de kassa):<br><a href="/b/${biz.slug}" target="_blank">${esc(publicUrl)}/b/${esc(biz.slug)}</a></p>
<p>Barista-scherm: <a href="/b/${biz.slug}/staff" target="_blank">${esc(publicUrl)}/b/${esc(biz.slug)}/staff</a></p>
<a class="btn ghost inline" href="/eigenaar/${biz.slug}/bordje">QR-bordje voor de kassa (A5)</a>
<a class="btn ghost inline" href="/eigenaar/${biz.slug}/uitleg">Uitleg voor personeel (A4)</a>
<a class="btn ghost inline" href="/eigenaar/${biz.slug}/export.csv">Download alle kaarten (CSV)</a>
<p class="small">Apple Wallet: ${esc(nlStatus(status.apple))} · Google Wallet: ${esc(nlStatus(status.google))}</p>`, { wide: true, icon: `/img/${biz.slug}/app-icon.png` });
}

/* ================= admin (Spaarstempel owner) ================= */
function adminLoginPage({ error }) {
  return layout('Spaarstempel admin', `
<h1 class="center">Spaarstempel admin</h1>
${flashHtml('err', error)}
<form method="post" action="/admin/login">
  <label for="pw">Wachtwoord</label>
  <input id="pw" name="password" type="password" autocomplete="current-password" required autofocus>
  <button class="btn primary">Inloggen</button>
</form>`);
}

function adminHome({ visits, leads = [], rows, status, backups, flash, publicUrl }) {
  const exp = status.appleExpires;
  const daysLeft = exp ? Math.floor((exp - Date.now()) / 86400e3) : null;
  return layout('Spaarstempel admin', `
<div class="top"><b>Spaarstempel admin</b><a href="/admin/logout">Uitloggen</a></div>
${flashHtml('ok', flash)}
${daysLeft != null && daysLeft < 45 ? flashHtml('warn', `Het Apple-certificaat verloopt over ${daysLeft} dagen. Vernieuw het op tijd, anders updaten de kaarten op iPhones niet meer.`) : ''}
<h1>Zaken</h1>
<a class="btn primary inline" href="/admin/nieuw">+ Nieuwe zaak</a>
<table><thead><tr><th>Zaak</th><th>Kaarten</th><th>Stempels 7 d</th><th>Laatste stempel</th><th>Eigenaarscode</th><th></th></tr></thead><tbody>
${rows.length ? rows.map(({ biz, stats }) => `<tr>
<td><b>${esc(biz.name)}</b>${biz.active ? '' : ' <span class="small">(pauze)</span>'}<br><span class="small">/b/${esc(biz.slug)}</span></td>
<td>${stats.cards}</td><td>${stats.stampsWeek}</td><td>${fmt(stats.lastStamp)}</td><td><code>${esc(biz.owner_code)}</code></td>
<td><a href="/eigenaar/${biz.slug}">Dashboard</a> · <a href="/admin/b/${biz.slug}">Bewerken</a> · <a href="/b/${biz.slug}" target="_blank">Klantpagina</a> · <a href="/b/${biz.slug}/staff" target="_blank">Barista</a> · <a href="/eigenaar/${biz.slug}/bordje">QR-bordje</a></td></tr>`).join('') : '<tr><td colspan="6">Nog geen zaken. Maak je eerste zaak aan.</td></tr>'}
</tbody></table>
${visits ? `<h2>Bezoekers website</h2>
<p class="small">Unieke bezoekers zonder cookies; bots en jouw eigen bezoeken als admin tellen niet mee. Laatste 30 dagen: <b>${visits.total30}</b>.</p>
<table><thead><tr><th>Dag</th><th>Bezoekers</th><th>Paginaweergaven</th></tr></thead><tbody>
${visits.perDay.length ? visits.perDay.map((r) => `<tr><td>${esc(r.day)}</td><td>${r.visitors}</td><td>${r.views}</td></tr>`).join('') : '<tr><td colspan="3">Nog geen bezoekers geteld.</td></tr>'}
</tbody></table>
<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:24px">
<div><h3>Pagina's (30 dagen)</h3><ul class="list">${visits.pages.map((r) => `<li><span>${esc(r.path === '/' ? 'Homepage' : r.path)}</span><span>${r.visitors}</span></li>`).join('') || '<li>Nog niets.</li>'}</ul></div>
<div><h3>Waar ze vandaan komen (30 dagen)</h3><ul class="list">${visits.sources.map((r) => `<li><span>${esc(r.source)}</span><span>${r.visitors}</span></li>`).join('') || '<li>Nog niets.</li>'}</ul></div>
</div>` : ''}
<h2>Aanvragen via de website</h2>
<ul class="list">${leads.length ? leads.map((l) => `<li><span><b style="color:var(--fg)">${esc(l.business || l.name || 'Onbekend')}</b>${l.name && l.business ? ` · ${esc(l.name)}` : ''}<br>${esc(l.contact)}${l.message ? `<br><span class="small">${esc(l.message)}</span>` : ''}</span><span>${fmt(l.at)}</span></li>`).join('') : '<li>Nog geen aanvragen.</li>'}</ul>
<h2>Systeem</h2>
<ul class="list">
<li><span>Apple Wallet</span><span>${esc(nlStatus(status.apple))}</span></li>
<li><span>Apple-certificaat geldig tot</span><span>${exp ? exp.toLocaleDateString('nl-NL') + ` (${daysLeft} dagen)` : '–'}</span></li>
<li><span>Google Wallet</span><span>${esc(nlStatus(status.google))}</span></li>
<li><span>Adres</span><span>${esc(publicUrl)}</span></li>
</ul>
<h2>Back-ups</h2>
<p class="small">Elke dag wordt automatisch een back-up gemaakt (de laatste 14 blijven bewaard). Download af en toe een back-up naar je eigen computer of iCloud.</p>
<form method="post" action="/admin/backup"><button class="btn ghost inline">Nu een back-up maken</button></form>
<ul class="list">${backups.length ? backups.map((b) => `<li><span>${esc(b.name)}</span><span>${Math.ceil(b.size / 1024)} kB · <a href="/admin/backup/${esc(b.name)}">Download</a></span></li>`).join('') : '<li>Nog geen back-ups.</li>'}</ul>
<p class="small">Eigenaren loggen in op <a href="/eigenaar">${esc(publicUrl)}/eigenaar</a> met hun eigenaarscode.</p>`, { wide: true });
}

function adminBizForm(biz, { error, googleStatus } = {}) {
  const s = biz ? biz.settings : { language: 'nl', stampsForReward: 10, rewardText: 'Gratis koffie', colors: { background: '#501819', foreground: '#F3E8D8', label: '#E2CBB6' }, location: null, contactEmail: '' };
  const loc = s.location || {};
  const v = (x) => esc(x == null ? '' : x);
  return layout(biz ? `Bewerken · ${biz.name}` : 'Nieuwe zaak', `
<div class="top"><a href="/admin">← Admin</a>${biz ? `<a href="/eigenaar/${biz.slug}">Dashboard</a>` : ''}</div>
<h1>${biz ? esc(biz.name) : 'Nieuwe zaak'}</h1>
<div id="err">${flashHtml('err', error)}</div>
<form id="bizform" method="post" action="/admin/opslaan" autocomplete="off">
<input type="hidden" name="id" value="${biz ? biz.id : ''}">
<fieldset><legend>Zaak</legend>
  <label for="name">Naam van de zaak</label><input id="name" name="name" required maxlength="40" value="${v(biz && biz.name)}">
  <label for="slug">Korte naam voor de link (kleine letters, cijfers en -)</label>
  <input id="slug" name="slug" required pattern="[a-z0-9\-]{2,40}" value="${v(biz && biz.slug)}" ${biz ? 'readonly' : ''} placeholder="bijv. bakkerij-jansen">
  <p class="small">Klanten gaan naar <code>/b/<span id="slugpreview">${v(biz ? biz.slug : 'korte-naam')}</span></code>. Kan later niet meer worden veranderd.</p>
  <label for="contactEmail">E-mailadres voor privacyvragen (optioneel)</label><input id="contactEmail" name="contactEmail" type="email" value="${v(s.contactEmail)}">
  <label for="pin">Pincode barista-scherm (4–8 cijfers)${biz ? ' — laat leeg om niet te veranderen' : ''}</label>
  <input id="pin" name="pin" inputmode="numeric" pattern="[0-9]{4,8}" ${biz ? '' : 'required'}>
  ${biz ? `<label class="check"><input type="checkbox" name="active" ${biz.active ? 'checked' : ''}> Actief (uitzetten = klanten kunnen geen nieuwe kaart toevoegen)</label>` : ''}
</fieldset>
<fieldset><legend>Kaart</legend>
  <div class="row"><div><label for="stampsForReward">Stempels voor beloning</label><input id="stampsForReward" name="stampsForReward" type="number" min="3" max="12" required value="${v(s.stampsForReward)}"></div>
  <div><label for="language">Taal voor klanten</label><select id="language" name="language">${LANGS.map((l) => `<option value="${l}" ${s.language === l ? 'selected' : ''}>${l === 'nl' ? 'Nederlands' : 'Engels'}</option>`).join('')}</select></div></div>
  <label for="rewardText">Beloning (kort, bijv. "Gratis koffie")</label><input id="rewardText" name="rewardText" required maxlength="40" value="${v(s.rewardText)}">
  <div class="row">
    <div><label for="cBg">Achtergrond</label><input id="cBg" name="background" type="color" value="${v(s.colors.background)}"></div>
    <div><label for="cFg">Tekst en stempels</label><input id="cFg" name="foreground" type="color" value="${v(s.colors.foreground)}"></div>
    <div><label for="cLabel">Labels</label><input id="cLabel" name="label" type="color" value="${v(s.colors.label)}"></div>
  </div>
  <label for="logo">Logo (PNG met doorzichtige achtergrond werkt het best)${biz ? ' — laat leeg om het huidige logo te houden' : ''}</label>
  <input id="logo" type="file" accept="image/png,image/jpeg,image/webp" ${biz ? '' : 'required'}>
  <label class="check"><input type="checkbox" id="removeWhite"> Witte achtergrond van het logo weghalen</label>
  <label class="check"><input type="checkbox" id="tint" checked> Logo in de tekstkleur zetten (aanraden bij een donker logo op een donkere kaart)</label>
  <h2>Voorbeeld</h2>
  <div class="preview"><canvas id="pvIcon" width="96" height="96"></canvas><canvas id="pvStrip" width="375" height="123"></canvas></div>
  <p class="small" id="pvNote">Kies een logo om het voorbeeld te zien.</p>
</fieldset>
<fieldset><legend>Melding in de buurt (optioneel)</legend>
  <p class="small">Klanten krijgen een melding op hun vergrendelscherm als ze in de buurt zijn. Coördinaten vind je in Google Maps: houd je vinger op de zaak.</p>
  <div class="row"><div><label for="lat">Breedtegraad</label><input id="lat" name="latitude" inputmode="decimal" value="${v(loc.latitude)}" placeholder="52.3667"></div>
  <div><label for="lng">Lengtegraad</label><input id="lng" name="longitude" inputmode="decimal" value="${v(loc.longitude)}" placeholder="4.8694"></div></div>
  <label for="locText">Tekst van de melding</label><input id="locText" name="locationText" maxlength="80" value="${v(loc.text)}" placeholder="Je bent in de buurt. Tijd voor een koffie?">
</fieldset>
<button class="btn primary" id="save">${biz ? 'Opslaan en naar alle kaarten sturen' : 'Zaak aanmaken'}</button>
<p class="small" id="progress"></p>
</form>
${biz ? `<h2>Gegevens</h2><ul class="list">
<li><span>Eigenaarscode</span><span><code>${esc(biz.owner_code)}</code></span></li>
<li><span>Google Wallet-kaartontwerp</span><span>${esc(googleStatus || '')}</span></li>
<li><span>Aangemaakt</span><span>${fmt(biz.created_at)}</span></li></ul>
<a class="btn ghost inline" href="/admin/b/${biz.slug}/import">Kaarten importeren uit oude stempelkaart</a>
<form method="post" action="/admin/b/${biz.slug}/nieuwe-code" onsubmit="return confirm('Nieuwe eigenaarscode maken? De oude werkt dan niet meer.')"><button class="btn ghost inline">Nieuwe eigenaarscode maken</button></form>` : ''}
<script>${IMAGE_JS}
window.STEMPL = { existing: ${biz ? `'/img/${biz.slug}/source.png?v=${biz.updated_at}'` : 'null'} };
</script>`);
}

// Runs in the admin's browser: turns the uploaded logo into every image Apple and Google need.
const IMAGE_JS = String.raw`
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var source = null;      // HTMLImageElement or canvas of the original logo
  var sourceIsNew = false;

  function hexRgb(h) { var n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function canvas(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }

  // Clean the logo: optional white removal, crop to the visible part.
  function prepared() {
    var max = 1024, w = source.naturalWidth || source.width, h = source.naturalHeight || source.height;
    var k = Math.min(1, max / Math.max(w, h)); w = Math.round(w * k); h = Math.round(h * k);
    var c = canvas(w, h), x = c.getContext('2d'); x.drawImage(source, 0, 0, w, h);
    var d = x.getImageData(0, 0, w, h), p = d.data;
    if ($('removeWhite').checked) for (var i = 0; i < p.length; i += 4) {
      var m = Math.min(p[i], p[i + 1], p[i + 2]);
      if (m > 235) p[i + 3] = 0; else if (m > 200) p[i + 3] = Math.round(p[i + 3] * (235 - m) / 35);
    }
    var x0 = w, y0 = h, x1 = -1, y1 = -1;
    for (var y = 0; y < h; y++) for (var xx = 0; xx < w; xx++) if (p[(y * w + xx) * 4 + 3] > 20) { if (xx < x0) x0 = xx; if (xx > x1) x1 = xx; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    x.putImageData(d, 0, 0);
    if (x1 < 0) return c;
    var out = canvas(x1 - x0 + 1, y1 - y0 + 1); out.getContext('2d').drawImage(c, x0, y0, out.width, out.height, 0, 0, out.width, out.height);
    return out;
  }
  // Same shape, one colour (keeps transparency).
  function tinted(img, hex) {
    var c = canvas(img.width, img.height), x = c.getContext('2d');
    x.drawImage(img, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = hex; x.fillRect(0, 0, c.width, c.height);
    return c;
  }
  function fit(ctx, img, cx, cy, bw, bh) {
    var k = Math.min(bw / img.width, bh / img.height), w = img.width * k, h = img.height * k;
    ctx.drawImage(img, cx - w / 2, cy - h / 2, w, h);
  }
  function opts() {
    return { bg: $('cBg').value, fg: $('cFg').value, label: $('cLabel').value, n: Math.max(3, Math.min(12, parseInt($('stampsForReward').value, 10) || 10)) };
  }
  function square(size, logo, o, inner) {
    var c = canvas(size, size), x = c.getContext('2d');
    x.fillStyle = o.bg; x.fillRect(0, 0, size, size); fit(x, logo, size / 2, size / 2, size * inner, size * inner); return c;
  }
  function wordmark(w, h, logo) {
    var c = canvas(w, h), x = c.getContext('2d'); var k = Math.min(w / logo.width, h / logo.height);
    x.drawImage(logo, 0, (h - logo.height * k) / 2, logo.width * k, logo.height * k); return c;
  }
  // Stamp row(s): filled circles with the logo for collected stamps, outlines for the rest.
  function stamps(W, H, done, o, mark) {
    var c = canvas(W, H), x = c.getContext('2d');
    x.fillStyle = o.bg; x.fillRect(0, 0, W, H);
    var rows = o.n <= 6 ? 1 : 2, per = Math.ceil(o.n / rows), pad = H * 0.09;
    var cell = Math.min((W - 2 * pad) / per, (H - 2 * pad) / rows), r = cell * 0.4;
    var gx = (W - per * cell) / 2, gy = (H - rows * cell) / 2;
    for (var i = 0; i < o.n; i++) {
      var row = Math.floor(i / per), col = i % per;
      var inRow = row === rows - 1 ? o.n - per * (rows - 1) : per;   // centre a shorter last row
      var cx = gx + (per - inRow) * cell / 2 + col * cell + cell / 2, cy = gy + row * cell + cell / 2;
      x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2);
      if (i < done) { x.fillStyle = o.fg; x.fill(); fit(x, mark, cx, cy, r * 1.25, r * 1.25); }
      else { x.globalAlpha = 0.6; x.strokeStyle = o.label; x.lineWidth = Math.max(1, r * 0.09); x.stroke(); x.globalAlpha = 1; }
    }
    return c;
  }
  function render() {
    var o = opts(), base = prepared();
    var logo = $('tint').checked ? tinted(base, o.fg) : base, mark = tinted(base, o.bg);
    return { o: o, base: base, logo: logo, mark: mark };
  }
  function preview() {
    if (!source) return;
    var r = render();
    var ic = $('pvIcon').getContext('2d'); ic.clearRect(0, 0, 96, 96); ic.drawImage(square(96, r.logo, r.o, 0.72), 0, 0);
    var st = $('pvStrip').getContext('2d'); st.drawImage(stamps(375, 123, Math.min(3, r.o.n), r.o, r.mark), 0, 0);
    $('pvNote').textContent = 'Zo ziet het icoon en de stempelrij eruit (voorbeeld met 3 stempels).';
  }
  function build() {
    var r = render(), o = r.o, files = {}, png = function (c) { return c.toDataURL('image/png'); };
    if (sourceIsNew) {   // keep the original (max 1024 px) so settings can be changed later without a new upload
      var w = source.naturalWidth, h = source.naturalHeight, k = Math.min(1, 1024 / Math.max(w, h));
      var s = canvas(Math.round(w * k), Math.round(h * k)); s.getContext('2d').drawImage(source, 0, 0, s.width, s.height); files['source.png'] = png(s);
    }
    [[1, ''], [2, '@2x'], [3, '@3x']].forEach(function (z) {
      files['icon' + z[1] + '.png'] = png(square(29 * z[0], r.logo, o, 0.78));
      files['logo' + z[1] + '.png'] = png(wordmark(160 * z[0], 50 * z[0], r.logo));
      for (var k = 0; k <= o.n; k++) files['strip-' + k + z[1] + '.png'] = png(stamps(375 * z[0], 123 * z[0], k, o, r.mark));
    });
    for (var k = 0; k <= o.n; k++) files['hero-' + k + '.png'] = png(stamps(1032, 336, k, o, r.mark));
    files['app-icon.png'] = png(square(512, r.logo, o, 0.7));
    files['google-logo.png'] = png(square(660, r.logo, o, 0.6));
    return files;
  }
  function load(src, isNew) {
    var img = new Image();
    img.onload = function () { source = img; sourceIsNew = isNew; preview(); };
    img.onerror = function () { $('pvNote').textContent = 'Dit plaatje kon niet worden gelezen. Probeer een PNG of JPG.'; };
    img.src = src;
  }
  $('logo').addEventListener('change', function (e) {
    var f = e.target.files[0]; if (!f) return;
    var rd = new FileReader(); rd.onload = function () { load(rd.result, true); }; rd.readAsDataURL(f);
  });
  ['cBg', 'cFg', 'cLabel', 'stampsForReward', 'removeWhite', 'tint'].forEach(function (id) { $(id).addEventListener('input', preview); $(id).addEventListener('change', preview); });
  var slug = $('slug'), name = $('name');
  if (!slug.readOnly) name.addEventListener('input', function () {
    if (slug.dataset.touched) return;
    slug.value = name.value.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/['\u2019]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40);
    $('slugpreview').textContent = slug.value || 'korte-naam';
  });
  slug.addEventListener('input', function () { slug.dataset.touched = 1; $('slugpreview').textContent = slug.value; });

  $('bizform').addEventListener('submit', function (e) {
    e.preventDefault();
    if (!source) { $('err').innerHTML = '<div class="flash err">Kies eerst een logo.</div>'; return; }
    var btn = $('save'); btn.disabled = true; $('progress').textContent = 'Afbeeldingen maken…';
    setTimeout(function () {
      var data = Object.fromEntries(new FormData(e.target).entries());
      data.active = e.target.active ? e.target.active.checked : true;
      try { data.images = build(); } catch (err) { $('err').innerHTML = '<div class="flash err">Afbeeldingen maken lukte niet: ' + err.message + '</div>'; btn.disabled = false; return; }
      $('progress').textContent = 'Opslaan…';
      fetch('/admin/opslaan', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) })
        .then(function (r) { return r.json(); })
        .then(function (j) {
          if (j.ok) { location.href = j.redirect; return; }
          $('err').innerHTML = '<div class="flash err"></div>'; $('err').firstChild.textContent = j.error || 'Opslaan mislukt.';
          btn.disabled = false; $('progress').textContent = ''; window.scrollTo(0, 0);
        })
        .catch(function () { $('err').innerHTML = '<div class="flash err">Geen verbinding. Probeer het opnieuw.</div>'; btn.disabled = false; $('progress').textContent = ''; });
    }, 30);
  });
  setTimeout(function () { if (window.STEMPL && window.STEMPL.existing) load(window.STEMPL.existing, false); }, 0);
})();
`;

function adminImportPage(biz) {
  return layout(`Importeren · ${biz.name}`, `
<div class="top"><a href="/admin/b/${biz.slug}">← Terug</a></div>
<h1>Kaarten importeren</h1>
<p>Kies het exportbestand van de oude stempelkaart (<code>kaarten-export.json</code>). Alle kaarten, stempels en iPhone-koppelingen komen in <b>${esc(biz.name)}</b>. Klanten houden hun kaart en stempels.</p>
<div id="err"></div>
<input id="file" type="file" accept=".json,application/json">
<button class="btn primary" id="go">Importeren</button>
<p class="small" id="progress"></p>
<script>
document.getElementById('go').onclick = function () {
  var f = document.getElementById('file').files[0], btn = this, err = document.getElementById('err');
  if (!f) { err.innerHTML = '<div class="flash err">Kies eerst het bestand.</div>'; return; }
  btn.disabled = true; document.getElementById('progress').textContent = 'Bezig…';
  f.text().then(function (t) { return fetch('/admin/b/${biz.slug}/import', { method: 'POST', headers: { 'content-type': 'application/json' }, body: t }); })
    .then(function (r) { return r.json(); })
    .then(function (j) { if (j.ok) location.href = j.redirect; else { err.innerHTML = '<div class="flash err"></div>'; err.firstChild.textContent = j.error; btn.disabled = false; document.getElementById('progress').textContent = ''; } })
    .catch(function () { err.innerHTML = '<div class="flash err">Er ging iets mis. Probeer het opnieuw.</div>'; btn.disabled = false; });
};
</script>`);
}

/* ================= printables: counter sign and staff instructions ================= */
function printLayout(title, size, css, body, back) {
  return `<!DOCTYPE html><html lang="nl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex"><title>${esc(title)}</title>
<style>
@page{size:${size};margin:0}
*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}
body{margin:0;background:#2b2b2b;font:16px/1.45 -apple-system,BlinkMacSystemFont,"Segoe UI",system-ui,sans-serif;color:#1a1a1a}
.bar{max-width:820px;margin:0 auto;padding:14px 16px;display:flex;gap:12px;align-items:center;justify-content:space-between;color:#eee;font-size:.95rem}
.bar a{color:#F0A35E}.bar button{font:inherit;font-weight:600;padding:10px 18px;border:0;border-radius:10px;background:#F0A35E;color:#111;cursor:pointer}
.sheet{background:#fff;margin:0 auto 40px;box-shadow:0 10px 40px rgba(0,0,0,.5);overflow:hidden}
@media print{body{background:#fff}.bar{display:none}.sheet{margin:0;box-shadow:none}}
${css}
</style></head><body>
<div class="bar"><a href="${back}">← Terug</a><span>Print op ${size.split(' ')[0]}, schaal 100%</span><button onclick="window.print()">Printen / PDF</button></div>
${body}</body></html>`;
}

function counterSign(biz, publicUrl) {
  const s = biz.settings, c = s.colors, en = s.language === 'en', url = `${publicUrl}/b/${biz.slug}`;
  const L = en
    ? { title: 'Collect stamps', rule: `${s.stampsForReward} stamps = ${s.rewardText}`, s1: 'Scan the QR code with your camera', s2: 'Add the card to your Wallet', s3: 'Show it when you pay', noapp: 'No app needed · works on iPhone and Android' }
    : { title: 'Spaar stempels', rule: `${s.stampsForReward} stempels = ${s.rewardText}`, s1: 'Scan de QR-code met je camera', s2: 'Voeg de kaart toe aan je Wallet', s3: 'Laat hem zien bij het afrekenen', noapp: 'Geen app nodig · werkt op iPhone en Android' };
  const css = `
.sheet{width:148mm;height:210mm;background:${c.background};color:${c.foreground};padding:12mm 12mm 10mm;display:flex;flex-direction:column;align-items:center;text-align:center}
.icon{width:26mm;height:26mm;border-radius:6mm;background:${c.background} url(/img/${biz.slug}/app-icon.png?v=${biz.updated_at}) center/cover;border:0.5mm solid ${c.label}55}
.name{margin-top:4mm;font-size:11pt;letter-spacing:.12em;text-transform:uppercase;color:${c.label}}
h1{font-family:Georgia,serif;font-weight:400;font-size:30pt;line-height:1.05;margin:3mm 0 2mm}
.rule{font-size:14pt;font-weight:600;margin:0 0 6mm}
.qr{background:#fff;padding:4mm;border-radius:5mm;border:1mm solid ${c.foreground}}
.qr svg{display:block;width:58mm;height:58mm}
ol{list-style:none;padding:0;margin:7mm 0 0;display:grid;grid-template-columns:1fr 1fr 1fr;gap:4mm;width:100%}
li{font-size:10pt;line-height:1.3}
li b{display:flex;align-items:center;justify-content:center;width:8mm;height:8mm;margin:0 auto 2mm;border-radius:50%;border:0.4mm solid ${c.foreground};font-size:11pt}
.noapp{margin-top:auto;font-size:9pt;color:${c.label}}`;
  return printLayout(`QR-bordje · ${biz.name}`, 'A5 portrait', css, `
<div class="sheet">
  <div class="icon" role="img" aria-label="${esc(biz.name)}"></div>
  <div class="name">${esc(biz.name)}</div>
  <h1>${esc(L.title)}</h1>
  <p class="rule">${esc(L.rule)}</p>
  <div class="qr">${qrSvg(url, { color: '#111111' })}</div>
  <ol><li><b>1</b>${esc(L.s1)}</li><li><b>2</b>${esc(L.s2)}</li><li><b>3</b>${esc(L.s3)}</li></ol>
  <div class="noapp">${esc(L.noapp)}</div>
</div>`, `/eigenaar/${biz.slug}`);
}

function staffSheet(biz, publicUrl) {
  const s = biz.settings, staffUrl = `${publicUrl}/b/${biz.slug}/staff`;
  const css = `
.sheet{width:210mm;height:297mm;padding:16mm 18mm;display:flex;flex-direction:column}
.head{display:flex;align-items:center;gap:6mm;border-bottom:0.6mm solid ${s.colors.background};padding-bottom:6mm}
.icon{width:18mm;height:18mm;border-radius:4mm;background:${s.colors.background} url(/img/${biz.slug}/app-icon.png?v=${biz.updated_at}) center/cover;flex:none}
h1{font-family:Georgia,serif;font-weight:400;font-size:22pt;margin:0;line-height:1.1}
.sub{color:#555;font-size:11pt}
.top{display:flex;gap:8mm;align-items:center;margin:8mm 0 4mm}
.qr{border:0.6mm solid #111;border-radius:3mm;padding:2mm;flex:none}.qr svg{display:block;width:38mm;height:38mm}
.top p{margin:0 0 2mm}.url{font-family:ui-monospace,Menlo,monospace;font-size:10pt;word-break:break-all}
.pin{margin-top:4mm;font-size:12pt}.pin span{display:inline-block;width:45mm;border-bottom:0.4mm solid #111;margin-left:2mm}
h2{font-size:13pt;margin:7mm 0 2mm;color:${s.colors.background}}
ol{margin:0;padding-left:6mm}li{margin:1.5mm 0;font-size:11pt}
.tip{margin-top:auto;background:#f4f1ec;border-radius:3mm;padding:4mm 5mm;font-size:10pt;color:#333}`;
  return printLayout(`Uitleg personeel · ${biz.name}`, 'A4 portrait', css, `
<div class="sheet">
  <div class="head"><div class="icon"></div><div><h1>De digitale stempelkaart</h1><div class="sub">${esc(biz.name)} · uitleg voor het personeel</div></div></div>
  <div class="top">
    <div class="qr">${qrSvg(staffUrl)}</div>
    <div><p><b>Barista-scherm openen:</b> scan deze QR-code met de telefoon of tablet van de zaak, of ga naar:</p>
    <p class="url">${esc(staffUrl)}</p>
    <p class="pin">Pincode:<span></span></p></div>
  </div>
  <h2>1. Eén keer inloggen</h2>
  <ol><li>Open het barista-scherm en vul de pincode in.</li><li>Je blijft 30 dagen ingelogd op dat apparaat. Tip: zet de pagina op het beginscherm (Delen → Zet op beginscherm).</li></ol>
  <h2>2. Stempel geven</h2>
  <ol><li>Vraag de klant de kaart in zijn Wallet te openen.</li><li>Scan de QR-code op de kaart met de <b>gewone camera</b> en tik op de melding. De kaart opent in het barista-scherm.</li><li>Tik op <b>+1</b> (of +2, +3 bij meer aankopen).</li><li>Geen camera? Typ de 6 tekens onder de QR-code bij “kaartcode”.</li></ol>
  <h2>3. Beloning verzilveren</h2>
  <ol><li>Bij ${s.stampsForReward} stempels verschijnt de knop <b>${esc(s.rewardText)} verzilveren</b>.</li><li>Tik erop als de klant de beloning krijgt. De kaart begint weer bij nul.</li></ol>
  <h2>4. Foutje gemaakt?</h2>
  <ol><li>Tik binnen 10 minuten op <b>Laatste actie ongedaan maken</b>.</li></ol>
  <h2>5. Klant heeft nog geen kaart?</h2>
  <ol><li>Wijs op het QR-bordje bij de kassa. De klant scant het, tikt op “Toevoegen aan Wallet” en heeft meteen een kaart.</li></ol>
  <div class="tip">De stempel staat binnen een paar seconden tot een minuut op de telefoon van de klant. Werkt iets niet? Neem contact op met Spaarstempel.</div>
</div>`, `/eigenaar/${biz.slug}`);
}

function landingPage() {
  return layout('Spaarstempel · digitale stempelkaart', `
<h1>Spaarstempel</h1>
<p>De digitale stempelkaart in Apple Wallet en Google Wallet. Geen app, geen papieren kaartjes.</p>
<a class="btn primary" href="/eigenaar">Inloggen als eigenaar</a>`);
}

function errorPage(msg) { return layout('Spaarstempel', `<h1>Oeps</h1><p>${esc(msg)}</p><p><a href="/">Naar de beginpagina</a></p>`); }

module.exports = { salesPage: require('./sales').salesPage, counterSign, staffSheet, adminImportPage, joinPage, customerCardPage, privacyPage, staffLoginPage, staffHome, staffCardPage, ownerLoginPage, ownerDashboard, adminLoginPage, adminHome, adminBizForm, landingPage, errorPage };
