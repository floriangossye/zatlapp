import {animateDice} from './dice.js';
import {gameArt} from './ds/game-art.js';
import {freshGame, resolveRoll, randomDie, playersFromCount, threeManRoleEvent, MIN_PLAYERS, MAX_PLAYERS} from './game.js';
const $ = s => document.querySelector(s);
const KEY = 'zatlapp.v1';
let players = [], game = null, history = [], screen = 'hub', manual = false, rolling = false;
try {
  const saved = JSON.parse(localStorage.getItem(KEY));
  if (saved && Array.isArray(saved.players)) {
    players = [...new Set(saved.players.filter(p => typeof p === 'string' && p.trim() && p.length <= 24))].slice(0,MAX_PLAYERS);
    const g = saved.game;
    if (g && Array.isArray(g.players) && JSON.stringify(g.players) === JSON.stringify(players) && players.length >= MIN_PLAYERS && Number.isInteger(g.turn) && g.turn >= 0 && g.turn < players.length && (g.threeMan === null || players.includes(g.threeMan)) && [1,2].includes(g.multiplier) && Number.isInteger(g.rolls) && g.rolls >= 0 && (!g.last || [g.last.a,g.last.b].every(n=>Number.isInteger(n)&&n>=1&&n<=6) && Array.isArray(g.last.events) && g.last.events.every(e=>typeof e.title==='string'&&typeof e.text==='string'))) game = g;
  }
} catch { /* Storage can be unavailable; play still works in memory. */ }
if(game?.last)game.last.events=game.last.events.map(e=>e.type==='role'?threeManRoleEvent(game.last.player,game.multiplier):e.type==='free'?{...e,title:'Geen opdracht.',text:''}:e);
const escape = text => String(text).replace(/[&<>"']/g, ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
function save() { try {localStorage.setItem(KEY, JSON.stringify({players,game}));} catch { toast('Bewaren lukt niet in deze browser. Je kunt wel verder spelen.');} }
function toast(text) { $('#toast').textContent = text; $('#toast').classList.add('show'); clearTimeout(toast.timer); toast.timer=setTimeout(()=>$('#toast').classList.remove('show'),4000); }
const initials = name => escape(/^Speler (\d+)$/.exec(name)?.[1] || name.trim().split(/\s+/).map(w=>w[0]).join('').slice(0,2).toUpperCase());
function avatar(name, state='') {return `<span class="z-avatar${state?` z-avatar--${state}`:''}" aria-hidden="true">${initials(name)}</span>`;}
const pips = {1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]};
const games = () => [
  {id:'play-three', title:'3-man', meta:'3-10 spelers · Dorstig zijn!', chip:game?'Verder spelen':'', tone:'active', art:'3-man', feature:true},
  {title:'Pietjesbak', meta:'3-6 spelers · Opt gemak dobbelen!', chip:'Binnenkort beschikbaar', art:'Pietjesbak'},
  {title:'\'t Voil halfuurken', meta:'4-20 spelers · Genant vettig!', chip:'Binnenkort beschikbaar', art:'Voil halfuurken'},
];
function gameCard(g) {
  return `<li><button class="z-game-card${g.feature?' z-game-card--feature':''}" ${g.id?`id="${g.id}"`:'disabled'}><span class="z-game-card__art">${gameArt[g.art]}</span><span class="z-game-card__body"><span class="z-game-card__title">${g.title}</span><span class="z-game-card__meta">${g.meta}</span>${g.chip?`<span class="z-chip${g.tone?` z-chip--${g.tone}`:''}">${g.chip}</span>`:''}</span><span class="z-game-card__go" aria-hidden="true">›</span></button></li>`;
}
function renderHub() {
  $('#app').innerHTML = `<section class="hub"><h1 class="z-display">Wat spelen we vanavond?</h1><section aria-labelledby="games-title"><h2 class="sr-only" id="games-title">Spellen</h2><ul class="games">${games().map(gameCard).join('')}</ul></section></section>`;
  $('#play-three').onclick = () => { if(players.length < MIN_PLAYERS)openCrew(); else startGame(); };
}
function startGame() {if(!game)game=freshGame(players);screen='game';render();save();window.scrollTo({top:0,behavior:'smooth'});}
function die(value, index) {
  const faces = [1,2,3,4,5,6].map(face => `<div class="die-face die-face--${face}" aria-hidden="true">${Array.from({length:9},(_,i)=>`<i class="${pips[face].includes(i)?'pip':''}"></i>`).join('')}</div>`).join('');
  return `<div class="die-wrap"><span class="die-ground" aria-hidden="true"></span><span class="die-impact" aria-hidden="true"></span><div class="die die--${index} face-up-${value}" data-value="${value}" role="img" aria-label="${value} ogen"><div class="die-cube">${faces}</div></div></div>`;
}
const badge = {role:'!', three:'3', give:'↗', drink:'↓', free:'–'};
function resultLine(e) {
  const role = e.type==='role' || e.type==='three';
  return `<div class="z-result${role?' z-result--role':''}"><span class="z-result__badge" aria-hidden="true">${badge[e.type]||'•'}</span><p class="z-result__text">${escape(e.title)}</p></div>`;
}
function seat(p,i) {
  const current = i===game.turn, three = p===game.threeMan;
  const state = three ? 'three-man' : current ? 'current' : '';
  const note = three ? (game.multiplier===2?'Dubbel 3-man':'3-man') : current ? 'Aan de beurt' : '';
  return `<li class="z-player-row${current?' z-player-row--current':''}${three?' z-player-row--three-man':''}"${current?' aria-current="true"':''}>${avatar(p, current&&!three?'current':state)}<span class="z-player-row__text"><span class="z-player-row__name">${escape(p)}</span><span class="z-player-row__note">${note}</span></span></li>`;
}
function renderGame() {
  const last = game.last, current = game.players[game.turn];
  const controls = manual
    ? `<form id="manual-form"><div class="manual-inputs"><div class="z-field"><label class="z-field__label" for="die-a">Eerste dobbelsteen</label><select class="z-field__input" id="die-a">${[1,2,3,4,5,6].map(n=>`<option>${n}</option>`).join('')}</select></div><span aria-hidden="true">+</span><div class="z-field"><label class="z-field__label" for="die-b">Tweede dobbelsteen</label><select class="z-field__input" id="die-b">${[1,2,3,4,5,6].map(n=>`<option>${n}</option>`).join('')}</select></div></div><button class="z-button z-button--primary z-button--wide" type="submit">Worp ingeven</button></form>`
    : `<button class="z-button z-button--primary z-button--wide" id="roll-button">Smijten!</button>`;
  $('#app').innerHTML = `<section class="play-screen">
  <div class="play-top"><button class="z-button z-button--text" id="back-hub">‹ Spellen</button><h1 class="z-h3">3-man</h1><button class="z-button z-button--text rules" id="show-rules">Spelregels</button></div>
  <div class="play-layout">
    <div class="roll-col">
      <p class="turn"><span class="z-caption">${last?'Aan de beurt':'Wie smijt eerst?'}</span><span class="z-h1">${escape(current)}</span></p>
      <div class="z-arch"><div class="dice-stage ${rolling?'rolling':''}" id="dice-stage">${die(last?.a||3,0)}${die(last?.b||1,1)}</div></div>
      <div class="results" aria-live="polite" aria-atomic="true">${last?last.events.map(resultLine).join(''):'<p class="z-caption">Smijt om te beginnen.</p>'}</div>
      <div class="roll-controls">${controls}<div class="under-roll"><button class="z-button z-button--text" id="toggle-manual">${manual?'Smijten op de gsm':'Echte dobbelstenen?'}</button><button class="z-button z-button--text" id="undo-button" ${history.length?'':'disabled'}>↶ Oeps, terug</button></div></div>
      <div class="status ${game.threeMan?'has-three-man':''}" aria-label="3-man-status">${game.threeMan?avatar(game.threeMan,'three-man'):'<span class="z-avatar" aria-hidden="true">3</span>'}<div class="status__text"><b>${game.threeMan?escape(game.threeMan):'Nog niemand gesjareld'}</b><span>${game.threeMan?(game.multiplier===2?'Dubbel 3-man · telkens twee slokken':'Drinkt mee bij elke drie'):'Wie 2 en 1 smijt, hangt eraan.'}</span></div>${game.threeMan?`<span class="z-chip z-chip--role">×${game.multiplier}</span>`:''}</div>
    </div>
    <aside class="seats-col" aria-label="Spelers"><ol class="seats">${game.players.map(seat).join('')}</ol><div class="seats-edit"><button class="z-button z-button--text" id="edit-crew">Kameroten aanpassen</button><button class="z-button z-button--text" id="new-game">Nieuwe partij</button></div></aside>
  </div></section>`;
  $('#back-hub').onclick=()=>{if(!rolling){screen='hub';render();}};
  $('#show-rules').onclick=()=>$('#rules-dialog').showModal();
  $('#edit-crew').onclick=openCrew;
  $('#new-game').onclick=()=>$('#reset-dialog').showModal();
  $('#toggle-manual').onclick=()=>{if(rolling)return;manual=!manual;renderGame();};
  $('#undo-button').onclick=()=>{if(!rolling&&history.length){game=history.pop();save();renderGame();}};
  if(manual)$('#manual-form').onsubmit=e=>{e.preventDefault();doRoll(Number($('#die-a').value),Number($('#die-b').value));};
  else $('#roll-button').onclick=()=>doRoll(randomDie(),randomDie());
}
async function doRoll(a,b) {
  if(rolling)return;
  rolling=true;
  const stage=$('#dice-stage');
  stage.classList.add('rolling');
  stage.setAttribute('aria-busy','true');
  $('.roll-col').classList.add('is-rolling');
  document.querySelectorAll('.roll-controls button,.roll-controls select,#back-hub,#new-game,#edit-crew').forEach(el=>el.disabled=true);
  try {
    // Physical dice are already rolled: entered results appear immediately.
    if(!manual)await animateDice(stage,[a,b],{reducedMotion:window.matchMedia('(prefers-reduced-motion: reduce)').matches});
  } catch {
    // A presentation failure must never lose a roll or leave the controls locked.
  }
  history.push(structuredClone(game));
  if(history.length>50)history.shift();
  game=resolveRoll(game,a,b);
  rolling=false;
  save();
  if(screen==='game'){renderGame();keepOrdersInView();}
}
// After a roll, make sure the orders and the roll button are on screen (short phone viewports).
function keepOrdersInView(){const el=$('.roll-controls');if(!el)return;const r=el.getBoundingClientRect();if(r.bottom>window.innerHeight)el.scrollIntoView({block:'end',behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});}
function render() {$('#crew-count').textContent=players.length;screen==='game'?renderGame():renderHub();}
function openCrew() {if(rolling)return;renderPlayers();$('#crew-dialog').showModal();}
function renderPlayers() {
  const count = Math.min(MAX_PLAYERS, Math.max(MIN_PLAYERS, players.length || 4));
  $('#player-count').innerHTML = Array.from({length:MAX_PLAYERS-MIN_PLAYERS+1}, (_,i) => i+MIN_PLAYERS).map(n => `<option value="${n}" ${n===count?'selected':''}>${n} spelers</option>`).join('');
  $('#player-list').innerHTML=players.map((p,i)=>`<li class="z-player-row">${avatar(p)}<span class="z-player-row__text"><span class="z-player-row__name">${escape(p)}</span></span><span class="player-actions"><button class="z-button z-button--text" data-up="${i}" aria-label="${escape(p)} eerder aan de beurt" ${i===0?'disabled':''}>↑</button><button class="z-button z-button--text" data-remove="${i}" aria-label="${escape(p)} verwijderen">✕</button></span></li>`).join('') || '<li class="z-caption">Nog geen namen.</li>';
  $('#roster-warning').textContent=game?'Spelers wijzigen start een nieuwe partij.':'';
  $('#crew-done').textContent=players.length<MIN_PLAYERS?`Nog minstens ${MIN_PLAYERS} man nodig`:'De kameroten zijn compleet';
  $('#crew-done').disabled=players.length<MIN_PLAYERS;
  $('#crew-count').textContent=players.length;
}
function rosterChanged() {game=null;history=[];save();renderPlayers();if(screen==='game')screen='hub';render();}
const fieldError=msg=>{$('#player-error').textContent=msg;$('#add-player').classList.add('z-field--error');$('#player-name').setAttribute('aria-invalid','true');};
$('#add-player').onsubmit=e=>{
  e.preventDefault();const input=$('#player-name'), name=input.value.trim().replace(/\s+/g,' ');$('#player-error').textContent='';$('#add-player').classList.remove('z-field--error');$('#player-name').removeAttribute('aria-invalid');
  if(!name){fieldError('Vul een naam in.');return;}
  if(players.some(p=>p.toLocaleLowerCase()===name.toLocaleLowerCase())){fieldError('Die naam staat er al tussen.');return;}
  if(players.length>=MAX_PLAYERS){fieldError(`Maximaal ${MAX_PLAYERS} spelers.`);return;}
  players.push(name);input.value='';rosterChanged();input.focus();
};
$('#player-list').onclick=e=>{const remove=e.target.closest('[data-remove]'),up=e.target.closest('[data-up]');if(remove){players.splice(Number(remove.dataset.remove),1);rosterChanged();}if(up){const i=Number(up.dataset.up);if(i>0){[players[i-1],players[i]]=[players[i],players[i-1]];rosterChanged();}}};
$('#quick-start').onsubmit=e=>{
  e.preventDefault();
  let numberedPlayers;
  try {numberedPlayers=playersFromCount(Number($('#player-count').value));}
  catch(error) {toast(error.message);return;}
  if(JSON.stringify(players)!==JSON.stringify(numberedPlayers)) {
    players=numberedPlayers;
    rosterChanged();
  }
  $('#crew-dialog').close();
  startGame();
};
$('#crew-done').onclick=()=>{$('#crew-dialog').close();startGame();};
$('#crew-nav').onclick=openCrew;
$('.brand').onclick=e=>{e.preventDefault();if(!rolling){screen='hub';render();}};
$('#cancel-reset').onclick=()=>$('#reset-dialog').close();
$('#confirm-reset').onclick=()=>{if(rolling)return;game=freshGame(players);history=[];save();$('#reset-dialog').close();renderGame();};
for(const dialog of document.querySelectorAll('dialog'))dialog.addEventListener('click',e=>{if(e.target===dialog){const rect=dialog.getBoundingClientRect();if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)dialog.close();}});
render();
