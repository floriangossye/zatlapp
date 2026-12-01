// Feeling lucky: kies een zwaarte, de app kiest een spel.
// Puur: geen DOM, getest in tests/lucky.test.js. De widget staat in lucky-widget.js.
import {spelregels, ZWAARTES} from './spelregels.js';

export {ZWAARTES};

// Spellen die je in de app speelt. `kaarten: false`: geen boek kaarten nodig.
// `beschikbaar` is false zolang een spel nog niet speelbaar is.
const APP_SPELLEN = [
  {id: '3-man', titel: '3-man', zwaarte: 'Bien Cuit', soort: 'dobbelspel', meta: '3-10 spelers · Dorstig zijn!'},
  {id: 'pietjesbak', titel: 'Pietjesbak', zwaarte: 'Rustig', soort: 'dobbelspel', meta: '3-6 spelers · Opt gemak dobbelen!'},
  {id: 'paardenrace', titel: 'Japanese Horse Racing', zwaarte: 'Bien Cuit', soort: 'video', meta: '3-10 spelers · Gokken op je paard!'},
];

// Alle kandidaten. Kaartspelen halen hun zwaarte uit spelregels.js, zodat er één bron is.
export function luckyGames({raceAvailable = true} = {}) {
  return [
    ...APP_SPELLEN.filter(g => g.id !== 'paardenrace' || raceAvailable).map(g => ({...g, kaarten: false, actie: 'spelen'})),
    ...spelregels.map(r => ({id: `spelregels/${r.id}`, titel: r.titel, zwaarte: r.zwaarte, soort: 'kaartspel', meta: `${r.spelers} · ${r.duur}`, kaarten: true, actie: 'lezen'})),
  ];
}

export function candidates(games, zwaarte, deck) {
  return games.filter(g => g.zwaarte === zwaarte && (deck || !g.kaarten));
}

// Willekeurig spel van die zwaarte. Nooit twee keer na elkaar hetzelfde, tenzij er maar één is.
// Geeft null als er zonder kaarten niets te spelen valt.
export function pickGame(games, {zwaarte, deck, previous = null, random = Math.random}) {
  const pool = candidates(games, zwaarte, deck);
  if (!pool.length) return null;
  const fresh = pool.length > 1 ? pool.filter(g => g.id !== previous) : pool;
  return fresh[Math.floor(random() * fresh.length)] ?? fresh[0];
}

export const DEFAULT_LUCKY = {zwaarte: 'Bien Cuit', deck: false};
export function isValidLucky(s) {
  return !!s && ZWAARTES.includes(s.zwaarte) && typeof s.deck === 'boolean';
}
