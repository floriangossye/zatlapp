// Pure rules: no DOM, storage or random values. UI and tests share this engine.
export const MIN_PLAYERS = 3, MAX_PLAYERS = 10;
export function playersFromCount(count) {
  if (!Number.isInteger(count) || count < MIN_PLAYERS || count > MAX_PLAYERS) throw new Error(`Kies ${MIN_PLAYERS} tot ${MAX_PLAYERS} spelers.`);
  return Array.from({length: count}, (_, i) => `Speler ${i + 1}`);
}
// Names typed in 'Wie doet er mee?' are seats: a new name on the same seat is the same player.
// Renames the players in a running game, so it keeps its turn and roles. Only the fields that hold a name change:
// a player called 'turn' or 'bet' must never rename a key or a phase of the game state.
const NAME_FIELDS = new Set(['players', 'threeMan', 'player']);
export function renamePlayers(value, from, to) {
  const map = new Map();
  // A name that is still in the group (moved up or down) is the same player, not a rename.
  from.forEach((name, i) => { if (i < to.length && name !== to[i] && !to.includes(name) && !from.includes(to[i])) map.set(name, to[i]); });
  if (!map.size || value == null) return value;
  const rename = v => map.has(v) ? map.get(v) : v;
  const walk = v => Array.isArray(v) ? v.map(walk)
    : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, NAME_FIELDS.has(k) ? (Array.isArray(x) ? x.map(rename) : rename(x)) : walk(x)]))
    : v;
  return walk(value);
}
export function threeManRoleEvent(player, multiplier) {
  return {type:'role',title:multiplier===2?`${player}, dubbel gesjareld.`:`${player}, je bent gesjareld.`,text:multiplier===2?'Dubbel 3-man: twee slokken per keer.':'Jij bent 3-man, tot iemand anders 2–1 smijt.'};
}
export function freshGame(players) {
  return { players: [...players], turn: 0, threeMan: null, multiplier: 1, rolls: 0, last: null };
}
export function resolveRoll(state, a, b) {
  if (!state || state.players.length < MIN_PLAYERS) throw new Error(`Voeg minstens ${MIN_PLAYERS} spelers toe.`);
  if (![a,b].every(n => Number.isInteger(n) && n >= 1 && n <= 6)) throw new Error('Kies 1 tot 6 ogen per dobbelsteen.');
  const next = structuredClone(state);
  const player = state.players[state.turn];
  const sum = a+b;
  const events = [];
  const is21 = sum === 3;
  if (is21) {
    const repeated = state.threeMan === player;
    next.threeMan = player;
    // House rule: cap at double until a new 3-man is selected.
    next.multiplier = repeated ? 2 : 1;
    events.push(threeManRoleEvent(player,next.multiplier));
  }
  if (a === b) events.push({type:'give',title:`${player}, deel ${a} ${a === 1 ? 'slok' : 'slokken'} uit.`,text:'Dubbel gesmeten! Verdeel ze zoals je wilt.'});
  if ([5,7,9].includes(sum)) {
    const offset = sum === 5 ? -1 : sum === 9 ? 1 : 0;
    const drinker = state.players[(state.turn + offset + state.players.length) % state.players.length];
    events.push({type:'drink',title:`${drinker}, neem 1 slok.`,text:sum === 5 ? 'Vijf: de vorige speler drinkt.' : sum === 7 ? 'Zeven: de smijter drinkt.' : 'Negen: de volgende speler drinkt.'});
  }
  // A matching throw triggers once, even when a 3 and a multiple of 3 overlap.
  // 2–1 assigns the role first, then the new 3-man takes the matching sip.
  if (next.threeMan && (a === 3 || b === 3 || sum % 3 === 0)) events.push({type:'three',title:`${next.threeMan}, neem ${next.multiplier} ${next.multiplier === 1 ? 'slok' : 'slokken'}.`,text: next.multiplier === 2 ? 'Dubbel 3-man: deze telt dubbel.' : 'Een 3 of een totaal deelbaar door 3.'});
  if (!events.length) events.push({type:'free',title:'Geen opdracht.',text:''});
  next.rolls++;
  next.last = {a,b,player,events};
  next.turn = (state.turn + 1) % state.players.length;
  return next;
}
export function randomDie(cryptoSource = globalThis.crypto) {
  const values = new Uint32Array(1);
  // Rejection sampling avoids modulo bias.
  do { cryptoSource.getRandomValues(values); } while(values[0] >= 4294967292);
  return values[0] % 6 + 1;
}
// Players join or leave during 3-man: the game carries on.
// The player whose turn it was keeps it if still at the table; the 3-man role stays with its holder.
export function withPlayers(state, players) {
  if (!state || players.length < MIN_PLAYERS) return null;
  const current = state.players[state.turn];
  const keepsTurn = players.indexOf(current);
  const turn = keepsTurn >= 0 ? keepsTurn : Math.min(state.turn, players.length - 1);
  const keepsRole = players.includes(state.threeMan);
  return {
    ...structuredClone(state),
    players: [...players],
    turn,
    threeMan: keepsRole ? state.threeMan : null,
    multiplier: keepsRole ? state.multiplier : 1,
    last: state.last && players.includes(state.last.player) ? structuredClone(state.last) : null,
  };
}
