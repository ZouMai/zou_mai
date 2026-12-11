(() => {
  'use strict';
  // Trois éléments indépendants : date, décor et préférence d’animation.
  const paris = new Intl.DateTimeFormat('sv-SE', { timeZone:'Europe/Paris', year:'numeric', month:'2-digit', day:'2-digit' });
  const start='2026-12-11', stop='2026-12-28', key='zoumai-neige-2026';
  const dateOK = () => { const day=paris.format(new Date()); return day>=start && day<stop; };
  if (!dateOK()) return;
  const anchor = document.querySelector('[data-zmw-anchor]');
  if (!anchor) return;
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const snowIcon='<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M12 2v20M3.3 7l17.4 10m0-10L3.3 17m5.9-14L12 6l2.8-3m-5.6 18 2.8-3 2.8 3M5.2 4.7l1 4-4.1 1.1m16.7 9.5-1-4 4.1-1.1m-3.1-9.5-1 4 4.1 1.1M5.2 19.3l1-4-4.1-1.1"/></svg>';
  const rail=document.createElement('div');
  rail.className='zmw-rail';
  rail.innerHTML='<span class="zmw-label">'+snowIcon+'<span>Un hiver au dojo</span></span><button class="zmw-toggle" type="button" aria-label="Neige animée">'+snowIcon+'<span>Neige</span></button>';
  anchor.after(rail);
  const control=rail.querySelector('button');
  const scene=document.createElement('div');
  scene.className='zmw-scene';
  scene.setAttribute('aria-hidden','true');
  scene.hidden=true;
  const lanes=[2,94,8,86,17,78,32,63,46,99,4,91,12,83,23,70,53,37,96,7,88,14,57,29];
  for (let i=0;i<lanes.length;i++){
    const flake=document.createElement('i');
    flake.className=i%6===3?'zmw-flake zmw-star':'zmw-flake';
    const width=i%6===3?8:2+i%4;
    const values={x:lanes[i]+'%',size:width+'px', speed:(10+(i*7)%11)+'s',
      delay:-(1+(i*29)%109/8)+'s',sway:((i%2===0?1:-1)*(8+i%6*4))+'px',
      ice:['#d6f2ff','#ffffff','#b0e8ff','#e5e3ff'][i%4],opa:(.32+(i*3%7)*.056).toFixed(2)};
    for(const [name,value] of Object.entries(values)) flake.style.setProperty('--'+name,value);
    scene.append(flake);
  }
  document.body.append(scene);
  let pref=null;
  try {const saved=localStorage.getItem(key); if(saved==='on'||saved==='off') pref=saved;} catch {}
  const enabled=()=>pref==='on'||(pref!=='off'&&!reduce.matches);
  function paint() {
    const on=enabled();
    control.setAttribute('aria-pressed',String(on));
    control.title=on?'Arrêter la neige':'Faire tomber la neige';
    scene.toggleAttribute('data-opt-in',pref==='on');
    scene.hidden=!on||document.hidden;
  }
  control.addEventListener('click',()=>{
    pref=enabled()?'off':'on';
    try {localStorage.setItem(key,pref);} catch {}
    paint();
  });
  reduce.addEventListener('change',paint);
  document.addEventListener('visibilitychange',()=>{
    if(!dateOK()){scene.remove();rail.remove();return;}
    paint();
  });
  window.addEventListener('storage',e=>{if(e.key===key){pref=e.newValue;paint();}});
  paint();
})();
