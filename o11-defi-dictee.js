(() => {
  const section=document.querySelector('#defi-dictee');
  const phrases=JSON.parse(document.querySelector('#phrases-dictees').textContent);
  const el=id=>section.querySelector('#'+id);
  const start=el('dictee-start'), form=el('dictee-form'), field=el('dictee-reponse');
  const player=el('dictee-audio'), listen=el('dictee-ecouter'), slow=el('dictee-lent');
  const count=el('dictee-compteur'), feedback=el('dictee-feedback'), correction=el('dictee-correction');
  const confirm=el('dictee-valider'), next=el('dictee-suite'), status=el('dictee-statut');
  const result=el('dictee-bilan'), resultScore=el('dictee-score'), review=el('dictee-revoir');
  const adult=el('dictee-adulte'), adultPhrase=el('dictee-texte-adulte');
  let i=0,score=0,locked=false,missed=[];
  const normalized=s=>s.toLocaleLowerCase('fr').normalize('NFC').replace(/[’‘ʼ]/g,"'").replace(/[.!?;:,…«»“”"]/g,' ').replace(/\s+/g,' ').trim();
  function show() {
    locked=false;
    const [phrase,,,audio]=phrases[i];
    player.pause();player.src=audio;
    adult.open=false;adultPhrase.textContent=phrase;
    field.value='';field.readOnly=false;
    form.hidden=false;result.hidden=true;
    count.textContent='Phrase '+(i+1)+' sur '+phrases.length;
    feedback.textContent='';status.textContent='';correction.replaceChildren();
    confirm.hidden=false;next.hidden=true;confirm.disabled=true;
    listen.focus({preventScroll:true});
  }
  async function play(rate) {
    status.textContent='';
    player.pause();player.currentTime=0;player.playbackRate=rate;
    try{await player.play();}
    catch{status.textContent='Le son n’a pas démarré. Réessaie ou demande à un adulte de te lire cette phrase.';}
  }
  listen.onclick=()=>play(1);slow.onclick=()=>play(.76);
  start.onclick=()=>{start.hidden=true;i=0;score=0;missed=[];show();};
  field.oninput=()=>{confirm.disabled=!field.value.trim();};
  form.onsubmit=e=>{
    e.preventDefault();
    if(locked||!field.value.trim())return;
    locked=true;field.readOnly=true;
    const [phrase,word,why]=phrases[i], correct=normalized(phrase)===normalized(field.value);
    adult.open=false;
    if(correct)score++;else missed.push([phrase,why]);
    feedback.textContent=correct?'Phrase juste !':'Compare ta phrase à la correction :';
    const offset=phrase.toLowerCase().indexOf(word);
    const strong=document.createElement('strong');strong.textContent=phrase.slice(offset,offset+word.length);
    correction.replaceChildren(document.createTextNode(phrase.slice(0,offset)),strong,document.createTextNode(phrase.slice(offset+word.length)+' '+why));
    confirm.hidden=true;next.hidden=false;
    next.textContent=i===phrases.length-1?'Voir mon bilan':'Phrase suivante';
    next.focus({preventScroll:true});
  };
  next.onclick=()=>{
    if(!locked)return;
    if(++i<phrases.length){show();return;}
    player.pause();form.hidden=true;result.hidden=false;adult.open=false;
    count.textContent='Défi terminé';
    resultScore.textContent=score+' / '+phrases.length+' phrases justes.';
    review.replaceChildren(...missed.map(([phrase,why])=>{const li=document.createElement('li');li.textContent=phrase+' '+why;return li;}));
    start.hidden=false;start.textContent='Refaire le défi';
    resultScore.focus({preventScroll:true});
  };
})();
