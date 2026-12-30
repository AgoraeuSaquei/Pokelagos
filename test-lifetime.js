const assert=require('node:assert/strict'),E=require('./engine'),D=require('./data'),B=require('./bonds');
const old=process.argv[2]?require(require('node:path').resolve(process.argv[2])):null;
const mon=(id,bond=55,milestones=0)=>({id,bond,milestones});
const team=[3,71,131,26,18,59].map(id=>mon(id));
assert(B.favorite(mon(448))&&B.favorite(mon(700))&&B.favorite(mon(94)));
assert(B.replacements(team,mon(448)).includes(team[1]));
team[1].gold=true;team[1].bond=97;team[1].milestones=4;
assert(!B.replacements(team,mon(448)).includes(team[1]));
assert.equal(B.trade(team[1]),0);
assert.deepEqual([59,60,75,90].map(b=>B.rank(mon(1,b,3))),[0,1,2,2]);
const totals={};
for(let i=0;i<60;i++){
 const input={name:'Costa '+i,birth:'1992-03-12',asOf:'2026-12-30',cityId:D.cities[i%10].id};
 const s=E.simulate(input);
 if(old){
   const prev=old.simulate(input),legacy=E.simulate({...input,legacy:true});
   const events=x=>x.events.map(e=>[e.id,e.title,e.text,e.pokemon]);
   assert.deepEqual(events(prev),events(legacy));
   sum('v22',prev);
 }
 sum('v23',s);
 const stars=s.pokemon.filter(p=>p.lifetime);
 assert(stars.length<=1);
 for(const e of s.events){
   const all=e.snapshot.pokemon;
   assert(all.filter(p=>p.status==='active').length<=6);
   for(const p of all){
     if(p.lifetime)assert.equal(p.tier,3);
     if(p.tier===3)assert(!['released','traded'].includes(p.status));
   }
 }
}
function sum(label,s){
 const t=totals[label]??={stars:0,trades:0,favoriteActive:0,rotations:0,captures:0,gold:0};
 t.stars+=Number(!!s.lifetime);
 t.trades+=s.trades.length;
 t.favoriteActive+=s.pokemon.filter(p=>B.favorite(p)&&p.status==='active').length;
 t.rotations+=s.events.filter(e=>e.title==='Um lugar na equipe').length;
 t.captures+=s.events.filter(e=>e.kind==='capture').length;
 t.gold+=s.pokemon.filter(p=>p.tier===3).length;
}
console.log(totals);
