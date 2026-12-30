const assert=require('node:assert/strict'),D=require('./data'),B=require('./bonds'),E=require('./engine');
const old=process.argv[2]?require(require('node:path').resolve(process.argv[2])):null;
const team=[3,71,143,20,59,131].map((id,i)=>({id,uid:'p'+i,bond:100,milestones:5,status:'active',obtainedAge:5}));
const s={pokemon:team};
B.mark(s,[],'status',24,'2024-01-01');
assert.deepEqual(team.map(p=>p.tier),[3,2,2,2,2,2]);
const lucario={id:448,bond:50,status:'lab'};
assert.deepEqual(B.replacements(team,lucario).map(p=>p.id),[71,143,20]);
Object.assign(team[3],{milestones:14,sharedArc:true,personal:5});
B.mark(s,[],'status',26,'2026-01-01');
assert.deepEqual(team.map(p=>p.tier),[2,2,2,3,2,2]);
assert(team[3].lifetime);
function check(state){
 for(const group of [state.pokemon,...state.events.map(e=>e.snapshot.pokemon)]){
  assert(group.filter(p=>p.tier===3).length<=1);
  assert(group.filter(p=>p.status==='active').length<=6);
  assert(group.every(p=>!p.lifetime||p.tier===3));
 }
}
function stats(){
 return {allGold:0,rotations:0,distinct:0,full:0,repeated:0};
}
function count(t,state){
 const a=state.pokemon.filter(p=>p.status==='active');
 t.rotations+=state.events.filter(e=>e.title==='Um lugar na equipe').length;
 if(a.length!==6)return;
 t.full++;
 t.allGold+=Number(a.every(p=>p.tier===3));
 const types=a.flatMap(p=>D.species[p.id].types);
 t.distinct+=new Set(types).size;
 t.repeated+=types.length-new Set(types).size;
}
const before=stats(),after=stats();
function input(i){return {name:'Costa '+i,cityId:D.cities[i%10].id,birth:'2000-03-12',asOf:'2026-12-30'}}
const summary=s=>s.events.map(e=>[e.id,e.title,e.text,e.snapshot.pokemon.map(p=>p.status)]);
for(let i=0;i<100;i++){
 const a=input(i),state=E.simulate(a);
 check(state);count(after,state);
 if(old){
  const previous=old.simulate(a);
  count(before,previous);
  const replay=E.simulate({...a,classic23:true});
  check(replay);
  assert.deepEqual(summary(replay),summary(previous));
 }
 if(i<5){
  const b=input(i+1),pair=E.simulatePair(a,b);
  pair.people.forEach(check);
  if(old)assert.deepEqual(E.simulatePair({...a,classic23:true},{...b,classic23:true}).people.map(summary),old.simulatePair(a,b).people.map(summary));
 }
}
console.log({before,after});
