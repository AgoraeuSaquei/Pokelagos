const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict');
const noop=()=>{},nodes={},store={};
function element(id){
  return nodes[id]??={innerHTML:'',style:{},dataset:{},classList:{add:noop,remove:noop,toggle:noop},
    addEventListener(key,fn){this[key]=fn},focus:noop,setAttribute:noop,querySelector:s=>s==='.close'?element(s):null,querySelectorAll:()=>[]};
}
const ctx={console,document:{getElementById:element,querySelector:element,querySelectorAll:()=>[],addEventListener:noop},
  localStorage:{getItem:k=>store[k],setItem:(k,v)=>store[k]=v},scrollTo:noop,addEventListener:noop,
  setTimeout:noop,clearTimeout:noop,clearInterval:noop,matchMedia:()=>({matches:true})};
ctx.window=ctx;
const html=fs.readFileSync('Destinos_da_Costa_v22.html','utf8');
for(const [,code] of html.matchAll(/<script>([\s\S]*?)<\/script>/g)){
  if(code.includes('function decorate(')){ctx.DC_VISUALS={decorate:noop};continue}
  vm.runInNewContext(code,ctx);
}
const key='destinos-da-costa-v201',saved=()=>JSON.parse(store[key]);
const input={name:'Costa 0',birth:'1992-03-12',cityId:'buzios',asOf:'2026-12-30'};
const E=ctx.DC_ENGINE,events=E.simulate(input).events;
const load=(e,pace)=>{store[key]=JSON.stringify({version:E.version,input,eventId:e.id,step:0,pace});nodes.load.onclick()};
load(events[0]);
assert.match(nodes.panel.innerHTML,/value="balanced" selected/);
nodes.pace.onchange({target:{value:'fast'}});
const plan=ctx.DC_PACING.plan(events,E.phase,'fast');
let groups=0,steps=0;
for(const ep of plan.episodes){
  const end=events[ep.end];
  assert.equal(saved().eventId,end.id);
  assert(nodes.panel.innerHTML.includes('Episódio '+ep.number+' de '));
  if(ep.end>ep.start){
    groups++;
    assert(nodes.panel.innerHTML.includes('episode-scenes'));
    nodes['prev-chapter'].onclick();
    assert.equal(saved().eventId,events[ep.start-1].id);
    nodes['next-chapter'].onclick();
    assert.equal(saved().eventId,end.id);
    nodes.load.onclick();
    assert(nodes.panel.innerHTML.includes('episode-scenes'));
  }
  do{
    assert(++steps<2000);
    nodes['next-chapter'].onclick();
  }while(!saved().finished && saved().eventId===end.id);
}
assert(saved().finished&&groups>0);
console.log({steps,groups,episodes:plan.episodes.length});
