/* Episódios são intervalos inclusivos. O cursor salvo continua sendo um evento. */
(function(root){
'use strict';
const modes={full:'Completo',balanced:'Equilibrado',fast:'Dinâmico'};
const everyday=new Set('family encounter social news study festival tracks local seasons route work nature quiet art lesson volunteer weather'.split(' '));
function routine(e){
  return everyday.has(e.kind) && !e.major && !e.battle && !e.trade && !e.mystery &&
    !e.expedition && !e.arc && !e.rareMon && !e.source;
}
// Um encontro pode iniciar um arco no mesmo dia. O desfecho permanece aberto.
function anchor(e,previous){
  return e.date===previous.date && !e.battle && !e.mystery && !e.trade &&
    !e.expedition && !e.rareMon && ['arc','promise','bond','relationship','memory'].includes(e.kind);
}
function plan(events,phase,mode){
  const limit=mode==='fast'?4:mode==='balanced'?3:1;
  const at=[],episodes=[];
  let season=0,seasonStart=0;
  for(let i=0;i<events.length;){
    const first=events[i],opening=!i||phase(first.age)!==phase(events[i-1].age);
    if(opening){season++;seasonStart=i}
    let end=i;
    if(routine(first)){
      while(end+1<events.length && end-i+1<limit){
        const next=events[end+1];
        if(next.city!==first.city||next.age!==first.age)break;
        if(!routine(next)){
          if(mode==='fast' && anchor(next,events[end]))end++;
          break;
        }
        const days=(Date.parse(next.date)-Date.parse(first.date))/86400000;
        if(days>(mode==='fast'?365:45))break;
        end++;
      }
    }
    const ep={start:i,end,number:episodes.length+1,opening,season,seasonStart};
    episodes.push(ep);
    for(;i<=end;i++)at.push(ep);
  }
  return {episodes,at};
}
const streets={
  buzios:'Na Orla Bardot, a água bate de leve nos cascos dos barcos. Do outro lado da rua, alguém levanta a primeira porta de aço.',
  'cabo-frio':'No Canal do Itajuru, um barco passa debaixo da ponte. Por alguns segundos, os reflexos das casas viram fitas coloridas.',
  arraial:'Na Praia dos Anjos, a lista de passageiros passa de mão em mão. Alguém ainda procura o segundo chinelo.',
  aldeia:'À beira da lagoa, uma rede seca sobre o muro. O vento enche os bolsos de uma camisa esquecida ali.',
  araruama:'O vento da lagoa espalha sal pelos vidros. Uma criança desenha um rosto com a ponta do dedo.',
  iguaba:'Na beira da lagoa, duas cadeiras de praia guardam lugar para uma conversa que pode durar a tarde inteira.',
  saquarema:'Do alto da igreja, dá para contar as pranchas na água. Uma onda passa e é preciso começar de novo.',
  'rio-ostras':'Na Praça da Baleia, uma família se aperta para caber na foto. O mar espirra por cima das pedras.',
  silva:'Em Silva Jardim, uma folha larga despeja a água da chuva sobre a trilha. A mata continua pingando muito depois de abrir o sol.',
  casimiro:'À margem do rio em Casimiro, uma folha fica presa entre duas pedras. A correnteza a solta e ela segue viagem.'
};
function title(first,last,city){
  if(first.date===last.date)return 'Um dia em '+city;
  if(first.season===last.season && first.season)return first.season+' em '+city;
  return 'Entre estações em '+city;
}
const api={plan,modes,streets,title,routine};
if(typeof module!=='undefined')module.exports=api;else root.DC_PACING=api;
})(globalThis);
