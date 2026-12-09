// Explainer pages for spaarstempel.nl: answer the questions owners (and AI assistants) ask.
const { esc } = require('./texts');
const brand = require('./brand');

const PRICE = { setup: 199, month: 34, year: 340 };
const inline = (svg, cls, label) => svg.replace('<svg ', `<svg class="${cls}" role="img" aria-label="${label}" `).replace(/ width="\d+" height="\d+"/, '');
const UPDATED = '2026-12-09';

// Each guide: slug, title (H1), seo title, description, short label for link lists,
// body (HTML, trusted: written here), optional faq [q, a].
const GUIDES = [
  {
    slug: 'digitale-stempelkaart-vs-papier',
    label: 'Digitale of papieren stempelkaart?',
    title: 'Digitale stempelkaart of papieren stempelkaart: wat werkt beter?',
    seo: 'Digitale vs papieren stempelkaart: voor- en nadelen | Spaarstempel',
    desc: 'Papieren stempelkaartjes zijn goedkoop, maar raken kwijt en vertellen je niets. Een digitale stempelkaart in Apple Wallet of Google Wallet lost dat op. De verschillen op een rij.',
    body: `
<p class="lead">Het papieren stempelkaartje is al tientallen jaren de standaard bij koffiebars, kappers en bakkers. Het is goedkoop en iedereen snapt het. Maar er zitten nadelen aan die je als ondernemer vaak niet ziet. Hier zetten we papier en digitaal eerlijk naast elkaar.</p>

<h2>Het korte antwoord</h2>
<p>Heb je weinig vaste klanten en wil je zo min mogelijk kosten, dan is papier prima. Wil je dat klanten echt vaker terugkomen, en wil je weten wie je vaste klanten zijn, dan werkt een digitale stempelkaart beter. Vooral omdat de kaart altijd op de telefoon van de klant staat en hem op het goede moment herinnert.</p>

<h2>De verschillen op een rij</h2>
<div class="table"><table>
<thead><tr><th></th><th>Papieren kaart</th><th>Digitale kaart in de Wallet</th></tr></thead>
<tbody>
<tr><th>Kwijtraken</th><td>Gebeurt vaak: in de was, in een andere jas, weggegooid</td><td>Staat op de telefoon, raakt niet kwijt</td></tr>
<tr><th>Klant heeft hem bij zich</th><td>Alleen als hij eraan denkt</td><td>Altijd, de telefoon gaat overal mee</td></tr>
<tr><th>Herinnering</th><td>Geen</td><td>Melding op het vergrendelscherm als de klant in de buurt is</td></tr>
<tr><th>Fraude</th><td>Stempels zijn na te maken</td><td>Alleen de zaak kan een stempel geven</td></tr>
<tr><th>Inzicht</th><td>Je weet niet wie je vaste klanten zijn</td><td>Je ziet hoeveel vaste klanten je hebt en hoe vaak ze komen</td></tr>
<tr><th>Klanten iets laten weten</th><td>Niet mogelijk</td><td>Optioneel een bericht naar alle kaarthouders</td></tr>
<tr><th>Kosten</th><td>Drukwerk en een stempel, een paar tientjes per jaar</td><td>Een vast bedrag per maand</td></tr>
<tr><th>Snelheid aan de kassa</th><td>Stempel zetten</td><td>Scannen en +1 tikken, een paar seconden</td></tr>
</tbody></table></div>

<h2>Het grootste nadeel van papier: de kaart is er niet als het ertoe doet</h2>
<p>Een stempelkaart werkt alleen als de klant hem bij zich heeft en eraan denkt. Bij papier gaat dat vaak mis. De kaart ligt thuis, of de klant heeft al drie halfvolle kaartjes in zijn portemonnee. Dan voelt sparen niet meer als sparen, en verdwijnt de reden om juist bij jou terug te komen.</p>
<p>Een digitale kaart in Apple Wallet of Google Wallet staat op de telefoon, die de klant altijd bij zich heeft. En als de klant langs je zaak loopt, kan de kaart vanzelf op het vergrendelscherm verschijnen, met bijvoorbeeld: “Zin in koffie? Nog 2 stempels tot je gratis cappuccino.”</p>

<h2>Moet de klant een app downloaden?</h2>
<p>Bij een goede digitale stempelkaart niet. Apple Wallet en Google Wallet staan al op elke iPhone en de meeste Android-telefoons. De klant scant een QR-code bij de kassa en tikt op “Toevoegen aan Wallet”. Dat is het. Een aparte app per zaak werkt meestal slecht: weinig klanten installeren die.</p>

<h2>Wanneer blijf je beter bij papier?</h2>
<ul>
<li>Je hebt bijna geen terugkerende klanten, bijvoorbeeld een zaak op een toeristische plek.</li>
<li>Je wilt echt geen vaste maandelijkse kosten.</li>
<li>Je klanten hebben vooral geen smartphone.</li>
</ul>
<p>In alle andere gevallen, zoals een koffiebar, kapsalon, bakkerij, lunchroom of nagelstudio met vaste klanten uit de buurt, levert een digitale kaart meestal meer op dan hij kost.</p>
`,
    faq: [
      ['Is een digitale stempelkaart beter dan een papieren?', 'Voor zaken met vaste klanten meestal wel: de kaart raakt niet kwijt, de klant heeft hem altijd bij zich en kan een herinnering krijgen als hij in de buurt is. Papier is goedkoper, maar levert minder terugkerende klanten en geen inzicht op.'],
      ['Moeten klanten een app downloaden voor een digitale stempelkaart?', 'Nee, niet bij een kaart in Apple Wallet of Google Wallet. Die apps staan al op de telefoon. De klant scant een QR-code en voegt de kaart met één tik toe.'],
      ['Kunnen klanten stempels vervalsen op een digitale kaart?', 'Nee. Alleen de zaak kan via het kassascherm een stempel geven.'],
    ],
  },
  {
    slug: 'stempelkaart-apple-wallet-google-wallet',
    label: 'Hoe werkt een stempelkaart in de Wallet?',
    title: 'Hoe werkt een stempelkaart in Apple Wallet en Google Wallet?',
    seo: 'Stempelkaart in Apple Wallet en Google Wallet: zo werkt het | Spaarstempel',
    desc: 'Uitleg voor ondernemers: hoe komt een stempelkaart in Apple Wallet of Google Wallet, hoe geef je een stempel en hoe werken de meldingen? Zonder app, in drie stappen.',
    body: `
<p class="lead">Je kent Apple Wallet en Google Wallet waarschijnlijk van je bankpas, je boardingpass of een concertkaartje. Een stempelkaart kan daar ook in. Hier lees je hoe dat werkt, voor jou als ondernemer en voor je klant.</p>

<h2>Wat is een Wallet-kaart precies?</h2>
<p>Apple Wallet (op de iPhone) en Google Wallet (op Android) zijn de digitale portemonnees die standaard op de telefoon staan. Bedrijven kunnen daar een eigen pasje in zetten: een kaart met hun logo, kleuren en informatie die ze op afstand kunnen bijwerken. Een digitale stempelkaart is zo’n pasje, met de stempels die de klant al heeft gespaard.</p>

<h2>Zo komt de klant aan de kaart</h2>
<ol>
<li><b>QR-code scannen.</b> Bij de kassa hangt een bordje met een QR-code. De klant scant die met de gewone camera van zijn telefoon.</li>
<li><b>Toevoegen aan Wallet.</b> Er opent een pagina met de kaart. De klant tikt op “Toevoegen aan Apple Wallet” of “Toevoegen aan Google Wallet”.</li>
<li><b>Klaar.</b> De kaart staat nu in de Wallet, naast zijn bankpas. Er hoeft niets gedownload te worden en er is geen account nodig.</li>
</ol>

<h2>Zo geef je een stempel</h2>
<p>Je opent het kassascherm op de telefoon of tablet van je zaak. Dat werkt gewoon in de browser, beveiligd met een pincode. Je scant de QR-code op de kaart van de klant en tikt op +1. Binnen een paar seconden staat de stempel op de telefoon van de klant. Is de kaart vol, dan krijgt de klant een melding en verzilver je de beloning. Daarna begint de kaart opnieuw.</p>

<h2>Hoe werken de meldingen?</h2>
<p>Een Wallet-kaart kan op twee manieren een melding geven:</p>
<ul>
<li><b>Als de klant in de buurt is.</b> Je stelt de locatie van je zaak in. Loopt de klant langs, dan kan de kaart op het vergrendelscherm verschijnen, bijvoorbeeld met “Tijd voor de kapper? Nog 1 knipbeurt tot je volgende gratis is.” De telefoon bepaalt zelf wanneer hij dat laat zien; de zaak ziet niet waar de klant is.</li>
<li><b>Als er iets verandert.</b> Bij een nieuwe stempel, een volle kaart of als je zelf een bericht stuurt, zoals “Deze week dubbele stempels”.</li>
</ul>

<h2>Wat heb je nodig als zaak?</h2>
<ul>
<li>Een telefoon of tablet met camera en internet, voor het kassascherm.</li>
<li>Een plek voor het QR-bordje bij de kassa.</li>
<li>Je logo, je kleuren en een beloning, bijvoorbeeld de tiende koffie gratis.</li>
</ul>
<p>Je hebt geen kassakoppeling, geen apart apparaat en geen eigen app nodig.</p>

<h2>Werkt het op alle telefoons?</h2>
<p>Apple Wallet staat op elke iPhone. Google Wallet staat op de meeste Android-telefoons of is gratis te installeren.</p>
`,
    faq: [
      ['Hoe zet je een stempelkaart in Apple Wallet?', 'De klant scant de QR-code van de zaak met zijn camera en tikt op “Toevoegen aan Apple Wallet”. Er is geen app of account nodig.'],
      ['Werkt een Wallet-stempelkaart ook op Android?', 'Ja, via Google Wallet. Die staat op de meeste Android-telefoons.'],
      ['Ziet de zaak waar de klant is als hij een melding krijgt?', 'Nee. De telefoon van de klant bepaalt zelf wanneer de kaart verschijnt. De zaak krijgt geen locatiegegevens.'],
    ],
  },
  {
    slug: 'wat-kost-een-digitale-stempelkaart',
    label: 'Wat kost een digitale stempelkaart?',
    title: 'Wat kost een digitale stempelkaart, en wat levert hij op?',
    seo: 'Wat kost een digitale stempelkaart? Prijzen en rekenvoorbeeld | Spaarstempel',
    desc: `Wat betaal je voor een digitale stempelkaart in Apple Wallet en Google Wallet? Waar je op moet letten bij het vergelijken, en een rekenvoorbeeld voor een koffiebar. Spaarstempel: €${PRICE.month} per maand.`,
    body: `
<p class="lead">Digitale stempelkaarten zijn er in veel soorten en prijzen: van gratis apps met beperkingen tot dure systemen die aan je kassa gekoppeld zijn. Hier lees je waar de kosten in zitten, waar je op moet letten en wanneer het zichzelf terugbetaalt.</p>

<h2>Wat kost Spaarstempel?</h2>
<p>Bij Spaarstempel betaal je <b>€${PRICE.month} per maand</b>, plus <b>€${PRICE.setup} eenmalig</b> voor het opzetten. Per jaar betaal je €${PRICE.year}, dat is twee maanden gratis. Daarvoor krijg je alles: de kaart in je eigen stijl, Apple Wallet en Google Wallet, onbeperkt klanten en stempels, het kassascherm, je dashboard, meldingen in de buurt, berichten naar je klanten, het QR-bordje en persoonlijke hulp. Startersaanbod: de eerste 5 zaken betalen €99 in plaats van €${PRICE.setup} opstartkosten. Je zegt maandelijks op, en ben je binnen 30 dagen niet tevreden, dan krijg je alles terug, ook de opstartkosten.</p>

<h2>Waar je op let bij het vergelijken</h2>
<ul>
<li><b>Moet de klant een app downloaden?</b> Dat scheelt enorm in hoeveel klanten echt meedoen. Een kaart in Apple Wallet en Google Wallet werkt zonder app.</li>
<li><b>Betaal je per klant of per stempel?</b> Sommige aanbieders rekenen meer naarmate je meer klanten hebt. Kijk wat het kost als je kaart een succes wordt.</li>
<li><b>Zitten meldingen in de prijs?</b> De herinnering als een klant in de buurt is, is vaak juist wat de kaart laat werken. Soms zit die alleen in een duurder pakket.</li>
<li><b>Heb je een kassakoppeling of apparaat nodig?</b> Dat maakt het duurder en lastiger om te beginnen.</li>
<li><b>Hoe lang zit je vast?</b> Let op jaarcontracten en opzegtermijnen.</li>
<li><b>Wie richt het in?</b> Moet je alles zelf ontwerpen, of wordt het voor je gedaan?</li>
</ul>

<h2>Rekenvoorbeeld: een koffiebar</h2>
<p>Dit is een voorbeeld met aannames, geen belofte. Reken het zelf na met je eigen cijfers.</p>
<div class="calc">
<p>Stel: een cappuccino kost €3,50 en je houdt er na inkoop ongeveer €2,50 aan over.</p>
<p>Spaarstempel kost €${PRICE.month} per maand. Om dat terug te verdienen heb je ongeveer <b>14 extra koffies per maand</b> nodig: €${PRICE.month} gedeeld door €2,50.</p>
<p>Dat is <b>minder dan één extra koffie per dag</b>. Als een paar vaste klanten één keer per maand vaker komen, omdat ze de kaart bij zich hebben of een herinnering krijgen als ze langslopen, is hij al terugverdiend.</p>
</div>
<p>Let op: de gratis koffies die je weggeeft, geef je met een papieren kaart ook weg. Die zijn dus geen extra kosten van de digitale kaart.</p>

<h2>Wat je niet in geld ziet</h2>
<p>Je weet daarna hoeveel vaste klanten je hebt, hoe vaak ze komen en op welke dagen. En je kunt ze iets laten weten als je dat wilt, zoals een nieuw product of een actie. Met papieren kaartjes weet je dat allemaal niet.</p>
`,
    faq: [
      ['Wat kost een digitale stempelkaart?', `Dat verschilt per aanbieder. Bij Spaarstempel betaal je €${PRICE.month} per maand plus €${PRICE.setup} eenmalig, of €${PRICE.year} per jaar, met onbeperkt klanten en stempels en 30 dagen geld-terug-garantie.`],
      ['Is een digitale stempelkaart het geld waard?', 'Voor een zaak met vaste klanten meestal wel. Bij een koffiebar met €2,50 marge per koffie zijn ongeveer 14 extra koffies per maand genoeg om €34 terug te verdienen.'],
      ['Zitten er extra kosten per klant of per stempel aan Spaarstempel?', 'Nee. Je betaalt een vast bedrag, ongeacht hoeveel klanten of stempels je hebt.'],
    ],
  },
  {
    slug: 'freds-koffie',
    label: 'Zo werkt het bij Fred\'s Koffie',
    title: 'Fred’s Koffie: van kwijtgeraakte kaartjes naar 62 vaste klanten in de Wallet',
    seo: 'Fred\'s Koffie Amsterdam: digitale stempelkaart in de praktijk | Spaarstempel',
    desc: 'Hoe Fred\'s Koffie in Amsterdam Oud-West overstapte van papieren stempelkaartjes naar een digitale stempelkaart in Apple Wallet en Google Wallet. Inmiddels sparen 62 vaste klanten digitaal.',
    body: `
<p class="lead">Spaarstempel is niet bedacht achter een bureau. Het begon in onze eigen koffiebar, Fred’s Koffie aan de Tollensstraat in Amsterdam Oud-West.</p>

<h2>Het probleem: kaartjes die steeds kwijtraakten</h2>
<p>Zoals veel koffiebars werkte Fred’s met papieren stempelkaartjes: tien koffies, de elfde gratis. In de praktijk raakten klanten hun kaartje steeds kwijt, of hadden ze het net niet bij zich. Dan begonnen ze opnieuw, of ze lieten het sparen maar zitten. En wij hadden geen idee wie onze vaste klanten eigenlijk waren.</p>

<h2>De oplossing: de stempelkaart in de Wallet</h2>
<p>Dus bouwden we een digitale versie die in Apple Wallet en Google Wallet staat. Een bordje bij de kassa met een QR-code, en klanten voegen de kaart in tien seconden toe aan hun telefoon. Achter de bar scannen we de kaart en tikken op +1. Loopt een klant langs, dan verschijnt de kaart op zijn vergrendelscherm met hoeveel stempels hij nog nodig heeft.</p>

<h2>Het resultaat</h2>
<div class="big"><b>62</b><span>vaste klanten sparen inmiddels digitaal bij Fred’s</span></div>
<p>Klanten hoeven niet meer aan een kaartje te denken: de kaart staat op hun telefoon. Aan de bar kost het geven van een stempel een paar seconden. En we zien in ons dashboard hoeveel vaste klanten we hebben en hoe vaak ze terugkomen.</p>

<h2>Waarom we het nu aan andere zaken aanbieden</h2>
<p>Het werkte zo goed dat we dachten: dit kunnen meer zaken gebruiken. Niet alleen koffiebars, maar ook kappers, bakkers, lunchrooms en nagelstudio’s. Iedere zaak met vaste klanten uit de buurt. Daarom is er nu Spaarstempel. Ik richt je kaart persoonlijk in, met je eigen logo, kleuren en beloning.</p>
<p>— Nino, oprichter van Spaarstempel</p>
`,
  },
];

const BY_SLUG = Object.fromEntries(GUIDES.map((g) => [g.slug, g]));

function guidePage(slug, { publicUrl, verify, demoSlug }) {
  const g = BY_SLUG[slug];
  if (!g) return null;
  const url = `${publicUrl}/${g.slug}`;
  const ld = [
    { '@context': 'https://schema.org', '@type': 'Article', headline: g.title, description: g.desc, inLanguage: 'nl', dateModified: UPDATED, datePublished: UPDATED, mainEntityOfPage: url, image: `${publicUrl}/og.png`, author: { '@type': 'Person', name: 'Nino' }, publisher: { '@type': 'Organization', name: 'Spaarstempel', url: publicUrl, logo: { '@type': 'ImageObject', url: `${publicUrl}/app-icon.png` } } },
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Spaarstempel', item: publicUrl + '/' }, { '@type': 'ListItem', position: 2, name: g.label, item: url }] },
  ];
  if (g.faq) ld.push({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: g.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) });
  const others = GUIDES.filter((x) => x.slug !== g.slug);
  return `<!DOCTYPE html><html lang="nl"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(g.seo)}</title>
<meta name="description" content="${esc(g.desc)}">
<link rel="canonical" href="${url}">
${verify ? `<meta name="google-site-verification" content="${esc(verify)}">` : ''}
<meta property="og:type" content="article"><meta property="og:site_name" content="Spaarstempel"><meta property="og:locale" content="nl_NL">
<meta property="og:title" content="${esc(g.title)}"><meta property="og:description" content="${esc(g.desc)}">
<meta property="og:url" content="${url}"><meta property="og:image" content="${publicUrl}/og.png"><meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>
<meta name="theme-color" content="#EDF1EC">
<link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/app-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,700;12..96,800&family=Instrument+Sans:wght@400;500;600&display=swap" rel="stylesheet">
<style>
:root{--paper:#EDF1EC;--white:#fff;--ink:#3333C7;--ink-deep:#24249A;--text:#1C1E26;--muted:#5D6170;--line:#CBD3CC}
*{box-sizing:border-box}body{margin:0;background:var(--paper);color:var(--text);font:18px/1.65 "Instrument Sans",system-ui,sans-serif;-webkit-font-smoothing:antialiased}
a{color:var(--ink)}:focus-visible{outline:3px solid var(--ink);outline-offset:3px;border-radius:4px}
.wrap{max-width:1120px;margin:0 auto;padding:0 24px}
nav{display:flex;justify-content:space-between;align-items:center;padding:22px 0}
.logo{height:36px;width:auto;display:block}
.btn{display:inline-flex;align-items:center;justify-content:center;min-height:48px;padding:10px 22px;border-radius:999px;font:600 1rem "Instrument Sans",sans-serif;text-decoration:none;border:2px solid var(--ink);white-space:nowrap}
.btn.solid{background:var(--ink);color:#fff}.btn.solid:hover{background:var(--ink-deep);border-color:var(--ink-deep)}.btn.line{color:var(--ink)}.btn.line:hover{background:var(--white)}
article{max-width:720px;margin:0 auto;padding:24px 0 40px}
.crumb{font-size:.92rem;color:var(--muted);margin:0 0 18px}.crumb a{color:var(--muted)}
h1,h2{font-family:"Bricolage Grotesque",system-ui,sans-serif;letter-spacing:-.02em;line-height:1.08;margin:0}
h1{font-size:clamp(2.1rem,5vw,3.3rem);font-weight:800;margin-bottom:22px}
h2{font-size:1.6rem;font-weight:700;margin:44px 0 12px}
p,li{max-width:68ch}p{margin:0 0 1em}.lead{font-size:1.18rem;color:var(--muted)}
ul,ol{padding-left:1.2em}li{margin:.35em 0}
.table{overflow-x:auto;margin:8px 0 8px;background:var(--white);border-radius:18px;padding:6px 14px}
table{border-collapse:collapse;width:100%;font-size:.95rem;min-width:520px}th,td{text-align:left;vertical-align:top;padding:12px 10px;border-bottom:1px solid var(--line)}tr:last-child th,tr:last-child td{border-bottom:0}thead th{font-weight:600;color:var(--muted)}tbody th{font-weight:600;width:24%}
.calc{background:var(--white);border-left:4px solid var(--ink);border-radius:0 16px 16px 0;padding:18px 22px;margin:8px 0 16px}.calc p:last-child{margin:0}
.big{display:flex;align-items:baseline;gap:14px;margin:10px 0 20px}.big b{font:800 4.5rem "Bricolage Grotesque",sans-serif;line-height:.85;color:var(--ink);letter-spacing:-.04em}.big span{color:var(--muted);max-width:22ch;line-height:1.3}
.faq{margin-top:44px}details{border-bottom:1px solid var(--line);padding:14px 0}summary{cursor:pointer;font-weight:600;list-style:none;display:flex;justify-content:space-between;gap:16px}summary::-webkit-details-marker{display:none}summary::after{content:"+";color:var(--ink);font-size:1.3rem;line-height:1}details[open] summary::after{content:"–"}details p{color:var(--muted);margin:8px 0 0}
.cta{background:var(--ink);color:#fff;border-radius:28px;padding:32px;margin:48px 0 0}.cta h2{color:#fff;margin:0 0 8px}.cta p{color:#D9DAF7}.cta .btn{background:#fff;color:var(--ink);border-color:#fff;margin-right:10px;margin-top:6px}.cta .btn.line{background:transparent;color:#fff;border-color:#fff}
.more{margin-top:44px;border-top:1px solid var(--line);padding-top:24px}.more h2{font-size:1.2rem;margin:0 0 10px}.more ul{list-style:none;padding:0}.more li{margin:.5em 0}
.updated{font-size:.9rem;color:var(--muted);margin-top:28px}
footer{padding:24px 0 60px;color:var(--muted);font-size:.95rem;display:flex;justify-content:space-between;flex-wrap:wrap;gap:12px;border-top:1px solid var(--line)}footer a{color:var(--muted)}
@media (max-width:520px){nav .btn{display:none}.cta{padding:24px}}
</style></head><body>
<div class="wrap">
<nav><a href="/">${inline(brand.logo, 'logo', 'Spaarstempel')}</a><a class="btn line" href="/#contact">Demo aanvragen</a></nav>
<article>
<p class="crumb"><a href="/">Spaarstempel</a> › ${esc(g.label)}</p>
<h1>${esc(g.title)}</h1>
${g.body}
${g.faq ? `<section class="faq"><h2>Veelgestelde vragen</h2>${g.faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</section>` : ''}
<div class="cta"><h2>Zelf een digitale stempelkaart voor je zaak?</h2><p>€${PRICE.month} per maand, binnen een dag live, 30 dagen geld-terug-garantie. Ik laat het je graag in tien minuten zien.</p><a class="btn" href="/#contact">Vraag een demo aan</a>${demoSlug ? `<a class="btn line" href="/b/${demoSlug}">Probeer de kaart van Fred's</a>` : ''}</div>
<div class="more"><h2>Meer lezen</h2><ul>${others.map((x) => `<li><a href="/${x.slug}">${esc(x.label)}</a></li>`).join('')}<li><a href="/">Spaarstempel: digitale stempelkaart voor je zaak</a></li></ul></div>
<p class="updated">Bijgewerkt op 9 december 2026</p>
</article>
<footer><span>Spaarstempel, gemaakt in Amsterdam</span><span><a href="mailto:spaarstempel@gmail.com">spaarstempel@gmail.com</a> · <a href="/">Home</a></span></footer>
</div>
<script>(function(){try{if(navigator.webdriver||!screen.width||!window.IntersectionObserver)return;var done=0,t;function go(){if(done)return;done=1;var d=JSON.stringify({p:location.pathname,q:location.search,r:document.referrer});if(navigator.sendBeacon)navigator.sendBeacon('/tel',new Blob([d],{type:'text/plain'}));else fetch('/tel',{method:'POST',body:d,keepalive:true})}function arm(){clearTimeout(t);if(document.visibilityState==='visible')t=setTimeout(go,2000)}document.addEventListener('visibilitychange',arm);['scroll','pointerdown','keydown','touchstart'].forEach(function(e){addEventListener(e,go,{once:true,passive:true})});arm()}catch(e){}})();</script>
</body></html>`;
}

// Plain-language summary for AI assistants (llms.txt).
function llmsTxt(publicUrl) {
  return `# Spaarstempel

> Spaarstempel (spaarstempel.nl) is een digitale stempelkaart voor kleine zaken in Nederland, zoals koffiebars, kappers, barbershops, bakkerijen, lunchrooms en nagelstudio's. Klanten sparen stempels in Apple Wallet of Google Wallet, zonder app te downloaden. Gemaakt in Amsterdam.

## Wat het is
- Een stempelkaart in Apple Wallet en Google Wallet, met het logo, de kleuren en de beloning van de zaak.
- De klant scant een QR-code bij de kassa en voegt de kaart met één tik toe. Geen app, geen account.
- De zaak geeft een stempel door de kaart te scannen met een telefoon of tablet (kassascherm in de browser, met pincode) en op +1 te tikken.
- Loopt een klant langs de zaak, dan kan de kaart op het vergrendelscherm verschijnen met hoeveel stempels hij nog nodig heeft.
- Dashboard met het aantal vaste klanten, hoe vaak ze terugkomen en verzilverde beloningen.
- Optioneel: berichten (acties, nieuws) naar alle kaarthouders sturen.

## Prijs
- €${PRICE.month} per maand plus €${PRICE.setup} eenmalig voor het opzetten, of €${PRICE.year} per jaar.
- Onbeperkt klanten en stempels, geen kosten per klant of per stempel.
- Maandelijks opzegbaar, 30 dagen geld-terug-garantie inclusief opstartkosten.
- Meestal binnen een dag live; de kaart wordt persoonlijk ingericht.

## Achtergrond
- Ontstaan bij Fred's Koffie (Tollensstraat, Amsterdam Oud-West), waar 62 vaste klanten digitaal sparen.
- Oprichter: Nino. Contact: spaarstempel@gmail.com.
- Privacy: alleen een kaartcode, de stempels en eventueel een voornaam. Geen locatie-tracking, niets wordt verkocht of gedeeld.

## Pagina's
- [Home](${publicUrl}/): overzicht, prijs en demo aanvragen
- [English version](${publicUrl}/en)
- [Voor kappers en barbershops](${publicUrl}/stempelkaart-kapper)
- [Voor koffiebars](${publicUrl}/stempelkaart-koffiebar)
- [Voor bakkers](${publicUrl}/stempelkaart-bakker)
- [Voor lunchrooms](${publicUrl}/stempelkaart-lunchroom)
- [Voor nagelstudio's en salons](${publicUrl}/stempelkaart-nagelstudio)
${GUIDES.map((g) => `- [${g.label}](${publicUrl}/${g.slug}): ${g.desc}`).join('\n')}
`;
}

module.exports = { GUIDES, guidePage, llmsTxt };
