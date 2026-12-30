const assert=require('node:assert/strict'),P=require('./pacing'),E=require('./engine'),D=require('./data');
const totals={full:0,balanced:0,fast:0};
for(let i=0;i<30;i++){
  const city=D.cities[i%10].id;
  assert(P.streets[city]);
  const {events}=E.simulate({name:'Costa '+i,birth:'1992-03-12',cityId:city,asOf:'2026-12-30'});
  const original=JSON.stringify(events);
  for(const mode of Object.keys(totals)){
    const {episodes,at}=P.plan(events,E.phase,mode);
    totals[mode]+=episodes.length;
    let index=0;
    for(const ep of episodes){
      assert.equal(ep.start,index);
      assert.equal(ep.opening,!index||E.phase(events[index-1].age)!==E.phase(events[index].age));
      for(;index<=ep.end;index++){
        const e=events[index];
        assert.equal(ep,at[index]);
        if(ep.start!==ep.end){
          if(index===ep.end&&!P.routine(e)){assert.equal(mode,"fast");assert.equal(e.date,events[index-1].date);continue}
          assert(!e.major&&!e.battle&&!e.mystery&&!e.trade&&!e.source&&!e.arc);
          assert.equal(e.city,events[ep.start].city);
          assert.equal(e.age,events[ep.start].age);
          assert(!['capture','evolution','relationship','career','farewell'].includes(e.kind));
          assert.notEqual(mode,'full');
        }
      }
    }
    assert.equal(index,events.length);
  }
  assert.equal(JSON.stringify(events),original);
}
assert(totals.full>totals.balanced&&totals.balanced>totals.fast);
console.log(totals);
