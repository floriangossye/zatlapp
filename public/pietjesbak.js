// Pietjesbak rules: pure functions, no DOM, storage or randomness. UI and tests share this engine.
//
// A round: the starter throws three dobbelstenen up to 3 times and may leave dice lying between throws.
// The number of throws the starter used is the maximum for everyone else that round.
// Highest throw wins the round and wipes streepjes: 1 for a gewone worp, 2 for zand, 3 for soixante-neuf,
// all of them for drie azen. A tie for the top is settled by a barrage: one die each, highest wins 1 streepje.
// Stoefen: before your first throw you wipe 1 streepje already. Win the round and you still get your winnings;
// lose it and 2 streepjes come back.
// First to wipe all streepjes wins the game. The winner of a round starts the next one.

export const MIN_PLAYERS = 2, MAX_PLAYERS = 10, START_STREEPJES = 9, MAX_THROWS = 3, STOEF_PENALTY = 2;
const isDie = n => Number.isInteger(n) && n >= 1 && n <= 6;
const pipValue = n => (n === 1 ? 100 : n === 6 ? 60 : n);

/** Classify a throw of three dice. `rank` orders throws: higher beats lower. */
export function scoreThrow(dice) {
  if (!Array.isArray(dice) || dice.length !== 3 || !dice.every(isDie)) throw new Error('Een worp is 3 dobbelstenen van 1 tot 6.');
  const sorted = [...dice].sort((a, b) => a - b);
  const [a, b, c] = sorted;
  if (a === 1 && b === 1 && c === 1) return {kind: 'azen', rank: 1000, wipe: Infinity, label: 'Drie azen'};
  if (a === 4 && b === 5 && c === 6) return {kind: 'soixante-neuf', rank: 900, wipe: 3, label: 'Soixante-neuf'};
  if (a === c) return {kind: 'zand', rank: 300 + a, wipe: 2, label: `Zand van ${a}`};
  const points = dice.reduce((sum, n) => sum + pipValue(n), 0);
  return {kind: 'punten', rank: points, wipe: 1, label: `${points}`};
}

export function freshPietjesbak(players, {streepjes = START_STREEPJES} = {}) {
  if (!Array.isArray(players) || players.length < MIN_PLAYERS || players.length > MAX_PLAYERS) throw new Error(`Kies ${MIN_PLAYERS} tot ${MAX_PLAYERS} spelers.`);
  if (!Number.isInteger(streepjes) || streepjes < 1 || streepjes > 30) throw new Error('Kies 1 tot 30 streepjes per speler.');
  return {
    players: [...players],
    start: streepjes,
    streepjes: players.map(() => streepjes),
    round: 1,
    starter: 0,
    phase: 'turn', // 'turn' | 'barrage' | 'done'
    pos: 0, // position in the round order, counted from the starter
    maxThrows: MAX_THROWS,
    throws: 0,
    dice: [null, null, null],
    held: [false, false, false],
    stoef: [], // player indices who stoefed this round
    results: [], // {player, dice, throws}
    barrage: null, // {players:[i], pos, rolls:{}}
    last: null, // summary of the last finished round
    winner: null,
  };
}

const clone = s => structuredClone(s);
export const currentPlayer = s => s.phase === 'barrage' ? s.barrage.players[s.barrage.pos] : (s.starter + s.pos) % s.players.length;

/** The best committed throw this round, or null. Ties return the first. */
export function toBeat(s) {
  let best = null;
  for (const r of s.results) { const sc = scoreThrow(r.dice); if (!best || sc.rank > best.score.rank) best = {...r, score: sc}; }
  return best;
}

export function canStoef(s) {
  return s.phase === 'turn' && s.throws === 0 && !s.stoef.includes(currentPlayer(s));
}
export function stoef(s) {
  if (!canStoef(s)) throw new Error('Stoefen kan alleen vóór je eerste worp.');
  const n = clone(s), p = currentPlayer(s);
  n.stoef.push(p);
  n.streepjes[p] -= 1;
  return n;
}

export function canHold(s) { return s.phase === 'turn' && s.throws >= 1 && s.throws < s.maxThrows; }
export function toggleHold(s, i) {
  if (!canHold(s) || ![0, 1, 2].includes(i)) throw new Error('Je kunt nu geen dobbelsteen laten liggen.');
  const n = clone(s);
  n.held[i] = !n.held[i];
  if (n.held.every(Boolean)) throw new Error('Laat er minstens één rollen.');
  return n;
}

/**
 * Throw the dice that are not held. `values` has three entries; held positions are ignored.
 * After the last allowed throw the result is committed automatically.
 */
export function roll(s, values) {
  if (s.phase !== 'turn') throw new Error('Nu niet smijten.');
  if (s.throws >= s.maxThrows) throw new Error('Je worpen zijn op.');
  if (!Array.isArray(values) || values.length !== 3) throw new Error('Een worp is 3 dobbelstenen van 1 tot 6.');
  const n = clone(s);
  n.dice = n.dice.map((d, i) => (n.throws > 0 && n.held[i] ? d : values[i]));
  if (!n.dice.every(isDie)) throw new Error('Kies 1 tot 6 ogen per dobbelsteen.');
  n.throws += 1;
  if (n.throws >= n.maxThrows) return stand(n);
  return n;
}

/** Keep the current dice ("laten staan") and pass the bak. */
export function stand(s) {
  if (s.phase !== 'turn' || s.throws < 1) throw new Error('Eerst smijten.');
  const n = clone(s);
  const p = currentPlayer(s);
  n.results.push({player: p, dice: [...n.dice], throws: n.throws});
  if (n.pos === 0) n.maxThrows = n.throws; // the starter sets the limit
  n.pos += 1;
  n.throws = 0;
  n.held = [false, false, false];
  n.dice = [null, null, null];
  if (n.pos >= n.players.length) return resolveRound(n);
  return n;
}

function resolveRound(n) {
  const best = Math.max(...n.results.map(r => scoreThrow(r.dice).rank));
  const top = n.results.filter(r => scoreThrow(r.dice).rank === best).map(r => r.player);
  if (top.length > 1) {
    n.phase = 'barrage';
    n.barrage = {players: top, pos: 0, rolls: {}, best: scoreThrow(n.results.find(r => r.player === top[0]).dice).label};
    return n;
  }
  return finishRound(n, top[0], scoreThrow(n.results.find(r => r.player === top[0]).dice), false);
}

/** A tied player throws one die. */
export function barrageRoll(s, value) {
  if (s.phase !== 'barrage') throw new Error('Geen barrage bezig.');
  if (!isDie(value)) throw new Error('Kies 1 tot 6 ogen per dobbelsteen.');
  const n = clone(s), b = n.barrage;
  b.rolls[b.players[b.pos]] = value;
  b.pos += 1;
  if (b.pos < b.players.length) return n;
  const high = Math.max(...b.players.map(p => b.rolls[p]));
  const still = b.players.filter(p => b.rolls[p] === high);
  if (still.length > 1) {
    n.barrage = {players: still, pos: 0, rolls: {}, best: b.best, again: true, last: b.rolls};
    return n;
  }
  return finishRound(n, still[0], null, true);
}

function finishRound(n, winner, score, viaBarrage) {
  const before = [...n.streepjes];
  const wipe = viaBarrage ? 1 : score.wipe;
  n.streepjes[winner] = wipe === Infinity ? 0 : Math.max(0, n.streepjes[winner] - wipe);
  const stoefLost = n.stoef.filter(p => p !== winner);
  for (const p of stoefLost) n.streepjes[p] += STOEF_PENALTY;
  n.last = {
    round: n.round,
    winner,
    kind: viaBarrage ? 'barrage' : score.kind,
    label: viaBarrage ? 'Barrage' : score.label,
    wiped: before[winner] - n.streepjes[winner],
    stoefWon: n.stoef.includes(winner),
    stoefLost,
    results: n.results,
  };
  n.results = [];
  n.stoef = [];
  n.barrage = null;
  n.pos = 0;
  n.throws = 0;
  n.maxThrows = MAX_THROWS;
  n.held = [false, false, false];
  n.dice = [null, null, null];
  if (n.streepjes[winner] <= 0) {
    n.phase = 'done';
    n.winner = winner;
    return n;
  }
  n.round += 1;
  n.starter = winner;
  n.phase = 'turn';
  return n;
}

/** Whoever has the most streepjes left at the end: they trakteren (ties trakteren samen). */
export function losers(s) {
  const most = Math.max(...s.streepjes);
  return s.streepjes.flatMap((n, i) => (n === most && i !== s.winner ? [i] : []));
}

/** Loose structural check for a saved game, so corrupt storage never breaks the app. */
export function isValidPietjesbak(s, players) {
  try {
    return !!s && Array.isArray(s.players) && JSON.stringify(s.players) === JSON.stringify(players)
      && Array.isArray(s.streepjes) && s.streepjes.length === players.length && s.streepjes.every(Number.isInteger)
      && ['turn', 'barrage', 'done'].includes(s.phase) && Number.isInteger(s.pos) && s.pos >= 0 && s.pos < players.length
      && Number.isInteger(s.starter) && s.starter >= 0 && s.starter < players.length
      && Number.isInteger(s.throws) && s.throws >= 0 && s.throws <= MAX_THROWS && [1, 2, 3].includes(s.maxThrows)
      && Array.isArray(s.dice) && s.dice.length === 3 && s.dice.every(d => d === null || isDie(d))
      && Array.isArray(s.held) && Array.isArray(s.stoef) && Array.isArray(s.results)
      && (s.phase !== 'barrage' || (!!s.barrage && Array.isArray(s.barrage.players)));
  } catch { return false; }
}
