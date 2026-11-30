import test from 'node:test';
import assert from 'node:assert/strict';
import {scoreThrow, freshPietjesbak, roll, stand, stoef, canStoef, toggleHold, barrageRoll, currentPlayer, toBeat, losers, isValidPietjesbak} from '../public/pietjesbak.js';

const names = ['Flo', 'Sam', 'Kim'];
const play = (s, dice) => { const r = roll(s, dice); return r.throws === 0 ? r : stand(r); };

test('scoring order: drie azen > soixante-neuf > zand > punten', () => {
  assert.equal(scoreThrow([1, 1, 1]).kind, 'azen');
  assert.equal(scoreThrow([6, 4, 5]).kind, 'soixante-neuf');
  assert.equal(scoreThrow([2, 2, 2]).kind, 'zand');
  assert.equal(scoreThrow([1, 4, 3]).rank, 107);
  assert.equal(scoreThrow([1, 1, 6]).rank, 260);
  assert.ok(scoreThrow([1, 1, 1]).rank > scoreThrow([4, 5, 6]).rank);
  assert.ok(scoreThrow([4, 5, 6]).rank > scoreThrow([6, 6, 6]).rank);
  assert.ok(scoreThrow([6, 6, 6]).rank > scoreThrow([2, 2, 2]).rank);
  assert.ok(scoreThrow([2, 2, 2]).rank > scoreThrow([1, 1, 6]).rank);
  assert.throws(() => scoreThrow([0, 1, 2]));
});

test('every one of the 216 throws scores', () => {
  for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) for (let c = 1; c <= 6; c++) {
    const sc = scoreThrow([a, b, c]);
    assert.ok(Number.isFinite(sc.rank) && sc.label);
  }
});

test('winner wipes 1, zand 2, soixante-neuf 3; winner starts next round', () => {
  let s = freshPietjesbak(names);
  s = play(s, [2, 3, 4]); s = play(s, [6, 1, 2]); s = play(s, [3, 3, 2]);
  assert.deepEqual(s.streepjes, [9, 8, 9]);
  assert.equal(s.starter, 1); assert.equal(currentPlayer(s), 1); assert.equal(s.round, 2);
  s = play(s, [5, 5, 5]); s = play(s, [2, 2, 3]); s = play(s, [1, 2, 3]);
  assert.deepEqual(s.streepjes, [9, 6, 9]);
  s = play(s, [2, 2, 3]); s = play(s, [3, 3, 4]); s = play(s, [4, 6, 5]);
  assert.deepEqual(s.streepjes, [9, 6, 9].map((n, i) => (i === 0 ? 6 : n)));
});

test('drie azen wipes all and wins the game', () => {
  let s = freshPietjesbak(names);
  s = play(s, [6, 6, 6]); s = play(s, [1, 1, 1]); s = play(s, [4, 5, 6]);
  assert.equal(s.phase, 'done'); assert.equal(s.winner, 1); assert.equal(s.streepjes[1], 0);
  assert.deepEqual(losers(s), [0, 2]);
});

test('starter sets the max number of throws', () => {
  let s = freshPietjesbak(names);
  s = roll(s, [2, 3, 4]);
  s = stand(roll(s, [6, 3, 4]));
  assert.equal(s.maxThrows, 2);
  s = roll(s, [2, 2, 2]);
  s = roll(s, [2, 2, 2]); // second throw is the last: auto commit
  assert.equal(s.results.length, 2); assert.equal(currentPlayer(s), 2);
});

test('held dice stay put', () => {
  let s = freshPietjesbak(names);
  s = roll(s, [6, 1, 2]);
  s = toggleHold(toggleHold(s, 0), 1);
  s = roll(s, [3, 3, 5]);
  assert.deepEqual(s.dice, [6, 1, 5]);
  assert.throws(() => toggleHold(toggleHold(toggleHold(freshPietjesbak(names), 0), 1), 2));
});

test('three throws maximum, then the result is committed', () => {
  let s = freshPietjesbak(names);
  s = roll(roll(roll(s, [2, 3, 4]), [2, 3, 4]), [2, 3, 4]);
  assert.equal(s.results.length, 1); assert.equal(s.maxThrows, 3);
});

test('stoefen: 1 weg upfront, plus winnings on a win', () => {
  let s = freshPietjesbak(names);
  assert.ok(canStoef(s));
  s = stoef(s);
  assert.equal(s.streepjes[0], 8); assert.ok(!canStoef(s));
  s = play(s, [6, 6, 6]); s = play(s, [2, 3, 4]); s = play(s, [2, 3, 5]);
  assert.equal(s.streepjes[0], 6); assert.ok(s.last.stoefWon);
});

test('stoefen and losing puts 2 back', () => {
  let s = freshPietjesbak(names);
  s = stoef(s);
  s = play(s, [2, 3, 4]); s = play(s, [6, 6, 6]); s = play(s, [2, 3, 5]);
  assert.deepEqual(s.streepjes, [10, 7, 9]); assert.deepEqual(s.last.stoefLost, [0]);
});

test('stoefen is only possible before your first throw', () => {
  const s = roll(freshPietjesbak(names), [2, 3, 4]);
  assert.throws(() => stoef(s));
});

test('a tie for the top goes to a barrage worth 1 streepje', () => {
  let s = freshPietjesbak(names);
  s = play(s, [5, 5, 5]); s = play(s, [5, 5, 5]); s = play(s, [2, 3, 4]);
  assert.equal(s.phase, 'barrage'); assert.deepEqual(s.barrage.players, [0, 1]);
  s = barrageRoll(s, 4); s = barrageRoll(s, 4);
  assert.equal(s.phase, 'barrage'); assert.ok(s.barrage.again);
  s = barrageRoll(s, 2); s = barrageRoll(s, 6);
  assert.equal(s.phase, 'turn'); assert.deepEqual(s.streepjes, [9, 8, 9]); assert.equal(s.last.kind, 'barrage');
});

test('toBeat tracks the best committed throw', () => {
  let s = freshPietjesbak(names);
  assert.equal(toBeat(s), null);
  s = play(s, [2, 3, 4]); s = play(s, [6, 6, 2]);
  assert.equal(toBeat(s).player, 1);
});

test('input does not mutate and saved state validates', () => {
  const s = freshPietjesbak(names), before = JSON.stringify(s);
  roll(s, [1, 2, 3]); stoef(s);
  assert.equal(JSON.stringify(s), before);
  assert.ok(isValidPietjesbak(s, names));
  assert.ok(!isValidPietjesbak({...s, phase: 'x'}, names));
  assert.ok(!isValidPietjesbak(s, ['A', 'B', 'C']));
  assert.throws(() => roll(s, [0, 2, 3]));
  assert.throws(() => freshPietjesbak(['solo']));
});
