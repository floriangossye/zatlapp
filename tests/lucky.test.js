import test from 'node:test';
import assert from 'node:assert/strict';
import {luckyGames, candidates, pickGame, ZWAARTES, isValidLucky} from '../public/lucky.js';
import {spelregels} from '../public/spelregels.js';

const games = luckyGames();
const ids = (zwaarte, deck) => candidates(games, zwaarte, deck).map(g => g.id).sort();

test('every game has a known zwaarte', () => {
  assert.deepEqual(ZWAARTES, ['Rustig', 'Bien Cuit', 'Morsdood']);
  for (const g of games) assert.ok(ZWAARTES.includes(g.zwaarte), g.id);
  assert.equal(games.filter(g => g.kaarten).length, spelregels.length, 'every card game is a candidate');
});

test('zonder boek kaarten: only games without cards', () => {
  assert.deepEqual(ids('Rustig', false), ['pietjesbak']);
  assert.deepEqual(ids('Bien Cuit', false), ['3-man', 'paardenrace']);
  assert.deepEqual(ids('Morsdood', false), []);
});

test('met boek kaarten: card games join in', () => {
  assert.deepEqual(ids('Rustig', true), ['pietjesbak', 'spelregels/kaartjen-blaas', 'spelregels/paardenrace']);
  assert.deepEqual(ids('Bien Cuit', true), ['3-man', 'paardenrace', 'spelregels/circle-of-death']);
  assert.deepEqual(ids('Morsdood', true), ['spelregels/circle-of-death-extreme', 'spelregels/das-boot']);
});

test('Japanese Horse Racing drops out while no races are listed', () => {
  assert.ok(!luckyGames({raceAvailable: false}).some(g => g.id === 'paardenrace'));
});

test('pickGame stays in the pool and never repeats the previous game', () => {
  for (let i = 0; i < 50; i++) {
    const g = pickGame(games, {zwaarte: 'Bien Cuit', deck: true, previous: '3-man'});
    assert.ok(['paardenrace', 'spelregels/circle-of-death'].includes(g.id));
  }
  for (const r of [0, 0.5, 0.9999]) assert.ok(pickGame(games, {zwaarte: 'Morsdood', deck: true, random: () => r}));
  assert.equal(pickGame(games, {zwaarte: 'Rustig', deck: false, previous: 'pietjesbak'}).id, 'pietjesbak', 'one game: it may repeat');
  assert.equal(pickGame(games, {zwaarte: 'Morsdood', deck: false}), null);
});

test('card games open their rules, app games start', () => {
  for (const g of games) {
    assert.equal(g.actie, g.kaarten ? 'lezen' : 'spelen', g.id);
    if (g.kaarten) assert.match(g.id, /^spelregels\/[a-z0-9-]+$/);
  }
});

test('saved settings are validated', () => {
  assert.ok(isValidLucky({zwaarte: 'Morsdood', deck: true}));
  assert.ok(!isValidLucky({zwaarte: 'Zatlap', deck: true}));
  assert.ok(!isValidLucky({zwaarte: 'Rustig', deck: 'ja'}));
  assert.ok(!isValidLucky(null));
});
