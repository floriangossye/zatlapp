import test from 'node:test';
import assert from 'node:assert/strict';
import {spelregels, ZWAARTES, metaLine, findSpelregel} from '../public/spelregels.js';

test('every rules page follows the same template', () => {
  for (const r of spelregels) {
    for (const key of ['id', 'titel', 'spelers', 'duur', 'zwaarte', 'intro', 'nodig']) assert.ok(typeof r[key] === 'string' && r[key].trim(), `${r.id}: ${key}`);
    assert.match(r.id, /^[a-z0-9-]+$/, `${r.id}: id is used in the address`);
    assert.match(r.spelers, /^\d+-\d+ spelers$/, `${r.id}: spelers`);
    assert.match(r.duur, /^\d+ min$/, `${r.id}: duur`);
    assert.ok(ZWAARTES.includes(r.zwaarte), `${r.id}: zwaarte`);
    assert.ok(r.delen.length > 0, `${r.id}: at least one part`);
    for (const d of r.delen) {
      assert.ok(d.titel.trim(), `${r.id}: part title`);
      assert.ok(d.stappen.length > 0, `${r.id}/${d.titel}: steps`);
      for (const s of d.stappen) assert.ok(s.tekst.trim(), `${r.id}/${d.titel}: step text`);
    }
    if (r.kaarten) for (const c of r.kaarten.rijen) assert.ok(c.kaart && c.naam && c.opdracht, `${r.id}: card row`);
  }
});

test('the five requested games are listed once, in order', () => {
  assert.deepEqual(spelregels.map(r => r.titel), ['Das Boot', 'Paardenrace', 'Circle of Death', 'Circle of Death Extreme', 'Kaartjen blaas']);
  assert.equal(new Set(spelregels.map(r => r.id)).size, spelregels.length);
});

test('Circle of Death covers every card value exactly once', () => {
  const cards = findSpelregel('circle-of-death').kaarten.rijen.map(c => c.kaart);
  assert.deepEqual(cards, ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'B', 'D', 'H']);
});

test('rules text is plain text (rendered as HTML)', () => {
  const all = JSON.stringify(spelregels);
  assert.ok(!/[<>]/.test(all), 'no markup in rules data');
});

test('helpers', () => {
  assert.equal(metaLine(findSpelregel('das-boot')), '3-8 spelers · 30 min · Morsdood');
  assert.equal(findSpelregel('bestaat-niet'), null);
});
