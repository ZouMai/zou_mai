(() => {
  const box=document.querySelector('#entrainement');
  const data=JSON.parse(document.querySelector('#questions').textContent);
  const title=document.querySelector('h1').textContent;
  const code=document.body.dataset.lesson;
  const number=box.querySelector('h2'), progress=box.querySelector('progress'), prompt=box.querySelector('.question'), options=box.querySelector('.choices'), feedback=box.querySelector('.feedback'), next=box.querySelector('.action'), review=box.querySelector('.review');
  let i=0,score=0,locked=false,done=false,errors=[];
  const setFocus=el=>el.focus({preventScroll:true});
  const shuffle=arr=>{const out=arr.slice();for(let j=out.length-1;j>0;j--){const k=Math.floor(Math.random()*(j+1));[out[j],out[k]]=[out[k],out[j]];}return out;};
  function show() {
    locked=false;
    const [q,a,wrong,why]=data[i];
    number.textContent='Entraînement · '+(i+1)+'/'+data.length;
    progress.value=i;prompt.textContent=q;feedback.textContent='';options.replaceChildren();
    next.hidden=true;review.hidden=true;
    const buttons=shuffle([a,...wrong]).map(label=>{
      const b=document.createElement('button');b.type='button';b.textContent=label;
      b.onclick=()=>{
        if(locked)return;locked=true;
        const correct=label===a;
        if(correct)score++;else errors.push([q,a,why]);
        for(const item of buttons){
          item.disabled=true;
          if(item.textContent===a)item.classList.add('correct');
          else if(item===b)item.classList.add('incorrect');
        }
        progress.value=i+1;
        feedback.textContent=(correct?'Bien vu ! ':'À retenir : « '+a+' ». ')+why;
        next.textContent=i===data.length-1?'Voir mon bilan':'Phrase suivante';
        next.hidden=false;setFocus(next);
      };
      return b;
    });
    options.append(...buttons);
  }
  function finish() {
    done=true;number.textContent='Bilan';prompt.textContent=score+' / '+data.length+' au premier essai';
    feedback.textContent=errors.length?'Relis les explications avant de réessayer.':'Tu peux maintenant réutiliser la règle à l’écrit.';
    options.replaceChildren();review.hidden=errors.length===0;review.open=errors.length>0;
    review.querySelector('ul').replaceChildren(...errors.map(([q,a,why])=>{const li=document.createElement('li');li.textContent=q+' → '+a+'. '+why;return li;}));
    next.textContent='Recommencer';
    setFocus(number);
    if(typeof window.zoumaiTrackResult==='function')window.zoumaiTrackResult(code+' · '+title,score,data.length,{errors:data.length-score});
  }
  next.onclick=()=>{
    if(done){i=0;score=0;errors=[];done=false;show();setFocus(prompt);}
    else if(locked){if(++i===data.length)finish();else{show();setFocus(prompt);}}
  };
  show();
})();
