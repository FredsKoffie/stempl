// Customer-facing texts in Dutch and English. %N = stamps needed, %R = reward, %S = business name.
const T = {
  nl: {
    cardDescription: '%S klantenkaart',
    stampsLabel: 'STEMPELS', nameLabel: 'NAAM', rewardLabel: 'BELONING',
    rewardReady: 'Je beloning staat klaar!',
    stampChange: 'Je %S-kaart: %@ stempels',
    howItWorksLabel: 'Zo werkt het',
    howItWorks: 'Je krijgt een stempel bij elke aankoop. Bij %N stempels: %R. Laat deze kaart zien aan de kassa.',
    guestName: 'Gast', cardCode: 'Kaartcode', stamps: 'Stempels',
    joinTitle: 'Jouw %S-kaart',
    joinIntro: 'Spaar stempels bij elke aankoop. %N stempels = %R. Geen app nodig: de kaart staat in de Wallet van je telefoon.',
    nameField: 'Voornaam (optioneel, komt op je kaart)', namePlaceholder: 'bijv. Sanne',
    addApple: 'Toevoegen aan Apple Wallet', addGoogle: 'Toevoegen aan Google Wallet',
    hasCard: 'Je hebt al een kaart op deze telefoon. Met een knop voeg je dezelfde kaart opnieuw toe.',
    notAvailable: 'De digitale kaart is nog niet beschikbaar. Vraag het ons aan de kassa.',
    openOnPhone: 'Open deze pagina op je telefoon om de kaart toe te voegen. ',
    agree: 'Door de kaart toe te voegen ga je akkoord met onze <a href="%P">privacyverklaring</a>.',
    showCard: 'Laat de kaart in je Wallet zien aan de kassa om stempels te sparen.',
    staffLogin: 'Inloggen personeel',
    privacyTitle: 'Privacy',
    privacy: '<p><b>%S</b> gebruikt deze digitale klantenkaart. We bewaren zo weinig mogelijk:</p><ul><li>een willekeurige kaartcode en je stempelgeschiedenis;</li><li>je voornaam, alleen als je die hebt ingevuld;</li><li>bij Apple Wallet: een technische apparaatcode om je kaart bij te werken.</li></ul><p>We gebruiken dit alleen voor de klantenkaart. We verkopen of delen niets en we volgen niet waar je bent. Verwijder je de kaart uit je Wallet, dan wordt hij niet meer bijgewerkt. Wil je dat we je gegevens wissen? Vraag het %C en noem je kaartcode (achterop de kaart).</p>',
    askUs: 'ons aan de kassa', back: '← Terug',
    stillToGo: 'Nog %X tot je %W.', stamp1: 'stempel', stampN: 'stempels', newsLabel: 'NIEUWS',
  },
  en: {
    cardDescription: '%S loyalty card',
    stampsLabel: 'STAMPS', nameLabel: 'NAME', rewardLabel: 'REWARD',
    rewardReady: 'Your reward is ready!',
    stampChange: 'Your %S card: %@ stamps',
    howItWorksLabel: 'How it works',
    howItWorks: 'Get a stamp with every purchase. Collect %N stamps for: %R. Show this card at the counter.',
    guestName: 'Guest', cardCode: 'Card code', stamps: 'Stamps',
    joinTitle: 'Your %S card',
    joinIntro: 'Collect a stamp with every purchase. %N stamps = %R. No app needed: the card lives in your phone\'s Wallet.',
    nameField: 'First name (optional, shown on your card)', namePlaceholder: 'e.g. Sam',
    addApple: 'Add to Apple Wallet', addGoogle: 'Add to Google Wallet',
    hasCard: 'You already have a card on this phone. Tapping a button adds the same card again.',
    notAvailable: 'The digital card is not available yet. Ask us at the counter.',
    openOnPhone: 'Open this page on your phone to add the card. ',
    agree: 'By adding the card you agree to our <a href="%P">privacy statement</a>.',
    showCard: 'Show the card in your Wallet at the counter to collect stamps.',
    staffLogin: 'Staff login',
    privacyTitle: 'Privacy',
    privacy: '<p><b>%S</b> uses this digital loyalty card. We keep as little as possible:</p><ul><li>a random card code and your stamp history;</li><li>your first name, only if you entered one;</li><li>for Apple Wallet: a technical device token so we can update your card.</li></ul><p>We use this only to run the loyalty card. We do not sell or share it, and we do not track where you are. If you delete the card from your Wallet, it stops updating. Want your data removed? Ask %C and tell us your card code (on the back of the card).</p>',
    askUs: 'us at the counter', back: '← Back',
    stillToGo: '%X more until your %W.', stamp1: 'stamp', stampN: 'stamps', newsLabel: 'NEWS',
  },
};

const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// t(biz) returns a function: t('key') with %S/%N/%R filled in. Values are plain text (HTML-escaped in pages).
function texts(biz) {
  const s = biz.settings, L = T[s.language] || T.nl;
  const fill = (v) => String(v).replace(/%S/g, biz.name).replace(/%N/g, s.stampsForReward).replace(/%R/g, s.rewardText);
  return (k) => fill(L[k] ?? T.en[k] ?? k);
}
const rawText = (biz, k) => (T[biz.settings.language] || T.nl)[k];
module.exports = { texts, rawText, esc, LANGS: Object.keys(T) };
