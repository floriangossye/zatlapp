import {animateDice} from './dice.js';
import {gameArt} from './ds/game-art.js';
import {icon, chevron, playersButton} from './ds/icons.js';
import {freshGame, resolveRoll, randomDie, threeManRoleEvent, withPlayers, renamePlayers, MIN_PLAYERS, MAX_PLAYERS} from './game.js';
import * as P from './pietjesbak.js';
import * as H from './paardenrace.js';
const withRacePlayers=(s,next)=>H.withPlayers(s,next,MIN_PLAYERS);
import {spelregels, metaLine, findSpelregel} from './spelregels.js';
import {luckyMarkup, mountLucky} from './lucky-widget.js';
const $ = s => document.querySelector(s);
const KEY = 'zatlapp.v1';
let players = [], game = null, undoStack = [], screen = 'hub', rolling = false;
let piet = null, pietHistory = [], crewTarget = 'three';
let paard = null, raceOver = false, raceTimer = null, introOn = false; // Paardenrace; raceOver: the expected finish has passed; introOn: the presentation was started with the start button
const RETURNING_AFTER = 12*60*60*1000; // after 12 hours away, ask whether the same players are back
let returning = null; // {when, players} while the hub asks 'Zelfde spelers als vorige keer?'
try {
  const saved = JSON.parse(localStorage.getItem(KEY));
  if (saved && Array.isArray(saved.players)) {
    players = [...new Set(saved.players.filter(p => typeof p === 'string' && p.trim() && p.length <= 24))].slice(0,MAX_PLAYERS);
    const g = saved.game;
    if (g && Array.isArray(g.players) && JSON.stringify(g.players) === JSON.stringify(players) && players.length >= MIN_PLAYERS && Number.isInteger(g.turn) && g.turn >= 0 && g.turn < players.length && (g.threeMan === null || players.includes(g.threeMan)) && [1,2].includes(g.multiplier) && Number.isInteger(g.rolls) && g.rolls >= 0 && (!g.last || [g.last.a,g.last.b].every(n=>Number.isInteger(n)&&n>=1&&n<=6) && Array.isArray(g.last.events) && g.last.events.every(e=>typeof e.title==='string'&&typeof e.text==='string'))) game = g;
    if (P.isValidPietjesbak(saved.pietjesbak, players)) piet = saved.pietjesbak;
    if (H.isValidPaardenrace(saved.paardenrace, players)) paard = saved.paardenrace.phase === 'race' ? {...saved.paardenrace, phase: 'bet'} : saved.paardenrace; // a race in progress restarts from 'Start de race'
    if (players.length && Number.isFinite(saved.savedAt) && Date.now() - saved.savedAt > RETURNING_AFTER) returning = {savedAt: saved.savedAt};
  }
} catch { /* Storage can be unavailable; play still works in memory. */ }
if(game?.last)game.last.events=game.last.events.map(e=>e.type==='role'?threeManRoleEvent(game.last.player,game.multiplier):e.type==='free'?{...e,title:'Geen opdracht.',text:''}:e);
const escape = text => String(text).replace(/[&<>"']/g, ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
function save() { try {localStorage.setItem(KEY, JSON.stringify({players,game,pietjesbak:piet,paardenrace:paard,savedAt:Date.now()}));} catch { toast('Bewaren lukt niet in deze browser. Je kunt wel verder spelen.');} }
function toast(text, action) {
  const el=$('#toast');el.textContent=text;
  if(action){const b=document.createElement('button');b.className='toast__action';b.textContent=action.label;b.onclick=()=>{el.classList.remove('show');action.run();};el.append(' ',b);}
  el.classList.toggle('has-action',!!action);el.classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.classList.remove('show'),action?5000:4000);
}
// Every reset can be taken back for a few seconds: a snapshot of everything that was wiped.
const snapshot=()=>structuredClone({players,game,piet,paard,undoStack,pietHistory});
function offerRestore(text, before) {
  toast(text,{label:'Terugzetten',run:()=>{({players,game,piet,paard,undoStack,pietHistory}=before);save();render();}});
}
const initials = name => escape(/^Speler (\d+)$/.exec(name)?.[1] || name.trim().split(/\s+/).map(w=>w[0]).join('').slice(0,2).toUpperCase());
function avatar(name, ...states) {return `<span class="z-avatar${states.filter(Boolean).map(st=>` z-avatar--${st}`).join('')}" aria-hidden="true">${initials(name)}</span>`;}
const pips = {1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]};
const games = () => [
  {id:'play-three', title:'3-man', meta:'3-10 spelers · Dorstig zijn!', chip:game?'Verder spelen':'', tone:'active', art:'3-man'},
  {id:'play-piet', title:'Pietjesbak', meta:'3-6 spelers · Opt gemak dobbelen!', chip:piet?'Verder spelen':'Nieuw', tone:piet?'active':'', art:'Pietjesbak'},
  H.RACES.length?{id:'play-race', title:'Japanese Horse Racing', meta:'3-10 spelers · Gokken op je paard!', chip:paard?'Verder spelen':'Nieuw', tone:paard?'active':'', art:'Paardenrace'}:{title:'Japanese Horse Racing', meta:'3-10 spelers · Gokken op je paard!', chip:'Binnenkort beschikbaar', art:'Paardenrace'},
  {title:'\'t Voil halfuurken', meta:'4-20 spelers · Genant vettig!', chip:'Binnenkort beschikbaar', art:'Voil halfuurken'},
];
// Tone=Feature marks only the game you're busy with (the one that says "Verder spelen").
function gameCard(g) {
  return `<li><button class="z-game-card${g.chip==='Verder spelen'?' z-game-card--feature':''}" ${g.id?`id="${g.id}"`:'disabled'}><span class="z-game-card__art">${gameArt[g.art]}</span><span class="z-game-card__body"><span class="z-game-card__title">${g.title}</span><span class="z-game-card__meta">${g.meta}</span>${g.chip?`<span class="z-chip${g.tone?` z-chip--${g.tone}`:''}">${g.chip}</span>`:''}</span>${chevron}</button></li>`;
}
function rulesRow(r) {
  return `<li><a class="z-rules-row" href="#spelregels/${r.id}"><span class="z-rules-row__text"><span class="z-rules-row__title">${r.titel}</span><span class="z-rules-row__meta">${metaLine(r)}</span></span>${chevron}</a></li>`;
}
function renderHub() {updateAppBar();
  $('#app').innerHTML = `<section class="hub"><div class="hub-intro"><h1 class="z-display">Wat spelen we vanavond?</h1>${returning?returningCard():''}${luckyMarkup()}</div><div class="hub-lists"><section aria-labelledby="games-title"><h2 class="sr-only" id="games-title">Spellen</h2><ul class="games">${games().map(gameCard).join('')}</ul></section>
  <div class="z-divider rules-divider" aria-hidden="true"><svg viewBox="96 0 128 26"><use href="/ds/ornaments.svg#whip" width="320" height="26"/></svg></div>
  <section class="rules-section" aria-labelledby="rules-index-title"><div class="rules-section__head">${gameArt['Zatkaart']}<div><h2 class="z-h2" id="rules-index-title">Kaartspelen</h2><p class="z-caption">Spelregels voor drankspelletjes met een boek kaarten.</p></div></div><ul class="rules-index">${spelregels.map(rulesRow).join('')}</ul></section></div></section>`;
  if(returning){
    $('#same-players').onclick=()=>{returning=null;renderHub();};
    $('#new-players').onclick=()=>{const before=snapshot();returning=null;wipeAll();offerRestore('Alles gewist.',before);openCrew();};
  }
  $('#play-three').onclick = () => { crewTarget='three'; if(players.length < MIN_PLAYERS)openCrew(true); else startGame(); };
  $('#play-piet').onclick = () => { crewTarget='piet'; if(players.length < MIN_PLAYERS)openCrew(true); else startPiet(); };
  $('#play-race')?.addEventListener('click', () => { crewTarget='race'; if(players.length < MIN_PLAYERS)openCrew(true); else startRace(); });
  mountLucky($('#lucky'), {raceAvailable: H.RACES.length > 0, play: id => $({'3-man':'#play-three', pietjesbak:'#play-piet', paardenrace:'#play-race'}[id])?.click()});
}
function returningCard() {
  const days=Math.round((new Date().setHours(0,0,0,0)-new Date(returning.savedAt).setHours(0,0,0,0))/864e5);
  const when=days===1?'Gisteren':days<7?`${days} dagen geleden`:'Vorige keer';
  const running=[game&&'3-man',piet&&piet.phase!=='done'&&'Pietjesbak',paard&&'Japanese Horse Racing'].filter(Boolean);
  const note=running.length?` · ${running.join(' en ')} ${running.length>1?'liepen':'liep'} nog`:` · ${players.length} spelers`;
  return `<section class="returning" aria-labelledby="returning-title"><h2 class="z-h3" id="returning-title">Zelfde spelers als vorige keer?</h2><p class="z-caption">${when}${note}</p><ul class="returning__players" aria-label="Spelers">${players.map(p=>`<li>${avatar(p)}<span class="sr-only">${escape(p)}</span></li>`).join('')}</ul><div class="returning__actions"><button class="z-button z-button--primary" id="same-players">Verder spelen</button><button class="z-button z-button--secondary" id="new-players">Nieuwe groep</button></div></section>`;
}
function wipeAll(){players=[];game=null;piet=null;paard=null;stopRaceTimer();undoStack=[];pietHistory=[];save();if(screen!=='hub'){clearHash();screen='hub';}render();}
function startChosen() {crewTarget==='piet'?startPiet():crewTarget==='race'?startRace():startGame();}
function startGame() {if(!game)game=freshGame(players);screen='game';pushHash('#3-man');render();save();}
function die(value, index, extra='') {
  const faces = [1,2,3,4,5,6].map(face => `<div class="die-face die-face--${face}" aria-hidden="true">${Array.from({length:9},(_,i)=>`<i class="${pips[face].includes(i)?'pip':''}"></i>`).join('')}</div>`).join('');
  return `<div class="die-wrap${extra}"><span class="die-ground" aria-hidden="true"></span><span class="die-impact" aria-hidden="true"></span><div class="die die--${index} face-up-${value}" data-value="${value}" role="img" aria-label="${value} ogen"><div class="die-cube">${faces}</div></div></div>`;
}
const badge = {role:'!', three:'3', give:'↗', drink:'↓', free:'–'};
function resultLine(e) {
  const role = e.type==='role' || e.type==='three';
  return `<div class="z-result${role?' z-result--role':''}"><span class="z-result__badge" aria-hidden="true">${badge[e.type]||'•'}</span><p class="z-result__text">${escape(e.title)}</p></div>`;
}
function seat(p,i) {
  const current = i===game.turn, three = p===game.threeMan;
  const note = three ? (game.multiplier===2?'Dubbel 3-man':'3-man') : current ? 'Aan de beurt' : '';
  return `<li class="z-player-row${current?' z-player-row--current':''}${three?' z-player-row--role':''}"${current?' aria-current="true"':''}>${avatar(p, current&&'current', three&&'role')}<span class="z-player-row__text"><span class="z-player-row__name">${escape(p)}</span><span class="z-player-row__note">${note}</span></span></li>`;
}
// One app bar for every screen (index.html), like a Material top app bar / iOS navigation bar: it never re-renders,
// so it cannot jump. The hub shows the brand; other screens show back, plus Spelregels and Opnieuw spelen in a game.
// Below the ornament each screen starts with its own large title: the Zatlapp mark and the name (H2, one line for long names).
function playTop(title, {titleId = ''} = {}) {
  return `<header class="page-title"><img class="page-title__mark" src="/favicon.svg" alt="" width="24" height="24"><h1 class="z-h2"${titleId?` id="${titleId}" tabindex="-1"`:''}>${title}</h1></header>`;
}
function updateAppBar() {
  const inGame = ['game','piet','race'].includes(screen);
  $('.brand').hidden = screen !== 'hub';
  $('#back-hub').hidden = screen === 'hub';
  $('#show-rules').hidden = !inGame;
  $('#new-game').hidden = !inGame;
  ['#back-hub','#show-rules','#new-game','#crew-nav'].forEach(s => { $(s).disabled = false; });
}
document.querySelectorAll('[data-close]').forEach(b => { b.innerHTML = icon('close'); });
$('#back-hub').innerHTML = icon('back'); $('#show-rules').innerHTML = icon('rules'); $('#new-game').innerHTML = icon('refresh');
$('#back-hub').onclick = goHub;
$('#new-game').onclick = openReset;
function renderGame() {updateAppBar();
  const last = game.last, current = game.players[game.turn];
  const controls = `<button class="z-button z-button--primary z-button--wide" id="roll-button">Smijten!</button>`;
  $('#app').innerHTML = `<section class="play-screen">
  ${playTop('3-man')}
  <div class="play-layout">
    <div class="roll-col">
      <p class="turn"><span class="z-caption">${last?'Aan de beurt':'Begint'}</span><span class="z-h1">${escape(current)}</span></p>
      <div class="z-bak"><div class="z-bak__felt"><div class="dice-stage ${rolling?'rolling':''}" id="dice-stage">${die(last?.a||3,0)}${die(last?.b||1,1)}</div></div></div>
      <div class="results" aria-live="polite" aria-atomic="true">${last?last.events.map(resultLine).join(''):'<p class="z-caption">Smijt om te beginnen.</p>'}</div>
      <div class="roll-controls">${controls}<div class="under-roll"><button class="z-button z-button--text" id="undo-button" ${undoStack.length?'':'disabled'}>↶ Oeps, terug</button></div></div>
      <div class="status ${game.threeMan?'has-three-man':''}" aria-label="3-man-status">${game.threeMan?avatar(game.threeMan,'role'):'<span class="z-avatar" aria-hidden="true">3</span>'}<div class="status__text"><b>${game.threeMan?escape(game.threeMan):'Nog niemand gesjareld'}</b><span>${game.threeMan?(game.multiplier===2?'Dubbel 3-man · telkens twee slokken':'Drinkt mee bij elke drie'):'Wie 2 en 1 smijt, hangt eraan.'}</span></div>${game.threeMan?`<span class="z-chip z-chip--role">×${game.multiplier}</span>`:''}</div>
    </div>
    <aside class="seats-col" aria-label="Spelers"><ol class="seats">${game.players.map(seat).join('')}</ol></aside>
  </div></section>`;
  $('#show-rules').onclick=()=>$('#rules-dialog').showModal();
  $('#undo-button').onclick=()=>{if(!rolling&&undoStack.length){game=undoStack.pop();save();renderGame();}};
  $('#roll-button').onclick=()=>doRoll(randomDie(),randomDie());
}
async function doRoll(a,b) {
  if(rolling)return;
  rolling=true;
  const stage=$('#dice-stage');
  stage.classList.add('rolling');
  stage.setAttribute('aria-busy','true');
  $('.roll-col').classList.add('is-rolling');
  document.querySelectorAll('.roll-controls button,#back-hub,#new-game,#crew-nav').forEach(el=>el.disabled=true);
  try {
    await animateDice(stage,[a,b],{reducedMotion:window.matchMedia('(prefers-reduced-motion: reduce)').matches});
  } catch {
    // A presentation failure must never lose a roll or leave the controls locked.
  }
  undoStack.push(structuredClone(game));
  if(undoStack.length>50)undoStack.shift();
  game=resolveRoll(game,a,b);
  rolling=false;
  save();
  if(screen==='game'){renderGame();keepOrdersInView();}
}
// After a roll, make sure the orders and the roll button are on screen (short phone viewports).
function keepOrdersInView(){const el=$('.roll-controls');if(!el)return;const r=el.getBoundingClientRect();if(r.bottom>window.innerHeight)el.scrollIntoView({block:'end',behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});}
// Switching screens: the app bar and the ornament stay put and the content cross-fades (View Transitions, where the
// browser has them and motion is not reduced). The hub comes back where you left it; other screens start at the top.
let shownScreen = null, hubScrollY = 0;
const calm = matchMedia('(prefers-reduced-motion: reduce)');
function render() {
  const changed = screen !== shownScreen;
  if (changed && shownScreen === 'hub') hubScrollY = window.scrollY;
  const draw = () => {
    updateCrewNav();if(screen!=='race')stopRaceTimer();screen==='game'?renderGame():screen==='piet'?renderPiet():screen==='race'?renderRace():screen==='rules'?renderRules():renderHub();
    if (!changed) return;
    shownScreen = screen;
    window.scrollTo({top: screen === 'hub' ? hubScrollY : 0});
    if (screen === 'rules') $('#rules-page-title')?.focus({preventScroll: true});
  };
  if (changed && shownScreen !== null && document.startViewTransition && !calm.matches) document.startViewTransition(draw);
  else draw();
}
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

// ---------- Spelregels (alleen lezen) ----------
let rulesId = null;
const ruleStep = (s, i) => `<li class="z-rule-step"><span class="z-rule-step__number" aria-hidden="true">${i+1}</span><div class="z-rule-step__text">${s.titel?`<b class="z-rule-step__title">${s.titel}</b>`:''}<p class="z-rule-step__body">${s.tekst}</p></div></li>`;
const cardRule = c => `<li class="z-card-rule"><span class="z-card-rule__card" aria-hidden="true">${c.kaart}</span><div class="z-card-rule__text"><b class="z-card-rule__name"><span class="sr-only">${c.kaart}: </span>${c.naam}</b><p class="z-card-rule__order">${c.opdracht}</p></div></li>`;
function renderRules() {updateAppBar();
  const r = findSpelregel(rulesId);
  if (!r) { screen = 'hub'; renderHub(); return; }
  $('#app').innerHTML = `${playTop(r.titel, {titleId: 'rules-page-title'})}
  <article class="rules-page" aria-labelledby="rules-page-title">
  <header class="rules-hero"><p class="z-label rules-eyebrow">Kaartspelen</p><p class="rules-intro">${r.intro}</p>
  <ul class="rules-meta" aria-label="Kort"><li class="z-chip">${r.spelers}</li><li class="z-chip">${r.duur}</li><li class="z-chip">${r.zwaarte}</li></ul></header>
  <section class="rules-needs" aria-labelledby="needs-title"><h2 class="z-label" id="needs-title">Wat heb je nodig</h2><p>${r.nodig}</p></section>
  ${r.delen.map((d, i) => `<section class="rules-part" aria-labelledby="part-${i}"><div class="rules-part__head"><h2 class="z-h3" id="part-${i}">${d.titel}</h2>${d.intro?`<p>${d.intro}</p>`:''}</div><ol class="rules-steps">${d.stappen.map(ruleStep).join('')}</ol></section>`).join('')}
  ${r.kaarten?`<section class="rules-part" aria-labelledby="cards-title"><div class="rules-part__head"><h2 class="z-h3" id="cards-title">${r.kaarten.titel}</h2></div><ul class="rules-cards">${r.kaarten.rijen.map(cardRule).join('')}</ul></section>`:''}
  </article>`;
}
// ---------- Navigation ----------
// Every screen but the hub has its own address: #3-man, #pietjesbak, #paardenrace, #spelregels/<id>.
// The phone's back button then returns to the hub instead of leaving the site, and links can be shared.
let navPushed = false; // true when the current screen was opened from the hub, so "back" can pop it
const clearHash = () => { if (location.hash) window.history.replaceState(null, '', location.pathname + location.search); navPushed = false; };
function pushHash(hash) {
  if (location.hash === hash) return;
  if (location.hash) window.history.replaceState(null, '', hash);
  else { window.history.pushState(null, '', hash); navPushed = true; }
}
function goHub() {
  if (rolling) return;
  if (navPushed && location.hash) { window.history.back(); return; } // the hashchange shows the hub
  clearHash(); screen = 'hub'; render();
}
function routeFromHash(initial = false) {
  const hash = location.hash, rules = /^#spelregels\/([a-z0-9-]+)$/.exec(hash);
  if (rolling) { // a roll is in flight: stay on the game, put its address back
    const own = screen === 'game' ? '#3-man' : screen === 'piet' ? '#pietjesbak' : '';
    if (own && hash !== own) window.history.pushState(null, '', own);
    return;
  }
  const fromHub = screen === 'hub';
  if (rules && findSpelregel(rules[1])) { rulesId = rules[1]; screen = 'rules'; render(); }
  else if (hash === '#3-man' && players.length >= MIN_PLAYERS) { if (screen !== 'game') startGame(); }
  else if (hash === '#pietjesbak' && players.length >= MIN_PLAYERS) { if (screen !== 'piet') startPiet(); }
  else if (hash === '#paardenrace' && players.length >= MIN_PLAYERS && H.RACES.length) { if (screen !== 'race') startRace(); }
  else { if (hash) clearHash(); if (screen !== 'hub') { screen = 'hub'; render(); } }
  navPushed = !initial && !!location.hash && (fromHub || navPushed); // a direct link has no hub entry to go back to
}
window.addEventListener('hashchange', () => routeFromHash());
let onConfirm=null;
function confirmStep({title,text,confirm,run}){$('#confirm-title').textContent=title;$('#confirm-text').textContent=text;$('#confirm-action').textContent=confirm;onConfirm=run;$('#confirm-dialog').showModal();}
function restart(){const before=snapshot();if(screen==='race'){stopRaceTimer();introOn=false;paard=H.freshPaardenrace(players);}else if(screen==='piet'){piet=P.freshPietjesbak(players);pietHistory=[];}else{game=freshGame(players);undoStack=[];}save();render();offerRestore('Opnieuw begonnen.',before);}
function openReset(){if(rolling)return;confirmStep({title:'Opnieuw spelen?',text:screen==='race'?'De races komen in een nieuwe volgorde en de inzetten zijn weg. De spelers blijven.':screen==='piet'?'Alle streepjes staan terug op 9. De spelers blijven.':'Worpen en 3-man worden gewist. De spelers blijven.',confirm:'Opnieuw spelen',run:restart});}
// 'Wie doet er mee?': one list of seats. The count sets the number of fields, a name is optional
// (empty stays 'Speler 3'). Nothing changes until the button; ✕, Escape or a tap next to it cancels.
const EXAMPLES=['Lotte','Jens','Sarah','Tim','Elke','Bram','Nina','Wout','Fien','Arne'];
const DEFAULT_COUNT=4;
let crewStart=false; // opened from a game card: the button starts that game
const unnamed=(name,i)=>name===`Speler ${i+1}`;
function updateCrewNav(){const b=playersButton(players.length);$('#crew-nav').innerHTML=b.html;$('#crew-nav').setAttribute('aria-label',b.label);}
function crewField(i,value=''){
  const li=document.createElement('li');li.className='z-field';
  li.innerHTML=`<label class="z-field__label" for="crew-name-${i}">Speler ${i+1}</label><div class="crew-field__row"><input class="z-field__input" id="crew-name-${i}" maxlength="24" autocomplete="off" autocapitalize="words" enterkeyhint="next" placeholder="bv. ${EXAMPLES[i]}" aria-describedby="crew-error-${i}"><button class="z-button z-button--text" type="button" data-up="${i}" ${i===0?'disabled':''}>↑</button></div><p class="z-field__helper" id="crew-error-${i}" role="status"></p>`;
  li.querySelector('input').value=value;return li;
}
const crewInputs=()=>[...$('#crew-fields').querySelectorAll('input')];
function setCrewCount(n){
  const list=$('#crew-fields');
  while(list.children.length<n)list.append(crewField(list.children.length));
  while(list.children.length>n)list.lastElementChild.remove();
  $('#crew-total').textContent=n;
  $('#crew-less').disabled=n<=MIN_PLAYERS;$('#crew-more').disabled=n>=MAX_PLAYERS;
  crewInputs().forEach((input,i,all)=>input.enterKeyHint=i===all.length-1?'go':'next');
  upLabels();
}
// ↑ swaps a seat with the one above: the player who moves keeps their name, turn and role.
const upLabels=()=>$('#crew-fields').querySelectorAll('[data-up]').forEach(b=>{const i=Number(b.dataset.up);b.setAttribute('aria-label',`${crewInputs()[i].value.trim()||`Speler ${i+1}`} eerder aan de beurt`);});
function openCrew(start=false) {
  if(rolling)return;crewStart=start;
  $('#crew-fields').innerHTML='';
  const seats=players.length?players.map((p,i)=>unnamed(p,i)?'':p):[];
  seats.forEach((name,i)=>$('#crew-fields').append(crewField(i,name)));
  setCrewCount(Math.min(MAX_PLAYERS,Math.max(MIN_PLAYERS,seats.length||DEFAULT_COUNT)));
  // Names are optional: the fields stay folded away until someone wants them, or when names were given before.
  showNames(seats.some(Boolean));
  $('#roster-warning').textContent=pietRunning()?'Met meer of minder spelers begint Pietjesbak opnieuw.':'';
  $('#wipe-all').hidden=!players.length;
  $('#crew-done').textContent=start?'Spelen':'Klaar';
  $('#crew-dialog').showModal();
}
function showNames(show){$('#crew-fields').hidden=!show;$('#crew-names-toggle').hidden=show;$('#crew-names-toggle').setAttribute('aria-expanded',String(show));}
// Pietjesbak with streepjes already won or lost: changing players restarts it, so ask first.
const pietRunning=()=>!!piet&&piet.phase!=='done'&&JSON.stringify(piet)!==JSON.stringify(P.freshPietjesbak(piet.players));
function changeRoster(next, after=()=>{}) {
  const before=players, rename=v=>renamePlayers(v,before,next);
  const apply=()=>{
    // A new name on the same seat is the same player: turns, roles and streepjes stay.
    game=rename(game);piet=rename(piet);paard=rename(paard);pietHistory=rename(pietHistory);
    players=next;
    game=withPlayers(game,players);undoStack=[];
    if(piet&&JSON.stringify(piet.players)!==JSON.stringify(players)){piet=screen==='piet'&&players.length>=MIN_PLAYERS?P.freshPietjesbak(players):null;pietHistory=[];}
    if(paard&&JSON.stringify(paard.players)!==JSON.stringify(players))paard=withRacePlayers(paard,players);
    save();
    if((screen==='game'&&!game)||(screen==='piet'&&!piet)||(screen==='race'&&!paard)){clearHash();screen='hub';}
    render();after();
  };
  if(pietRunning()&&rename(piet).players.length!==next.length)confirmStep({title:'Pietjesbak opnieuw starten?',text:'Met andere spelers begint Pietjesbak opnieuw. 3-man speelt verder.',confirm:'Opnieuw starten',run:apply});
  else apply();
}
function crewError(i,msg){
  crewInputs().forEach((input,j)=>{const field=input.closest('.z-field');const on=j===i;field.classList.toggle('z-field--error',on);on?input.setAttribute('aria-invalid','true'):input.removeAttribute('aria-invalid');$(`#crew-error-${j}`).textContent=on?msg:'';});
  if(i>=0)crewInputs()[i].focus();
}
$('#crew-fields').addEventListener('input',upLabels);
$('#crew-fields').addEventListener('click',e=>{
  const up=e.target.closest('[data-up]');if(!up)return;
  const i=Number(up.dataset.up),all=crewInputs();if(i<1)return;
  [all[i-1].value,all[i].value]=[all[i].value,all[i-1].value];
  upLabels();(i>1?up.closest('li').previousElementSibling.querySelector('[data-up]'):all[i-1]).focus();
});
$('#crew-names-toggle').onclick=()=>{showNames(true);crewInputs()[0]?.focus();};
$('#crew-less').onclick=()=>setCrewCount(crewInputs().length-1);
$('#crew-more').onclick=()=>{setCrewCount(crewInputs().length+1);if(!$('#crew-fields').hidden)crewInputs().at(-1).focus();};
$('#crew-fields').addEventListener('keydown',e=>{
  if(e.key!=='Enter'||!(e.target instanceof HTMLInputElement))return;
  const all=crewInputs(),i=all.indexOf(e.target);
  if(i<all.length-1){e.preventDefault();all[i+1].focus();}
});
$('#crew-form').onsubmit=e=>{
  e.preventDefault();
  const next=crewInputs().map((input,i)=>input.value.trim().replace(/\s+/g,' ')||`Speler ${i+1}`);
  const seen=next.map(n=>n.toLocaleLowerCase()), dup=seen.findIndex((n,i)=>seen.indexOf(n)<i);
  if(dup>=0){crewError(dup,'Die naam staat er al bij. Kies een andere.');return;}
  crewError(-1);
  const start=crewStart, done=()=>{$('#crew-dialog').close();if(start)startChosen();};
  if(JSON.stringify(next)!==JSON.stringify(players))changeRoster(next,done);
  else done();
};
$('#crew-nav').onclick=()=>openCrew();
$('.brand').onclick=e=>{e.preventDefault();if(!rolling){clearHash();screen='hub';render();}};
$('#confirm-cancel').onclick=()=>$('#confirm-dialog').close();
$('#confirm-action').onclick=()=>{if(rolling)return;const run=onConfirm;onConfirm=null;$('#confirm-dialog').close();run?.();};
$('#confirm-dialog').addEventListener('close',()=>{onConfirm=null;});
$('#wipe-all').onclick=()=>confirmStep({title:'Alles wissen?',text:'De spelers en de stand van elk spel worden gewist.',confirm:'Alles wissen',run:()=>{const before=snapshot();$('#crew-dialog').close();returning=null;wipeAll();offerRestore('Alles gewist.',before);}});
// On a phone selections are bottom sheets. With the keyboard open, the sheet fills the visible part above it
// (visualViewport top and height), so it ends on the keyboard; the focused name field scrolls into view in the list.
if(window.visualViewport){
  const vv=window.visualViewport;let full=vv.height;
  const fit=()=>{
    const open=document.activeElement instanceof HTMLInputElement&&full-vv.height>120;
    if(!open)full=Math.max(vv.height,window.innerHeight);
    const root=document.documentElement.style;root.setProperty('--visible-top',`${Math.round(vv.offsetTop)}px`);root.setProperty('--visible-height',`${Math.round(vv.height)}px`);
    document.querySelectorAll('.z-sheet').forEach(d=>d.classList.toggle('keyboard-open',open&&d.open));
  };
  vv.addEventListener('resize',fit);vv.addEventListener('scroll',fit);window.addEventListener('orientationchange',()=>{full=0;setTimeout(fit,300);});
  document.addEventListener('focusout',()=>setTimeout(fit,100));fit();
}
$('#crew-fields').addEventListener('focusin',e=>{if(e.target instanceof HTMLInputElement)setTimeout(()=>e.target.closest('li')?.scrollIntoView({block:'nearest'}),250);});
// Every dialog behaves the same: ✕, Escape or a tap on the backdrop closes it. Delegated on the document,
// so dialogs rendered later (Feeling lucky) get it too.
document.addEventListener('click',e=>{const dialog=e.target;if(!(dialog instanceof HTMLDialogElement)||!dialog.open)return;const rect=dialog.getBoundingClientRect();if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)dialog.close();});

// ---------- Pietjesbak ----------
const PIET_TOO_MANY = 6;
function startPiet() {
  if(players.length>PIET_TOO_MANY)toast(`Pietjesbak is op zijn best met 3 tot ${PIET_TOO_MANY}, maar allez, iedereen doet mee.`);
  if(!piet)piet=P.freshPietjesbak(players);
  screen='piet';pushHash('#pietjesbak');render();save();
}
function tally(count, start) {
  const groups=Math.max(Math.ceil(start/3),Math.ceil(count/3));
  let html='';
  for(let g=0;g<groups;g++){
    for(let i=0;i<3;i++)html+=`<i class="z-streepje${g*3+i<count?'':' z-streepje--gewist'}"></i>`;
    html+=`<i class="z-streepje z-streepje--plat${count>=(g+1)*3?'':' z-streepje--gewist'}"></i>`;
  }
  return `<span class="z-streepjes" role="img" aria-label="${count} ${count===1?'streepje':'streepjes'}">${html}</span>`;
}
function pietNote(i) {
  const s=piet, me=P.currentPlayer(s);
  if(s.phase==='done')return i===s.winner?'Gewonnen!':P.losers(s).includes(i)?'Trakteert':'';
  if(s.phase==='barrage'){if(!s.barrage.players.includes(i))return '';const r=s.barrage.rolls[i];return r?`Barrage: ${r}`:i===me?'Barrage, aan de beurt':'Barrage';}
  const r=s.results.find(r=>r.player===i);
  const stoefed=s.stoef.includes(i);
  if(r)return `${P.scoreThrow(r.dice).label}${stoefed?' · stoeft':''}`;
  if(i===me)return stoefed?'Stoeft! Aan de beurt':'Aan de beurt';
  return '';
}
function scoreRow(name,i) {
  const s=piet, cur=s.phase!=='done'&&i===P.currentPlayer(s), st=s.stoef.includes(i);
  const cls=`${cur?' z-score-row--current':''}${st?' z-score-row--role':''}`;
  return `<li class="z-score-row${cls}"${cur?' aria-current="true"':''}>${avatar(name,cur&&'current',st&&'role')}<span class="z-score-row__text"><span class="z-score-row__name">${escape(name)}</span><span class="z-score-row__note">${escape(pietNote(i))}</span></span>${tally(s.streepjes[i],s.start)}</li>`;
}
function pietLines() {
  const s=piet, lines=[], name=i=>s.players[i];
  const line=(badge,text,role=false)=>`<div class="z-result${role?' z-result--role':''}"><span class="z-result__badge" aria-hidden="true">${badge}</span><p class="z-result__text">${escape(text)}</p></div>`;
  if(s.phase==='done'){
    lines.push(line('★',`${name(s.winner)} heeft geen streepjes meer: gewonnen!`,true));
    {const l=P.losers(s);lines.push(line('🍺',l.length===1?`${name(l[0])} heeft de meeste streepjes en trakteert.`:`${l.map(name).join(' en ')} hebben evenveel streepjes over en trakteren samen.`));}
    return lines.join('');
  }
  const L=s.last;
  if(L&&s.results.length===0&&s.throws===0&&s.phase==='turn'){
    const what=L.kind==='azen'?'Drie azen! Alles weg':L.kind==='barrage'?'Barrage gewonnen: 1 streepje weg':`${L.kind==='punten'?`Met ${L.label} punten`:L.label}: ${L.wiped} ${L.wiped===1?'streepje':'streepjes'} weg`;
    lines.push(line(L.kind==='punten'||L.kind==='barrage'?'✓':'★',`Ronde ${L.round}: ${name(L.winner)} wint. ${what}.`));
    if(L.stoefLost.length)lines.push(line('!',`${L.stoefLost.map(name).join(' en ')} stoefte${L.stoefLost.length>1?'n':''} voor niks: 2 streepjes erbij.`,true));
  }
  if(s.phase==='barrage'){
    lines.push(line('=',`Gelijk met ${s.barrage.best.toLowerCase()}! ${s.barrage.again?'Weer gelijk, nog eens.':'Barrage: één dobbelsteen, de hoogste wint.'}`,true));
    return lines.join('');
  }
  const best=P.toBeat(s);
  if(best)lines.push(line(best.score.kind==='punten'?'↑':'★',`Te kloppen: ${best.score.kind==='punten'?`${best.score.label} punten`:best.score.label.toLowerCase()} (${name(best.player)})`));
  if(s.dice[0]&&s.throws>0){const sc=P.scoreThrow(s.dice);lines.push(line('•',`Je hebt nu ${sc.kind==='punten'?`${sc.label} punten`:sc.label.toLowerCase()}${best&&sc.rank<=best.score.rank?', nog niet genoeg':''}.`));}
  const me=P.currentPlayer(s);
  if(s.stoef.includes(me))lines.push(line('!',`${name(me)} stoeft! Niet gewonnen? Dan komen er 2 streepjes bij.`,true));
  if(!lines.length)lines.push(`<p class="z-caption">Smijt om te beginnen. Zeker van je stuk? Stoef!</p>`);
  return lines.join('');
}
function renderPiet() {updateAppBar();
  const s=piet, me=s.phase==='done'?s.winner:P.currentPlayer(s), barrage=s.phase==='barrage';
  const left=s.maxThrows-s.throws;
  const caption=s.phase==='done'?'Gewonnen!':barrage?'Barrage':s.throws===0?(s.pos===0?`Begint · ronde ${s.round}`:`Aan de beurt · max. ${s.maxThrows} ${s.maxThrows===1?'worp':'worpen'}`):`Worp ${s.throws} van ${s.maxThrows}`;
  let diceHtml;
  if(barrage){const v=s.barrage.rolls[s.barrage.players[s.barrage.pos-1]]||6;diceHtml=die(v,0);}
  else {
    const shown=s.dice[0]?s.dice:(s.phase==='turn'&&s.last?.results?.length?s.last.results.find(r=>r.player===s.last.winner).dice:[6,5,4]);
    const idle=!s.dice[0];
    diceHtml=shown.map((v,i)=>die(v,i,`${s.held[i]?' is-held':''}${idle?' is-idle':''}`)).join('');
  }
  const canHold=P.canHold(s)&&!rolling;
  let controls='';
  if(s.phase==='done') controls=`<button class="z-button z-button--primary z-button--wide" id="piet-again">Opnieuw spelen</button><div class="piet-secondary"><button class="z-button z-button--secondary z-button--wide" id="piet-hub">Naar de spellen</button></div>`;
  else if(barrage) controls=`<button class="z-button z-button--primary z-button--wide" id="piet-roll">${escape(s.players[me])}, smijt één dobbelsteen</button>`;
  else {
    const label=s.throws===0?'Smijten!':left===1?'Laatste worp':'Nog eens smijten';
    controls=`<button class="z-button z-button--primary z-button--wide" id="piet-roll">${label}</button>`
      +`<div class="piet-secondary">${P.canStoef(s)?`<button class="z-button z-button--secondary z-button--wide" id="piet-stoef">Stoefen: nu al 1 streepje weg</button>`:''}${s.throws>0?`<button class="z-button z-button--secondary z-button--wide" id="piet-stand">Laten staan (${escape(P.scoreThrow(s.dice).label)})</button>`:''}</div>`;
  }
  $('#app').innerHTML=`<section class="play-screen piet-screen">
  ${playTop('Pietjesbak')}
  <div class="play-layout">
    <div class="roll-col">
      <p class="turn"><span class="z-caption">${caption}</span><span class="z-h1">${escape(s.players[me])}</span></p>
      <div class="z-bak"><div class="z-bak__felt"><div class="dice-stage piet-stage${barrage?' is-barrage':''} ${rolling?'rolling':''}" id="dice-stage">${diceHtml}</div></div></div>
      <p class="z-caption hold-hint">${canHold?'Tik op een dobbelsteen om hem te laten liggen.':'&nbsp;'}</p>
      <div class="results" aria-live="polite" aria-atomic="true">${pietLines()}</div>
      <div class="roll-controls">${controls}<div class="under-roll"><button class="z-button z-button--text" id="undo-button" ${pietHistory.length?'':'disabled'}>↶ Oeps, terug</button></div></div>
    </div>
    <aside class="seats-col" aria-label="Streepjes"><ol class="score-board">${s.players.map(scoreRow).join('')}</ol></aside>
  </div></section>`;
  $('#show-rules').onclick=()=>$('#piet-rules-dialog').showModal();
  $('#undo-button').onclick=()=>{if(!rolling&&pietHistory.length){piet=pietHistory.pop();save();renderPiet();}};
  $('#piet-again')?.addEventListener('click',restart);
  $('#piet-hub')?.addEventListener('click',goHub);
  $('#piet-stoef')?.addEventListener('click',()=>pietStep(()=>P.stoef(piet)));
  $('#piet-stand')?.addEventListener('click',()=>pietStep(()=>P.stand(piet)));
  $('#piet-roll')?.addEventListener('click',()=>barrage?pietRoll([randomDie()]):pietRoll([randomDie(),randomDie(),randomDie()]));
  if(canHold)document.querySelectorAll('.piet-stage .die-wrap').forEach((w,i)=>{w.setAttribute('role','button');w.tabIndex=0;w.setAttribute('aria-pressed',String(s.held[i]));w.setAttribute('aria-label',`${s.dice[i]} ogen${s.held[i]?', blijft liggen':''}. Tik om ${s.held[i]?'opnieuw te smijten':'te laten liggen'}.`);
    const act=()=>{try{piet=P.toggleHold(piet,i);save();renderPiet();}catch(err){toast(err.message);}};w.onclick=act;w.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();act();}};});
}
function pietStep(fn) {
  if(rolling)return;
  try {const next=fn();pietHistory.push(structuredClone(piet));if(pietHistory.length>80)pietHistory.shift();piet=next;save();renderPiet();keepOrdersInView();}
  catch(err){toast(err.message);}
}
async function pietRoll(values) {
  if(rolling)return;
  const barrage=piet.phase==='barrage';
  rolling=true;
  const stage=$('#dice-stage');
  stage.classList.add('rolling');stage.setAttribute('aria-busy','true');$('.roll-col').classList.add('is-rolling');
  document.querySelectorAll('.roll-controls button,#back-hub,#new-game,#crew-nav').forEach(el=>el.disabled=true);
  const moving=barrage?values:values.filter((_,i)=>!(piet.throws>0&&piet.held[i]));
  try {await animateDice(stage,moving,{reducedMotion:window.matchMedia('(prefers-reduced-motion: reduce)').matches,selector:'.die-wrap:not(.is-held) .die'});}
  catch {/* Never lose a roll over an animation. */}
  rolling=false;
  if(screen!=='piet')return;
  pietStep(()=>barrage?P.barrageRoll(piet,values[0]):P.roll(piet,values));
}

// ---------- Paardenrace ----------
// The video is a plain youtube-nocookie embed: no YouTube API. The finish time comes from our own list,
// so the app knows when the race should be over without asking YouTube anything.
function stopRaceTimer(){clearTimeout(raceTimer);raceTimer=null;raceOver=false;}
function startRace() {
  if(!H.RACES.length)return;
  if(!paard)paard=H.freshPaardenrace(players);
  introOn=false;
  screen='race';pushHash('#paardenrace');render();save();
}
function raceStep(fn,intro=false) {
  try {paard=fn(paard);introOn=intro;save();renderRace();}
  catch(err){toast(err.message);}
}
const sipsWord=n=>`${n} ${n===1?'slok':'slokken'}`;
const joinNames=list=>list.length<2?list.join(''):`${list.slice(0,-1).join(', ')} en ${list[list.length-1]}`;
function stepper(id,i,value,label,min,max,canDown=value!==null&&value>min,canUp=value===null||value<max) {
  const name=escape(paard.players[i]);
  return `<span class="z-stepper"><button class="z-step-button" data-step="${id}" data-player="${i}" data-delta="-1" aria-label="${name}: ${label} lager"${canDown?'':' disabled'}></button><output class="z-stepper__value" aria-label="${name}, ${label}">${value===null?'–':value}</output><button class="z-step-button z-step-button--plus" data-step="${id}" data-player="${i}" data-delta="1" aria-label="${name}: ${label} hoger"${canUp?'':' disabled'}></button></span>`;
}
const ordinal=n=>`${n}e`;
const timesWord=x=>`×${String(Math.round(x*10)/10).replace('.',',')}`;
function betRow(name,i) {
  const s=paard, b=s.bets[i], race=H.currentRace(s), pos=s.turns.indexOf(i), now=H.chooser(s)===i, done=pos<s.turn;
  const pay=timesWord(H.payoutFor(s,i));
  const note=now?`${ordinal(pos+1)} · aan de beurt · wint ${pay}`:done?`${ordinal(pos+1)} · paard ${b.horse} · ${sipsWord(b.sips)} · ${pay}`:`Kiest als ${ordinal(pos+1)} · wint ${pay}`;
  const state=now?'current':done?'done':'waiting';
  return `<li class="z-bet-row z-bet-row--${state}"${now?' aria-current="true"':''}><span class="z-bet-row__text"><span class="z-bet-row__name">${escape(name)}</span><span class="z-bet-row__note">${note}</span></span>${now?stepper('horse',i,b.horse,'paard',1,race.horses,H.nextHorse(s,i,-1)!==null,H.nextHorse(s,i,1)!==null)+stepper('sips',i,b.sips,'slokken',H.MIN_SIPS,H.MAX_SIPS):''}</li>`;
}
function raceRow(name,i) {
  const b=paard.bets[i];
  return `<li class="z-player-row">${avatar(name)}<span class="z-player-row__text"><span class="z-player-row__name">${escape(name)}</span><span class="z-player-row__note">Paard ${b.horse} · ${sipsWord(b.sips)}</span></span></li>`;
}
// Video stage: the embed plus a bar over YouTube's title. "Volledig scherm" fills the screen without reloading the video.
function videoStage(race,part,caption) {
  return `<div class="race-stage" id="race-stage"><div class="z-race-screen z-race-screen--playing"><iframe class="z-race-screen__video" src="${H.embedUrl(race,part,location.origin)}" title="Japanese Horse Racing, ${escape(caption)}" allow="autoplay; encrypted-media; picture-in-picture" referrerpolicy="strict-origin-when-cross-origin"></iframe><div class="z-race-screen__mask">${escape(caption)}</div></div><button class="z-button z-button--secondary z-button--small race-stage__close" id="stage-small">Klein scherm</button></div><div class="stage-actions"><button class="z-button z-button--text" id="stage-big">Volledig scherm</button></div>`;
}
function setBigScreen(on) {
  const st=$('#race-stage');if(!st)return;
  st.classList.toggle('is-big',on);document.body.classList.toggle('has-big-stage',on);
  if(on){document.documentElement.requestFullscreen?.().then(()=>window.screen.orientation?.lock?.("landscape")).catch(()=>{});}
  else if(document.fullscreenElement){document.exitFullscreen?.().catch(()=>{});}
}
// The presentation plays at 1,5×. The youtube-nocookie embed itself takes postMessage commands
// (enablejsapi=1): no YouTube script, no requests from our side. We repeat the command until the
// player reports it is playing at that speed; if that never happens, it plays at normal speed.
function speedUp(frame,rate) {
  const origin='https://www.youtube-nocookie.com';let tries=0,ok=false;
  const send=msg=>frame.contentWindow?.postMessage(JSON.stringify({...msg,id:'zatlapp'}),origin);
  const listen=e=>{if(e.origin!==origin||e.source!==frame.contentWindow)return;let d;try{d=JSON.parse(e.data);}catch{return;}
    if(d?.info?.playbackRate!==undefined)frame.dataset.rate=d.info.playbackRate;if(d?.info?.playerState!==undefined)frame.dataset.state=d.info.playerState;
    ok=Number(frame.dataset.rate)===rate&&frame.dataset.state==='1';};
  const tick=()=>{if(ok||!frame.isConnected||++tries>120){clearInterval(timer);window.removeEventListener('message',listen);return;}
    send({event:'listening'});send({event:'command',func:'setPlaybackRate',args:[rate]});};
  window.addEventListener('message',listen);frame.addEventListener('load',tick);const timer=setInterval(tick,500);
}
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement&&$('#race-stage.is-big'))setBigScreen(false);});
function renderRace() {updateAppBar();
  const s=paard, race=H.currentRace(s), n=H.RACES.length, label=`Race ${s.pos+1} van ${n}`;
  let title, screenHtml, body='', controls, wide=false;
  if(s.phase==='look'){
    wide=true;
    title='Bekijk de paarden';
    // Nothing plays before the start button: the video loads only after the tap.
    screenHtml=introOn?videoStage(race,'intro',`Voorstelling · ${race.horses} paarden`)
      :`<div class="race-stage"><button class="z-race-screen z-race-screen--start" id="race-play"><span class="z-race-screen__play" aria-hidden="true"></span><span class="z-race-screen__title">Start de voorstelling</span><span class="z-race-screen__hint">${race.horses} paarden stellen zich voor</span></button></div>`;
    controls=`<p class="z-caption race-hint">Onthoud de nummers: daarop zet je in.</p><button class="z-button ${introOn?'z-button--primary':'z-button--secondary'} z-button--wide" id="race-bets">Naar de inzetten</button><div class="under-roll"><button class="z-button z-button--text" id="race-skip">Andere race</button></div>`;
  } else if(s.phase==='bet'){
    const now=H.chooser(s);
    title=now===null?'Iedereen heeft gekozen':`${escape(s.players[now])} kiest`;
    screenHtml=`<div class="z-race-screen z-race-screen--ready"><p class="z-race-screen__title">${race.horses} paarden aan de start</p><p class="z-race-screen__hint">De race start als iedereen ingezet heeft</p></div>`;
    body=`<div class="bets"><p class="bets__head" aria-hidden="true"><span>Paard</span><span>Slokken</span></p><ol class="bets__list">${s.turns.map(i=>betRow(s.players[i],i)).join('')}</ol></div>`;
    controls=now===null
      ?`<button class="z-button z-button--primary z-button--wide" id="race-start">Start de race</button>`
      :`<button class="z-button z-button--primary z-button--wide" id="race-confirm"${s.bets[now].horse===null?' disabled':''}>${s.bets[now].horse===null?`${escape(s.players[now])} kiest nog een paard`:`${escape(s.players[now])} zet in`}</button>`;
    controls+=`<div class="under-roll"><button class="z-button z-button--text" id="race-look">Paarden opnieuw bekijken</button><button class="z-button z-button--text" id="race-skip">Andere race</button></div>`;
  } else if(s.phase==='race'){
    wide=true;
    title='En ze zijn weg!';
    screenHtml=videoStage(race,'race',`Race ${s.pos+1} · ${race.horses} paarden`);
    body=`<ol class="race-bets">${s.turns.map(i=>raceRow(s.players[i],i)).join('')}</ol>`;
    controls=`<p class="z-caption race-hint" aria-live="polite">${raceOver?'Over de finish? Tijd voor de uitslag.':'Start de video niet vanzelf? Tik erop.'}</p><button class="z-button ${raceOver?'z-button--primary':'z-button--secondary'} z-button--wide" id="race-finish">Uitslag tonen</button>`;
  } else {
    const res=H.results(s), winners=res.filter(r=>r.kind==='give').map(r=>s.players[r.player]);
    title='Uitslag';
    screenHtml=`<div class="z-race-screen z-race-screen--done"><p class="z-race-screen__title">Paard ${race.winner} wint!</p><p class="z-race-screen__hint">${winners.length?`${escape(joinNames(winners))} ${winners.length===1?'zat':'zaten'} juist`:'Niemand zat juist'}</p></div>`;
    body=`<div class="results" aria-live="polite">${res.map(r=>`<div class="z-result${r.kind==='give'?' z-result--role':''}"><span class="z-result__badge" aria-hidden="true">${r.sips}</span><p class="z-result__text">${escape(s.players[r.player])}, ${r.kind==='give'?`deel ${sipsWord(r.sips)} uit`:`drink ${sipsWord(r.sips)}`}</p></div>`).join('')}</div>`;
    controls=`<button class="z-button z-button--primary z-button--wide" id="race-next">Volgende race</button>`;
  }
  $('#app').innerHTML=`<section class="play-screen race-screen">
  ${playTop('Japanese Horse Racing')}
  <div class="race-layout${wide?' race-layout--wide':''}">
    <p class="turn"><span class="z-caption">${label}</span><span class="z-h1">${title}</span></p>
    ${screenHtml}
    ${body}
    <div class="roll-controls">${controls}</div>
  </div></section>`;
  document.body.classList.remove('has-big-stage');
  $('#show-rules').onclick=()=>$('#race-rules-dialog').showModal();
  $('#stage-big')?.addEventListener('click',()=>setBigScreen(true));
  $('#stage-small')?.addEventListener('click',()=>setBigScreen(false));
  document.querySelectorAll('[data-step]').forEach(btn=>btn.onclick=()=>{
    const i=Number(btn.dataset.player), d=Number(btn.dataset.delta), b=paard.bets[i];
    const focusKey=`[data-step="${btn.dataset.step}"][data-player="${i}"][data-delta="${d}"]`;
    raceStep(s=>btn.dataset.step==='horse'?H.setHorse(s,i,H.nextHorse(s,i,d)):H.setSips(s,i,b.sips+d));
    const again=$(focusKey); (again&&!again.disabled?again:$(`[data-step="${btn.dataset.step}"][data-player="${i}"]:not(:disabled)`))?.focus();
  });
  $('#race-play')?.addEventListener('click',()=>{introOn=true;renderRace();});
  const intro=s.phase==='look'&&$('#race-stage iframe');if(intro)speedUp(intro,H.INTRO_SPEED);
  $('#race-bets')?.addEventListener('click',()=>{raceStep(H.startBets);window.scrollTo({top:0,behavior:'smooth'});});
  $('#race-look')?.addEventListener('click',()=>raceStep(s=>({...s,phase:'look'}),true));
  $('#race-confirm')?.addEventListener('click',()=>{raceStep(H.confirmBet);$('#race-confirm, #race-start')?.focus();});
  $('#race-start')?.addEventListener('click',()=>{
    raceStep(H.startRace);
    // Our own clock: the finish second from the list, plus a little margin for loading.
    raceTimer=setTimeout(()=>{raceOver=true;if(screen==='race'&&paard.phase==='race'){$('#race-finish').className='z-button z-button--primary z-button--wide';$('.race-hint').textContent='Over de finish? Tijd voor de uitslag.';}},(race.finish-race.start+3)*1000);
  });
  $('#race-skip')?.addEventListener('click',()=>raceStep(s=>H.skipRace(s)));
  $('#race-finish')?.addEventListener('click',()=>{stopRaceTimer();setBigScreen(false);raceStep(H.finishRace);});
  $('#race-next')?.addEventListener('click',()=>{raceStep(s=>H.nextRace(s));window.scrollTo({top:0,behavior:'smooth'});});
}
render();
routeFromHash(true);
