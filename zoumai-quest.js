/* ZouMaï Quest — catalogue commun, calcul à partir du compte élève. */
(() => {
'use strict';
const catalog=[
['math','Math’Dojo','#36c8ff',[
['Tables de multiplication','tables-multiplication.html','Tables multiplication'],
['MultipliFlash','multipli-flash.html','MultipliFlash'],
['Calcul mental','calcul-mental-series.html','Calcul mental'],
['Addition','operations-posees.html','Operations Addition'],
['Soustraction','operations-posees.html','Operations Soustraction'],
['Multiplication posée','operations-multiplication-division.html?op=multiplication','Operations Multiplication'],
['Division posée','operations-multiplication-division.html?op=division','Operations Division'],
['Fractions décimales','m6-fractions-decimales.html',/^M6 /],
['Nombres décimaux','m7-nombres-decimaux.html',/^M7 /],
['Périmètres','m8-perimetres.html',/^M8 /],
['Problèmes','resolution-problemes.html',/^Problèmes /],
['Probabilités','labo-du-hasard.html',/^Labo du hasard/]]],
['fr','Français’Dojo','#ff4f73',[
['ConjuDojo','francais-1-conjugaison.html','ConjuDojo'],
['Transpo Chrono','transpo-chrono.html','Transpo Chrono'],
['Compléments circonstanciels','g5-complements-circonstanciels.html',/^G5 /],
['Compléments d’objet','g6-complements-objet.html',/^G6 /],
['Orthographe','o10-mots-invariables.html',/^O\d+ /],
['Dictées HDA','dictee-10-alienor-aquitaine.html',/^Dictée /],
['Lecture','enqueteur-lecture.html',/^Lecture /],
['Lexique','lexique-familles-de-mots.html',/^Lexique /]]],
['art','Art’Dojo','#c47cff',[
['Musée des secrets','histoire-des-arts.html',/^Musee oeuvre /],
['Quiz des secrets','histoire-des-arts.html#revision','Art Dojo Quiz des secrets'],
['Œuvre mystère','histoire-des-arts.html#revision','Art Dojo Oeuvre mystere'],
['Machine du temps','histoire-des-arts.html#revision','Art Dojo Machine du temps'],
['Domaines artistiques','histoire-des-arts.html#revision','Art Dojo Domaines artistiques'],
['Globe des arts','histoire-des-arts.html#revision','Art Dojo Globe des arts'],
['Chrono’Art','histoire-des-arts.html#revision','Art Dojo Chrono Art'],
['Roman ou gothique','histoire-des-arts.html#revision','Art Dojo Roman ou gothique']]],
['history','Chrono’Dojo','#ffc83d',[
['Histoire du XIXe siècle','histoire-h5-ecolier.html',/^Histoire /],
['Frise historique','histoire-frise-interactive.html',/^Frise /]]],
['world','Explorateur du monde','#45f0b5',[
['Villes attractives','geographie-g3-villes-attractives.html','Géo 3 Villes attractives'],
['Pays frontaliers','jeu-geographie-france-paca-vaucluse.html',/^Géo 1 /],
['Villes et massifs','geographie-g2-villes-massifs.html',/^Géo 2 /],
['Mystères du monde','ressources/mysteresdumonde/index.html',/^Mystères du monde /]]],
['english','English Adventure','#ff7b45',[
['Vocabulaire et dialogues','ressources/anglais/index.html',/^Anglais /],
['Numbers','ressources/anglais/numbers.html','Anglais Numbers']]],
['logic','Logic’Dojo','#b995ff',[
['Zoum tire les fils','zoum-tire-les-fils.html','Zoum tire les fils'],
['Zouku','zouku.html',/^Zouku niveau /],
['Maï en piste','robots-mai.html','Robots de Mai'],
['Tangram','tangram-vivant.html','Tangram vivant'],
['Mastermind','mastermind.html','Mastermind'],
['Miroir magique','miroir-magique.html','Miroir magique'],
['Pixel symétrie','symetrie-pixel.html',/^Pixel symétrie/],
['Sudoku','sudoku.html',/^Sudoku/],
['Échecs','zoo-echecs.html',/^Échecs /]]],
['arcade','ZouMaï Arcade','#61e7df',[
['Matador','jeu-mathador.html',/^Matador Défi /],
['Pendu','pendu.html','Pendu'],
['Le compte est bon','compte-est-bon.html',/^Compte est bon/],
['Maths à la corde','maths-a-la-corde.html',/^Maths à la corde/],
['Tables Battle Duo','tables-battle-duo.html',/^Tables Battle Duo/]]]
];
const names=['À découvrir','Découverte','Bronze','Argent','Or'];
const icons=['○','🌱','🥉','🥈','🥇'];
function stats(rows, matcher){
const matching=rows.filter(r=>typeof matcher==='string'?r.activity===matcher:matcher.test(r.activity||''));
return matching.reduce((s,r)=>({attempts:s.attempts+(Number(r.attempts)||0),scored:s.scored+(Number(r.scored)||0),possible:s.possible+(Number(r.possible)||0),perfects:s.perfects+(Number(r.perfects)||0)}),{attempts:0,scored:0,possible:0,perfects:0});
}
function grade(s){const rate=s.possible?s.scored/s.possible:0;return s.perfects>=5&&rate>=.9?4:s.attempts>=5&&rate>=.9?3:s.attempts>=3&&rate>=.8?2:s.attempts>0?1:0}
function node(tag,txt,cls){const n=document.createElement(tag);if(txt!==undefined)n.textContent=txt;if(cls)n.className=cls;return n}
function link(title,url){const a=node('a',title);a.href=url;return a}
function meter(value,max,label){const p=node('progress');p.max=max;p.value=value;p.setAttribute('aria-label',label);return p}
function render(data){
const root=document.getElementById('questPaths');if(!root)return;
const rows=Array.isArray(data.byActivity)?data.byActivity:[];
root.replaceChildren();
const totals={discovered:0,bronze:0,silver:0,gold:0,total:0};
for(const [id,title,color,activities] of catalog){
const panel=node('details',undefined,'quest-path');panel.style.setProperty('--quest-color',color);
const results=activities.map(([label,href,matcher])=>({label,href,stats:stats(rows,matcher)})).map(a=>({...a,level:grade(a.stats)}));
const bronze=results.filter(a=>a.level>=2).length;
const summary=node('summary');summary.append(node('strong',title),node('span',bronze+' / '+results.length+' compétences bronze ou plus'));panel.append(summary,meter(bronze,results.length,title));
const grid=node('div',undefined,'quest-activities');
for(const a of results){totals.total++;if(a.level)totals.discovered++;if(a.level>=2)totals.bronze++;if(a.level>=3)totals.silver++;if(a.level>=4)totals.gold++;
const card=node('article',undefined,'quest-activity');card.append(node('strong',a.label),node('span',icons[a.level]+' '+names[a.level]));
const rate=a.stats.possible?Math.round(a.stats.scored/a.stats.possible*100):null;
card.append(node('small',a.stats.attempts?a.stats.attempts+' résultat(s) · '+(rate===null?'—':rate+' %')+' · '+a.stats.perfects+' sans faute':'Aucun résultat synchronisé'),node('small',['Termine un défi suivi','Objectif : 3 résultats, moyenne ≥ 80 %','Objectif : 5 résultats, moyenne ≥ 90 %','Objectif : 5 sans faute, moyenne ≥ 90 %','Palier or atteint'][a.level]),link('S’entraîner →',a.href));grid.append(card)}
if(id==='math'){const tables=node('article',undefined,'quest-activity quest-tables');tables.append(node('strong','À la conquête des tables'));const tableGrid=node('div',undefined,'quest-table-grid');let count=0;for(let i=2;i<=11;i++){const t=(data.byTable||[]).find(x=>x.table===i);const ok=t&&t.attempts>=20&&t.successRate>=90;if(ok)count++;const el=node('span','×'+i+(ok?' ✓':''),ok?'quest-done':'');el.title=t?t.attempts+' calculs · '+t.successRate+' %':'Pas de résultat individuel';tableGrid.append(el)}tables.append(node('p',count+'/10 tables · objectif : 20 calculs et 90 % par table'),tableGrid,meter(count,10,'Tables maîtrisées'),link('Réviser mes tables →','tables-multiplication.html'));grid.prepend(tables)}
panel.append(grid);root.append(panel)}
const summary=document.getElementById('questSummary');summary.replaceChildren();for(const [label,num] of [['Activités découvertes',totals.discovered],['Bronze ou plus',totals.bronze],['Argent ou plus',totals.silver],['Or',totals.gold]]){const box=node('div',undefined,'quest-stat');box.append(node('strong',String(num)),node('span',label));summary.append(box)}
const prizes=document.getElementById('questPrizes');prizes.replaceChildren();
for(const [label,need,value,frame] of [['Cadre cyan',3,totals.bronze,'cyan'],['Cadre doré',5,totals.gold,'gold'],['Cadre violet',10,totals.silver,'violet']]){const card=node('div',undefined,'quest-activity');const unlocked=value>=need;card.append(node('strong',(unlocked?'✓ ':'🔒 ')+label),node('small',Math.min(value,need)+' / '+need+' compétences '+(frame==='cyan'?'bronze':frame==='gold'?'or':'argent')));if(unlocked){const b=node('button','Essayer ce cadre');b.type='button';b.onclick=()=>{document.getElementById('profileAvatar').style.outline='3px solid '+({cyan:'#36c8ff',gold:'#ffdc3a',violet:'#c47cff'}[frame]);document.getElementById('dashAvatar').style.outline=document.getElementById('profileAvatar').style.outline;};card.append(b)}prizes.append(card)}
}
window.ZoumaiQuest={render,grade,stats};
})();