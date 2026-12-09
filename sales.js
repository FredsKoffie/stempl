// Public sales page for spaarstempel.nl.
const { esc } = require('./texts');
const { qrSvg } = require('./qr');

const FREDS = 'https://www.fredskoffie.nl/cdn/shop/files/';
const PRICE = { setup: 199, month: 34, year: 340 };
const brand = require('./brand');
const inline = (svg, cls, label) => svg.replace('<svg ', `<svg class="${cls}" role="img" aria-label="${label}" `).replace(/ width="\d+" height="\d+"/, '');

// Stamp row drawn in CSS: n filled of total.
const dots = (n, total, filled, empty) => Array.from({ length: total }, (_, i) =>
  `<i style="${i < n ? `background:${filled}` : `box-shadow:inset 0 0 0 1.5px ${empty}`}"></i>`).join('');

const ICONS = {
  scissors: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M20 4 8.1 15.9M14.5 14.5 20 20M8.1 8.1 12 12"/></svg>',
  bread: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M5 11a4 4 0 0 1 2-7.5c1.5 0 2.6.6 3.3 1.5h3.4c.7-.9 1.8-1.5 3.3-1.5a4 4 0 0 1 2 7.5V19a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-8Z"/><path d="M9 9.5v3M12 9v3M15 9.5v3"/></svg>',
  leaf: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M5 19c0-8 5-13 14-14-1 9-6 14-14 14Z"/><path d="M5 19 13 11"/></svg>',
};

function exampleCard({ name, kind, color, fg, label, icon, n, total, reward, ex = 'voorbeeld' }) {
  return `<figure class="ex" style="--c:${color};--f:${fg};--l:${label}">
  <div class="ex-top"><span class="ex-ico">${ICONS[icon]}</span><b>${esc(name)}</b><span class="ex-n">${n}/${total}</span></div>
  <div class="ex-dots" style="grid-template-columns:repeat(${Math.ceil(total / (total > 6 ? 2 : 1))},1fr)">${dots(n, total, fg, label)}</div>
  <div class="ex-foot"><span>${esc(reward)}</span><em>${esc(ex)}</em></div>
  <figcaption>${esc(kind)}</figcaption>
</figure>`;
}

function phone(biz, publicUrl, lang = 'nl') {
  const E = lang === 'en';
  if (!biz) return '';
  const c = biz.settings.colors, v = biz.updated_at, N = biz.settings.stampsForReward, n = Math.min(6, N);
  const en = biz.settings.language === 'en';
  return `<div class="phone" aria-label="${E ? `An iPhone with the ${esc(biz.name)} stamp card in Apple Wallet` : `Een iPhone met de stempelkaart van ${esc(biz.name)} in Apple Wallet`}" role="img">
  <div class="notch"></div>
  <div class="note"><img src="/img/${biz.slug}/icon@3x.png?v=${v}" alt=""><div><b>${esc(biz.name)}</b><span>${E ? `Fancy a coffee? ${N - n} more stamps until your free coffee.` : `Zin in koffie? Nog ${N - n} stempels tot je gratis koffie.`}</span></div><small>${E ? 'now' : 'nu'}</small></div>
  <div class="pass" style="background:${c.background};color:${c.foreground}">
    <div class="pass-top"><img src="/img/${biz.slug}/logo@3x.png?v=${v}" alt="${esc(biz.name)}"><div class="pass-h"><span style="color:${c.label}">${en ? 'STAMPS' : 'STEMPELS'}</span><b>${n}/${N}</b></div></div>
    <img class="pass-strip" src="/img/${biz.slug}/strip-${n}@3x.png?v=${v}" alt="">
    <div class="pass-row"><div><span style="color:${c.label}">${en ? 'NAME' : 'NAAM'}</span>Sanne</div><div><span style="color:${c.label}">${en ? 'REWARD' : 'BELONING'}</span>${esc(biz.settings.rewardText)}</div></div>
    <div class="pass-qr">${qrSvg(`${publicUrl}/b/${biz.slug}`)}<small>K7QF2M</small></div>
  </div>
</div>`;
}


// Landing pages per type of business, for people searching e.g. "digitale stempelkaart kapper".
const NICHES = {
  'stempelkaart-kapper': {
    word: 'kapsalon of barbershop', title: 'Digitale stempelkaart voor kappers en barbershops',
    desc: 'Digitale stempelkaart voor je kapsalon of barbershop: klanten sparen knipbeurten in Apple Wallet of Google Wallet, zonder app. Met herinnering als ze langslopen.',
    h1: 'De digitale stempelkaart voor je kapsalon of barbershop.',
    lead: 'Je klanten sparen knipbeurten op hun telefoon. Geen kaartjes die in een jaszak verdwijnen, en jij ziet wie er vaak terugkomt.',
    why: [
      ['Klanten komen vaker terug', 'Een volle kaart is een reden om bij jou te blijven knippen. De kaart staat in de Wallet, dus de klant heeft hem altijd bij zich.'],
      ['Een herinnering op het juiste moment', 'Loopt een klant langs je zaak, dan verschijnt de kaart op het vergrendelscherm: “Tijd voor de kapper? Nog 1 knipbeurt tot je volgende gratis is.”'],
      ['Werkt naast je afsprakensysteem', 'Je gebruikt gewoon je eigen agenda. Na de knipbeurt scan je de kaart en tik je op +1.'],
    ],
  },
  'stempelkaart-koffiebar': {
    word: 'koffiebar', title: 'Digitale stempelkaart voor koffiebars en cafés',
    desc: 'Digitale koffiekaart voor je koffiebar of café: klanten sparen in Apple Wallet of Google Wallet, zonder app. Bij Fred\'s Koffie in Amsterdam sparen al 62 vaste klanten.',
    h1: 'De digitale koffiekaart voor je koffiebar.',
    lead: 'Elke tiende koffie gratis, zonder papieren kaartjes. Je klanten sparen op hun telefoon en jij geeft een stempel met één tik.',
    why: [
      ['Begonnen in een koffiebar', 'Spaarstempel is ontstaan bij Fred\'s Koffie in Amsterdam Oud-West. Daar sparen al 62 vaste klanten digitaal.'],
      ['Snel aan de kassa', 'Scan de kaart met de telefoon of tablet van de zaak en tik op +1. Dat is sneller dan een stempel zetten.'],
      ['Een reden om binnen te lopen', 'Loopt een klant langs, dan verschijnt de kaart op het vergrendelscherm: “Zin in koffie? Nog 2 stempels tot je gratis cappuccino.”'],
    ],
  },
  'stempelkaart-bakker': {
    word: 'bakkerij', title: 'Digitale spaarkaart voor bakkers',
    desc: 'Digitale spaarkaart voor je bakkerij: klanten sparen voor gratis brood in Apple Wallet of Google Wallet, zonder app. Binnen een dag live.',
    h1: 'De digitale spaarkaart voor je bakkerij.',
    lead: 'Laat vaste klanten sparen voor een gratis brood of taartje. De kaart staat op hun telefoon, dus hij raakt nooit kwijt.',
    why: [
      ['Vaste klanten belonen', 'Kies zelf de beloning: bijvoorbeeld het tiende brood gratis of een taartje na acht bezoeken.'],
      ['Acties als het jou uitkomt', 'Nieuw seizoensbrood of vandaag verse oliebollen? Stuur al je kaarthouders een bericht vanuit je dashboard. Dat is optioneel.'],
      ['Geen gedoe in de drukte', 'Scannen en +1 tikken kost een paar seconden, ook met een rij voor de toonbank.'],
    ],
  },
  'stempelkaart-lunchroom': {
    word: 'lunchroom', title: 'Digitale stempelkaart voor lunchrooms en broodjeszaken',
    desc: 'Digitale stempelkaart voor je lunchroom, broodjeszaak of juicebar: klanten sparen in Apple Wallet of Google Wallet, zonder app.',
    h1: 'De digitale stempelkaart voor je lunchroom.',
    lead: 'Van broodjes tot smoothies: je klanten sparen op hun telefoon en komen vaker terug voor de lunch.',
    why: [
      ['Lunchgasten worden vaste gasten', 'Wie bij jou spaart, haalt zijn lunch minder snel ergens anders.'],
      ['Een melding rond lunchtijd', 'Loopt een klant langs, dan verschijnt de kaart: “Trek in lunch? Nog 2 stempels tot je gratis broodje.”'],
      ['Inzicht in je drukte', 'In je dashboard zie je op welke dagen je vaste klanten komen en hoe vaak.'],
    ],
  },
  'stempelkaart-nagelstudio': {
    word: 'salon', title: 'Digitale stempelkaart voor nagelstudio\'s en beautysalons',
    desc: 'Digitale stempelkaart voor je nagelstudio of beautysalon: klanten sparen behandelingen in Apple Wallet of Google Wallet, zonder app.',
    h1: 'De digitale stempelkaart voor je nagelstudio of salon.',
    lead: 'Beloon klanten die steeds terugkomen voor hun nagels, wimpers of brows. Ze sparen op hun telefoon, jij geeft een stempel met één tik.',
    why: [
      ['Klanten blijven bij jou', 'Een spaarkaart geeft een extra reden om de volgende afspraak weer bij jou te maken.'],
      ['Een herinnering voor de volgende afspraak', 'Loopt een klant langs, dan verschijnt de kaart op het vergrendelscherm met hoeveel behandelingen ze nog nodig heeft.'],
      ['Jouw stijl', 'De kaart krijgt je eigen logo, kleuren en beloning.'],
    ],
  },
};

// English versions of the landing pages, served at /en/<slug>.
const NICHES_EN = {
  'stempelkaart-kapper': {
    word: 'hair salon or barbershop', title: 'Digital stamp card for hair salons and barbershops',
    desc: 'Digital stamp card for your hair salon or barbershop: customers collect haircuts in Apple Wallet or Google Wallet, no app needed. With a reminder when they walk by.',
    h1: 'The digital stamp card for your hair salon or barbershop.',
    lead: 'Your customers collect haircuts on their phone. No cards that get lost in a coat pocket, and you see who keeps coming back.',
    why: [
      ['Customers come back more often', 'A full card is a reason to keep getting their hair cut with you. The card lives in their Wallet, so they always have it with them.'],
      ['A reminder at the right moment', 'When a customer walks past your shop, the card appears on their lock screen: “Time for a haircut? 1 more until your next one is free.”'],
      ['Works alongside your booking system', 'Keep using your own calendar. After the haircut, scan the card and tap +1.'],
    ],
  },
  'stempelkaart-koffiebar': {
    word: 'coffee bar', title: 'Digital stamp card for coffee bars and cafés',
    desc: 'Digital coffee card for your coffee bar or café: customers collect stamps in Apple Wallet or Google Wallet, no app needed. 62 regulars already collect at Fred\'s Koffie in Amsterdam.',
    h1: 'The digital coffee card for your coffee bar.',
    lead: 'Every tenth coffee free, without paper cards. Your customers collect on their phone and you give a stamp with one tap.',
    why: [
      ['Started in a coffee bar', 'Spaarstempel began at Fred\'s Koffie in Amsterdam Oud-West, where 62 regulars already collect digitally.'],
      ['Quick at the till', 'Scan the card with the shop\'s phone or tablet and tap +1. That\'s faster than stamping a paper card.'],
      ['A reason to walk in', 'When a customer walks by, the card appears on their lock screen: “Fancy a coffee? 2 more stamps until your free cappuccino.”'],
    ],
  },
  'stempelkaart-bakker': {
    word: 'bakery', title: 'Digital loyalty card for bakeries',
    desc: 'Digital loyalty card for your bakery: customers collect towards free bread in Apple Wallet or Google Wallet, no app needed. Live within a day.',
    h1: 'The digital loyalty card for your bakery.',
    lead: 'Let regulars collect towards a free loaf or pastry. The card is on their phone, so it never gets lost.',
    why: [
      ['Reward your regulars', 'Choose your own reward: for example, the tenth loaf free or a pastry after eight visits.'],
      ['Promotions when it suits you', 'New seasonal bread or fresh doughnuts today? Send all your cardholders a message from your dashboard. Entirely optional.'],
      ['No hassle when it\'s busy', 'Scanning and tapping +1 takes a few seconds, even with a queue at the counter.'],
    ],
  },
  'stempelkaart-lunchroom': {
    word: 'lunch spot', title: 'Digital stamp card for lunch spots and sandwich shops',
    desc: 'Digital stamp card for your lunch spot, sandwich shop or juice bar: customers collect stamps in Apple Wallet or Google Wallet, no app needed.',
    h1: 'The digital stamp card for your lunch spot.',
    lead: 'From sandwiches to smoothies: your customers collect on their phone and come back for lunch more often.',
    why: [
      ['Lunch guests become regulars', 'People who collect stamps with you are less likely to get lunch somewhere else.'],
      ['A notification around lunchtime', 'When a customer walks by, the card appears: “Hungry? 2 more stamps until your free sandwich.”'],
      ['See when it\'s busy', 'Your dashboard shows which days your regulars come in and how often.'],
    ],
  },
  'stempelkaart-nagelstudio': {
    word: 'salon', title: 'Digital stamp card for nail studios and beauty salons',
    desc: 'Digital stamp card for your nail studio or beauty salon: customers collect treatments in Apple Wallet or Google Wallet, no app needed.',
    h1: 'The digital stamp card for your nail studio or salon.',
    lead: 'Reward customers who keep coming back for their nails, lashes or brows. They collect on their phone, you give a stamp with one tap.',
    why: [
      ['Customers stay with you', 'A loyalty card gives them one more reason to book their next appointment with you.'],
      ['A reminder for the next appointment', 'When a customer walks by, the card appears on their lock screen showing how many treatments they still need.'],
      ['Your style', 'The card gets your own logo, colours and reward.'],
    ],
  },
};

function bodyNL({ FAQ, sent }) {
  return `<section id="hoe" class="rule"><div class="wrap">
  <h2>Zo werkt het</h2>
  <p class="lead">Je klanten hoeven niets te downloaden. Het werkt op elke iPhone en Android-telefoon.</p>
  <div class="steps">
    <div><h3>Klant scant de QR-code</h3><p>Bij de kassa hangt een bordje. De klant scant het met de camera en tikt op “Toevoegen aan Wallet”. Dat duurt tien seconden.</p></div>
    <div><h3>Jij geeft een stempel</h3><p>Scan de kaart van de klant met de telefoon of tablet van de zaak en tik op +1. De stempel staat direct op de telefoon van de klant.</p></div>
    <div><h3>Kaart vol, beloning</h3><p>Bij een volle kaart krijgt de klant een melding. Jij verzilvert de beloning en de kaart begint opnieuw.</p></div>
  </div>
</div></section>

<section class="story"><div class="wrap story-grid">
  <div class="photos">
    <img src="${FREDS}freds-koffie-gevel-amsterdam.jpg?width=700" alt="De gevel van Fred's Koffie aan de Tollensstraat in Amsterdam" loading="lazy">
    <img src="${FREDS}freds-koffie-espressomachine-bloemen.jpg?width=600" alt="De espressomachine van Fred's Koffie" loading="lazy">
    <img src="${FREDS}freds-koffie-klanten-buiten.jpg?width=600" alt="Klanten voor Fred's Koffie" loading="lazy">
  </div>
  <div>
    <h2>Begonnen in onze eigen koffiebar</h2>
    <p>Bij Fred's Koffie in Amsterdam Oud-West raakten klanten hun papieren kaartje steeds kwijt. Dus bouwden we een digitale versie. Die werkt zo goed dat we hem nu ook aan andere zaken aanbieden.</p>
    <div class="big"><b>62</b><span>vaste klanten sparen al digitaal bij Fred's</span></div>
    <div class="founder"><div class="face" role="img" aria-label="Foto van Nino"></div><div><b>Nino, oprichter van Spaarstempel</b><span>Ik richt je kaart persoonlijk in en ben bereikbaar als er iets is.</span></div></div>
  </div>
</div></section>

<section class="rule"><div class="wrap two">
  <div><h2>Wat je krijgt</h2><p class="lead">Wij regelen de techniek. Jij hoeft alleen stempels te geven.</p></div>
  <ul class="gets">
    <li><b>Een kaart in je eigen stijl</b><span>Met je logo, je kleuren en je eigen beloning.</span></li>
    <li><b>Een persoonlijke melding als klanten in de buurt zijn</b><span>Loopt een klant langs je zaak, dan verschijnt je kaart op het vergrendelscherm: “Zin in koffie? Nog 2 stempels tot je gratis cappuccino.” of “Tijd voor de kapper? Nog 1 knipbeurt tot je volgende gratis is.”</span></li>
    <li><b>Zien hoe vaak klanten terugkomen</b><span>In je eigen dashboard zie je hoeveel vaste klanten je hebt, hoe vaak ze terugkomen, op welke dagen het druk is en hoeveel beloningen er zijn verzilverd.</span></li>
    <li><b>Optioneel: acties en deals versturen</b><span>Wil je iets laten weten? Stuur al je kaarthouders een bericht vanuit je dashboard, zoals “Deze week dubbele stempels!” of “Nieuw op de kaart: pompoensoep”. Het komt binnen als melding op hun telefoon. Hoeft niet, maar kan altijd.</span></li>
    <li><b>Een kassascherm</b><span>Werkt in de browser van elke telefoon of tablet, beveiligd met een pincode.</span></li>
    <li><b>QR-bordje en uitleg voor je personeel</b><span>Printklaar, zodat je dezelfde dag kunt beginnen.</span></li>
  </ul>
</div></section>

<section id="prijs" class="rule"><div class="wrap">
  <div class="price">
    <div><h2>Eén prijs, alles geregeld</h2><div class="amount">€${PRICE.month}<small> per maand</small></div>
    <p class="lead" style="margin-top:14px">Plus €${PRICE.setup} eenmalig voor het opzetten. Liever per jaar? Dan betaal je €${PRICE.year}, twee maanden gratis.</p>
    <p class="offer"><b>Startersaanbod:</b> de eerste 5 zaken betalen €99 in plaats van €${PRICE.setup} opstartkosten.</p>
    <p class="guarantee"><b>30 dagen niet tevreden, geld terug.</b> Je krijgt dan alles terug, ook de opstartkosten.</p>
    <a class="btn solid" href="#contact">Plan een demo</a></div>
    <ul class="checks"><li>We ontwerpen je kaart met je eigen logo, kleuren en beloning</li><li>QR-bordje en uitleg voor je personeel, printklaar</li><li>Onbeperkt klanten en stempels</li><li>Apple Wallet en Google Wallet</li><li>Kassascherm en dashboard met je vaste klanten</li><li>Meldingen in de buurt en acties versturen</li><li>Persoonlijke hulp als er iets is</li><li>Maandelijks opzegbaar</li></ul>
  </div>
</div></section>

<section id="vragen" class="rule"><div class="wrap two">
  <h2>Vragen</h2>
  <div>
    ${FAQ.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('\n    ')}
  </div>
</div></section>

<section id="contact" class="rule"><div class="wrap two">
  <div><h2>Zien hoe het werkt?</h2><p class="lead">Laat je gegevens achter. Ik neem binnen een werkdag contact op en laat het je in tien minuten zien, bij jou in de zaak of online.</p>
    <div class="mini"><div class="face" role="img" aria-label="Foto van Nino"></div><span>Nino, Spaarstempel</span></div></div>
  ${sent ? `<div class="thanks" role="status"><h3>Bedankt, je aanvraag is verstuurd.</h3><p>Ik neem binnen een werkdag contact met je op.</p></div>` : `
  <form method="post" action="/aanvraag">
    <label for="f-name">Je naam</label><input id="f-name" name="name" autocomplete="name" maxlength="80">
    <label for="f-biz">Naam van je zaak</label><input id="f-biz" name="business" autocomplete="organization" maxlength="120">
    <label for="f-contact">Telefoon of e-mail</label><input id="f-contact" name="contact" required maxlength="120" autocomplete="email">
    <label for="f-msg">Wat voor zaak heb je? (optioneel)</label><textarea id="f-msg" name="message" maxlength="1000" placeholder="Bijvoorbeeld: kapsalon in Utrecht, nu met papieren kaartjes"></textarea>
    <label class="hp" aria-hidden="true">Laat leeg<input name="website" tabindex="-1" autocomplete="off"></label>
    <p style="margin:20px 0 0"><button class="btn solid" type="submit">Demo aanvragen</button></p>
  </form>`}
</div></section>

`;
}
function bodyEN({ FAQ, sent }) {
  return `<section id="hoe" class="rule"><div class="wrap">
  <h2>How it works</h2>
  <p class="lead">Your customers don't need to download anything. It works on every iPhone and Android phone.</p>
  <div class="steps">
    <div><h3>Customer scans the QR code</h3><p>There's a sign at the till. The customer scans it with their camera and taps “Add to Wallet”. It takes ten seconds.</p></div>
    <div><h3>You give a stamp</h3><p>Scan the customer's card with the shop's phone or tablet and tap +1. The stamp appears on the customer's phone straight away.</p></div>
    <div><h3>Full card, reward</h3><p>When the card is full, the customer gets a notification. You redeem the reward and the card starts again.</p></div>
  </div>
</div></section>

<section class="story"><div class="wrap story-grid">
  <div class="photos">
    <img src="${FREDS}freds-koffie-gevel-amsterdam.jpg?width=700" alt="The front of Fred's Koffie on Tollensstraat in Amsterdam" loading="lazy">
    <img src="${FREDS}freds-koffie-espressomachine-bloemen.jpg?width=600" alt="The espresso machine at Fred's Koffie" loading="lazy">
    <img src="${FREDS}freds-koffie-klanten-buiten.jpg?width=600" alt="Customers outside Fred's Koffie" loading="lazy">
  </div>
  <div>
    <h2>Started in our own coffee bar</h2>
    <p>At Fred's Koffie in Amsterdam Oud-West, customers kept losing their paper cards. So we built a digital version. It works so well that we now offer it to other businesses too.</p>
    <div class="big"><b>62</b><span>regulars already collect digitally at Fred's</span></div>
    <div class="founder"><div class="face" role="img" aria-label="Photo of Nino"></div><div><b>Nino, founder of Spaarstempel</b><span>I set up your card personally and I'm there if anything comes up.</span></div></div>
  </div>
</div></section>

<section class="rule"><div class="wrap two">
  <div><h2>What you get</h2><p class="lead">We handle the tech. All you do is give stamps.</p></div>
  <ul class="gets">
    <li><b>A card in your own style</b><span>With your logo, your colours and your own reward.</span></li>
    <li><b>A personal notification when customers are nearby</b><span>When a customer walks past your shop, your card appears on their lock screen: “Fancy a coffee? 2 more stamps until your free cappuccino.” or “Time for a haircut? 1 more until your next one is free.”</span></li>
    <li><b>See how often customers come back</b><span>Your own dashboard shows how many regulars you have, how often they return, which days are busy and how many rewards have been redeemed.</span></li>
    <li><b>Optional: send promotions and deals</b><span>Got news? Send all your cardholders a message from your dashboard, like “Double stamps this week!” or “New on the menu: pumpkin soup”. It arrives as a notification on their phone. Never required, always possible.</span></li>
    <li><b>A till screen</b><span>Works in the browser of any phone or tablet, protected with a PIN.</span></li>
    <li><b>QR sign and instructions for your staff</b><span>Print-ready, so you can start the same day.</span></li>
  </ul>
</div></section>

<section id="prijs" class="rule"><div class="wrap">
  <div class="price">
    <div><h2>One price, everything included</h2><div class="amount">€${PRICE.month}<small> a month</small></div>
    <p class="lead" style="margin-top:14px">Plus a one-off €${PRICE.setup} for setup. Prefer to pay yearly? Then it's €${PRICE.year}, two months free.</p>
    <p class="offer"><b>Launch offer:</b> the first 5 businesses pay €99 instead of €${PRICE.setup} for setup.</p>
    <p class="guarantee"><b>Not happy within 30 days? Money back.</b> You get everything back, including the setup fee.</p>
    <a class="btn solid" href="#contact">Book a demo</a></div>
    <ul class="checks"><li>We design your card with your own logo, colours and reward</li><li>Print-ready QR sign and instructions for your staff</li><li>Unlimited customers and stamps</li><li>Apple Wallet and Google Wallet</li><li>Till screen and dashboard with your regulars</li><li>Nearby notifications and promotions</li><li>Personal help when you need it</li><li>Cancel monthly</li></ul>
  </div>
</div></section>

<section id="vragen" class="rule"><div class="wrap two">
  <h2>Questions</h2>
  <div>
    ${FAQ.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('\n    ')}
  </div>
</div></section>

<section id="contact" class="rule"><div class="wrap two">
  <div><h2>Want to see how it works?</h2><p class="lead">Leave your details. I'll get in touch within one working day and show you in ten minutes, at your shop or online.</p>
    <div class="mini"><div class="face" role="img" aria-label="Photo of Nino"></div><span>Nino, Spaarstempel</span></div></div>
  ${sent ? `<div class="thanks" role="status"><h3>Thanks, your request has been sent.</h3><p>I'll get in touch within one working day.</p></div>` : `
  <form method="post" action="/aanvraag">
    <input type="hidden" name="lang" value="en">
    <label for="f-name">Your name</label><input id="f-name" name="name" autocomplete="name" maxlength="80">
    <label for="f-biz">Business name</label><input id="f-biz" name="business" autocomplete="organization" maxlength="120">
    <label for="f-contact">Phone or email</label><input id="f-contact" name="contact" required maxlength="120" autocomplete="email">
    <label for="f-msg">What kind of business do you have? (optional)</label><textarea id="f-msg" name="message" maxlength="1000" placeholder="For example: hair salon in Utrecht, currently using paper cards"></textarea>
    <label class="hp" aria-hidden="true">Leave empty<input name="website" tabindex="-1" autocomplete="off"></label>
    <p style="margin:20px 0 0"><button class="btn solid" type="submit">Request a demo</button></p>
  </form>`}
</div></section>

`;
}

function salesPage({ sent, demo, publicUrl, niche, verify, lang = 'nl' }) {
  const E = lang === 'en';
  const t = (nl, en) => (E ? en : nl);
  const N = niche ? (E ? NICHES_EN : NICHES)[niche] : null;
  const pathFor = (l) => `${l === 'en' ? '/en' : ''}/${niche || ''}`.replace(/(.)\/$/, '$1');
  const canonical = publicUrl + pathFor(lang);
  const title = N ? `${N.title} | Spaarstempel` : t('Digitale stempelkaart voor je zaak | Spaarstempel', 'Digital stamp card for your business | Spaarstempel');
  const desc = N ? N.desc : t(`Digitale stempelkaart voor koffiebars, kappers, bakkers en andere zaken met vaste klanten. In Apple Wallet en Google Wallet, zonder app. €${PRICE.month} per maand, 30 dagen geld-terug-garantie.`, `Digital stamp card for coffee bars, hair salons, bakeries and other businesses with regulars. In Apple Wallet and Google Wallet, no app needed. €${PRICE.month} a month, 30-day money-back guarantee.`);
  const FAQ = E ? [
    ['Do my customers need to download an app?', 'No. The card goes into Apple Wallet or Google Wallet, which are already on every iPhone and most Android phones.'],
    ['What do I need in my shop?', 'Just a phone or tablet with internet and a camera to scan customers\' cards. And a spot for the QR sign.'],
    ['How quickly can I start?', 'Send us your logo, colours and reward. Your card is usually ready the same day.'],
    ['Can I change things later?', 'Yes. You can change colours, reward or logo at any time. The cards on your customers\' phones update automatically.'],
    ['What about privacy?', 'We store as little as possible: a card code, the stamps and optionally a first name. We don\'t sell or share anything, and we don\'t track where customers are.'],
    ['Can I cancel?', 'Yes, monthly. And if you\'re not happy within 30 days, you get everything back, including the setup fee.'],
  ] : [
    ['Moeten mijn klanten een app downloaden?', 'Nee. De kaart komt in Apple Wallet of Google Wallet. Die staan al op elke iPhone en de meeste Android-telefoons.'],
    ['Wat heb ik nodig in de zaak?', 'Alleen een telefoon of tablet met internet en een camera, om de kaarten van klanten te scannen. En een plek voor het QR-bordje.'],
    ['Hoe snel kan ik beginnen?', 'Stuur ons je logo, kleuren en beloning. Meestal staat je kaart dezelfde dag klaar.'],
    ['Kan ik later iets aanpassen?', 'Ja. Kleuren, beloning of logo veranderen kan altijd. De kaarten op de telefoons van je klanten worden vanzelf bijgewerkt.'],
    ['Hoe zit het met privacy?', 'We bewaren zo weinig mogelijk: een kaartcode, de stempels en eventueel een voornaam. We verkopen of delen niets, en we volgen niet waar klanten zijn.'],
    ['Kan ik opzeggen?', 'Ja, maandelijks. En ben je binnen 30 dagen niet tevreden, dan krijg je alles terug, ook de opstartkosten.'],
  ];
  const ld = [
    { '@context': 'https://schema.org', '@type': 'Organization', name: 'Spaarstempel', url: publicUrl, logo: `${publicUrl}/app-icon.png`, email: 'spaarstempel@gmail.com', founder: { '@type': 'Person', name: 'Nino' }, areaServed: 'NL' },
    { '@context': 'https://schema.org', '@type': 'Service', name: N ? N.title : t('Digitale stempelkaart', 'Digital stamp card'), serviceType: t('Digitale stempelkaart in Apple Wallet en Google Wallet', 'Digital stamp card in Apple Wallet and Google Wallet'), provider: { '@type': 'Organization', name: 'Spaarstempel', url: publicUrl }, areaServed: 'NL', offers: { '@type': 'Offer', price: String(PRICE.month), priceCurrency: 'EUR', description: t(`€${PRICE.month} per maand plus €${PRICE.setup} eenmalig, 30 dagen geld-terug-garantie`, `€${PRICE.month} a month plus a one-off €${PRICE.setup}, 30-day money-back guarantee`) } },
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: FAQ.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
  ];
  const demoLink = demo ? `/b/${demo.slug}` : null;
  const langSwitch = `<a class="lang" href="${pathFor(E ? 'nl' : 'en')}" hreflang="${E ? 'nl' : 'en'}" aria-label="${E ? 'Bekijk deze pagina in het Nederlands' : 'View this page in English'}"><span class="${E ? '' : 'on'}">NL</span><span class="${E ? 'on' : ''}">EN</span><i class="${E ? 'en' : ''}"></i></a>`;
  return `<!DOCTYPE html><html lang="${lang}"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${canonical}">
<link rel="alternate" hreflang="nl" href="${publicUrl + pathFor('nl')}"><link rel="alternate" hreflang="en" href="${publicUrl + pathFor('en')}"><link rel="alternate" hreflang="x-default" href="${publicUrl + pathFor('nl')}">
${verify ? `<meta name="google-site-verification" content="${esc(verify)}">` : ''}
<meta property="og:type" content="website"><meta property="og:site_name" content="Spaarstempel"><meta property="og:locale" content="${t('nl_NL', 'en_GB')}">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${canonical}"><meta property="og:image" content="${publicUrl}/og.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>
<meta name="theme-color" content="#EDF1EC">
<link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/app-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500;12..96,700;12..96,800&family=Instrument+Sans:wght@400;500;600&display=swap" rel="stylesheet">
<style>
:root{--paper:#EDF1EC;--white:#fff;--ink:#3333C7;--ink-deep:#24249A;--text:#1C1E26;--muted:#5D6170;--line:#CBD3CC;--red:#E2483D}
*{box-sizing:border-box}html{scroll-behavior:smooth}
body{margin:0;background:var(--paper);color:var(--text);font:17px/1.6 "Instrument Sans",system-ui,sans-serif;-webkit-font-smoothing:antialiased;overflow-x:hidden}
a{color:var(--ink)}:focus-visible{outline:3px solid var(--ink);outline-offset:3px;border-radius:4px}
img{max-width:100%;display:block}
.wrap{max-width:1120px;margin:0 auto;padding:0 24px}
h1,h2,h3{font-family:"Bricolage Grotesque",system-ui,sans-serif;letter-spacing:-.02em;line-height:1.05;margin:0}
h1{font-size:clamp(2.6rem,6vw,4.6rem);font-weight:800}
h2{font-size:clamp(2rem,3.8vw,2.9rem);font-weight:700;margin-bottom:.45em}
h3{font-size:1.25rem;font-weight:700;margin-bottom:.3em}
p{margin:0 0 1em;max-width:60ch}.lead{font-size:1.2rem;color:var(--muted)}
.btn{white-space:nowrap;display:inline-flex;align-items:center;justify-content:center;min-height:52px;padding:12px 24px;border-radius:999px;font:600 1.02rem "Instrument Sans",sans-serif;text-decoration:none;border:2px solid var(--ink);cursor:pointer}
.btn.solid{background:var(--ink);color:#fff}.btn.solid:hover{background:var(--ink-deep);border-color:var(--ink-deep)}
.btn.line{background:transparent;color:var(--ink)}.btn.line:hover{background:var(--white)}
nav{display:flex;justify-content:space-between;align-items:center;padding:22px 0}
.mark{display:flex;align-items:center;gap:10px;font:800 1.3rem "Bricolage Grotesque",sans-serif;color:var(--text);text-decoration:none;letter-spacing:-.02em}
.mark .logo{height:38px;width:auto;display:block}
.lang{position:relative;display:inline-grid;grid-template-columns:1fr 1fr;background:var(--white);border:1.5px solid var(--line);border-radius:999px;padding:3px;text-decoration:none;font:600 .82rem "Instrument Sans",sans-serif;line-height:1}
.lang span{position:relative;z-index:1;padding:7px 11px;color:var(--muted);text-align:center;transition:color .2s}.lang span.on{color:#fff}
.lang i{position:absolute;top:3px;bottom:3px;left:3px;width:calc(50% - 3px);border-radius:999px;background:var(--ink);transition:transform .2s ease}.lang i.en{transform:translateX(100%)}
.lang:hover{border-color:var(--ink)}
nav .links{display:flex;gap:22px;align-items:center;font-weight:500}nav .links a{color:var(--text);text-decoration:none}nav .links a:hover{color:var(--ink)}
section{padding:96px 0}
/* hero */
.hero{display:grid;grid-template-columns:1.05fr .95fr;gap:40px;align-items:center;padding:28px 0 72px}
.hero .lead{margin:22px 0 28px}.cta{display:flex;gap:12px;flex-wrap:wrap}
.facts{display:flex;gap:26px;flex-wrap:wrap;margin-top:30px;color:var(--muted);font-size:.98rem}
.facts b{color:var(--text)}
.stage{position:relative;display:flex;justify-content:center;padding:10px 0}
.stage::before{content:"";position:absolute;width:440px;height:440px;border-radius:50%;background:var(--ink);top:50%;left:50%;transform:translate(-50%,-50%);opacity:.95}
.phone{position:relative;width:300px;border-radius:46px;background:#15151b;padding:14px;box-shadow:0 40px 80px -30px rgba(20,20,80,.6),inset 0 0 0 2px #2c2c36;z-index:1}
.notch{position:absolute;top:22px;left:50%;transform:translateX(-50%);width:86px;height:24px;border-radius:20px;background:#000;z-index:3}
.note{position:absolute;left:-84px;bottom:250px;width:270px;display:flex;gap:10px;align-items:center;background:rgba(255,255,255,.96);backdrop-filter:blur(8px);border-radius:18px;padding:10px 12px;box-shadow:0 18px 40px -16px rgba(0,0,0,.45);z-index:4;font-size:.8rem;line-height:1.3;color:#111;animation:drop .6s cubic-bezier(.2,1.4,.4,1) .9s both}
.note img{width:34px;height:34px;border-radius:9px}.note b{display:block;font-size:.82rem}.note span{color:#444}.note small{margin-left:auto;align-self:flex-start;color:#888}
@keyframes drop{from{opacity:0;transform:translateY(-16px) scale(.96)}to{opacity:1;transform:none}}
.pass{border-radius:32px;padding:56px 14px 16px;min-height:560px;display:flex;flex-direction:column;gap:10px}
.pass-top{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:0 4px}
.pass-top img{height:30px;width:auto;max-width:140px}
.pass-h{text-align:right;line-height:1.1}.pass-h span{display:block;font-size:.62rem;font-weight:600;letter-spacing:.04em}.pass-h b{font-size:1.35rem}
.pass-strip{width:calc(100% + 28px);margin:0 -14px;max-width:none}
.pass-row{display:flex;justify-content:space-between;gap:10px;padding:2px 4px;font-size:.92rem}
.pass-row span{display:block;font-size:.62rem;font-weight:600;letter-spacing:.04em}
.pass-row div:last-child{text-align:right}
.pass-qr{margin:auto auto 0;background:#fff;border-radius:10px;padding:8px 8px 4px;width:150px;text-align:center}
.pass-qr svg{width:134px;height:134px}.pass-qr small{font-size:.7rem;color:#333}
/* examples */
.examples{padding:72px 0 96px}
.ex-row{display:grid;grid-template-columns:repeat(3,1fr);gap:22px;margin-top:36px}
.ex{margin:0;background:var(--c);color:var(--f);border-radius:22px;padding:20px 20px 16px;box-shadow:0 24px 50px -28px rgba(0,0,0,.45);position:relative}
.ex:nth-child(1){transform:rotate(-2deg)}.ex:nth-child(3){transform:rotate(2deg)}
.ex-top{display:flex;align-items:center;gap:10px;margin-bottom:16px}
.ex-ico{width:34px;height:34px;border-radius:10px;display:grid;place-items:center;background:color-mix(in srgb,var(--f) 18%,transparent)}.ex-ico svg{width:20px;height:20px}
.ex-top b{font:700 1.08rem "Bricolage Grotesque",sans-serif}.ex-n{margin-left:auto;font-weight:600}
.ex-dots{display:grid;gap:9px;padding:0 6%}.ex-dots i{aspect-ratio:1;border-radius:50%;display:block}
.ex-foot{display:flex;justify-content:space-between;align-items:center;margin-top:16px;font-size:.92rem}
.ex-foot em{font-style:normal;font-size:.75rem;opacity:.7;border:1px solid currentColor;border-radius:99px;padding:1px 8px}
.ex figcaption{position:absolute;bottom:-34px;left:4px;color:var(--muted);font-size:.92rem}
/* steps */
.steps{display:grid;grid-template-columns:repeat(3,1fr);gap:40px;margin-top:40px;counter-reset:s}
.steps div{counter-increment:s}
.steps div::before{content:counter(s);display:grid;place-items:center;width:44px;height:44px;border-radius:50%;border:2px solid var(--ink);color:var(--ink);font:700 1.1rem "Bricolage Grotesque",sans-serif;margin-bottom:18px}
.steps p{color:var(--muted)}
/* story */
.story{background:var(--ink);color:#fff}
.story-grid{display:grid;grid-template-columns:1fr 1fr;gap:56px;align-items:center}
.photos{display:grid;grid-template-columns:1fr 1fr;grid-template-rows:220px 220px;gap:14px}
.photos img{width:100%;height:100%;object-fit:cover;border-radius:20px}
.photos img:first-child{grid-row:span 2}
.story h2{color:#fff}.story p{color:#D9DAF7;font-size:1.12rem}
.big{display:flex;align-items:baseline;gap:14px;margin:26px 0 30px}
.big b{font:800 clamp(4rem,9vw,6.5rem) "Bricolage Grotesque",sans-serif;line-height:.85;letter-spacing:-.04em}
.big span{color:#D9DAF7;max-width:18ch;line-height:1.3}
.founder{display:flex;gap:16px;align-items:center;border-top:1px solid rgba(255,255,255,.25);padding-top:24px}
.face{width:76px;height:76px;border-radius:50%;flex:none;background:url(${FREDS}freds-vader-en-zoon.jpg?width=900) 6% 26%/250% auto no-repeat;border:3px solid #fff}
.founder b{display:block;font-size:1.05rem}.founder span{color:#D9DAF7;font-size:.95rem}
/* gets */
.two{display:grid;grid-template-columns:.8fr 1.2fr;gap:56px;align-items:start}
.gets{list-style:none;padding:0;margin:0}.gets li{padding:18px 0;border-bottom:1px solid var(--line)}.gets li:first-child{padding-top:0}
.gets b{display:block;font-size:1.08rem}.gets span{color:var(--muted)}
/* price */
.price{background:var(--white);border-radius:32px;padding:48px;display:grid;grid-template-columns:1fr 1fr;gap:48px;align-items:center}
.amount{font:800 clamp(3.5rem,7vw,5rem) "Bricolage Grotesque",sans-serif;letter-spacing:-.04em;line-height:1}
.amount small{font:500 1.1rem "Instrument Sans",sans-serif;color:var(--muted);letter-spacing:0}
.offer{background:#FFF4D6;border-radius:14px;padding:14px 16px;margin:0 0 12px}
.pill{display:inline-block;background:var(--white);color:var(--ink);border:1.5px solid var(--line);border-radius:999px;padding:7px 14px;font-weight:600;font-size:.92rem;text-decoration:none;margin-bottom:18px}.pill:hover{border-color:var(--ink)}
.guarantee{background:var(--paper);border-radius:14px;padding:14px 16px;margin:0 0 22px}
.checks{list-style:none;padding:0;margin:0}.checks li{padding:8px 0 8px 32px;position:relative}
.checks li::before{content:"";position:absolute;left:0;top:13px;width:18px;height:18px;border-radius:50%;background:var(--ink);box-shadow:inset 0 0 0 4px var(--white),inset 0 0 0 6px var(--ink)}
/* faq + form */
details{border-bottom:1px solid var(--line);padding:18px 0}
summary{cursor:pointer;font-weight:600;font-size:1.08rem;list-style:none;display:flex;justify-content:space-between;gap:16px}
summary::-webkit-details-marker{display:none}summary::after{content:"+";color:var(--ink);font-size:1.4rem;line-height:1}details[open] summary::after{content:"–"}
details p{color:var(--muted);margin:10px 0 0}
form,.thanks{background:var(--white);border-radius:28px;padding:32px}.thanks{border:2px solid var(--ink)}
label{display:block;font-weight:600;font-size:.95rem;margin:16px 0 6px}label:first-child{margin-top:0}
input,textarea{width:100%;font:inherit;font-size:1rem;padding:12px 14px;border:1.5px solid var(--line);border-radius:12px;background:var(--paper);color:var(--text)}
input:focus,textarea:focus{outline:none;border-color:var(--ink);background:#fff}textarea{min-height:110px;resize:vertical}
.hp{position:absolute;left:-9999px}
.mini{display:flex;gap:12px;align-items:center;margin-top:24px}.mini .face{width:52px;height:52px;border-color:var(--white)}
nav.for{padding:28px 0 0;color:var(--muted);font-size:.95rem;display:flex;flex-wrap:wrap;gap:8px 16px;border-top:1px solid var(--line)}nav.for b{color:var(--text)}nav.for a{color:var(--muted)}
footer{padding:24px 0 60px;color:var(--muted);font-size:.95rem;display:flex;justify-content:space-between;flex-wrap:wrap;gap:12px}footer a{color:var(--muted)}footer span{display:flex;align-items:center;gap:10px}.foot-ico{width:22px;height:22px}
.rule{border-top:1px solid var(--line)}
@media (max-width:520px){nav .links{gap:12px}nav .links .btn{display:none}}
@media (prefers-reduced-motion:reduce){.note{animation:none}.lang i,.lang span{transition:none}}
@media (max-width:900px){
  .hero,.two,.story-grid,.price{grid-template-columns:1fr}
  .hero{gap:56px;padding-top:12px}
  .stage::before{width:340px;height:340px}
  .note{left:-18px;bottom:230px}
  .ex-row{grid-template-columns:1fr;gap:56px;max-width:380px}
  .ex:nth-child(n){transform:none}
  .steps{grid-template-columns:1fr;gap:28px}
  nav .links a:not(.btn):not(.lang){display:none}nav .btn{min-height:42px;padding:8px 16px;font-size:.95rem}
  .photos{grid-template-rows:170px 170px}
  .price{padding:32px;gap:24px}
  section{padding:72px 0}
}
</style></head><body>
<div class="wrap">
<nav><a class="mark" href="${E ? '/en' : '/'}">${inline(brand.logo, 'logo', 'Spaarstempel')}</a>
<div class="links"><a href="#hoe">${t('Hoe het werkt', 'How it works')}</a><a href="#prijs">${t('Prijs', 'Pricing')}</a><a href="/eigenaar">${t('Inloggen', 'Log in')}</a>${langSwitch}<a class="btn line" href="#contact">${t('Demo aanvragen', 'Request a demo')}</a></div></nav>

<header class="hero">
  <div>
    <a class="pill" href="#prijs">${t('Startersaanbod: eerste 5 zaken 50% korting op de opstartkosten', 'Launch offer: first 5 businesses get 50% off setup')}</a>
    <h1>${N ? esc(N.h1) : t('Het stempelkaartje, nu in de Wallet van je klant.', 'The stamp card, now in your customer\'s Wallet.')}</h1>
    <p class="lead">${N ? esc(N.lead) + t(' In Apple Wallet of Google Wallet, zonder app.', ' In Apple Wallet or Google Wallet, no app needed.') : t('Je klanten sparen stempels op hun telefoon, in Apple Wallet of Google Wallet. Geen app, geen kwijtgeraakte kaartjes. Jij geeft een stempel met één tik.', 'Your customers collect stamps on their phone, in Apple Wallet or Google Wallet. No app, no lost cards. You give a stamp with one tap.')}</p>
    <div class="cta"><a class="btn solid" href="#contact">${t('Vraag een demo aan', 'Request a demo')}</a>${demoLink ? `<a class="btn line" href="${demoLink}">${t('Probeer de kaart van Fred\'s', 'Try Fred\'s card')}</a>` : ''}</div>
    <div class="facts">${t(`<span><b>€${PRICE.month}</b> per maand</span><span><b>30 dagen</b> geld-terug-garantie</span><span><b>Binnen een dag</b> live</span>`, `<span><b>€${PRICE.month}</b> a month</span><span><b>30-day</b> money-back guarantee</span><span><b>Live</b> within a day</span>`)}</div>
  </div>
  <div class="stage">${phone(demo, publicUrl, lang)}</div>
</header>
</div>

${N ? `<section class="rule"><div class="wrap">
  <h2>${t(`Waarom een digitale stempelkaart voor je ${esc(N.word)}?`, `Why a digital stamp card for your ${esc(N.word)}?`)}</h2>
  <div class="steps">${N.why.map(([h, p]) => `<div><h3>${esc(h)}</h3><p>${esc(p)}</p></div>`).join('')}</div>
</div></section>` : ''}
<section class="examples rule"><div class="wrap">
  <h2>${t('Zo kan jouw kaart eruitzien', 'What your card could look like')}</h2>
  <p class="lead">${t('Met je eigen logo, kleuren en beloning. Een paar voorbeelden:', 'With your own logo, colours and reward. A few examples:')}</p>
  <div class="ex-row">
    ${exampleCard({ name: 'Kapsalon Knip', kind: t('Kapper · 7e knipbeurt gratis', 'Barber · 7th haircut free'), ex: t('voorbeeld', 'example'), color: '#1F3A5F', fg: '#F4EBDD', label: '#9FB3CC', icon: 'scissors', n: 4, total: 6, reward: t('Volgende knipbeurt gratis', 'Next haircut free') })}
    ${exampleCard({ name: 'Bakkerij Korst', kind: t('Bakker · 10 = gratis brood', 'Bakery · 10 = free loaf'), ex: t('voorbeeld', 'example'), color: '#F1C04B', fg: '#3B2A12', label: '#9C7A2E', icon: 'bread', n: 7, total: 10, reward: t('Gratis desembrood', 'Free sourdough loaf') })}
    ${exampleCard({ name: 'Sapbar Groen', kind: t('Juicebar · 8 = gratis smoothie', 'Juice bar · 8 = free smoothie'), ex: t('voorbeeld', 'example'), color: '#2F6B4F', fg: '#E9F5DD', label: '#9CC7A6', icon: 'leaf', n: 5, total: 8, reward: t('Gratis smoothie', 'Free smoothie') })}
  </div>
</div></section>

${(E ? bodyEN : bodyNL)({ FAQ, sent })}
<div class="wrap"><nav class="for" aria-label="${t('Voor wie', 'Who it\'s for')}"><b>${t('Spaarstempel voor:', 'Spaarstempel for:')}</b> ${Object.entries(E ? NICHES_EN : NICHES).map(([slug, x]) => `<a href="${E ? '/en' : ''}/${slug}">${esc(x.title.replace(/^Digital(e)? (stempelkaart|spaarkaart|stamp card|loyalty card) (voor|for) /, ''))}</a>`).join(' ')}</nav>
${E ? '' : `<nav class="for" aria-label="Uitleg" style="border-top:0;padding-top:12px"><b>Lees ook:</b> ${require('./guides').GUIDES.map((g) => `<a href="/${g.slug}">${esc(g.label)}</a>`).join(' ')}</nav>`}
<footer><span>${inline(brand.icon, 'foot-ico', '')} ${t('Spaarstempel, gemaakt in Amsterdam', 'Spaarstempel, made in Amsterdam')}</span><span><a href="mailto:spaarstempel@gmail.com">spaarstempel@gmail.com</a> · <a href="/eigenaar">${t('Inloggen voor zaken', 'Business login')}</a></span></footer></div>
<script>(function(){try{if(navigator.webdriver||!screen.width||!window.IntersectionObserver)return;var done=0,t;function go(){if(done)return;done=1;var d=JSON.stringify({p:location.pathname,q:location.search,r:document.referrer});if(navigator.sendBeacon)navigator.sendBeacon('/tel',new Blob([d],{type:'text/plain'}));else fetch('/tel',{method:'POST',body:d,keepalive:true})}function arm(){clearTimeout(t);if(document.visibilityState==='visible')t=setTimeout(go,2000)}document.addEventListener('visibilitychange',arm);['scroll','pointerdown','keydown','touchstart'].forEach(function(e){addEventListener(e,go,{once:true,passive:true})});arm()}catch(e){}})();</script>
</body></html>`;
}
module.exports = { salesPage, NICHES, NICHES_EN };
