import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {buildTokens} from '../scripts/build-tokens.mjs';

const data = JSON.parse(readFileSync(new URL('../design/figma-tokens.json', import.meta.url), 'utf8'));
const generated = buildTokens(data);

test('tokens.css is generated from the Figma export (Figma is the source of truth)', () => {
  assert.equal(readFileSync(new URL('../public/ds/tokens.css', import.meta.url), 'utf8'), generated, 'Run: npm run tokens');
});

test('semantic colours only point at primitives', () => {
  const color = data.collections.find(c => c.name.endsWith('Color'));
  for (const v of color.variables) assert.ok(v.values[color.modes[0]].alias?.includes('--primitive-'), v.name);
});

test('every token used in components.css exists in Figma', () => {
  const css = readFileSync(new URL('../public/ds/components.css', import.meta.url), 'utf8') + readFileSync(new URL('../public/styles.css', import.meta.url), 'utf8');
  const defined = new Set([...generated.matchAll(/(--[a-z0-9-]+):/g)].map(m => m[1]));
  const local = new Set(['--die-size', '--die-half', '--throw-height', '--visible-top', '--visible-height']); // layout values measured at runtime, not design tokens
  for (const [, name] of css.matchAll(/var\((--[a-z0-9-]+)/g)) if (!local.has(name)) assert.ok(defined.has(name), `${name} is not a Figma variable`);
});

test('components never use primitives or raw hex colours', () => {
  const css = readFileSync(new URL('../public/ds/components.css', import.meta.url), 'utf8') + readFileSync(new URL('../public/styles.css', import.meta.url), 'utf8');
  assert.ok(!css.includes('--primitive-'), 'components must use semantic tokens');
  assert.equal(css.match(/#[0-9a-f]{3,8}\b/gi), null, 'no hard-coded colours');
});
