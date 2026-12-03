// Paardenrace: Japanese horse races on YouTube, players bet sips on a horse number.
// Pure rules, no DOM. The app shows the video in a plain youtube-nocookie embed: no YouTube API is used.
//
// Every race in RACES is checked by hand:
//   video   YouTube id of an embeddable video
//   start   second where the video should start (just before the gates open)
//   finish  second where the winner crosses the line
//   horses  number of horses at the start (the highest number you can bet on)
//   winner  saddle number of the winner, read from the result board in the video
//   intro   [from, to] the horses being presented, shown before the bets so players know who they bet on
//   race    name and number, for whoever maintains the list (never shown before the result)
// Animated races from the Japan World Cup series: long compilations, every race is its own fragment.
// start = horses in the gate, finish = the second the result board (1着) appears, winner read from that board.
export const RACES = [
  {video: 'POQIH5KyUjI', intro: [45, 205], start: 238, finish: 335, horses: 8, winner: 1, race: 'Japan World Cup 1 · race 1'},
  {video: 'POQIH5KyUjI', intro: [45, 205], start: 363, finish: 465, horses: 8, winner: 6, race: 'Japan World Cup 1 · race 2'},
  {video: 'POQIH5KyUjI', intro: [45, 205], start: 491, finish: 590, horses: 8, winner: 4, race: 'Japan World Cup 1 · race 3'},
  {video: 'POQIH5KyUjI', intro: [45, 205], start: 613, finish: 715, horses: 8, winner: 2, race: 'Japan World Cup 1 · race 4'},
  {video: 'POQIH5KyUjI', intro: [45, 205], start: 738, finish: 830, horses: 8, winner: 5, race: 'Japan World Cup 1 · race 5'},
  {video: 'POQIH5KyUjI', intro: [45, 205], start: 853, finish: 950, horses: 8, winner: 3, race: 'Japan World Cup 1 · race 6'},
  {video: 'POQIH5KyUjI', intro: [45, 205], start: 978, finish: 1070, horses: 8, winner: 7, race: 'Japan World Cup 1 · race 7'},
  {video: 'POQIH5KyUjI', intro: [45, 205], start: 1098, finish: 1200, horses: 8, winner: 8, race: 'Japan World Cup 1 · race 8'},
  {video: 'X2HOdLeUC0E', intro: [45, 192], start: 240, finish: 350, horses: 8, winner: 1, race: 'Japan World Cup 2 · race 1'},
  {video: 'X2HOdLeUC0E', intro: [45, 192], start: 375, finish: 485, horses: 8, winner: 3, race: 'Japan World Cup 2 · race 2'},
  {video: 'X2HOdLeUC0E', intro: [45, 192], start: 510, finish: 620, horses: 8, winner: 7, race: 'Japan World Cup 2 · race 3'},
  {video: 'X2HOdLeUC0E', intro: [45, 192], start: 645, finish: 755, horses: 8, winner: 4, race: 'Japan World Cup 2 · race 4'},
  {video: 'X2HOdLeUC0E', intro: [45, 192], start: 780, finish: 885, horses: 8, winner: 2, race: 'Japan World Cup 2 · race 5'},
  {video: 'X2HOdLeUC0E', intro: [45, 192], start: 910, finish: 1015, horses: 8, winner: 6, race: 'Japan World Cup 2 · race 6'},
  {video: 'X2HOdLeUC0E', intro: [45, 192], start: 1045, finish: 1155, horses: 8, winner: 5, race: 'Japan World Cup 2 · race 7'},
  {video: 'X2HOdLeUC0E', intro: [45, 192], start: 1180, finish: 1285, horses: 8, winner: 3, race: 'Japan World Cup 2 · race 8'},
  {video: 'X2HOdLeUC0E', intro: [45, 192], start: 1310, finish: 1420, horses: 8, winner: 6, race: 'Japan World Cup 2 · race 9'},
  {video: 'X2HOdLeUC0E', intro: [45, 192], start: 1455, finish: 1572, horses: 8, winner: 8, race: 'Japan World Cup 2 · race 10'},
  {video: '8PFBSOo72Nc', intro: [225, 388], start: 430, finish: 555, horses: 9, winner: 1, race: 'Japan World Cup 3 · race 1'},
  {video: '8PFBSOo72Nc', intro: [225, 388], start: 580, finish: 700, horses: 9, winner: 7, race: 'Japan World Cup 3 · race 2'},
  {video: '8PFBSOo72Nc', intro: [225, 388], start: 730, finish: 865, horses: 9, winner: 3, race: 'Japan World Cup 3 · race 3'},
  {video: '8PFBSOo72Nc', intro: [225, 388], start: 895, finish: 1015, horses: 9, winner: 5, race: 'Japan World Cup 3 · race 4'},
  {video: '8PFBSOo72Nc', intro: [225, 388], start: 1045, finish: 1170, horses: 9, winner: 2, race: 'Japan World Cup 3 · race 5'},
  {video: '8PFBSOo72Nc', intro: [225, 388], start: 1200, finish: 1330, horses: 9, winner: 3, race: 'Japan World Cup 3 · race 6'},
  {video: '8PFBSOo72Nc', intro: [225, 388], start: 1360, finish: 1485, horses: 9, winner: 6, race: 'Japan World Cup 3 · race 7'},
  {video: '8PFBSOo72Nc', intro: [225, 388], start: 1515, finish: 1640, horses: 9, winner: 4, race: 'Japan World Cup 3 · race 8'},
  {video: '8PFBSOo72Nc', intro: [225, 388], start: 1665, finish: 1790, horses: 9, winner: 4, race: 'Japan World Cup 3 · race 9'},
  {video: '8PFBSOo72Nc', intro: [225, 388], start: 1815, finish: 1940, horses: 9, winner: 5, race: 'Japan World Cup 3 · race 10'},
  {video: '8PFBSOo72Nc', intro: [225, 388], start: 2165, finish: 2290, horses: 9, winner: 1, race: 'Japan World Cup 3 · race 11'},
  {video: '8PFBSOo72Nc', intro: [225, 388], start: 2320, finish: 2440, horses: 9, winner: 8, race: 'Japan World Cup 3 · race 12'},
];

export const MIN_SIPS = 1, MAX_SIPS = 5;
// A correct guess hands out the stake times the payout. Who chooses first gets the best pick
// of the horses, so the payout rises with each turn: first ×2, last ×3.
export const PAYOUT = 2, LAST_PAYOUT = 3;
export const payoutAt = (pos, count) => count < 2 ? PAYOUT : PAYOUT + (LAST_PAYOUT - PAYOUT) * pos / (count - 1);
export const payoutFor = (s, player) => payoutAt(s.turns.indexOf(player), s.turns.length);

export function isValidRace(r) {
  return !!r && typeof r.video === 'string' && /^[A-Za-z0-9_-]{11}$/.test(r.video)
    && Number.isInteger(r.start) && r.start >= 0 && Number.isInteger(r.finish) && r.finish > r.start
    && Number.isInteger(r.horses) && r.horses >= 2 && r.horses <= 18
    && Number.isInteger(r.winner) && r.winner >= 1 && r.winner <= r.horses
    && Array.isArray(r.intro) && r.intro.length === 2 && r.intro.every(Number.isInteger) && r.intro[0] >= 0 && r.intro[1] > r.intro[0];
}

const shuffle = (list, random) => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const freshBets = players => players.map(() => ({horse: null, sips: MIN_SIPS}));
// Every race the players choose in a new random order, one at a time.
const freshTurns = (players, random) => shuffle(players.map((_, i) => i), random);

// Shuffled race order where two races in a row come from different videos when possible:
// one compilation shows the same horses in every race, so back to back they feel like a repeat.
export function spreadOrder(races, random = Math.random) {
  const left = new Map();
  for (const i of shuffle(races.map((_, i) => i), random)) { const v = races[i].video; left.set(v, [...(left.get(v) || []), i]); }
  const order = []; let prev = null;
  while (order.length < races.length) {
    const remaining = races.length - order.length;
    const videos = [...left.keys()].filter(v => left.get(v).length);
    // A video with more than half the remaining races must go now, or it ends up back to back.
    const forced = videos.find(v => v !== prev && left.get(v).length * 2 > remaining);
    const options = videos.filter(v => v !== prev);
    let pick = forced;
    if (!pick && options.length) {
      let r = random() * options.reduce((n, v) => n + left.get(v).length, 0);
      pick = options.find(v => (r -= left.get(v).length) < 0) ?? options[options.length - 1];
    }
    pick ??= videos[0];
    order.push(left.get(pick).shift()); prev = pick;
  }
  return order;
}

export function freshPaardenrace(players, races = RACES, random = Math.random) {
  if (!races.length) throw new Error('Er staan nog geen races klaar.');
  return {players: [...players], order: spreadOrder(races, random), pos: 0, phase: 'look', bets: freshBets(players), turns: freshTurns(players, random), turn: 0};
}

// Done watching the horses being presented: on to the bets.
export function startBets(s) {
  if (s.phase !== 'look') throw new Error('De inzetten zijn al begonnen.');
  return {...s, phase: 'bet', turn: 0};
}

// Who chooses now (player index), or null when everyone has chosen.
export const chooser = s => s.phase === 'bet' && s.turn < s.turns.length ? s.turns[s.turn] : null;

// The current chooser locks in their bet; the next player is up.
export function confirmBet(s) {
  const p = chooser(s);
  if (p === null) throw new Error('Iedereen heeft al gekozen.');
  if (s.bets[p].horse === null) throw new Error('Kies eerst een paard.');
  return {...s, turn: s.turn + 1};
}

export const currentRace = (s, races = RACES) => races[s.order[s.pos]];

const notYourTurn = (s, player) => { if (s.phase !== 'bet') throw new Error('Inzetten kan nu niet.'); if (chooser(s) !== player) throw new Error(`${s.players[player]} is nog niet aan de beurt.`); };

// Horses already locked in by earlier choosers this race.
export const takenHorses = s => s.turns.slice(0, s.phase === 'bet' ? s.turn : s.turns.length).map(i => s.bets[i].horse).filter(h => h !== null);
// Each horse once. With more players than horses, a horse comes free again once every horse is taken.
export function isHorseFree(s, horse, races = RACES) {
  const max = currentRace(s, races).horses, taken = takenHorses(s);
  return taken.filter(h => h === horse).length <= Math.floor(taken.length / max);
}
// Next free horse up (dir 1) or down (dir -1) from the current pick, or null when there is none.
export function nextHorse(s, player, dir, races = RACES) {
  const max = currentRace(s, races).horses, from = s.bets[player].horse;
  for (let h = from === null ? (dir > 0 ? 1 : max) : from + dir; h >= 1 && h <= max; h += dir) if (isHorseFree(s, h, races)) return h;
  return null;
}

export function setHorse(s, player, horse, races = RACES) {
  notYourTurn(s, player);
  const max = currentRace(s, races).horses;
  if (!Number.isInteger(horse) || horse < 1 || horse > max) throw new Error(`Kies een paard van 1 tot ${max}.`);
  if (!isHorseFree(s, horse, races)) throw new Error(`Paard ${horse} is al gekozen.`);
  return {...s, bets: s.bets.map((b, i) => i === player ? {...b, horse} : b)};
}

export function setSips(s, player, sips) {
  notYourTurn(s, player);
  if (!Number.isInteger(sips) || sips < MIN_SIPS || sips > MAX_SIPS) throw new Error(`Zet ${MIN_SIPS} tot ${MAX_SIPS} slokken in.`);
  return {...s, bets: s.bets.map((b, i) => i === player ? {...b, sips} : b)};
}

export function startRace(s) {
  if (s.phase !== 'bet') throw new Error('De race is al vertrokken.');
  if (chooser(s) !== null) throw new Error('Nog niet iedereen koos een paard.');
  return {...s, phase: 'race'};
}

export function finishRace(s) {
  if (s.phase !== 'race') throw new Error('De race is nog niet vertrokken.');
  return {...s, phase: 'done'};
}

// Orders after the race: winners hand out, the rest drink their stake.
export function results(s, races = RACES) {
  const winner = currentRace(s, races).winner;
  return s.bets.map((b, player) => b.horse === winner
    ? {player, kind: 'give', sips: Math.round(b.sips * payoutFor(s, player))}
    : {player, kind: 'drink', sips: b.sips});
}

// Next race from the shuffled list. When every race was shown, start a new round in a new order.
export function nextRace(s, races = RACES, random = Math.random) {
  const pos = s.pos + 1;
  const bets = s.bets.map(b => ({horse: null, sips: b.sips}));
  if (pos < s.order.length) return {...s, pos, phase: 'look', bets, turns: freshTurns(s.players, random), turn: 0};
  return {...freshPaardenrace(s.players, races, random), bets};
}

// Skip this race without betting (video doesn't play, or you saw it before).
export function skipRace(s, races = RACES, random = Math.random) {
  if (s.phase !== 'look' && s.phase !== 'bet') throw new Error('De race is al vertrokken.');
  return nextRace(s, races, random);
}

export function isValidPaardenrace(s, players, races = RACES) {
  if (!s || typeof s !== 'object' || !races.length) return false;
  if (!Array.isArray(s.players) || JSON.stringify(s.players) !== JSON.stringify(players)) return false;
  if (!Array.isArray(s.order) || s.order.length !== races.length || new Set(s.order).size !== races.length || !s.order.every(i => Number.isInteger(i) && i >= 0 && i < races.length)) return false;
  if (!Number.isInteger(s.pos) || s.pos < 0 || s.pos >= s.order.length || !['look', 'bet', 'race', 'done'].includes(s.phase)) return false;
  if (!Array.isArray(s.turns) || s.turns.length !== players.length || new Set(s.turns).size !== players.length || !s.turns.every(i => Number.isInteger(i) && i >= 0 && i < players.length)) return false;
  if (!Number.isInteger(s.turn) || s.turn < 0 || s.turn > players.length || (s.phase !== 'bet' && s.phase !== 'look' && s.turn !== players.length)) return false;
  if (s.turns.slice(0, s.phase === 'bet' ? s.turn : 0).some(i => s.bets[i]?.horse === null)) return false;
  const max = races[s.order[s.pos]].horses;
  return Array.isArray(s.bets) && s.bets.length === players.length && s.bets.every(b => b && (b.horse === null || (Number.isInteger(b.horse) && b.horse >= 1 && b.horse <= max)) && Number.isInteger(b.sips) && b.sips >= MIN_SIPS && b.sips <= MAX_SIPS)
    && (s.phase === 'bet' || s.phase === 'look' || s.bets.every(b => b.horse !== null));
}

// The presentation of the horses plays faster; the race itself stays at normal speed.
export const INTRO_SPEED = 1.5;

// Embed address: youtube-nocookie, no controls, no related videos from other channels.
// The race stops a few seconds after the finish; the presentation stops where it ends.
// The presentation listens to postMessage (enablejsapi) so the app can set its speed.
export function embedUrl(race, part = 'race', origin = '') {
  const [start, end] = part === 'intro' ? race.intro : [race.start, race.finish + 4];
  const q = new URLSearchParams({autoplay: '1', controls: '0', disablekb: '1', fs: '0', iv_load_policy: '3', modestbranding: '1', playsinline: '1', rel: '0', start: String(start), end: String(end)});
  if (part === 'intro') { q.set('enablejsapi', '1'); if (origin) q.set('origin', origin); }
  return `https://www.youtube-nocookie.com/embed/${race.video}?${q}`;
}

// Players changed: bets follow the names, newcomers still pick a horse.
export function withPlayers(s, players, minPlayers = 3) {
  if (!s || players.length < minPlayers) return null;
  const bets = players.map(p => { const i = s.players.indexOf(p); return i >= 0 ? {...s.bets[i]} : {horse: null, sips: MIN_SIPS}; });
  if (s.phase === 'look') return {...s, players: [...players], bets: bets.map(b => ({...b, horse: null})), turns: freshTurns(players, Math.random), turn: 0};
  if (s.phase === 'bet' || bets.some(b => b.horse === null)) {
    // New order: who already chose keeps their bet and goes first, the rest choose after them.
    const kept = s.turns.slice(0, s.phase === 'bet' ? s.turn : s.turns.length).map(i => players.indexOf(s.players[i])).filter(i => i >= 0 && bets[i].horse !== null);
    const rest = players.map((_, i) => i).filter(i => !kept.includes(i));
    for (const i of rest) bets[i] = {...bets[i], horse: null};
    return {...s, players: [...players], bets, phase: 'bet', turns: [...kept, ...shuffle(rest, Math.random)], turn: kept.length};
  }
  return {...s, players: [...players], bets, turns: players.map((_, i) => i), turn: players.length};
}
