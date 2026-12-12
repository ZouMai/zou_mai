/* Source partagée : règles utilisées par le navigateur ET site-suivi. */
(() => {
'use strict';
const catalog=[
['math','Math’Dojo','#36c8ff',[
['Tables de multiplication','tables-multiplication.html','Tables multiplication'],
['Défis des tables','defi-tables.html',/^Tables Défi /],
['MultipliFlash','multipli-flash.html','MultipliFlash'],
['Calcul mental','calcul-mental-series.html','Calcul mental'],
['Addition','operations-posees.html','Operations Addition'],
['Soustraction','operations-posees.html','Operations Soustraction'],
['Multiplication posée','operations-multiplication-division.html?op=multiplication','Operations Multiplication'],
['Division posée','operations-multiplication-division.html?op=division','Operations Division'],
['Fractions du quotidien','jeu-fractions-m3.html',/^M3 /],
['Droites perpendiculaires','m4-perpendiculaires.html',/^M4 /],
['Manipuler les fractions','m5-fractions-interactives.html',/^M5 /],
['Sens du nombre','jeu-nombres-cm2.html','Sens du nombre'],
['Fractions décimales','m6-fractions-decimales.html',/^M6 /],
['Nombres décimaux','m7-nombres-decimaux.html',/^M7 /],
['Périmètres','m8-perimetres.html',/^M8 /],
['Problèmes','resolution-problemes.html',/^Problèmes /],
['Leçons de maths M9 à M35','atelier-maths-cm2.html?m=9#defi',/^Mathématiques M(?:[9]|[12][0-9]|3[0-5])(?: |$)/],
['Jardin des aires','jeu-aires-cm2.html',/^Jardin des aires/],
['Probabilités','labo-du-hasard.html',/^Labo du hasard/]]],
['fr','Français’Dojo','#ff4f73',[
['ConjuDojo','francais-1-conjugaison.html','ConjuDojo'],
['Transpo Chrono','transpo-chrono.html',/^Transpo (?:Chrono|Imparfait)$/],
['Grammaire','g2-noms-adjectifs.html',/^G[1-4] /],
['Natures des mots','zoumots.html',/^G Natures des mots /],
['Compléments circonstanciels','g5-complements-circonstanciels.html',/^G5 /],
['Compléments d’objet','g6-complements-objet.html',/^G6 /],
['Orthographe','o10-mots-invariables.html',/^O\d+ /],
['Dictées HDA','dictee-10-alienor-aquitaine.html',/^Dictée /],
['Lecture','enqueteur-lecture.html',/^Lecture (?!CP )/],
['Lecture et encodage CP','cp-encodage.html',/^Lecture CP /],
['Lexique','lexique-familles-de-mots.html',/^Lexique /]]],
['art','Art’Dojo','#c47cff',[
['Musée des secrets','histoire-des-arts.html',/^Musee oeuvre /],
['Observer les œuvres','hda-tapisserie-bayeux.html',/^Art Oeuvres /],
['Quiz des secrets','histoire-des-arts.html#revision','Art Dojo Quiz des secrets'],
['Œuvre mystère','histoire-des-arts.html#revision','Art Dojo Oeuvre mystere'],
['Machine du temps','histoire-des-arts.html#revision','Art Dojo Machine du temps'],
['Domaines artistiques','histoire-des-arts.html#revision','Art Dojo Domaines artistiques'],
['Globe des arts','histoire-des-arts.html#revision','Art Dojo Globe des arts'],
['Chrono’Art','histoire-des-arts.html#revision','Art Dojo Chrono Art'],
['Roman ou gothique','histoire-des-arts.html#revision','Art Dojo Roman ou gothique']]],
['history','Chrono’Dojo','#ffc83d',[
['Histoire du XIXe siècle','histoire-h5-ecolier.html',/^Histoire (?:H[2-5]|du XIXe siècle)/],
['Autres périodes','histoire-periodes.html',/^Histoire (?!H[2-5]|du XIXe siècle|Nombres romains)/],
['Nombres romains','nombres-romains-cm2.html',/^Histoire Nombres romains|^Nombres romains/],
['Frise historique','histoire-frise-interactive.html',/^Frise /],
['Citoyenneté','emc-symboles-republique.html',/^EMC /]]],
['world','Explorateur du monde','#45f0b5',[
['Villes attractives','geographie-g3-villes-attractives.html','Géo 3 Villes attractives'],
['Pays frontaliers','jeu-geographie-france-paca-vaucluse.html',/^Géo 1 /],
['Villes et massifs','geographie-g2-villes-massifs.html',/^Géo 2 /],
['Mystères du monde','ressources/mysteresdumonde/index.html',/^Mystères du monde /]]],
['english','English Adventure','#ff7b45',[
['Vocabulaire et dialogues','ressources/anglais/index.html',/^Anglais (?!Numbers(?: |$)|Breakfast(?: |$))/],
['Breakfast','ressources/anglais/english-breakfast.html',/^Anglais Breakfast/],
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

const labels={zouku:'Zoum, où es-tu ?'};
const resolutionOnly=new Set(['zoum-tire-les-fils','zouku','mai-en-piste','tangram','miroir-magique']);
const tableMastered=t=>Boolean(t&&t.attempts>=20&&(Number.isFinite(t.correct)?t.correct*10>=t.attempts*9:t.successRate>=90));
const names=['À découvrir','Découverte','Bronze','Argent','Or'];
const icons=['○','✦','🥉','🥈','🥇'];
const key=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const empty=()=>({attempts:0,scored:0,possible:0,perfects:0,good:0,great:0,rebounded:0});
function stats(rows, matcher){
  return rows.filter(r=>typeof matcher==='string'?r.activity===matcher:matcher.test(r.activity||''))
    .reduce((s,r)=>{for(const k of Object.keys(s))s[k]+=Number(r[k])||0;return s},empty());
}
function grade(s){
  const rate=s.possible?s.scored/s.possible:0;
  if(s.perfects>=5&&(s.great>=5||rate>=.9))return 4;
  if(s.great>=5||(s.attempts>=5&&rate>=.9))return 3;
  if(s.good>=3||(s.attempts>=3&&rate>=.8))return 2;
  return s.attempts>0?1:0;
}
const cosmetics=[
  ['frame','cyan',3,'bronze'],['frame','violet',10,'silver'],['frame','gold',5,'gold'],
  ['background','atelier',5,'discovered'],['background','nuit',3,'days'],
  ['accent','etincelles',1,'silver'],['accent','couronne',3,'gold']
];
const rankLabels=['Initiation','Ceinture cyan','Ceinture violette','Ceinture or'];
function evaluate(data={}){
  const rows=Array.isArray(data.byActivity)?data.byActivity:[];
  const saved=new Set(Array.isArray(data.quest?.earned)?data.quest.earned:[]);
  const earned=new Set(), totals={discovered:0,bronze:0,silver:0,gold:0,total:0,days:Number(data.quest?.days)||0,rebounded:0,belts:0,tables:0};
  const tableRows=Array.isArray(data.byTable)?data.byTable:[];
  totals.tables=new Set(tableRows.filter(t=>t.table>=2&&t.table<=11&&tableMastered(t)).map(t=>t.table)).size;
  const paths=catalog.map(([id,title,color,activities])=>{
    const results=activities.map(([label,href,matcher])=>{
      const slug=key(label), prefix='medal:'+id+':'+slug+':', s=stats(rows,matcher);
      let level=id==='art'&&slug==='musee-des-secrets'?Math.min(1,grade(s)):grade(s);
      for(let i=1;i<=4;i++)if(saved.has(prefix+i))level=Math.max(level,i);
      for(let i=1;i<=level;i++)earned.add(prefix+i);
      totals.total++;
      if(level)totals.discovered++;
      if(level>=2)totals.bronze++;
      if(level>=3)totals.silver++;
      if(level>=4)totals.gold++;
      if(s.rebounded)totals.rebounded++;
      return {id:slug,label:labels[slug]||label,href,stats:s,level,resolutionOnly:resolutionOnly.has(slug),consultationOnly:id==='art'&&slug==='musee-des-secrets'};
    });
    const bronze=results.filter(a=>a.level>=2).length, silver=results.filter(a=>a.level>=3).length, gold=results.filter(a=>a.level>=4).length;
    const goal=Math.min(3,results.length);
    let belt=gold>=goal?3:silver>=goal?2:bronze>=goal?1:0;
    for(let i=1;i<=3;i++)if(saved.has('belt:'+id+':'+i))belt=Math.max(belt,i);
    for(let i=1;i<=belt;i++)earned.add('belt:'+id+':'+i);
    if(belt)totals.belts++;
    return {id,title,color,activities:results,bronze,silver,gold,belt,goal};
  });
  const criteria=[
    ['badge-premier-pas','Badge','Premier pas','Termine ta première activité suivie.','discovered',1],
    ['badge-rebond','Badge','Beau rebond !','Après un résultat sous 80 %, atteins 80 % dans la même activité.','rebounded',1],
    ['badge-regularite','Badge','Au rendez-vous','Termine une activité sur 3 jours différents, pas forcément de suite.','days',3],
    ['badge-semaine','Badge','Le rythme est pris','Termine une activité sur 7 jours différents, à ton rythme.','days',7],
    ['trophee-exploration','Trophée','Explorateur du dojo','Obtiens une ceinture dans 3 parcours.','belts',3],
    ['trophee-maitrise','Trophée','Le geste juste','Obtiens 5 médailles or, sur des compétences différentes.','gold',5],
    ['trophee-tables','Trophée','As des tables','Dans chaque table de 2 à 11 : 20 calculs et au moins 90 % de réussite.','tables',10]
  ];
  const achievements=criteria.map(([id,type,title,description,metric,goal])=>{
    const value=totals[metric];const unlocked=value>=goal||saved.has(id);
    if(unlocked)earned.add(id);
    return {id,type,title,description,value,goal,unlocked};
  });
  for(const [,id,goal,metric] of cosmetics)if(totals[metric]>=goal||saved.has(id))earned.add(id);
  return {paths,totals,achievements,earned:[...earned]};
}
globalThis.ZoumaiQuestCore={tableMastered,catalog,names,icons,rankLabels,cosmetics,evaluate,grade,stats};
})();
