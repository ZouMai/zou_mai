/* ZouMaï Quest — présentation élève, règles partagées avec site-suivi. */
(() => {
'use strict';
const core=globalThis.ZoumaiQuestCore;
if(!core)return;
const {evaluate,names,icons,rankLabels}=core;
let wardrobe;
function node(tag,txt,cls){
  const n=document.createElement(tag);if(txt!==undefined)n.textContent=txt;if(cls)n.className=cls;return n;
}
function link(title,url){const a=node('a',title);a.href=url;return a}
function meter(value,max,label){
  const p=node('progress');p.max=max;p.value=value;p.setAttribute('aria-label',label);return p;
}
function tableCard(data, count){
  const card=node('article',undefined,'quest-activity quest-tables');
  card.append(node('strong','À la conquête des tables'));
  const grid=node('div',undefined,'quest-table-grid');
  const values=data.questByTable||data.byTable||[];
  for(let i=2;i<=11;i++){
    const t=values.find(t=>t.table===i), ok=core.tableMastered(t);
    const el=node('span','×'+i+(ok?' ✓':''),ok?'quest-done':'');
    el.title=t?t.attempts+' calculs · '+t.successRate+' %':'Pas de résultat individuel';
    grid.append(el);
  }
  card.append(node('p',count+'/10 tables · 20 calculs et 90 % de réussite par table'),grid,
    meter(count,10,'Tables maîtrisées'),link('Réviser mes tables →','tables-multiplication.html'));
  return card;
}
function render(data,{save}={}){
  const root=document.getElementById('questPaths');
  if(!root)return;
  const hasSaved=data.quest?.version>=2;
  const calculated=evaluate({...data,byTable:data.questByTable||data.byTable});
  const {paths,totals,achievements}=calculated;
  const savedSet=new Set(hasSaved?data.quest.earned:[]);
  const expanded=new Set([...root.querySelectorAll('details[open]')].map(n=>n.id));
  const short=document.getElementById('questSummary');
  short.replaceChildren();
  const status=document.getElementById('questStatus');
  status.textContent=hasSaved?'Les récompenses obtenues restent sur ton compte.':'La sauvegarde Quest est indisponible. Tes activités et tes acquis habituels restent accessibles.';
  root.replaceChildren();
  for(const [label,num] of [['Activités découvertes',totals.discovered],['Médailles bronze ou plus',totals.bronze],
    ['Parcours avec ceinture',totals.belts],['Jours d’activité',hasSaved?totals.days:'—']]){
    const box=node('div',undefined,'quest-stat');box.append(node('strong',String(num)),node('span',label));short.append(box);
  }
  for(const p of paths){
    const panel=node('details',undefined,'quest-path');panel.id='quest-path-'+p.id;
    panel.open=expanded.has(panel.id);panel.style.setProperty('--quest-color',p.color);
    const summary=node('summary');summary.append(node('strong',p.title),
      node('span',(p.belt?rankLabels[p.belt]+' · ':'')+p.bronze+' / '+p.activities.length+' compétences bronze ou plus'));
    panel.append(summary,meter(p.bronze,p.activities.length,p.title),
      node('small','Ceinture : '+p.goal+' compétences du même niveau (bronze, argent ou or).','quest-belt-hint'));
    const grid=node('div',undefined,'quest-activities');
    if(p.id==='math')grid.append(tableCard(data,totals.tables));
    for(const a of p.activities){
      const card=node('article',undefined,'quest-activity');
      const rate=a.stats.possible?Math.round(a.stats.scored/a.stats.possible*100):null;
      card.append(node('strong',a.label),node('span',icons[a.level]+' '+names[a.level]),
        node('small',a.consultationOnly?(a.stats.attempts?'Exploration enregistrée':'À visiter'):
          a.stats.attempts?(a.resolutionOnly?a.stats.attempts+' réussite(s) enregistrée(s)':a.stats.attempts+' résultat(s) · '+rate+' % au total'+(a.stats.perfects?' · '+a.stats.perfects+' sans faute':'')):'Pas de résultat synchronisé'),
        node('small',a.consultationOnly?'Pour les médailles, essaie les jeux du musée.':
          (a.resolutionOnly?['Réussis une grille','Objectif : 3 réussites','Objectif : 5 réussites','Palier argent atteint','Palier or atteint']:
            ['Termine une activité suivie','Objectif : 3 résultats à 80 % ou plus','Objectif : 5 résultats à 90 % ou plus','Objectif : 5 sans-faute','Palier or atteint'])[a.level]),
        link('Ouvrir l’activité →',a.href));
      grid.append(card);
    }
    panel.append(grid);root.append(panel);
  }
  const rewards=document.getElementById('questAchievements');
  rewards.replaceChildren();
  for(const badge of achievements){
    const earned=savedSet.has(badge.id), card=node('article',undefined,'quest-activity');
    card.dataset.earned=String(earned);
    card.append(node('small',badge.type+' · '+(earned?'Obtenu':hasSaved?'À débloquer':'Non vérifié')),
      node('strong',badge.title),node('small',badge.description),
      meter(earned?badge.goal:Math.min(badge.value,badge.goal),badge.goal,badge.title));
    rewards.append(card);
  }
  wardrobe=globalThis.ZoumaiWardrobe?.render(document.getElementById('questPrizes'),{
    earned:savedSet,equipped:data.quest?.equipped,avatar:data.avatar,save:hasSaved?save:undefined,
    storageLabel:hasSaved?undefined:'Le vestiaire est temporairement indisponible. Réessaie plus tard.'
  });
}
function clear(){
  wardrobe=null;
  for(const id of ['questSummary','questPaths','questAchievements','questPrizes','questStatus'])document.getElementById(id)?.replaceChildren();
  globalThis.ZoumaiWardrobe?.apply();
}
globalThis.ZoumaiQuest={...core,render,clear,setAvatar:value=>wardrobe?.setAvatar(value)};
})();
