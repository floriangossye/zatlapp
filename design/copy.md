# Copy · foundation

Woorden zijn een onderdeel van het design system, net als kleur en type. Deze pagina is de bron; `/ds.html` toont de voorbeelden en `tests/copy.test.js` bewaakt de verboden woorden.

## Stem

Kort, Vlaams en informeel, zoals iemand aan een cafétafel praat. De gsm ligt tussen de pintjes: mensen lezen tussen twee slokken.

- Spreek aan met **je/jij**. Het Vlaamse zit in de woorden (smijten, gesjareld, stoefen, allez), niet in ge/gij.
- Toon past zich aan het moment aan: speels bij een worp of winst, rustig en duidelijk bij een fout of iets dat niet terug kan.
- Drinken is de grap, nooit de verplichting.

## Woordenlijst

| Gebruik | Niet | Betekenis |
| --- | --- | --- |
| spelers | kameroten, deelnemers, vrienden | iedereen die meedoet |
| spel | partij, sessie | één keer spelen, van start tot winnaar. Opnieuw beginnen met dezelfde spelers is **Opnieuw spelen** |
| smijten, smijter | gooien, gooier, werpen | dobbelen; wie aan de beurt is |
| worp | gooi | één keer smijten |
| slok, slokken | drankje, shot | wat je drinkt |
| streepje | punt, leven | krijtstreep bij Pietjesbak |
| gesjareld | gekozen | je bent 3-man geworden |
| Kaartspelen | Spelregels (als sectie) | sectie met regels om te lezen |
| Spelregels | Regels, Uitleg, Help | knop die de regels van het huidige spel toont |

## Verboden woorden

**gewoon**, even, eventjes, simpelweg, eenvoudig, makkelijk, gemakkelijk, natuurlijk, uiteraard, eigenlijk. Ze zeggen niets of maken de lezer klein. Lees de zin zonder het woord: zelfde betekenis? Weg ermee.

Ook nooit: *Ongeldig…*, *Fout:* zonder uitleg, *OK* op een knop, *klik hier*.

## Patronen

| Element | Regel | Zo | Niet zo |
| --- | --- | --- | --- |
| Knop | Werkwoord of wat er gebeurt na de klik | Smijten! · Spelen · Opnieuw spelen | OK · Bevestigen · Verder |
| Iconknop | Geen zichtbare tekst; de `aria-label` zegt wat er gebeurt, zoals een knoptekst | Terug naar de spellen · Spelregels · Opnieuw spelen · Spelers, 4 · Spelers toevoegen | Terug · Icoon · Menu |
| Bevestigingsdialoog | Titel is de vraag, knop herhaalt de actie. Actie boven, Annuleren eronder | Opnieuw spelen? → Opnieuw spelen / Annuleren | Ben je zeker? → Ja / Nee |
| Foutmelding | Wat ging er mis + wat nu, zonder schuld | Die naam staat er al bij. Kies een andere. | Ongeldige invoer. |
| Disabled knop | Zeg wat er nog nodig is | Nog 2 spelers nodig | Niet genoeg spelers |
| Lege staat | Wat komt hier + de eerste actie | Smijt om te beginnen. | Geen data. |
| Placeholder | Een voorbeeld, nooit de enige uitleg | bv. Lotte | Typ hier een naam |
| Toast | Kort, verleden tijd, wat er gebeurde. Bij een reset: knop Terugzetten | Bewaren lukt niet in deze browser. Je kunt wel verder spelen. | Error: localStorage |
| aria-label | Klopt los gelezen, beschrijft de actie | Eén speler meer | + |
| Badge | Het getal staat in de aria-label van de knop, de badge zelf is verborgen voor schermlezers | Spelers, 4 | 4 |
| Sublabel, ondertitel | Alleen als het iets zegt wat de titel niet zegt: een getal, een status, een gevolg. Nooit uitleggen wat de knop of rij doet | 3-10 spelers · Dorstig zijn! | Feeling Lucky? · Geen idee? De app kiest een spel. |

## Vorm

- **Zinsstijl:** alleen een hoofdletter aan het begin (Opnieuw spelen, niet Opnieuw Spelen).
- **Cijfers:** altijd als cijfer in de interface (3 slokken, 9 streepjes, 3-10 spelers).
- **Uitroepteken:** alleen bij spelmomenten (Smijten!, Gewonnen!), nooit bij fouten.
- **Eén begrip, één woord:** kies uit de woordenlijst en wijk niet af.
- **Elke regel verdient zijn plek:** schrap tekst die herhaalt of uitlegt wat de titel, het icoon of de knop al zegt. Twijfel je, laat weg.
- **Namen:** *Feeling Lucky?* is een vaste naam en houdt zijn hoofdletters en vraagteken.
- **Belangrijkste eerst:** de naam of het getal dat telt staat vooraan (Lotte, neem 2 slokken.).
