// Public sales page for spaarstempel.nl.
const { esc } = require('./texts');

function salesPage({ sent, demo }) {
  const demoLink = demo ? `/b/${demo.slug}` : null;
  const stamps = Array.from({ length: 10 }, (_, i) => `<span class="st" style="--i:${i}"></span>`).join('');
  return `<!DOCTYPE html><html lang="nl"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>Spaarstempel · de stempelkaart in de Wallet van je klant</title>
<meta name="description" content="Digitale stempelkaart voor koffiebars, kappers, bakkers en andere zaken met vaste klanten. In Apple Wallet en Google Wallet, zonder app.">
<meta name="theme-color" content="#EDF1EC">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500;12..96,700;12..96,800&family=Instrument+Sans:wght@400;500;600&display=swap" rel="stylesheet">
<style>
:root{--paper:#EDF1EC;--white:#FFFFFF;--ink:#3333C7;--ink-deep:#24249A;--text:#1C1E26;--muted:#5D6170;--line:#CBD3CC;--red:#E2483D}
*{box-sizing:border-box}
html{scroll-behavior:smooth}
body{margin:0;background:var(--paper);color:var(--text);font:17px/1.6 "Instrument Sans",system-ui,sans-serif;-webkit-font-smoothing:antialiased}
a{color:var(--ink)}
:focus-visible{outline:3px solid var(--ink);outline-offset:3px;border-radius:4px}
.wrap{max-width:1080px;margin:0 auto;padding:0 24px}
h1,h2,h3{font-family:"Bricolage Grotesque",system-ui,sans-serif;letter-spacing:-.02em;line-height:1.05;margin:0}
h1{font-size:clamp(2.5rem,6vw,4.4rem);font-weight:800}
h2{font-size:clamp(1.9rem,3.6vw,2.6rem);font-weight:700;margin-bottom:.5em}
h3{font-size:1.25rem;font-weight:700;margin-bottom:.3em}
p{margin:0 0 1em;max-width:62ch}
.lead{font-size:1.2rem;color:var(--muted)}
.btn{white-space:nowrap;display:inline-flex;align-items:center;justify-content:center;min-height:52px;padding:12px 24px;border-radius:999px;font:600 1.02rem "Instrument Sans",sans-serif;text-decoration:none;border:2px solid var(--ink);cursor:pointer}
.btn.solid{background:var(--ink);color:#fff}.btn.solid:hover{background:var(--ink-deep);border-color:var(--ink-deep)}
.btn.line{background:transparent;color:var(--ink)}.btn.line:hover{background:var(--white)}
nav{display:flex;justify-content:space-between;align-items:center;padding:22px 0}
.mark{display:flex;align-items:center;gap:10px;font:800 1.3rem "Bricolage Grotesque",sans-serif;color:var(--text);text-decoration:none;letter-spacing:-.02em}
.mark i{width:26px;height:26px;border-radius:50%;background:var(--ink);box-shadow:inset 0 0 0 5px var(--paper),inset 0 0 0 7px var(--ink)}
nav .links{display:flex;gap:22px;align-items:center;font-weight:500}
nav .links a{color:var(--text);text-decoration:none}nav .links a:hover{color:var(--ink)}
/* hero */
.hero{display:grid;grid-template-columns:1.1fr .9fr;gap:56px;align-items:center;padding:40px 0 88px}
.hero p.lead{margin:22px 0 30px}
.cta{display:flex;gap:12px;flex-wrap:wrap}
.card{background:var(--white);border-radius:28px;padding:28px 28px 26px;box-shadow:0 30px 60px -30px rgba(36,36,154,.35);transform:rotate(-2.5deg);max-width:420px;margin-left:auto}
.card-top{display:flex;justify-content:space-between;align-items:baseline;margin-bottom:22px}
.card-top b{font:700 1.15rem "Bricolage Grotesque",sans-serif}
.card-top span{color:var(--muted);font-size:.95rem}
.grid{display:grid;grid-template-columns:repeat(5,1fr);gap:12px}
.st{aspect-ratio:1;border-radius:50%;border:2px dashed var(--line);position:relative}
.st::after{content:"";position:absolute;inset:-2px;border-radius:50%;background:var(--ink);opacity:0;transform:scale(1.5) rotate(-12deg);
  -webkit-mask:radial-gradient(circle,transparent 30%,#000 31%,#000 46%,transparent 47%,transparent 56%,#000 57%);mask:radial-gradient(circle,transparent 30%,#000 31%,#000 46%,transparent 47%,transparent 56%,#000 57%);
  animation:stamp .28s cubic-bezier(.3,1.6,.5,1) forwards;animation-delay:calc(.45s + var(--i) * .17s)}
.st:nth-child(n+8)::after{animation:none}
.st:nth-child(10){border-color:var(--red);border-style:solid}
.st:nth-child(10)::before{content:"gratis";position:absolute;inset:0;display:grid;place-items:center;font:700 .72rem "Instrument Sans",sans-serif;color:var(--red)}
@keyframes stamp{to{opacity:1;transform:scale(1) rotate(-12deg)}}
.card-foot{gap:16px;display:flex;justify-content:space-between;align-items:center;margin-top:22px;padding-top:18px;border-top:1px solid var(--line);font-size:.95rem;color:var(--muted)}
.card-foot b{color:var(--text);font-size:1.6rem;font-family:"Bricolage Grotesque",sans-serif}
@media (prefers-reduced-motion:reduce){.st::after{animation:none;opacity:1;transform:rotate(-12deg)}.st:nth-child(n+8)::after{opacity:0}}
/* sections */
section{padding:88px 0;border-top:1px solid var(--line)}
.steps{display:grid;grid-template-columns:repeat(3,1fr);gap:40px;margin-top:40px;counter-reset:s}
.steps div{counter-increment:s}
.steps div::before{content:counter(s);display:grid;place-items:center;width:44px;height:44px;border-radius:50%;border:2px solid var(--ink);color:var(--ink);font:700 1.1rem "Bricolage Grotesque",sans-serif;margin-bottom:18px}
.steps p{color:var(--muted)}
.two{display:grid;grid-template-columns:.8fr 1.2fr;gap:56px;align-items:start}
.gets{list-style:none;padding:0;margin:0}
.gets li{padding:18px 0;border-bottom:1px solid var(--line)}
.gets li:first-child{padding-top:0}
.gets b{display:block;font-size:1.08rem}.gets span{color:var(--muted)}
.who{display:flex;flex-wrap:wrap;gap:10px;margin-top:28px}
.who span{background:var(--white);border-radius:999px;padding:10px 18px;font-weight:500}
.who em{font-style:normal;color:var(--muted);font-weight:400}
.proof{background:var(--ink);color:#fff;border-radius:32px;padding:56px;display:grid;grid-template-columns:auto 1fr;gap:48px;align-items:center}
.proof .n{font:800 clamp(4rem,10vw,7.5rem) "Bricolage Grotesque",sans-serif;line-height:.9;letter-spacing:-.04em}
.proof p{color:#DADBF7;font-size:1.15rem;margin:0}
.proof h2{color:#fff;font-size:1.7rem}
details{border-bottom:1px solid var(--line);padding:18px 0}
summary{cursor:pointer;font-weight:600;font-size:1.08rem;list-style:none;display:flex;justify-content:space-between;gap:16px}
summary::-webkit-details-marker{display:none}
summary::after{content:"+";color:var(--ink);font-size:1.4rem;line-height:1}
details[open] summary::after{content:"–"}
details p{color:var(--muted);margin:10px 0 0}
form{background:var(--white);border-radius:28px;padding:32px}
label{display:block;font-weight:600;font-size:.95rem;margin:16px 0 6px}
label:first-child{margin-top:0}
input,textarea{width:100%;font:inherit;font-size:1rem;padding:12px 14px;border:1.5px solid var(--line);border-radius:12px;background:var(--paper);color:var(--text)}
input:focus,textarea:focus{outline:none;border-color:var(--ink);background:#fff}
textarea{min-height:110px;resize:vertical}
.hp{position:absolute;left:-9999px}
.thanks{background:var(--white);border-radius:28px;padding:32px;border:2px solid var(--ink)}
footer{padding:40px 0 60px;color:var(--muted);font-size:.95rem;display:flex;justify-content:space-between;flex-wrap:wrap;gap:12px}
footer a{color:var(--muted)}
@media (max-width:860px){
  .hero,.two,.proof{grid-template-columns:1fr}.hero{gap:44px;padding-top:16px}
  .card{margin:0 auto;transform:rotate(-1.5deg)}
  .steps{grid-template-columns:1fr;gap:28px}
  nav .links a:not(.btn){display:none}
  nav .btn{min-height:42px;padding:8px 16px;font-size:.95rem}
  .proof{padding:36px;gap:20px}
  section{padding:64px 0}
}
</style></head><body>
<div class="wrap">
<nav><a class="mark" href="/"><i aria-hidden="true"></i>Spaarstempel</a>
<div class="links"><a href="#hoe">Hoe het werkt</a><a href="#vragen">Vragen</a><a href="/eigenaar">Inloggen</a><a class="btn line" href="#contact">Demo aanvragen</a></div></nav>

<header class="hero">
  <div>
    <h1>Het stempelkaartje, nu in de Wallet van je klant.</h1>
    <p class="lead">Klanten sparen stempels op hun telefoon, in Apple Wallet of Google Wallet. Geen app, geen kwijtgeraakte kaartjes. Jij geeft een stempel met één tik.</p>
    <div class="cta"><a class="btn solid" href="#contact">Vraag een demo aan</a>${demoLink ? `<a class="btn line" href="${demoLink}">Probeer een voorbeeldkaart</a>` : ''}</div>
  </div>
  <div class="card" role="img" aria-label="Voorbeeld van een stempelkaart met 7 van de 10 stempels">
    <div class="card-top"><b>Jouw zaak</b><span>klantenkaart</span></div>
    <div class="grid" aria-hidden="true">${stamps}</div>
    <div class="card-foot"><span>Nog 3 tot een gratis koffie</span><b>7/10</b></div>
  </div>
</header>

<section id="hoe">
  <h2>Zo werkt het</h2>
  <p class="lead">Je klanten hoeven niets te downloaden. Het werkt op elke iPhone en Android-telefoon.</p>
  <div class="steps">
    <div><h3>Klant scant de QR-code</h3><p>Bij de kassa hangt een bordje. De klant scant het met de camera en tikt op “Toevoegen aan Wallet”. Dat duurt tien seconden.</p></div>
    <div><h3>Jij geeft een stempel</h3><p>Scan de kaart van de klant met de telefoon of tablet van de zaak en tik op +1. De stempel staat direct op de telefoon van de klant.</p></div>
    <div><h3>Kaart vol, beloning</h3><p>Bij een volle kaart krijgt de klant een melding. Jij verzilvert de beloning en de kaart begint opnieuw.</p></div>
  </div>
</section>

<section>
  <div class="two">
    <div><h2>Wat je krijgt</h2><p class="lead">Alles staat binnen een dag klaar. Wij regelen de techniek.</p></div>
    <ul class="gets">
      <li><b>Een kaart in je eigen stijl</b><span>Met je logo, je kleuren en je eigen beloning, zoals 10 stempels voor een gratis koffie of de 7e knipbeurt gratis.</span></li>
      <li><b>Een melding als klanten in de buurt zijn</b><span>Loopt een klant langs je zaak, dan verschijnt je kaart op het vergrendelscherm.</span></li>
      <li><b>Inzicht in je vaste klanten</b><span>Je ziet hoeveel klanten sparen, hoe vaak ze terugkomen en hoeveel beloningen er zijn verzilverd.</span></li>
      <li><b>Een barista- of kassascherm</b><span>Werkt in de browser van elke telefoon of tablet, beveiligd met een pincode.</span></li>
      <li><b>QR-bordje en uitleg voor je personeel</b><span>Printklaar, zodat je dezelfde dag kunt beginnen.</span></li>
    </ul>
  </div>
</section>

<section>
  <h2>Voor elke zaak met vaste klanten</h2>
  <p class="lead">Werk je nu met papieren stempelkaartjes? Dan past Spaarstempel bij jou.</p>
  <div class="who">
    <span>Koffiebars <em>10 = gratis koffie</em></span><span>Kappers en barbiers <em>7e knipbeurt gratis</em></span>
    <span>Bakkers <em>10 = gratis brood</em></span><span>Lunch- en broodjeszaken <em>8 = gratis broodje</em></span>
    <span>Nagel- en beautysalons <em>5 = korting</em></span><span>IJssalons <em>10 = gratis bolletje</em></span>
    <span>Trimsalons <em>6 = gratis wasbeurt</em></span><span>Juicebars <em>8 = gratis smoothie</em></span>
  </div>
</section>

<section>
  <div class="proof">
    <div class="n">62</div>
    <div><h2>vaste klanten sparen al bij Fred's Koffie</h2><p>Spaarstempel begon bij Fred's Koffie in Amsterdam, als vervanger van het papieren kaartje. Nu bieden we het ook aan andere zaken aan.</p></div>
  </div>
</section>

<section id="vragen">
  <div class="two">
    <h2>Vragen</h2>
    <div>
      <details><summary>Moeten mijn klanten een app downloaden?</summary><p>Nee. De kaart komt in Apple Wallet of Google Wallet. Die staan al op elke iPhone en de meeste Android-telefoons.</p></details>
      <details><summary>Wat heb ik nodig in de zaak?</summary><p>Alleen een telefoon of tablet met internet en een camera, om de kaarten van klanten te scannen. En een plek voor het QR-bordje.</p></details>
      <details><summary>Hoe snel kan ik beginnen?</summary><p>Stuur ons je logo, kleuren en beloning. Meestal staat je kaart dezelfde dag klaar.</p></details>
      <details><summary>Kan ik later iets aanpassen?</summary><p>Ja. Kleuren, beloning of logo veranderen kan altijd. De kaarten op de telefoons van je klanten worden dan vanzelf bijgewerkt.</p></details>
      <details><summary>Hoe zit het met privacy?</summary><p>We bewaren zo weinig mogelijk: een kaartcode, de stempels en eventueel een voornaam. We verkopen of delen niets, en we volgen niet waar klanten zijn.</p></details>
      <details><summary>Ik heb al klanten met een papieren kaart. Wat nu?</summary><p>Geef ze de stempels die ze al hebben gewoon over op hun nieuwe digitale kaart, met een paar tikken op het kassascherm.</p></details>
    </div>
  </div>
</section>

<section id="contact">
  <div class="two">
    <div><h2>Zien hoe het werkt?</h2><p class="lead">Laat je gegevens achter. We nemen binnen een werkdag contact op en laten het je in tien minuten zien, bij jou in de zaak of online.</p></div>
    ${sent ? `<div class="thanks" role="status"><h3>Bedankt, je aanvraag is verstuurd.</h3><p>We nemen binnen een werkdag contact met je op.</p></div>` : `
    <form method="post" action="/aanvraag">
      <label for="f-name">Je naam</label><input id="f-name" name="name" autocomplete="name" maxlength="80">
      <label for="f-biz">Naam van je zaak</label><input id="f-biz" name="business" autocomplete="organization" maxlength="120">
      <label for="f-contact">Telefoon of e-mail</label><input id="f-contact" name="contact" required maxlength="120" autocomplete="email">
      <label for="f-msg">Wat voor zaak heb je? (optioneel)</label><textarea id="f-msg" name="message" maxlength="1000" placeholder="Bijvoorbeeld: kapsalon in Utrecht, nu met papieren kaartjes"></textarea>
      <label class="hp" aria-hidden="true">Laat leeg<input name="website" tabindex="-1" autocomplete="off"></label>
      <p style="margin:20px 0 0"><button class="btn solid" type="submit">Demo aanvragen</button></p>
    </form>`}
  </div>
</section>

<footer><span>Spaarstempel · digitale stempelkaarten voor zaken met vaste klanten</span><a href="/eigenaar">Inloggen voor zaken</a></footer>
</div></body></html>`;
}
module.exports = { salesPage };
