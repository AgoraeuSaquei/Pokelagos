(function(root){
'use strict';
const D=typeof module!=='undefined'?require('./data'):root.DC_DATA;
// Expandir nas duas direções também cobre ramificações e formas regionais.
const families=new Set([25,133,4,7,1,447,58,37,147,94,143,131,54,175,172,280,258,252,255,656,744,722,778,359,570,403,443,246,374,129,10103]);
let size;
do{
  size=families.size;
  for(const [id,children] of Object.entries(D.edges)){
    if(families.has(+id)||children.some(c=>families.has(c))){
      families.add(+id);
      children.forEach(c=>families.add(c));
    }
  }
}while(size!==families.size);
const favorite=p=>families.has(p.id);
const rank=p=>Math.round(p.bond)>=90&&p.milestones>=3?3:Math.round(p.bond)>=75?2:Math.round(p.bond)>=60?1:0;
const attachment=p=>[1,1.2,1.5,2][rank(p)];
const trade=p=>[1,.6,.2,0][rank(p)]*(favorite(p)?.2:1);
const freedom=p=>[1,.6,.1,0][rank(p)]*(favorite(p)?.2:1);
const rest=p=>p.lifetime?0:[1,.8,.4,.1][rank(p)]*(favorite(p)?.4:1);
const priority=p=>p.lifetime?12:attachment(p)*(favorite(p)?3:1);
const types=p=>D.species[p.id].types;
function replacements(team,incoming){
  const count=group=>new Set(group.flatMap(types)).size;
  const diversity=count(team);
  return team.filter(p=>{
    if(rank(p)===3||p.lifetime||rank(p)>rank(incoming)&&rank(p)>=2)return false;
    const others=team.filter(q=>q!==p);
    return types(p).some(t=>others.some(q=>types(q).includes(t))) &&
      count([...others,incoming])>=diversity &&
      (!favorite(p)||rank(incoming)>rank(p)||incoming.bond>p.bond+10);
  });
}
function mark(s,ids,kind,age,date){
  const meaningful=['battle','bond','relationship','arc','evolution','connected','expedition'].includes(kind);
  for(const p of s.pokemon){
    if(meaningful&&ids.includes(p.uid)&&!['traded','released'].includes(p.status)){
      if(p.lastMoment!==date){p.milestones=(p.milestones||0)+1;p.lastMoment=date}
      if(kind==='bond'&&p.lastPersonal!==date){p.personal=(p.personal||0)+1;p.lastPersonal=date}
      if(kind==='arc')p.sharedArc=true;
    }
    p.tier=rank(p);
    if(!s.lifetime&&p.tier===3&&p.milestones>=12&&p.personal>=4&&p.sharedArc&&age-p.obtainedAge>=12&&
      ['active','home','lab'].includes(p.status)){
      s.lifetime=p.uid;
      p.lifetime=true;
    }
  }
}
const api={favorite,rank,attachment,trade,freedom,rest,priority,replacements,mark};
if(typeof module!=='undefined')module.exports=api;else root.DC_BONDS=api;
})(globalThis);
