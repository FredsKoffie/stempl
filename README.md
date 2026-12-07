# Spaarstempel

Digitale stempelkaarten in Apple Wallet en Google Wallet, voor meerdere zaken in één systeem.
Geen externe pakketten nodig: alleen Node 22.13 of nieuwer.

## Pagina's

| Wie | Adres | Inloggen met |
|---|---|---|
| Jij (Spaarstempel) | `/admin` | ADMIN_PASSWORD |
| Eigenaar van een zaak | `/eigenaar` | eigenaarscode (zie admin) |
| Barista | `/b/<korte-naam>/staff` | pincode van die zaak |
| Klant | `/b/<korte-naam>` | niets |

## Instellingen op Render (Environment)

| Naam | Waarde |
|---|---|
| ADMIN_PASSWORD | zelf kiezen, lang en geheim |
| APPLE_PASS_TYPE_ID | zelfde als bij Fred's stempelkaart |
| APPLE_TEAM_ID | zelfde als bij Fred's stempelkaart |
| APPLE_P12_BASE64 | zelfde als bij Fred's stempelkaart |
| APPLE_P12_PASSWORD | zelfde als bij Fred's stempelkaart |
| GOOGLE_ISSUER_ID | zelfde als bij Fred's stempelkaart |
| GOOGLE_SA_JSON_BASE64 | zelfde als bij Fred's stempelkaart |
| SESSION_SECRET, DATA_DIR, NODE_VERSION | worden automatisch ingevuld |

## Onderhoud

- Het Apple-certificaat verloopt na een jaar. De admin waarschuwt 45 dagen van tevoren.
- Elke dag wordt een back-up gemaakt (laatste 14 bewaard). Download af en toe een back-up via de admin.
- Een zaak op pauze zetten: admin → Bewerken → Actief uitvinken.
