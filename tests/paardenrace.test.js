import test from 'node:test';
import assert from 'node:assert/strict';
import * as R from '../public/paardenrace.js';

const races = [
  {video: 'aaaaaaaaaaa', intro: [0, 8], start: 10, finish: 150, horses: 14, winner: 7, race: 'Test 1'},
  {video: 'bbbbbbbbbbb', intro: [0, 5], start: 6, finish: 120, horses: 8, winner: 3, race: 'Test 2'},
];
const players = ['Sarah', 'Jens', 'Lotte'];
const fixed = () => 0;
// Look at the horses, then every player in turn picks `horse(player)` and `sips(player)`.
function betAll(s, horse, sips = () => 1) {
  s = R.startBets(s);
  while (R.chooser(s) !== null) { const p = R.chooser(s); s = R.setHorse(s, p, horse(p), races); s = R.setSips(s, p, sips(p)); s = R.confirmBet(s); }
  return s;
}

test('every race in the list is complete and points at a real horse', () => {
  for (const r of R.RACES) assert.ok(R.isValidRace(r), JSON.stringify(r));
  assert.ok(R.RACES.length >= 20, 'enough races for an evening');
  const key = r => `${r.video}@${r.start}`;
  assert.equal(new Set(R.RACES.map(key)).size, R.RACES.length, 'no race twice');
  // Fragments of one compilation never overlap.
  for (const a of R.RACES) for (const b of R.RACES) if (a !== b && a.video === b.video) assert.ok(a.finish + 4 <= b.start || b.finish + 4 <= a.start, `${a.race} / ${b.race}`);
});

test('a fresh game first shows the horses, then everyone bets with 1 sip and no horse', () => {
  const s = R.freshPaardenrace(players, races, fixed);
  assert.equal(s.phase, 'look');
  assert.deepEqual(s.bets, players.map(() => ({horse: null, sips: 1})));
  assert.equal(new Set(s.order).size, races.length);
  assert.deepEqual([...s.turns].sort(), [0, 1, 2]);
  assert.throws(() => R.setHorse(s, s.turns[0], 1, races), 'no bets while looking');
  assert.throws(() => R.freshPaardenrace(players, []));
});

test('players choose one at a time, in the shuffled order', () => {
  let s = R.startBets(R.freshPaardenrace(players, races, fixed));
  const [first, second, third] = s.turns;
  assert.equal(R.chooser(s), first);
  assert.throws(() => R.setHorse(s, second, 1, races), 'not your turn yet');
  const max = R.currentRace(s, races).horses;
  assert.throws(() => R.setHorse(s, first, max + 1, races));
  assert.throws(() => R.setHorse(s, first, 0, races));
  assert.throws(() => R.setSips(s, first, 6));
  assert.throws(() => R.confirmBet(s), 'pick a horse first');
  s = R.confirmBet(R.setHorse(s, first, 1, races));
  assert.equal(R.chooser(s), second);
  assert.throws(() => R.setHorse(s, first, 2, races), 'a locked bet stays');
  assert.throws(() => R.startRace(s));
  s = R.confirmBet(R.setHorse(s, second, 2, races));
  assert.throws(() => R.setHorse(s, third, 2, races), 'horse 2 is taken');
  assert.throws(() => R.setHorse(s, third, 1, races), 'horse 1 is taken');
  s = R.confirmBet(R.setHorse(s, third, 3, races));
  assert.equal(R.chooser(s), null);
  s = R.startRace(s);
  assert.equal(s.phase, 'race');
});

test('the order is shuffled again every race', () => {
  let seed = 0; const random = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  const orders = new Set();
  let s = R.freshPaardenrace(['A', 'B', 'C', 'D', 'E'], races, random);
  for (let i = 0; i < 6; i++) { orders.add(s.turns.join()); s = R.nextRace(R.finishRace(R.startRace(betAll(s, p => p + 1))), races, random); }
  assert.ok(orders.size > 1);
});

test('winners hand out more the later they chose, the rest drink their stake', () => {
  let s = R.freshPaardenrace(players, races, fixed);
  const winner = R.currentRace(s, races).winner;
  // Last chooser picks the winner: 3 sips × 3.
  const last = s.turns[2];
  s = betAll(s, p => p === last ? winner : (p === s.turns[0] ? 1 : 2), p => p === last ? 3 : 2);
  s = R.finishRace(R.startRace(s));
  assert.deepEqual(R.results(s, races).find(r => r.player === last), {player: last, kind: 'give', sips: 9});
  assert.ok(R.results(s, races).filter(r => r.player !== last).every(r => r.kind === 'drink' && r.sips === 2));
  assert.equal(R.payoutAt(0, 3), 2); assert.equal(R.payoutAt(1, 3), 2.5); assert.equal(R.payoutAt(2, 3), 3);
  assert.equal(R.payoutAt(0, 1), 2);
});

test('first chooser hands out double; halves round up', () => {
  let s = R.freshPaardenrace(players, races, fixed);
  const winner = R.currentRace(s, races).winner, [first, second] = s.turns;
  s = betAll(s, p => p === first ? winner : p === second ? 1 : 2, p => p === first ? 2 : 1);
  s = R.finishRace(R.startRace(s));
  assert.deepEqual(R.results(s, races).find(r => r.player === first), {player: first, kind: 'give', sips: 4});
  assert.equal(Math.round(1 * R.payoutAt(1, 3)), 3);
});

test('each horse once, until every horse is taken', () => {
  const eight = [races[1]];
  const crowd = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'];
  let s = R.startBets(R.freshPaardenrace(crowd, eight, fixed));
  const max = R.currentRace(s, eight).horses;
  const firstOf = R.chooser(s);
  assert.equal(R.nextHorse(s, firstOf, 1, eight), 1);
  for (let h = 1; h <= Math.min(max, crowd.length); h++) {
    const p = R.chooser(s);
    if (h > 1) assert.equal(R.nextHorse(s, p, 1, eight), h, 'skips taken horses');
    s = R.confirmBet(R.setHorse(s, p, h, eight));
  }
  assert.equal(max, 8);
  {
    const p = R.chooser(s);
    assert.ok(R.isHorseFree(s, 1, eight), 'all taken: free again');
    s = R.confirmBet(R.setHorse(s, p, 1, eight));
    assert.ok(!R.isHorseFree(s, 1, eight), 'not three times before the rest');
    assert.equal(R.nextHorse(s, R.chooser(s), 1, eight), 2);
  }
});

test('next race keeps the stakes, clears the horses and loops after the last race', () => {
  let s = R.freshPaardenrace(players, races, fixed);
  s = betAll(s, p => p + 1, p => p === 1 ? 4 : 1);
  s = R.finishRace(R.startRace(s));
  s = R.nextRace(s, races, fixed);
  assert.equal(s.pos, 1); assert.equal(s.phase, 'look'); assert.equal(s.turn, 0);
  assert.deepEqual(s.bets.map(b => b.horse), [null, null, null]);
  assert.equal(s.bets[1].sips, 4);
  s = R.skipRace(s, races, fixed);
  assert.equal(s.pos, 0); assert.equal(s.bets[1].sips, 4);
});

test('saved state is checked before use', () => {
  const s = R.freshPaardenrace(players, races, fixed);
  assert.ok(R.isValidPaardenrace(s, players, races));
  assert.ok(!R.isValidPaardenrace(s, ['Sarah'], races));
  assert.ok(!R.isValidPaardenrace({...s, pos: 5}, players, races));
  assert.ok(!R.isValidPaardenrace({...s, phase: 'race'}, players, races), 'no race without bets');
  assert.ok(!R.isValidPaardenrace({...s, turns: [0, 0, 1]}, players, races));
  const betting = R.confirmBet(R.setHorse(R.startBets(s), s.turns[0], 3, races));
  assert.ok(R.isValidPaardenrace(betting, players, races));
  assert.ok(!R.isValidPaardenrace({...betting, bets: betting.bets.map(b => ({...b, horse: null}))}, players, races), 'a confirmed bet has a horse');
  assert.ok(!R.isValidPaardenrace(s, players, []));
});

test('the presentation plays its own fragment', () => {
  const url = new URL(R.embedUrl(races[0], 'intro'));
  assert.equal(url.searchParams.get('start'), '0');
  assert.equal(url.searchParams.get('end'), '8');
});

test('only the presentation can be sped up, the race keeps normal speed', () => {
  const intro = new URL(R.embedUrl(races[0], 'intro', 'https://zatlapp.be'));
  assert.equal(intro.searchParams.get('enablejsapi'), '1');
  assert.equal(intro.searchParams.get('origin'), 'https://zatlapp.be');
  assert.equal(R.INTRO_SPEED, 1.5);
  assert.equal(new URL(R.embedUrl(races[0])).searchParams.get('enablejsapi'), null);
});

test('the embed uses youtube-nocookie, starts at the gates and stops after the finish', () => {
  const url = new URL(R.embedUrl(races[0]));
  assert.equal(url.host, 'www.youtube-nocookie.com');
  assert.equal(url.pathname, '/embed/aaaaaaaaaaa');
  assert.equal(url.searchParams.get('start'), '10');
  assert.equal(url.searchParams.get('end'), '154');
  assert.equal(url.searchParams.get('rel'), '0');
});

test('changing players: who already chose keeps their bet, newcomers choose after them', () => {
  let s = R.startBets(R.freshPaardenrace(players, races, fixed));
  const first = s.turns[0];
  s = R.confirmBet(R.setHorse(s, first, 2, races));
  const next = R.withPlayers(s, [...players, 'Tibo']);
  assert.equal(next.phase, 'bet');
  assert.equal(next.turns[0], first); assert.equal(next.turn, 1);
  assert.equal(next.bets[first].horse, 2);
  assert.ok(R.isValidPaardenrace(next, [...players, 'Tibo'], races));
  const raced = R.startRace(betAll(R.freshPaardenrace(players, races, fixed), p => p + 2));
  const after = R.withPlayers(raced, ['Jens', 'Lotte', 'Tibo', 'Sarah']);
  assert.equal(after.phase, 'bet');
  assert.deepEqual(after.bets.map(b => b.horse), [3, 4, null, 2]);
  assert.equal(R.chooser(after), 2);
  assert.equal(R.withPlayers(raced, ['Jens', 'Lotte']), null);
});

test('races of the same video rarely come back to back', () => {
  let seed = 7; const random = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  for (let k = 0; k < 50; k++) {
    const order = R.spreadOrder(R.RACES, random);
    assert.deepEqual([...order].sort((a, b) => a - b), R.RACES.map((_, i) => i), 'every race once');
    for (let i = 1; i < order.length; i++) assert.notEqual(R.RACES[order[i]].video, R.RACES[order[i - 1]].video, `run ${k}, spot ${i}`);
  }
  const orders = new Set(Array.from({length: 10}, () => R.spreadOrder(R.RACES, random).join()));
  assert.ok(orders.size > 1, 'still random');
});
