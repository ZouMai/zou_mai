/* ZouMaï Quest | Vestiaire : rendu seulement. Le compte décide des objets acquis. */
(() => {
  'use strict';
  const base = new URL('.', document.currentScript.src);
  const items = Object.freeze({
    frame: [
      ['default','Sans cadre','Toujours disponible'],
      ['cyan','Cadre cyan','3 compétences bronze ou plus'],
      ['violet','Cadre violet','10 compétences argent ou plus'],
      ['gold','Cadre doré','5 compétences or']
    ],
    background: [
      ['default','Fond d’origine','Toujours disponible'],
      ['atelier','Atelier électrique','5 activités différentes terminées'],
      ['nuit','Nuit néon','3 jours différents avec une activité terminée']
    ],
    accent: [
      ['default','Sans déco','Toujours disponible'],
      ['etincelles','Étoile néon','1 compétence argent ou plus'],
      ['couronne','Petite couronne','3 compétences or']
    ]
  });
  const labels = {frame:'Cadres d’avatar',background:'Fonds',accent:'Décorations'};
  const renders = new WeakMap();
  function make(tag, label, cls) {
    const node = document.createElement(tag);
    if (label) node.textContent = label;
    if (cls) node.className = cls;
    return node;
  }
  function apply(look = {}) {
    const safe = slot => items[slot].some(([id]) => id === look[slot]) ? look[slot] : 'default';
    for (const [target,key] of [
      ['#pupilHero','background'], ['#pupilHero','accent'], ['#profileAvatar','frame'],
      ['#dashAvatar','frame'], ['#dashAvatar','accent']
    ]) {
      const node = document.querySelector(target);
      if (node) node.setAttribute('data-quest-'+key,safe(key));
    }
  }
  function render(root, {earned,equipped = {},save,storageLabel,avatar} = {}) {
    if (!root) return;
    const generation = Symbol();
    renders.set(root,generation);
    const look = {};
    for (const slot of Object.keys(items)) {
      look[slot] = items[slot].some(([id])=>id===equipped?.[slot]) ? equipped[slot] : 'default';
    }
    const available = id => id === 'default' || Boolean(earned?.has(id));
    const status = make('p',storageLabel || 'Ton apparence est enregistrée sur ton compte.','quest-wardrobe-status');
    status.setAttribute('role','status');
    status.setAttribute('aria-atomic','true');
    const ribbon = make('div',null,'quest-wardrobe-preview');
    ribbon.setAttribute('aria-label','Aperçu de mon avatar');
    const image = make('img');
    image.width = image.height = 144;
    function setAvatar(value) {
      const id = value === 'mai' ? 'mai' : 'zoum';
      image.src = new URL('assets/avatar-'+id+'.webp',base).href;
      image.alt = id === 'mai' ? 'Maï' : 'Zoum';
    }
    setAvatar(avatar || document.querySelector('#pupilHero')?.dataset.avatar);
    const previewLabel = make('span','Aperçu','quest-wardrobe-preview-label');
    ribbon.append(image,previewLabel);
    const controls = make('div',null,'quest-wardrobe-controls');
    const buttons = [];
    let pending = false;
    function reflect() {
      ribbon.dataset.questBackground = look.background;
      ribbon.dataset.questAccent = look.accent;
      image.dataset.questFrame = look.frame;
      apply(look);
      for (const {button,slot,id,state} of buttons) {
        const unlocked = available(id);
        const selected = id === look[slot];
        button.setAttribute('aria-pressed',String(selected));
        button.disabled = !unlocked || typeof save !== 'function' || pending;
        state.textContent = selected ? 'Porté' : unlocked ? 'Disponible' : 'À débloquer';
      }
    }
    for (const slot of Object.keys(items)) {
      const group = make('fieldset',null,'quest-wardrobe-group');
      group.append(make('legend',labels[slot]));
      for (const [id,label,criterion] of items[slot]) {
        const button = make('button',null,'quest-wardrobe-choice');
        button.type = 'button';
        const sample = make('span',null,'quest-wardrobe-sample');
        sample.setAttribute('data-quest-'+slot,id);
        sample.setAttribute('aria-hidden','true');
        const name = make('span',label);
        const requirement = make('small',criterion);
        const state = make('small',null,'quest-wardrobe-state');
        button.append(sample,name,state,requirement);
        button.addEventListener('click',async () => {
          if (pending || look[slot] === id || !available(id)) return;
          pending = true;
          reflect();
          status.textContent = 'Enregistrement…';
          try {
            const saved = await save(slot,id);
            if (renders.get(root) !== generation || !root.isConnected) return;
            if (saved !== true) throw new Error('Choix non enregistré');
            look[slot] = id;
            status.textContent = label+' : choix enregistré.';
          } catch {
            if (renders.get(root) !== generation || !root.isConnected) return;
            status.textContent = 'Impossible d’enregistrer ce choix. Ton apparence précédente est conservée.';
          } finally {
            pending = false;
            if (renders.get(root) === generation && root.isConnected) {
              reflect();
              button.focus({preventScroll:true});
            }
          }
        });
        buttons.push({button,slot,id,state});
        group.append(button);
      }
      controls.append(group);
    }
    root.classList.add('quest-wardrobe');
    root.replaceChildren(ribbon,controls,status);
    reflect();
    return {setAvatar};
  }
  window.ZoumaiWardrobe = {render,apply};
})();
