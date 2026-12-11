(() => {
  'use strict';
  const date = new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Paris',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
  if(date<'2026-12-11'||date>='2026-12-28') return;
  const onHome=document.body.classList.contains('home-page');
  const onResources=document.body.classList.contains('resources-page');
  if(onHome){
    document.documentElement.classList.add('zmw-noel');
    const art=document.querySelector('.home-page .hero .art');
    const cta=document.querySelector('.home-page .hero-link img');
    if(art){art.setAttribute('aria-label','Zoum en tenue d’hiver sur son graffiti');}
    if(cta){
      const decorated=new Image();
      decorated.src='assets/noel-bouton-c-est-parti.webp';
      decorated.decode().then(()=>{cta.src=decorated.src;}).catch(()=>{});
    }
  }
  if(onResources){
    const original=document.querySelector('.animated-resource-header .resource-animated-banner');
    if(!original) return;
    const decorated=new Image();
    decorated.src='assets/noel-enseigne-ressources.webp';
    decorated.decode().then(()=>{
      const sign=document.createElement('div');
      sign.className='zmw-holiday-sign';
      decorated.className=original.className;
      decorated.alt="Zoum et Maï habillés pour Noël sur l’enseigne Ressources";
      decorated.width=887;decorated.height=295;
      sign.append(decorated);
      const points=[[12,19],[91,35],[52,12],[82,81]];
      points.forEach(([x,y],i)=>{
        const star=document.createElement('i');
        star.setAttribute('aria-hidden','true');
        star.style.setProperty('--sx',x+'%');
        star.style.setProperty('--sy',y+'%');
        star.style.setProperty('--sd',(-.81*i)+'s');
        sign.append(star);
      });
      original.replaceWith(sign);
    }).catch(()=>{});
  }
})();
