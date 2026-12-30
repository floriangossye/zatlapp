# Zatlapp

Een kleine, speelse webapp voor spelletjes aan tafel. De eerste speelbare versie bevat een spellenhub, een lokale spelerslijst en **3-man** met twee digitale dobbelstenen. De look is ‘bruin café bij avond’: donker eiken, messing en kriek, met subtiele art-nouveau-ornamenten uit de Brusselse cafés. De toon is kort en Vlaams; 3-man is de pechrol. Alle illustraties zijn eigen SVG/CSS; er zijn geen externe beeldassets.

## Lokaal spelen

Geen installatie of build nodig. Met Python 3 en Node.js 22 of nieuwer:

```sh
python3 -m http.server 5173 --directory public
# Open http://localhost:5173
npm test
```

`public/` is de volledige website. De app gebruikt native JavaScript-modules, HTML en CSS. De pure spelregels staan in `public/game.js`; de browser-interface in `public/app.js`.

## Design system

**Figma is de bron van waarheid; de code volgt.** Figma: [Zatlapp](https://www.figma.com/design/m3HCUtopIgltkrpPxWHqUf/Zatlapp), pagina's 🎨 Foundations, 🧩 Components en 📱 Patterns.

| Bestand | Wat |
| --- | --- |
| `design/figma-tokens.json` | Export van de Figma-variabelen en tekststijlen (collecties *Bruin café · …*) |
| `scripts/build-tokens.mjs` | Genereert `public/ds/tokens.css` uit die export. Nooit `tokens.css` met de hand aanpassen |
| `public/ds/components.css` | Componenten (`.z-button`, `.z-avatar`, `.z-chip`, `.z-die`, `.z-field`, `.z-result`, `.z-player-row`, ornamenten), dezelfde varianten als de Figma-component sets |
| `public/fonts/` | Figtree en Fraunces, zelf gehost (geen verzoek naar Google). Nieuwe versie = nieuwe bestandsnaam, want de fonts blijven een jaar in de cache |
| `public/ds/ornaments.svg` | Zweepslag-ornament (Horta) |
| `public/ds.html` | Galerij met alle onderdelen live: `/ds.html` |
| `public/styles.css` | Alleen layout van de app; geen eigen kleuren |
| `design/copy.md` | Copy-foundation: stem, woordenlijst, verboden woorden en patronen voor knoppen, fouten en dialogen. `tests/copy.test.js` faalt op verboden woorden zoals *gewoon* |

Een token wijzigen: pas de variabele aan in Figma en vraag Claude in het Zatlapp-project om **"sync tokens"**. Claude exporteert de variabelen via de Figma-koppeling naar `design/figma-tokens.json`, draait `npm run tokens` en opent een PR. (De Figma-variabelen-API voor automatische export bestaat alleen op Figma Enterprise.) `npm test` faalt als `tokens.css` niet meer overeenkomt met de export, als componenten een token gebruiken dat niet in Figma bestaat, of als er primitieven of losse hexkleuren in componenten staan.

Lagen: primitieven (`--primitive-oak-900`) → semantische rollen (`--color-surface-card`) → componenten. Componenten gebruiken alleen semantische tokens, zodat een later dagthema enkel de tweede laag hoeft te herdefiniëren.

## Branches

| Branch | Rol |
| --- | --- |
| `master` | Productie: wat live staat op zatlapp.be. Cloudflare publiceert elke push automatisch |
| `acceptance` | Volgende release. Feature-PR's gaan hierheen; Cloudflare maakt er een preview van |
| `feature/...`, `design/...`, `copy/...`, `fix/...` | Eén branch per nieuwe zaak, vertrokken van `acceptance` |

Werkwijze: feature-branch van `acceptance` → PR naar `acceptance` → nakijken op de preview → PR `acceptance` → `master` om live te zetten. Nooit rechtstreeks naar `master` pushen.

## Cloudflare — persoonlijk account Florian Gossye

**Gebruik het persoonlijke Cloudflare-account van Florian Gossye, niet Kzalagonemmen.** Repository: `floriangossye/zatlapp`. Productiedomein: `zatlapp.be` (pas activeren na controle van het juiste account en de bestaande DNS).

### Workers met GitHub-koppeling

1. Open Workers & Pages in het persoonlijke Cloudflare-account.
2. Maak een Worker aan via **Import a repository** / **Connect Git** en kies `floriangossye/zatlapp`.
3. Productiebranch: `master`. Root: `/`. Geen build command nodig.
4. Deploy command: `npx wrangler deploy`. De meegeleverde `wrangler.jsonc` publiceert `public/` als statische assets. Er is geen Worker-code, D1, R2, secret of backend nodig.
5. Test eerst de toegewezen `workers.dev`-URL. Koppel daarna `zatlapp.be` via de custom-domain-instelling van de Worker. Controleer bestaande records voordat je DNS aanpast.
6. Pushes naar `master` publiceren daarna automatisch via Workers Builds.

Als alternatief kan Cloudflare Pages dezelfde repo hosten: framework **None**, geen build command, outputmap `public`, productiebranch `master`. Gebruik één hostingroute, niet beide.

De hosting is nog niet geactiveerd vanuit deze checkout: aanmelden en het juiste persoonlijke Cloudflare-account verifiëren zijn nodig. Geen tokens opnemen in GitHub, broncode of README.

## Spelers

Kies je een spel zonder spelers, dan vraagt de app meteen **Wie doet er mee?**. Daar kies je het aantal (3–10, standaard 4) met − en +, en elke plaats heeft een naamveld. Namen zijn optioneel: een leeg veld blijft Speler 1, Speler 2, enzovoort, volgens de zitvolgorde. Er verandert niets tot je op **Spelen** (of **Klaar** via het spelers-icoon) tikt. Een nieuwe naam op dezelfde plaats is dezelfde speler: beurt, 3-man en streepjes blijven. De gekozen spelers en de stand van elk spel blijven lokaal bewaard.

**Spelers-icoon:** op home en in elk spel dezelfde iconknop. Met spelers staat het aantal in een badge (`aria-label` "Spelers, 4"), zonder spelers een icoon met + ("Spelers toevoegen").

## Spel beheren

- **Kop van een spel:** terug naar de spellen (chevron), het Zatlapp-icoon met de naam van het spel, en iconknoppen voor Spelregels, Opnieuw spelen en Spelers. Elke iconknop heeft een `aria-label`.
- **Opnieuw spelen** (iconknop bovenaan in elk spel): worpen en rollen terug naar het begin, de spelers blijven.
- **Spelers wijzigen tijdens een spel:** 3-man speelt verder (beurt en 3-man blijven, wie vertrekt verliest zijn rol). Pietjesbak vraagt eerst of je opnieuw wilt starten als het aantal spelers verandert; een naam aanpassen kan zonder.
- **Alles wissen** (onderaan in Spelers): spelers en de stand van elk spel weg.
- **Nieuwe avond:** na 12 uur zonder spelen vraagt de hub *Zelfde spelers als vorige keer?* met Verder spelen of Nieuwe groep.
- Na elke reset kun je 5 seconden lang **Terugzetten**.
- **Sheet of modal:** een selectie (Spelers, Feeling Lucky?) is op gsm (smaller dan 600px) een sheet onderaan en op desktop een modal; geef de `<dialog>` de klasse `z-sheet`. Bevestigingen (Opnieuw spelen?, Alles wissen?) en Spelregels blijven altijd een modal. Opent het toetsenbord, dan schuift de sheet mee omhoog en scrolt enkel de inhoud. Figma: 🧩 Components › Molecules/Sheet.
- **Dialogen** gedragen zich overal hetzelfde: sluiten met ✕, Escape of een tik naast de dialoog. Dat zit op één plek in `app.js`, ook voor dialogen die later verschijnen.

## Regels in deze POC

| Worp | Opdracht |
| --- | --- |
| Dubbel | Aantal ogen van één dobbelsteen uitdelen; 4+4 = 4 slokken |
| 2–1 of 1–2 | Gooier wordt 3-man |
| Bestaande 3-man gooit opnieuw 2–1 | Dubbel 3-man, maximaal ×2 |
| Totaal 5 | Vorige speler neemt 1 slok |
| Totaal 7 | Gooier neemt 1 slok |
| Totaal 9 | Volgende speler neemt 1 slok |
| Minstens één dobbelsteen toont 3, of totaal deelbaar door 3 | 3-man neemt 1 slok, dubbel 3-man neemt 2 |

Expliciete interpretaties om met jullie te verfijnen:

- De 3-man-regel telt één keer per worp, ook als meerdere voorwaarden overeenkomen (3+3 = één 3-man-trigger).
- Andere opdrachten stapelen: 3+6 geeft de volgende speler 1 slok én de 3-man zijn opdracht.
- 2–1 wijst eerst de rol toe, waarna de nieuwe 3-man ook de bijhorende slok krijgt.
- Een andere gooier met 2–1 neemt de rol over; de factor start opnieuw op ×1.
- Dubbel blijft ×2. Geen driedubbele of onbeperkte vermenigvuldiging.
- Na elke worp is de volgende speler aan de beurt, ook na dubbel. Vorige/volgende volgen de spelersvolgorde.
- De app wijst geen ontvanger voor uitgedeelde slokken aan: dat kiezen jullie zelf.

## Pietjesbak

Regels in `public/pietjesbak.js` (puur, getest in `tests/pietjesbak.test.js`), scherm in `public/app.js`. Ontwerp in Figma: 📱 Patterns › *Mobile/Pietjesbak/…*, componenten *Bak*, *Streepje*, *Score row* en *Die · State=Held*.

| Worp | Waarde | Streepjes weg |
| --- | --- | --- |
| Drie azen (1-1-1) | hoogste | alles: spel gewonnen |
| Soixante-neuf (4-5-6) | klopt elk zand | 3 (een heel groepje) |
| Zand (3 dezelfde) | 6-6-6 hoogst | 2 |
| Punten | aas 100, zes 60, rest ogen | 1 |

- Iedereen start met 9 streepjes, getekend als III – III – III –.
- Tot 3 worpen; tussendoor dobbelstenen laten liggen. De eerste speler bepaalt het maximum voor de ronde.
- Stoefen: vóór je eerste worp al 1 streepje weg. Winnen geeft je winst erbovenop; verliezen zet er 2 bij.
- Gelijk bovenaan: barrage met één dobbelsteen, de hoogste wint 1 streepje.
- De winnaar van een ronde begint de volgende. Wie eerst op 0 staat wint; wie de meeste overhoudt trakteert.

## Japanese Horse Racing

Het spel *Japanese Horse Racing* (code: paardenrace): geanimeerde Japanse paardenraces (Japan World Cup) op YouTube kijken en slokken inzetten. Regels in `public/paardenrace.js` (puur, getest in `tests/paardenrace.test.js`), scherm in `public/app.js`. Ontwerp in Figma: 📱 Patterns › *Mobile/Paardenrace/…*, componenten *Step button*, *Stepper*, *Bet row*, *Race screen* (🧩 Components › Molecules/Paardenrace) en *Game art · Game=Paardenrace*.

- Eerst **Paarden bekijken**: de voorstelling van de paarden uit dezelfde compilatie (`intro` per race). Niets speelt vanzelf: een startknop (*Start de voorstelling*, component *Race screen · State=Start*) laadt de video pas na een tik. De voorstelling speelt aan 1,5× snelheid (`INTRO_SPEED`); de race zelf blijft op normale snelheid.
- Daarna kiest iedereen **om beurt**, in een nieuwe willekeurige volgorde per race, een paardnummer (zadeldoek) en 1 tot 5 slokken. Elk paard één keer; pas als alle paarden gekozen zijn, komt een paard opnieuw vrij. Juist: deel je inzet uit maal 2 (eerste kiezer) tot maal 3 (laatste kiezer), halve slokken naar boven. Fout: drink je inzet.
- Het videovak loopt op de gsm van rand tot rand en is op desktop tot 960 px breed. *Volledig scherm* legt het over het hele scherm zonder de video te herladen.
- **Geen YouTube API.** De video staat in een gewone `youtube-nocookie`-embed (CSP `frame-src`). De app vraagt nooit iets op bij YouTube. Voor de snelheid van de voorstelling stuurt de app enkel een `postMessage`-commando naar die embed (`enablejsapi=1`); lukt dat niet, dan speelt ze aan normale snelheid.
- De races staan in een vaste lijst `RACES`: 30 geanimeerde races uit de Japan World Cup-compilaties (deel 1, 2 en 3). Per race: video-id, startseconde (paarden in de boxen), finishseconde (uitslagbord verschijnt), aantal paarden en het winnende nummer van dat bord. De app kiest ze in willekeurige volgorde en begint opnieuw als alles gezien is.
- Tegen spoilers: de video laadt pas na de inzetten, een balk verbergt de YouTube-titel, de video stopt 4 seconden nadat het uitslagbord verschijnt en verdwijnt bij de uitslag.
- Na de verwachte finish wordt *Uitslag tonen* de hoofdknop. Zolang de lijst leeg is, toont de hub *Binnenkort beschikbaar*.

## Kaartspelen

Een aparte sectie op de hub met de regels van drankspelletjes met een boek kaarten: Das Boot, Paardenrace, Circle of Death, Circle of Death Extreme en Kaartjen blaas. Ze zijn **om te lezen**, niet om in de app te spelen: een lijst met "Lezen ›" in plaats van speltegels, en elke regelpagina heeft het label *Spelregels · kaartspel*.

- Inhoud in `public/spelregels.js`, getest in `tests/spelregels.test.js`. Elk spel volgt hetzelfde sjabloon: naam, één zin, spelers · duur · zwaarte (Rustig, Bien Cuit, Morsdood), wat heb je nodig, genummerde stappen per deel, en eventueel een lijst met kaarten en wat ze betekenen.
- Elk scherm behalve de hub heeft een eigen adres: `/#3-man`, `/#pietjesbak` en `/#spelregels/das-boot`. De terugknop van de gsm brengt je zo terug naar de hub in plaats van weg van de site, en je kunt een link doorsturen.
- Ontwerp in Figma: 📱 Patterns › *Mobile/Hub/Met spelregels*, *Mobile/Spelregels/Das Boot* en *Mobile/Spelregels/Circle of Death*; componenten *Rule step*, *Card rule* en *Rules row* (🧩 Components › Molecules/Spelregels).

## Feeling lucky

Een smalle rij *Feeling Lucky?* onder de titel van de hub opent een dialoog: kies een zwaarte (Rustig, Bien Cuit, Morsdood), zet *Boek kaarten bij de hand* aan of uit en druk op **Kies een spel**. De app kiest willekeurig een spel van die zwaarte, nooit twee keer na elkaar hetzelfde. Een app-spel krijgt **Spelen**, een kaartspel **Regels lezen**. **Ander spel** kiest opnieuw.

| Zwaarte | Zonder kaarten | Met een boek kaarten erbij |
| --- | --- | --- |
| Rustig | Pietjesbak | Paardenrace, Kaartjen blaas |
| Bien Cuit | 3-man, Japanese Horse Racing | Circle of Death |
| Morsdood | (geen: de knop zegt *Boek kaarten nodig*) | Das Boot, Circle of Death Extreme |

- Regels in `public/lucky.js` (puur, getest in `tests/lucky.test.js`), widget in `public/lucky-widget.js`. Kaartspelen halen hun zwaarte uit `spelregels.js`.
- De gekozen zwaarte en de kaartenschakelaar blijven bewaard onder `zatlapp.lucky` in `localStorage`.
- Ontwerp in Figma: 📱 Patterns › *Mobile/Hub/Feeling lucky/…*; schermen *Mobile/Hub/Feeling lucky compact/…*; componenten *Segment*, *Segmented control*, *Toggle* en *Toggle row* (🧩 Components › Molecules/Feeling lucky).

## Dobbelanimatie

Digitale worpen gebruiken twee CSS-kubussen met zes vaste vlakken. Ze tuimelen onafhankelijk en landen met een stuiter. De eindstand is een vlak bovenaanzicht met alleen het gekozen vlak zichtbaar, zodat andere ogen op de zijkanten de uitslag niet verwarren. De animatie duurt ongeveer één seconde; invoer wordt tijdens de worp geblokkeerd. Bij verminderde beweging en handmatig ingevoerde worpen verschijnt het resultaat direct. Er zijn geen extra dependencies.

## Lokale gegevens

Namen, de stand van elk spel en het tijdstip van de laatste wijziging worden bewaard onder `zatlapp.v1` in `localStorage`, op één toestel/browser. Er zijn geen accounts, analytics of serverrequests voor spelgegevens. Lettertypes worden geladen via Google Fonts, met systeemfonts als fallback. Geblokkeerde opslag geeft een melding en laat spelen in het geheugen toe. Opnieuw spelen wist alleen worpen en rolstatus; spelers blijven bewaard. Worp terug bewaart maximaal 50 stappen in het geheugen, tot herladen. Namen worden als tekst ontsmet voor weergave.

## Verificatie

`npm test` controleert alle 36 worpen, rolwissels en verdubbeling, overlappende regels, beurtvolgorde, ongeldige invoer en willekeurige dobbelwaarden. Browsercontrole omvat spelers toevoegen, handmatige worpen, 3-man-toewijzing, terugdraaien, herladen en hervatten. De mobiele layout is gecontroleerd in een browserframe van 390 pixels breed; nog te testen op een fysiek toestel.

Nieuwe webapp vanaf een schone start. De oude Flutter-bestanden maken geen deel uit van deze basis.

Officiële configuratiereferenties: [statische assets](https://developers.cloudflare.com/workers/static-assets/binding/) en [Workers Builds](https://developers.cloudflare.com/workers/ci-cd/builds/configuration/).
