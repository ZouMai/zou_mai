(() => {
'use strict';
const $=q=>document.querySelector(q);
const el=(tag,c,txt)=>{const a=document.createElement(tag);if(c)a.className=c;if(txt!==undefined)a.textContent=txt;return a;};
const button=(txt,fn,cls)=>{const b=el('button',cls,txt);b.type='button';b.onclick=fn;return b;};
const list=(tag,items)=>{const l=el(tag);for(const t of items)l.append(el('li','',t));return l;};
const text=v=>typeof v==='string'?v:String(v??'');
const num=Number(new URLSearchParams(location.search).get('m'));
const lessons=window.ZouMaiAteliers||{};
const d=lessons[num];
if(!d){$('#title').textContent='Cette leçon n’est pas trouvée.';$('#goal').textContent='Reviens à la liste pour choisir un numéro de leçon.';$('.foot').hidden=true;$('#print').hidden=true;$('#full').hidden=true;return;}
const sections=['decouverte','exemple','atelier','entrainement','defi'];
const steps=['Découvrir','Comprendre','Manipuler','S’entraîner','Mini-défi'];
let active=0,modeIndex=0,practiceIndex=0,challenge={phase:'ready',at:0,score:0,answers:[]},timer;
const nodes=new Map();
document.title='M'+num+' · '+d.title+' | ZouMaï';
$('#series').textContent='M'+num+' · LEÇON ET ATELIER';$('#title').textContent=d.title;$('#goal').textContent=d.goal;$('#gallery').href='maths-lecons-cm2.html#m'+num;
$('#print').onclick=()=>print();
$('#full').onclick=()=>{if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen?.().catch(()=>{});};
document.addEventListener('fullscreenchange',()=>$('#full').textContent=document.fullscreenElement?'Quitter le plein écran':'Plein écran');
$('#paper').append(el('h1','','M'+num+' · '+d.title),el('h2','','Ce que je retiens'),list('ul',d.memo),el('h2','','Exemple'),list('ol',d.model.map(t=>t.label+' : '+t.text)));
function show(i,focus=true,updateHash=true){
 active=i;
 Array.from($('#tabs').children).forEach((a,j)=>a.setAttribute('aria-current',j===i?'step':'false'));
 if(!nodes.has(i))nodes.set(i,[hook,model,workshop,practice,duel][i]());
 $('#stage').replaceChildren(nodes.get(i));
 $('#prev').style.visibility=i===0?'hidden':'visible';$('#prev').disabled=i===0;
 $('#next').style.visibility=i===steps.length-1?'hidden':'visible';$('#next').disabled=i===steps.length-1;
 $('#next').textContent=i===3?'Mini-défi →':'Suivant →';$('#position').textContent='Étape '+(i+1)+' sur '+steps.length;
 if(updateHash)history.replaceState(null,'','#'+sections[i]);
 if(focus)$('#stage h2')?.focus({preventScroll:true});
 window.scrollTo(0,0);
}
function choice(title,action){return button(title,action);}
steps.forEach((s,i)=>$('#tabs').append(button((i+1)+'. '+s,()=>show(i))));
$('#prev').onclick=()=>show(Math.max(0,active-1));$('#next').onclick=()=>show(Math.min(4,active+1));
const fromAnchor=()=>show(Math.max(0,sections.indexOf(location.hash.slice(1))),false,false);
window.addEventListener('hashchange',fromAnchor);
function panel(title,cls=''){const p=el('div','panel '+cls);const h=el('h2','',title);h.tabIndex=-1;p.append(h);return p;}
function grid(left,right){const g=el('div','grid');g.append(left,right);return g;}
function status(cls=''){const st=el('p','note '+cls);st.setAttribute('role','status');return st;}
function tell(st,t,bad=false){st.textContent=t;st.classList.toggle('bad',bad);}
function graphic(){
 const p=el('div','panel visual');
 p.append(el('p','eyebrow','Le repère de la leçon'));
 if(d.svg){const graphic=el('div');graphic.innerHTML=d.svg;const svg=graphic.querySelector('svg');if(svg){svg.setAttribute('role','img');if(!svg.getAttribute('aria-label')&&!svg.querySelector('title'))svg.setAttribute('aria-label','Schéma illustrant '+d.title);p.append(graphic);}}
 if(!p.querySelector('svg')){
   const symbols={9:'×',10:'÷',11:'∥',12:'1 →',13:'× 10',14:'2,4 × 3',15:'↗',16:'1 000 000',17:'cm²',18:'0 ─ 1',19:'%',20:'÷',21:'<  =  >',22:'∠',23:'◯',24:'1 000 000 000',25:'h · min',26:'△',27:'cm²',28:'▱',29:'□',30:'0,01',31:'⊥',32:'↔',33:'1 : 100',34:'◈',35:'cm³'};
   p.append(el('div','symbol',symbols[num]||'M'+num));
 }
 return p;
}
function hook(){
 const v=graphic(),p=panel('Une situation pour commencer');
 p.append(el('p','hero-note',d.hook),el('p','micro','Cherche d’abord sur ton ardoise et explique ton idée. Puis regarde l’exemple guidé.'));
 p.append(button('Ouvrir l’exemple guidé →',()=>show(1),'primary'));return grid(v,p);
}
function model(){
 const v=graphic(),p=panel('Un exemple, étape par étape');
 const part=el('div','bites'),answer=status(),memo=el('details');memo.append(el('summary','','Ce que je retiens'),list('ul',d.memo));
 const choose=i=>{modeIndex=i;Array.from(part.children).forEach((a,j)=>a.setAttribute('aria-pressed',j===i?'true':'false'));tell(answer,d.model[i].text);};
 d.model.forEach((m,i)=>part.append(button((i+1)+'. '+m.label,()=>choose(i))));
 p.append(part,answer,memo);
 choose(modeIndex);return grid(v,p);
}
function shuffle(a){
 const c=a.slice();for(let i=c.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[c[i],c[j]]=[c[j],c[i]];}
 if(c.length>1&&c.every((x,i)=>x===a[i]))c.push(c.shift());return c;
}
function workshop(){
 const w=d.workshop,setup=w.preset&&typeof w.preset==='object'?w.preset:w;
 const p=panel('À toi de manipuler');p.append(el('p','',w.prompt));
 const stage=el('div'),out=status();p.append(stage,out);
 const experiment=window.ZouMaiMathsVisuals?.render(num);const v=experiment?el('div','panel visual'):graphic();if(experiment)v.append(experiment);const hint=el('details');hint.append(el('summary','','Une piste'),el('p','',w.note));v.append(hint);
 if(w.type==='pairs')makePairs(stage,out,setup.pairs);
 else if(w.type==='sequence')makeSequence(stage,out,setup.items);
 else if(w.type==='construct')makeConstruct(stage,out,setup.questions);
 return grid(v,p);
}
function makePairs(stage,out,pairs){
 const cols=el('div','work-pairs');
 const left=el('div','work-col'),right=el('div','work-col');cols.append(left,right);
 const matched=new Set();let selected=-1, perm=shuffle(pairs.map((_,i)=>i));
 const lbs=[], rbs=new Map();
 const redraw=()=>{lbs.forEach((a,i)=>{a.disabled=matched.has(i);a.classList.toggle('done',a.disabled);a.setAttribute('aria-pressed',String(i===selected));});
 for(const [i,b] of rbs){b.disabled=matched.has(i);b.classList.toggle('done',b.disabled);}
 };
 function pair(j){if(selected<0){tell(out,'Choisis d’abord une carte de gauche.',true);return;}if(selected!==j){tell(out,'Ces cartes ne vont pas ensemble. Essaie une autre association.',true);return;}matched.add(j);selected=-1;redraw();tell(out,matched.size===pairs.length?'Toutes les associations sont justes. Explique-en une à voix haute.':'Association trouvée : '+pairs[j][0]+' → '+pairs[j][1]+'.');left.querySelector(':enabled')?.focus({preventScroll:true});}
 pairs.forEach(([a],i)=>{const b=button(a,()=>{selected=i;redraw();tell(out,'Choisis sa carte correspondante à droite.');});b.draggable=true;b.ondragstart=e=>{selected=i;redraw();e.dataTransfer.setData('text/plain',String(i));};left.append(b);lbs.push(b);});
 for(const i of perm){const b=button(pairs[i][1],()=>pair(i));b.ondragover=e=>{if(selected>=0)e.preventDefault();};b.ondrop=e=>{e.preventDefault();pair(i);};right.append(b);rbs.set(i,b);}
 const reset=button('Recommencer l’atelier',()=>{selected=-1;matched.clear();perm=shuffle(pairs.map((_,i)=>i));right.replaceChildren(...perm.map(i=>rbs.get(i)));redraw();tell(out,'Sélectionne une carte pour commencer.');});
 stage.append(cols,el('div','row'));stage.lastElementChild.append(reset);
}
function makeSequence(stage,out,items){
 let order=shuffle(items.map((_,i)=>i));const ol=el('ol','order-list');
 const move=(a,b)=>{if(a===b||a<0||b<0||a>=order.length||b>=order.length)return;const [k]=order.splice(a,1);order.splice(b,0,k);draw();tell(out,'Vérifie quand ton ordre te paraît juste.');};
 function draw(){ol.replaceChildren(...order.map((k,i)=>{const li=el('li'),r=el('div');const a=button('↑',()=>{move(i,i-1);ol.children[i-1]?.querySelector('button').focus();}),b=button('↓',()=>{move(i,i+1);ol.children[i+1]?.querySelector('button:last-child').focus();});a.setAttribute('aria-label','Remonter : '+items[k]);b.setAttribute('aria-label','Descendre : '+items[k]);a.disabled=i===0;b.disabled=i===order.length-1;r.append(el('span','',items[k]),a,b);li.append(r);li.draggable=true;li.ondragstart=e=>e.dataTransfer.setData('text/plain',String(i));li.ondragover=e=>{e.preventDefault();li.classList.add('drag-over');};li.ondragleave=()=>li.classList.remove('drag-over');li.ondrop=e=>{e.preventDefault();li.classList.remove('drag-over');const raw=e.dataTransfer.getData('text/plain');if(/^\d+$/.test(raw))move(Number(raw),i);};return li;}));}
 const clicks=el('div','row');clicks.append(button('Vérifier l’ordre',()=>{const ok=order.every((k,i)=>k===i);tell(out,ok?'Ordre correct. Explique ce qui justifie ton premier choix.':'Pas encore. Quels éléments peux-tu comparer ou placer en premier ?',!ok);},'primary'),button('Mélanger',()=>{order=shuffle(items.map((_,i)=>i));draw();tell(out,'Nouvel ordre de départ.');}));
 stage.append(ol,clicks);draw();
}
function makeConstruct(stage,out,questions){
 const root=el('div','bites');stage.append(root);let i=0;
 function draw(){root.replaceChildren();const t=questions[i];root.append(el('h3','',t.label));t.options.forEach((op,j)=>root.append(choice(op,()=>{const ok=j===t.answerIndex;tell(out,ok?(t.why||'Bien vu. Explique pourquoi ce choix fonctionne.'):(t.hint||'Pas encore. Reprends la consigne et essaie un autre choix.'),!ok);})));if(questions.length>1)root.append(button('Autre assemblage →',()=>{i=(i+1)%questions.length;draw();tell(out,'');}));}
 draw();
}
const normalized=v=>text(v).normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase().replace(/\s+/g,'').replace(/,/g,'.').replace(/’/g,"'").replace(/[−–]/g,'-');
function accepted(value,q){
 const v=normalized(value);
 return [q.a,...(q.aliases||[])].some(a=>{const k=normalized(a);return v===k||(/^[-+]?\d+(?:\.\d+)?$/.test(v)&&/^[-+]?\d+(?:\.\d+)?$/.test(k)&&Math.abs(Number(v)-Number(k))<1e-8);});
}
function answers(host,q,submit){
 host.replaceChildren();
 const opts=q.choices||[];
 if(opts.length){host.className='bites';const buttons=[];for(const opt of opts){const b=button(text(opt),()=>{if(submit(opt)){buttons.forEach(x=>x.disabled=true);b.classList.add(accepted(opt,q)?'good':'bad');}});buttons.push(b);host.append(b);}return;}
 host.className='';
 const form=el('form','formrow'),input=el('input');input.setAttribute('aria-label','Ta réponse');input.setAttribute('autocomplete','off');input.setAttribute('placeholder','Ta réponse');
 const b=el('button','primary','Valider');b.type='submit';form.append(input,b);host.append(form);
 form.onsubmit=e=>{e.preventDefault();if(submit(input.value)){input.disabled=true;b.disabled=true;}};
}
function practice(){
 const v=graphic(),p=panel('Calcule ou explique'),qtext=el('p'),controls=el('div'),out=status(),actions=el('div','row'),hint=button('Voir la correction',()=>tell(out,d.exercises[practiceIndex].why)),next=button('Autre exercice →',()=>{practiceIndex=(practiceIndex+1)%d.exercises.length;draw();});
 function draw(){const q=d.exercises[practiceIndex];qtext.textContent=(practiceIndex+1)+' / '+d.exercises.length+' · '+q.q;tell(out,'');answers(controls,q,a=>{if(!text(a).trim()){tell(out,'Écris une réponse pour la vérifier.',true);return false;}const ok=accepted(a,q);tell(out,ok?'Oui. '+q.why:'Pas encore. Relis la question et essaie de nouveau.',!ok);return ok;});}
 actions.append(hint,next);p.append(qtext,el('p','micro','Note ton raisonnement sur l’ardoise si nécessaire.'),controls,out,actions);draw();return grid(v,p);
}
function duel(){
 const v=graphic(),p=panel('Mini-défi'),top=el('div','row spread'),counter=el('output','counter'),body=el('div'),out=status();
 counter.setAttribute('aria-label','Score');top.append(el('p','eyebrow','5 questions · pas de chrono'),counter);
 p.append(top,body,out);
 function draw(){
 clearTimeout(timer);const s=challenge;counter.textContent=s.score+' / '+d.challenge.length;body.replaceChildren();tell(out,'');
 if(s.phase==='ready'){body.append(el('p','','Un point par bonne réponse. À 5/5, débloque un badge Zoum ou Maï !'),button('Commencer le défi',restart,'primary'));return;}
 if(s.phase==='done'){
   const winner=el('div');
   if(s.score===d.challenge.length)window.ZouMaiMiniBadges?.win(num,winner);
   else winner.append(el('p','','Tu peux reprendre une correction, puis retenter. Une erreur te donne une piste pour progresser.'));
   const review=el('details');
   review.append(el('summary','','Revoir les corrections'),list('ol',d.challenge.map((q,i)=>(s.answers[i]?'✓ ':'À revoir : ')+q.why)));
   const row=el('div','row');row.append(button('Rejouer',restart,'primary'),button('Revenir à l’entraînement',()=>show(3)));
   const last=el('h3','','Résultat : '+s.score+' / '+d.challenge.length);last.tabIndex=-1;
   body.append(last,winner,review,row);
   updateCollection();if(active===4)last.focus({preventScroll:true});return;
 }
 const q=d.challenge[s.at],head=el('p','hero-note',q.q);head.tabIndex=-1;
 const controls=el('div'),goNext=button('Continuer →',advance,'primary');goNext.hidden=true;
 body.append(el('p','eyebrow','Question '+(s.at+1)+' / '+d.challenge.length),head,controls,goNext);
 answers(controls,q,a=>{if(s.locked)return false;if(!text(a).trim()){tell(out,'Écris une réponse pour la vérifier.',true);return false;}
   s.locked=true;const ok=accepted(a,q);s.answers.push(ok);if(ok){s.score++;counter.textContent=s.score+' / '+d.challenge.length;tell(out,'Bonne réponse : +1 point.');timer=setTimeout(advance,530);}
   else{tell(out,q.why,true);goNext.textContent=s.at===d.challenge.length-1?'Voir mon score →':'Continuer →';goNext.hidden=false;goNext.focus({preventScroll:true});}
   return true;
 });
 if(active===4)head.focus({preventScroll:true});
 }
 function advance(){const s=challenge;if(s.phase!=='run'||!s.locked)return;s.at++;s.locked=false;if(s.at===d.challenge.length){s.phase='done';window.zoumaiTrackResult?.('Mathématiques M'+num+' Mini-defi',s.score,d.challenge.length,{errors:d.challenge.length-s.score});}draw();}
 function restart(){challenge={phase:'run',at:0,score:0,answers:[],locked:false};draw();}
 draw();return grid(v,p);
}
function updateCollection(){window.ZouMaiMiniBadges?.collection($('#collection'));}
updateCollection();fromAnchor();
})();
