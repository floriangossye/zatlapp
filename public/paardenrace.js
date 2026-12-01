// Paardenrace: Japanese horse races on YouTube, players bet sips on a horse number.
// Pure rules, no DOM. The app shows the video in a plain youtube-nocookie embed: no YouTube API is used.
//
// Every race in RACES is checked by hand:
//   video   YouTube id of an embeddable video
//   start   second where the video should start (just before the gates open)
//   finish  second where the winner crosses the line
//   horses  number of horses at the start (the highest number you can bet on)
//   winner  saddle number of the winner (馬番), from the official JRA result
//   race    name and year, for whoever maintains the list (never shown before the result)
export const RACES = [];

export const MIN_SIPS = 1, MAX_SIPS = 5;
// A correct guess hands out double the stake.
export const PAYOUT = 2;

export function isValidRace(r) {
  return !!r && typeof r.video === 'string' && /^[A-Za-z0-9_-]{11}$/.test(r.video)
    && Number.isInteger(r.start) && r.start >= 0 && Number.isInteger(r.finish) && r.finish > r.start
    && Number.isInteger(r.horses) && r.horses >= 2 && r.horses <= 18
    && Number.isInteger(r.winner) && r.winner >= 1 && r.winner <= r.horses;
}

const shuffle = (list, random) => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const freshBets = players => players.map(() => ({horse: null, sips: MIN_SIPS}));

export function freshPaardenrace(players, races = RACES, random = Math.random) {
  if (!races.length) throw new Error('Er staan nog geen races klaar.');
  return {players: [...players], order: shuffle(races.map((_, i) => i), random), pos: 0, phase: 'bet', bets: freshBets(players)};
}

export const currentRace = (s, races = RACES) => races[s.order[s.pos]];

export function setHorse(s, player, horse, races = RACES) {
  if (s.phase !== 'bet') throw new Error('De race is al vertrokken.');
  const max = currentRace(s, races).horses;
  if (!Number.isInteger(horse) || horse < 1 || horse > max) throw new Error(`Kies een paard van 1 tot ${max}.`);
  return {...s, bets: s.bets.map((b, i) => i === player ? {...b, horse} : b)};
}

export function setSips(s, player, sips) {
  if (s.phase !== 'bet') throw new Error('De race is al vertrokken.');
  if (!Number.isInteger(sips) || sips < MIN_SIPS || sips > MAX_SIPS) throw new Error(`Zet ${MIN_SIPS} tot ${MAX_SIPS} slokken in.`);
  return {...s, bets: s.bets.map((b, i) => i === player ? {...b, sips} : b)};
}

// Who still has to pick a horse before the race can start.
export const missingBets = s => s.bets.map((b, i) => b.horse === null ? i : -1).filter(i => i >= 0);

export function startRace(s) {
  if (s.phase !== 'bet') throw new Error('De race is al vertrokken.');
  if (missingBets(s).length) throw new Error('Nog niet iedereen koos een paard.');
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
    ? {player, kind: 'give', sips: b.sips * PAYOUT}
    : {player, kind: 'drink', sips: b.sips});
}

// Next race from the shuffled list. When every race was shown, start a new round in a new order.
export function nextRace(s, races = RACES, random = Math.random) {
  const pos = s.pos + 1;
  if (pos < s.order.length) return {...s, pos, phase: 'bet', bets: s.bets.map(b => ({horse: null, sips: b.sips}))};
  return {...freshPaardenrace(s.players, races, random), bets: s.bets.map(b => ({horse: null, sips: b.sips}))};
}

// Skip this race without betting (video doesn't play, or you saw it before).
export function skipRace(s, races = RACES, random = Math.random) {
  if (s.phase !== 'bet') throw new Error('De race is al vertrokken.');
  return nextRace(s, races, random);
}

export function isValidPaardenrace(s, players, races = RACES) {
  if (!s || typeof s !== 'object' || !races.length) return false;
  if (!Array.isArray(s.players) || JSON.stringify(s.players) !== JSON.stringify(players)) return false;
  if (!Array.isArray(s.order) || s.order.length !== races.length || new Set(s.order).size !== races.length || !s.order.every(i => Number.isInteger(i) && i >= 0 && i < races.length)) return false;
  if (!Number.isInteger(s.pos) || s.pos < 0 || s.pos >= s.order.length || !['bet', 'race', 'done'].includes(s.phase)) return false;
  const max = races[s.order[s.pos]].horses;
  return Array.isArray(s.bets) && s.bets.length === players.length && s.bets.every(b => b && (b.horse === null || (Number.isInteger(b.horse) && b.horse >= 1 && b.horse <= max)) && Number.isInteger(b.sips) && b.sips >= MIN_SIPS && b.sips <= MAX_SIPS)
    && (s.phase === 'bet' || s.bets.every(b => b.horse !== null));
}

// Embed address: youtube-nocookie, no controls, no related videos from other channels, stops a few seconds after the finish.
export function embedUrl(race) {
  const q = new URLSearchParams({autoplay: '1', controls: '0', disablekb: '1', fs: '0', iv_load_policy: '3', modestbranding: '1', playsinline: '1', rel: '0', start: String(race.start), end: String(race.finish + 4)});
  return `https://www.youtube-nocookie.com/embed/${race.video}?${q}`;
}

// Players changed: bets follow the names, newcomers still pick a horse.
export function withPlayers(s, players, minPlayers = 3) {
  if (!s || players.length < minPlayers) return null;
  const bets = players.map(p => { const i = s.players.indexOf(p); return i >= 0 ? {...s.bets[i]} : {horse: null, sips: MIN_SIPS}; });
  const phase = s.phase !== 'bet' && bets.some(b => b.horse === null) ? 'bet' : s.phase;
  return {...s, players: [...players], bets, phase};
}
