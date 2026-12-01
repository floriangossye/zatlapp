import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';

// Copy foundation (design/copy.md): words that say nothing or break the word list.
// ds.html is skipped: its Copy section shows the banned words on purpose.
const banned = ['gewoon', 'even', 'eventjes', 'simpelweg', 'eenvoudig', 'makkelijk', 'gemakkelijk', 'natuurlijk', 'uiteraard', 'eigenlijk', 'kameroten', 'gooier', 'ongeldig', 'ongeldige', 'gij', 'ge', 'zijt', 'moogt', 'partij'];
const files = readdirSync('public').filter(f => /\.(js|html)$/.test(f) && f !== 'ds.html').map(f => `public/${f}`);

// Only user-facing text: string literals and HTML text, not code comments.
function userText(src) {
  const noComments = src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '').replace(/<!--[\s\S]*?-->/g, '');
  const strings = noComments.match(/'[^'\n]*'|`[^`]*`|>[^<>]+</g) || [];
  return strings.join('\n');
}

test('no banned words in user-facing copy', () => {
  for (const file of files) {
    const text = userText(readFileSync(file, 'utf8')).toLowerCase();
    for (const word of banned) {
      const hit = new RegExp(`(^|[^a-zà-ÿ-])${word}([^a-zà-ÿ-]|$)`).exec(text);
      assert.equal(hit, null, `${file}: "${word}" (zie design/copy.md)`);
    }
  }
});
