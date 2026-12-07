(() => {
'use strict';
const key='zoumai-maths-badges-v1';
const art=[
 ['zoum-victory.gif','zoum-happy.png','Zoum'],
 ['mai-victory.gif','mai-happy.png','Maï'],
 ['Zoum%20et%20Ma%C3%AF%20_%20le%20vol%20de%20couronne%20anim%C3%A9.gif','mai-happy.png','Zoum et Maï']
];
const assets=new URL('assets/',document.currentScript.src);
const labels=[
 'Roi du contour','Les zéros bien rangés','Le reste en poche','Parallèles incognito','Valeur à l’unité','La virgule voyage','Calcul bien posé','Empreinte des multiples',
 'Le million bien lu','Le carreau d’or','Virgule sur la ligne','Le centième malin','Le partage juste','Tri sans accroc','L’angle exact','Compas complice','Cap sur le milliard','L’horloge futée','Trois côtés bien vus','L’aire maîtrisée','Quatre côtés bien vus','Le dessin retrouvé','Le nombre à pièces','La construction nette','Le miroir coquin','Plan bien lu','Solide comme Zoum','La boîte aux cubes'
];
const lines=[
 'Zoum a fait tout le tour… et cherche encore un cinquième côté !',
 'Maï voulait ajouter un zéro pour faire joli. Tu as gardé le bon résultat.',
 'Zoum a essayé de mettre le reste dans sa poche. Pas besoin : tu l’as bien trouvé !',
 'Ces droites ne se croisent pas. Maï avait pourtant préparé un bonjour !',
 'Maï voulait tout compter d’un coup. Tu as d’abord trouvé la valeur d’un seul.',
 'Zoum a essayé de suivre la virgule à la loupe. Toi, tu sais ce qui change.',
 'Maï gardait une retenue de trop pour plus tard. Tu as tout remis à sa place.',
 'Zoum cherchait un intrus. Maï en a profité pour lui piquer sa couronne !',
 'Maï a essayé de dire « million » la bouche pleine. Toi, tu l’as bien lu.',
 'Zoum voulait décorer chaque carreau. Toi, tu les as comptés sans en oublier.',
 'Maï a marqué la graduation avec une patte. Tu avais déjà trouvé le bon point.',
 'Zoum voulait garder le dernier pour cent. Tu n’en as perdu aucun.',
 'Maï a même compté le dernier dixième. Le partage est juste !',
 'Zoum avait rangé les nombres par longueur. Toi, tu les as vraiment comparés.',
 'Maï a tourné le dessin pour te piéger. Ça n’a pas changé l’angle !',
 'Zoum voulait déplacer la pointe du compas. Tu as bien gardé le centre.',
 'Maï a mis des espaces entre les groupes, puis s’est assise sur le dernier.',
 'Zoum a couru après la grande aiguille. Toi, tu as pris le temps de calculer.',
 'Maï a cherché le quatrième côté. Chut… tu sais déjà qu’il n’y en a que trois !',
 'Zoum voulait compter les bouts de carreau séparément. Tu les as assemblés.',
 'Maï a mélangé les quadrilatères. Tu les as reconnus à leurs propriétés.',
 'Zoum avait caché un trait derrière son oreille. Tu as su le retrouver.',
 'Maï voulait échanger les dixièmes contre des friandises. Tu as préféré recomposer le nombre.',
 'Zoum a pris sa règle à l’envers. Heureusement, ta construction est juste.',
 'Maï a fait une grimace dans le miroir. Son reflet l’a imitée !',
 'Zoum a déplié la carte. Maï y avait caché la couronne !',
 'Maï a essayé de faire rouler le cube. Tu lui expliques pourquoi ?',
 'Zoum a rangé les cubes, une couche après l’autre. Tu les as tous comptés !'
];
const title=n=>labels[n-8]||'Sans-faute';
const read=()=>{try{const a=JSON.parse(localStorage.getItem(key));return Array.isArray(a)?a.filter(n=>Number.isInteger(n)&&n>=8&&n<=35):[];}catch{return [];}};
const el=(tag,c,txt)=>{const a=document.createElement(tag);if(c)a.className=c;if(txt)a.textContent=txt;return a;};
function win(n,target){
 const previous=read(),had=previous.includes(n);
 let saved=had;
 if(!had)try{localStorage.setItem(key,JSON.stringify([...previous,n].sort((a,b)=>a-b)));saved=true;}catch{}
 const gag=lines[n-8]||'Bravo, un sans-faute !';
 const style=gag.includes('Maï')&&gag.includes('Zoum')?2:gag.includes('Maï')?1:0,[gif,still,name]=art[style];
 const card=el('div','zm-math-badge');card.dataset.hue=String(style);
 const border=el('div','zm-medal-art'),img=el('img');img.alt=name+' fête ton 5 sur 5';
 const noMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
 if(noMotion&&style===2)img.alt='Maï fête ton 5 sur 5';
 img.src=new URL(noMotion?still:gif,assets).href;
 img.addEventListener('error',()=>{if(!img.src.endsWith(still))img.src=new URL(still,assets).href;else img.hidden=true;});
 const star=el('span','zm-medal-glint','✦');star.setAttribute('aria-hidden','true');border.append(img,star);
 const copy=el('div','zm-medal-copy');copy.append(el('div','zm-medal-eyebrow',had?'Badge déjà dans ta collection':'Badge M'+n+' débloqué'),el('strong','',title(n)),el('p','',gag));
 if(saved)copy.append(el('p','zm-medal-saved','Badge gardé dans ce navigateur.'));
 card.append(border,copy);target.replaceChildren(card);
}
function collection(target){
 target.replaceChildren();
 const bag=read();
 const detail=el('details','zm-collection');detail.append(el('summary','','Mes badges de maths sur cet appareil ('+bag.length+')'));
 if(!bag.length)detail.append(el('p','','Ton premier badge se débloque avec un 5/5.'));
 else{const list=el('ol');for(const n of bag){const item=el('li'),a=el('a','backsite','M'+n+' · '+title(n));a.href=n===8?'m8-perimetres.html#defi':'atelier-maths-cm2.html?m='+n+'#defi';item.append(a);list.append(item);}detail.append(list);}
 target.append(detail);
}
window.ZouMaiMiniBadges={win,collection};
})();
