import test from 'node:test';
import assert from 'node:assert/strict';
import {freshGame,resolveRoll,randomDie,playersFromCount, withPlayers} from '../public/game.js';
const base=()=>freshGame(['Flo','Sam','Kim']);
test('all 36 outcomes advance once, preserve state, and return an instruction',()=>{for(let a=1;a<=6;a++)for(let b=1;b<=6;b++){const s=base(), before=JSON.stringify(s), n=resolveRoll(s,a,b);assert.equal(JSON.stringify(s),before);assert.equal(n.turn,1);assert.equal(n.rolls,1);assert.ok(n.last.events.length);assert.equal(n.last.a,a);}});
test('doubles distribute face value, not the sum',()=>{for(let d=1;d<=6;d++){const e=resolveRoll(base(),d,d).last.events.find(e=>e.type==='give');assert.ok(e.title.includes(` ${d} `));}});
test('5 previous wraps, 7 self, 9 next',()=>{for(const [a,b,name] of [[1,4,'Kim'],[1,6,'Flo'],[4,5,'Sam']])assert.ok(resolveRoll(base(),a,b).last.events.find(e=>e.type==='drink').title.startsWith(name));});
test('2–1 assigns role and applies sip; a repeated role is double, capped at two',()=>{let s=resolveRoll(base(),2,1);assert.equal(s.threeMan,'Flo');assert.equal(s.multiplier,1);assert.equal(s.last.events.find(e=>e.type==='three').title,'Flo, neem 1 slok.');s.turn=0;s=resolveRoll(s,1,2);assert.equal(s.multiplier,2);assert.equal(s.last.events.find(e=>e.type==='three').title,'Flo, neem 2 slokken.');s.turn=0;s=resolveRoll(s,2,1);assert.equal(s.multiplier,2);});
test('new role holder resets double',()=>{let s=base();s.threeMan='Kim';s.multiplier=2;const n=resolveRoll(s,1,2);assert.equal(n.threeMan,'Flo');assert.equal(n.multiplier,1);});
test('every trigger, overlap once, plus independent instructions',()=>{for(let a=1;a<=6;a++)for(let b=1;b<=6;b++){let s=base();s.threeMan='Kim';const n=resolveRoll(s,a,b);assert.equal(n.last.events.filter(e=>e.type==='three').length,a===3||b===3||(a+b)%3===0?1:0);}let s=base();s.threeMan='Kim';assert.deepEqual(resolveRoll(s,3,6).last.events.map(e=>e.type),['drink','three']);assert.deepEqual(resolveRoll(s,3,3).last.events.map(e=>e.type),['give','three']);});
test('invalid dice and insufficient players rejected',()=>{for(const pair of [[0,1],[7,1],[1.5,2],[NaN,1]])assert.throws(()=>resolveRoll(base(),...pair));assert.throws(()=>resolveRoll(freshGame(['Flo']),1,2));assert.throws(()=>resolveRoll(freshGame(['Flo','Sam']),1,2));for(const count of [2,11])assert.throws(()=>playersFromCount(count));});
test('random dice reject biased tail and stay within 1–6',()=>{let values=[4294967295,8];const fake={getRandomValues:a=>{a[0]=values.shift();}};assert.equal(randomDie(fake),3);for(let i=0;i<100;i++){const n=randomDie();assert.ok(n>=1&&n<=6);}});

test('count-only games validate the group and keep turns and roles distinct',()=>{
  for(const count of [3,4,10]) {
    const players=playersFromCount(count);
    assert.equal(players.length,count);
    assert.equal(new Set(players).size,count);
    assert.equal(players[0],'Speler 1');
    assert.equal(players.at(-1),`Speler ${count}`);
    const assigned=resolveRoll(freshGame(players),2,1);
    assert.equal(assigned.threeMan,'Speler 1');
    assert.equal(assigned.turn,1);
    const previous=resolveRoll(freshGame(players),1,4);
    assert.equal(previous.last.events[0].title,`Speler ${count}, neem 1 slok.`);
  }
  for(const count of [0,1,17,2.5,NaN,'4',undefined])assert.throws(()=>playersFromCount(count));
});

test('withPlayers keeps 3-man going when someone joins', () => {
  let s = freshGame(['A','B','C']);
  s = resolveRoll(s, 2, 1); // A becomes 3-man, B's turn
  const next = withPlayers(s, ['A','B','C','D']);
  assert.equal(next.players.length, 4);
  assert.equal(next.players[next.turn], 'B');
  assert.equal(next.threeMan, 'A');
  assert.equal(next.rolls, 1);
});

test('withPlayers drops the role and the last roll of someone who leaves', () => {
  let s = freshGame(['A','B','C','D']);
  s = resolveRoll(s, 2, 1); // A is 3-man, B to play
  const next = withPlayers(s, ['B','C','D']);
  assert.equal(next.threeMan, null);
  assert.equal(next.multiplier, 1);
  assert.equal(next.last, null);
  assert.equal(next.players[next.turn], 'B');
});

test('withPlayers passes the turn on when the current player leaves', () => {
  const s = {...freshGame(['A','B','C','D']), turn: 3};
  const next = withPlayers(s, ['A','B','C']);
  assert.equal(next.turn, 2);
});

test('withPlayers ends the game below the minimum', () => {
  assert.equal(withPlayers(freshGame(['A','B','C']), ['A','B']), null);
});

test('renamePlayers keeps seats: players and roles follow the new name',async()=>{
  const {renamePlayers}=await import('../public/game.js');
  const s={...freshGame(['Speler 1','Speler 2','Speler 3']),threeMan:'Speler 2',last:{player:'Speler 2'}};
  const n=renamePlayers(s,['Speler 1','Speler 2','Speler 3'],['Lotte','Jens','Speler 3','Speler 4']);
  assert.deepEqual(n.players,['Lotte','Jens','Speler 3']);assert.equal(n.threeMan,'Jens');assert.equal(n.last.player,'Jens');
  assert.equal(renamePlayers(null,['a'],['b']),null);
  assert.deepEqual(renamePlayers(['a'],['a'],['a']),['a']);
});

test('renamePlayers leaves moved players alone',async()=>{
  const {renamePlayers}=await import('../public/game.js');
  const s={players:['Flo','Sam','Kim'],threeMan:'Flo'};
  assert.deepEqual(renamePlayers(s,['Flo','Sam','Kim'],['Sam','Flo','Kim']),s);
  assert.deepEqual(renamePlayers(s,['Flo','Sam','Kim'],['Sam','Flo','Lotte']),{players:['Flo','Sam','Lotte'],threeMan:'Flo'});
});

test('renamePlayers never touches the game state itself, whatever a player is called',async()=>{
  const {renamePlayers}=await import('../public/game.js');
  const {freshPietjesbak}=await import('../public/pietjesbak.js');
  const three=freshGame(['turn','rolls','Kim']);
  assert.deepEqual(renamePlayers(three,['turn','rolls','Kim'],['Lotte','rolls','Kim']),{...three,players:['Lotte','rolls','Kim']});
  const piet=freshPietjesbak(['turn','phase','Kim']); // phase is 'turn'
  assert.deepEqual(renamePlayers(piet,['turn','phase','Kim'],['Lotte','Jens','Kim']),{...piet,players:['Lotte','Jens','Kim']});
  assert.deepEqual(renamePlayers([piet],['turn','phase','Kim'],['Lotte','phase','Kim'])[0].phase,'turn'); // undo history
});
