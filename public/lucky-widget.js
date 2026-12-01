// Feeling lucky-widget op de hub. Regels en spellenlijst in lucky.js.
// Ontwerp in Figma: 📱 Patterns › Mobile/Hub/Feeling lucky/…, componenten Segmented control,
// Segment, Toggle en Toggle row (🧩 Components › Molecules/Feeling lucky).
import {ZWAARTES, luckyGames, candidates, pickGame, DEFAULT_LUCKY, isValidLucky} from './lucky.js';

const KEY = 'zatlapp.lucky';
let settings = load();
let pick = null; // the suggested game, kept while you stay on the site

function load() {
  try { const s = JSON.parse(localStorage.getItem(KEY)); if (isValidLucky(s)) return {zwaarte: s.zwaarte, deck: s.deck}; } catch { /* storage blocked: defaults */ }
  return {...DEFAULT_LUCKY};
}
function save() { try { localStorage.setItem(KEY, JSON.stringify(settings)); } catch { /* the hub already warns when storage is blocked */ } }

export const luckyMarkup = () => '<section class="lucky" id="lucky" aria-labelledby="lucky-title"></section>';

// el: the section from luckyMarkup(). play(id): start an app game ('3-man', 'pietjesbak', 'paardenrace').
export function mountLucky(el, {raceAvailable = true, play}) {
  if (!el) return;
  const games = luckyGames({raceAvailable});
  if (pick && !games.some(g => g.id === pick.id)) pick = null;
  const render = () => {
    const pool = candidates(games, settings.zwaarte, settings.deck);
    const action = !pick ? (pool.length
        ? '<button class="z-button z-button--primary" id="lucky-pick">Kies een spel</button>'
        : '<button class="z-button z-button--primary" disabled>Boek kaarten nodig</button>')
      : `${pick.actie === 'lezen'
          ? `<a class="z-button z-button--primary" href="#${pick.id}">Regels lezen</a>`
          : `<button class="z-button z-button--primary" id="lucky-play">Spelen</button>`}${pool.length > 1 ? '<button class="z-button z-button--secondary" id="lucky-again">Ander spel</button>' : ''}`;
    el.innerHTML = `<div class="lucky__head"><h2 class="z-h3" id="lucky-title">Feeling lucky</h2><p class="z-caption">Kies hoe zwaar, wij kiezen het spel.</p></div>
    <fieldset class="z-segmented"><legend class="sr-only">Zwaarte</legend>${ZWAARTES.map(z => `<label class="z-segment"><input type="radio" name="lucky-zwaarte" value="${z}"${z === settings.zwaarte ? ' checked' : ''}><span>${z}</span></label>`).join('')}</fieldset>
    <label class="z-toggle-row"><span class="z-toggle-row__label">Boek kaarten bij de hand</span><input class="z-toggle" type="checkbox" role="switch" id="lucky-deck"${settings.deck ? ' checked' : ''}></label>
    <div class="lucky__pick" aria-live="polite">${pick ? `<p class="z-label lucky__kind">${pick.zwaarte} · ${pick.soort}</p><p class="z-h2 lucky__title">${pick.titel}</p><p class="z-caption">${pick.meta}</p>` : ''}</div>
    <div class="lucky__actions${pick && pool.length > 1 ? ' lucky__actions--two' : ''}">${action}</div>`;
    el.querySelectorAll('input[name="lucky-zwaarte"]').forEach(r => r.onchange = () => { settings.zwaarte = r.value; pick = null; save(); render(); el.querySelector(`input[value="${r.value}"]`).focus(); });
    el.querySelector('#lucky-deck').onchange = e => { settings.deck = e.target.checked; pick = null; save(); render(); el.querySelector('#lucky-deck').focus(); };
    const choose = () => { pick = pickGame(games, {...settings, previous: pick?.id}); render(); el.querySelector('#lucky-play, .lucky__actions a')?.focus(); };
    el.querySelector('#lucky-pick')?.addEventListener('click', choose);
    el.querySelector('#lucky-again')?.addEventListener('click', choose);
    el.querySelector('#lucky-play')?.addEventListener('click', () => play(pick.id));
  };
  render();
}
