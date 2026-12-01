// Spelregels van drankspelletjes met een boek kaarten.
// Alleen om te lezen: deze spellen worden niet in de app gespeeld.
// Elke spelregel volgt hetzelfde sjabloon, zodat de pagina's er hetzelfde uitzien:
//   id, titel, spelers, duur, zwaarte (Rustig | Bien Cuit | Morsdood), intro, nodig,
//   delen: [{titel, intro?, stappen: [{titel?, tekst}]}], kaarten?: {titel, rijen: [{kaart, naam, opdracht}]}

export const ZWAARTES = ['Rustig', 'Bien Cuit', 'Morsdood'];

export const spelregels = [
  {
    id: 'das-boot',
    titel: 'Das Boot',
    spelers: '3-8 spelers',
    duur: '30 min',
    zwaarte: 'Morsdood',
    intro: 'Vier rondes raden, dan je kaarten kwijtspelen. De laatste met kaarten in de hand is das boot.',
    nodig: '1 boek kaarten zonder jokers, per speler een glas, 1 vaste deler.',
    delen: [
      {
        titel: 'Ronde 1 · Raden',
        intro: 'De deler geeft iedereen om beurten een kaart, maar je raadt eerst. Je houdt die kaarten in je hand.',
        stappen: [
          {titel: 'Rood of zwart?', tekst: 'Fout: 1 slok.'},
          {titel: 'Hoger of lager?', tekst: 'Dan je eerste kaart. Fout: 2 slokken.'},
          {titel: 'Ertussen of erbuiten?', tekst: 'Je eerste twee kaarten. Fout: 3 slokken.'},
          {titel: 'Welke kleur?', tekst: 'Harten, ruiten, klaveren of schoppen. Fout: 4 slokken.'},
        ],
      },
      {
        titel: 'Ronde 2 · De omgekeerde piramide',
        intro: 'Doel: je kaarten zo snel mogelijk kwijt.',
        stappen: [
          {tekst: 'De deler legt gedekte rijen van 1, 2, 3, 4 en 5 kaarten. Het nummer van de rij is het aantal slokken.'},
          {tekst: 'De deler draait de kaarten een voor een om, rij per rij.'},
          {tekst: 'Heb je hetzelfde getal of beeld in je hand? Leg die kaart af en deel de slokken van die rij uit. Rij 2 is dus 2 slokken uitdelen.'},
        ],
      },
      {
        titel: 'Ronde 3 · Afkloppen',
        intro: 'Wie nog kaarten heeft, speelt verder.',
        stappen: [
          {tekst: 'Geef je overgebleven kaarten terug en neem één nieuwe kaart.'},
          {tekst: 'De deler draait aan een vast tempo kaarten om, zonder te stoppen.'},
          {tekst: 'Zie je hetzelfde getal of beeld als je kaart? Klop ze erop: je bent eruit.'},
          {tekst: 'Kloppen er twee tegelijk af, dan is de eerste eruit. De andere wacht op de volgende kans.'},
          {tekst: 'Wie als laatste overblijft, is das boot.'},
        ],
      },
      {
        titel: 'Ronde 4 · De boot',
        intro: 'Das boot kiest 6 of 9 kaarten, open op een rij.',
        stappen: [
          {titel: 'Hoger of lager?', tekst: 'Zeg bij elke kaart of de volgende hoger of lager is.'},
          {titel: 'Juist of fout', tekst: 'Juist: een plekje op. Fout: zoveel slokken als je plekjes ver stond, en opnieuw.'},
          {titel: 'Kies je 6', tekst: 'Heen en terug, met een pauzeken na 6. Een fout op de terugweg zet je maar terug tot het pauzeken.'},
          {titel: 'Kies je 9', tekst: 'De hele rij in één keer. Bij een fout terug naar het begin.'},
          {tekst: 'Haal je het einde, dan ben je van de boot.'},
        ],
      },
    ],
  },
  {
    id: 'paardenrace',
    titel: 'Paardenrace',
    spelers: '3-12 spelers',
    duur: '10 min',
    zwaarte: 'Rustig',
    intro: 'Iedereen zet slokken in op een paard (een aas). De deler speelt de koers.',
    nodig: '1 boek kaarten zonder jokers, per speler een glas.',
    delen: [
      {
        titel: 'Opzet',
        stappen: [
          {tekst: 'Haal de vier azen eruit en leg ze naast elkaar aan de start: dat zijn de paarden.'},
          {tekst: 'Leg 7 kaarten gedekt in een kolom erboven: dat is de baan.'},
          {tekst: 'Iedereen kiest een paard (harten, ruiten, klaveren of schoppen) en zet een aantal slokken in.'},
        ],
      },
      {
        titel: 'Zo speel je',
        stappen: [
          {tekst: 'De deler draait kaarten van het pak om. Het paard met dezelfde kleur zet een stap vooruit.'},
          {tekst: 'Staan alle vier paarden voorbij een rij van de baan, dan draait die baankaart om. Het paard van die kleur moet een stap terug.'},
          {tekst: 'Het eerste paard voorbij de laatste rij wint.'},
          {tekst: 'Wie op de winnaar inzette, deelt het dubbele van zijn inzet uit. Wie op een ander paard zette, drinkt zijn eigen inzet.'},
        ],
      },
    ],
  },
  {
    id: 'circle-of-death',
    titel: 'Circle of Death',
    spelers: '3-10 spelers',
    duur: '30 min',
    zwaarte: 'Bien Cuit',
    intro: 'Kaarten in een cirkel rond een pintje. Elke kaart heeft een opdracht.',
    nodig: '1 boek kaarten zonder jokers, per speler een glas, 1 vol pintje in het midden.',
    delen: [
      {
        titel: 'Zo speel je',
        intro: 'Zet het pintje in het midden en leg alle kaarten gedekt in een gesloten cirkel errond.',
        stappen: [
          {tekst: 'Om beurten trek je een kaart uit de cirkel en doe je wat ze zegt.'},
          {tekst: 'Breek je de cirkel (een gat tussen de kaarten), dan drink je je glas leeg.'},
        ],
      },
    ],
    kaarten: {
      titel: 'Kaarten en wat ze betekenen',
      rijen: [
        {kaart: 'A', naam: 'One for all', opdracht: 'Iedereen drinkt 1 slok.'},
        {kaart: '2', naam: 'Jij', opdracht: 'Wijs iemand aan die 2 slokken drinkt.'},
        {kaart: '3', naam: 'Ik', opdracht: 'Jij drinkt 3 slokken.'},
        {kaart: '4', naam: 'Vloer', opdracht: 'Laatste die de vloer aanraakt, drinkt.'},
        {kaart: '5', naam: 'For the wives', opdracht: 'Alle vrouwen drinken.'},
        {kaart: '6', naam: 'For the dicks', opdracht: 'Alle mannen drinken.'},
        {kaart: '7', naam: 'To heaven', opdracht: 'Laatste die zijn hand omhoog steekt, drinkt.'},
        {kaart: '8', naam: 'Pick a mate', opdracht: 'Kies iemand; jullie drinken samen een koppel.'},
        {kaart: '9', naam: 'Rijm', opdracht: 'Zeg een woord; om beurten rijmen. Wie stokt, drinkt.'},
        {kaart: '10', naam: 'Categorie', opdracht: 'Kies een categorie (biermerken...); wie niets meer weet, drinkt.'},
        {kaart: 'B', naam: 'Regel', opdracht: 'Verzin een regel die geldt tot het einde.'},
        {kaart: 'D', naam: 'Vragenmeester', opdracht: 'Wie een vraag van jou beantwoordt, drinkt.'},
        {kaart: 'H', naam: 'Waterval', opdracht: 'Wie hem trekt, begint te drinken; dan de volgende, enzovoort. Je mag pas stoppen als je buur die vóór jou begon, stopt.'},
      ],
    },
  },
  {
    id: 'circle-of-death-extreme',
    titel: 'Circle of Death Extreme',
    spelers: '3-10 spelers',
    duur: '45 min',
    zwaarte: 'Morsdood',
    intro: 'Drie open cirkels. Raad rood of zwart: hoe dieper de ring, hoe meer slokken.',
    nodig: '1 boek kaarten zonder jokers, per speler een glas, 1 vol pintje in het midden.',
    delen: [
      {
        titel: 'Opzet',
        stappen: [
          {tekst: 'Verdeel het hele pak ongeveer gelijk over 3 cirkels rond het pintje, gedekt. De cirkels hoeven niet gesloten te zijn.'},
        ],
      },
      {
        titel: 'Zo speel je',
        stappen: [
          {tekst: 'Je begint met de binnenste ring.'},
          {titel: 'Rood of zwart?', tekst: 'Zeg het voor je de kaart omdraait.'},
          {tekst: 'Juist: je deelt de kaartwaarde maal de ring uit. Fout: je drinkt ze zelf. Een aas telt als 1.'},
          {tekst: 'Trek je een prent (boer, dame, heer), dan geldt de opdracht van de gewone Circle of Death.'},
        ],
      },
    ],
    kaarten: {
      titel: 'Slokken per ring',
      rijen: [
        {kaart: '×3', naam: 'Binnenste ring', opdracht: 'Kaartwaarde maal 3.'},
        {kaart: '×2', naam: 'Middelste ring', opdracht: 'Kaartwaarde maal 2.'},
        {kaart: '×1', naam: 'Buitenste ring', opdracht: 'Kaartwaarde maal 1.'},
      ],
    },
  },
  {
    id: 'kaartjen-blaas',
    titel: 'Kaartjen blaas',
    spelers: '2-10 spelers',
    duur: '10 min',
    zwaarte: 'Rustig',
    intro: 'Het pak ligt op een fles. Om beurten blaas je kaarten weg.',
    nodig: '1 boek kaarten, 1 lege fles, per speler een glas.',
    delen: [
      {
        titel: 'Zo speel je',
        intro: 'Leg het hele pak plat bovenop de hals van de fles.',
        stappen: [
          {tekst: 'Om beurten blaas je één keer tegen het pak.'},
          {tekst: 'Blaas je niets weg, dan drink je 2 slokken.'},
          {tekst: 'Blaas je de laatste kaart(en) van de fles, dan drink je je glas leeg.'},
          {tekst: 'Leg het pak terug en de volgende begint.'},
        ],
      },
    ],
  },
];

export const metaLine = r => `${r.spelers} · ${r.duur} · ${r.zwaarte}`;
export const findSpelregel = id => spelregels.find(r => r.id === id) || null;
