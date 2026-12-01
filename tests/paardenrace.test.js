import test from 'node:test';
import assert from 'node:assert/strict';
import * as R from '../public/paardenrace.js';

const races = [
  {video: 'aaaaaaaaaaa', start: 10, finish: 150, horses: 14, winner: 7, race: 'Test 1'},
  {video: 'bbbbbbbbbbb', start: 0, finish: 120, horses: 8, winner: 3, race: 'Test 2'},
];
const players = ['Sarah', 'Jens', 'Lotte'];
const fixed = () => 0;

test('every race in the list is complete and points at a real horse', () => {
  for (const r of R.RACES) assert.ok(R.isValidRace(r), JSON.stringify(r));
  assert.ok(R.RACES.length >= 20, 'enough races for an evening');
  const key = r => `${r.video}@${r.start}`;
  assert.equal(new Set(R.RACES.map(key)).size, R.RACES.length, 'no race twice');
  // Fragments of one compilation never overlap.
  for (const a of R.RACES) for (const b of R.RACES) if (a !== b && a.video === b.video) assert.ok(a.finish + 4 <= b.start || b.finish + 4 <= a.start, `${a.race} / ${b.race}`);
});

test('a fresh game starts betting with 1 sip and no horse', () => {
  const s = R.freshPaardenrace(players, races, fixed);
  assert.equal(s.phase, 'bet');
  assert.deepEqual(s.bets, players.map(() => ({horse: null, sips: 1})));
  assert.equal(new Set(s.order).size, races.length);
  assert.throws(() => R.freshPaardenrace(players, []));
});

test('the race only starts when everyone picked a horse', () => {
  let s = R.freshPaardenrace(players, races, fixed);
  const max = R.currentRace(s, races).horses;
  assert.throws(() => R.setHorse(s, 0, max + 1, races));
  assert.throws(() => R.setHorse(s, 0, 0, races));
  assert.throws(() => R.setSips(s, 0, 6));
  s = R.setHorse(s, 0, 1, races);
  s = R.setHorse(s, 1, 2, races);
  assert.deepEqual(R.missingBets(s), [2]);
  assert.throws(() => R.startRace(s));
  s = R.setHorse(s, 2, 2, races);
  s = R.startRace(s);
  assert.equal(s.phase, 'race');
  assert.throws(() => R.setHorse(s, 0, 2, races));
});

test('winners hand out double, the rest drink their stake', () => {
  let s = R.freshPaardenrace(players, races, fixed);
  const winner = R.currentRace(s, races).winner;
  s = R.setHorse(s, 0, winner, races); s = R.setSips(s, 0, 2);
  s = R.setHorse(s, 1, winner === 1 ? 2 : 1, races); s = R.setSips(s, 1, 3);
  s = R.setHorse(s, 2, winner, races);
  s = R.finishRace(R.startRace(s));
  assert.deepEqual(R.results(s, races), [
    {player: 0, kind: 'give', sips: 4},
    {player: 1, kind: 'drink', sips: 3},
    {player: 2, kind: 'give', sips: 2},
  ]);
});

test('next race keeps the stakes, clears the horses and loops after the last race', () => {
  let s = R.freshPaardenrace(players, races, fixed);
  for (let i = 0; i < 3; i++) s = R.setHorse(s, i, 1, races);
  s = R.setSips(s, 1, 4);
  s = R.finishRace(R.startRace(s));
  s = R.nextRace(s, races, fixed);
  assert.equal(s.pos, 1); assert.equal(s.phase, 'bet');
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
  assert.ok(!R.isValidPaardenrace(s, players, []));
});

test('the embed uses youtube-nocookie, starts at the gates and stops after the finish', () => {
  const url = new URL(R.embedUrl(races[0]));
  assert.equal(url.host, 'www.youtube-nocookie.com');
  assert.equal(url.pathname, '/embed/aaaaaaaaaaa');
  assert.equal(url.searchParams.get('start'), '10');
  assert.equal(url.searchParams.get('end'), '154');
  assert.equal(url.searchParams.get('rel'), '0');
});

test('changing players keeps bets by name and asks newcomers for a horse', () => {
  let s = R.freshPaardenrace(players, races, fixed);
  for (let i = 0; i < 3; i++) s = R.setHorse(s, i, 2, races);
  s = R.startRace(s);
  const next = R.withPlayers(s, ['Jens', 'Lotte', 'Tibo', 'Sarah']);
  assert.equal(next.phase, 'bet');
  assert.deepEqual(next.bets.map(b => b.horse), [2, 2, null, 2]);
  assert.equal(R.withPlayers(s, ['Jens', 'Lotte']), null);
});
