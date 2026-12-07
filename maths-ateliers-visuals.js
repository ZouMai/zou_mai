(() => {
'use strict';
const domains={
 11:['Déplacer la seconde droite','Écart entre les deux droites',18,100,2,52,'Ne change que l’écart : la direction reste la même.'],
 17:['Construire un rectangle','Nombre de colonnes',2,9,1,6,'Chaque case vaut 1 cm². Observe les lignes et les colonnes.'],
 18:['Placer un décimal','Nombre de dixièmes après 2',0,10,1,4,'Chaque petite graduation vaut un dixième.'],
 19:['Visualiser un pourcentage','Pourcentage',0,100,5,35,'Le carré contient 100 cases.'],
 22:['Ouvrir un angle','Ouverture en degrés',15,165,5,65,'La longueur des côtés ne change pas la mesure d’un angle.'],
 23:['Faire grandir un disque','Rayon en cm',1,5,1,3,'Le disque est l’intérieur avec le bord. Le cercle est le bord seul.'],
 25:['Avancer dans le temps','Minutes après 8 h 45',0,85,5,25,'Cherche quand on atteint l’heure suivante.'],
 27:['Découper une aire','Nombre de cases retirées dans le coin',1,4,1,2,'Aire du grand rectangle moins aire du coin retiré.'],
 32:['Déplacer un point et son image','Distance au miroir',1,6,1,3,'Les deux points restent à la même distance de l’axe.'],
 35:['Empiler des cubes','Nombre de couches',1,5,1,3,'Imagine chaque couche : 3 rangées de 4 cubes.']
};
const mk=(tag,cls,t)=>{const a=document.createElement(tag);if(cls)a.className=cls;if(t!==undefined)a.textContent=t;return a;};
const makeSvg=(ink,h)=>'<svg viewBox="0 0 480 246" role="img" aria-label="'+h+'"><rect width="480" height="246" rx="14" fill="#192c49"/>'+ink+'</svg>';
const word=(x,y,t,c='#e7f3ff',size=19)=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" fill="'+c+'" font-size="'+size+'" font-weight="680">'+t+'</text>';
const line=(x,y,a,b,c='#9daedd',dash='')=>'<path d="M'+x+' '+y+'L'+a+' '+b+'" stroke="'+c+'" stroke-width="3" '+(dash?'stroke-dasharray="'+dash+'"':'')+'/>';
const dot=(x,y,c='#68ffdf')=>'<circle cx="'+x+'" cy="'+y+'" r="7" fill="'+c+'"/>';
const units=(x,y,w,h,dx,dy,f)=>{
 let s='';for(let i=0;i<w;i++)for(let j=0;j<h;j++){const v=f(i,j);s+='<rect x="'+(x+i*dx)+'" y="'+(y+j*dy)+'" width="'+(dx-1)+'" height="'+(dy-1)+'" fill="'+(v?'#35746d':'#243555')+'" stroke="#8eb6bf"/>';}
 return s;
};
function visual(n,k){
 let h=domains[n][0],g='',summary='';
 if(n===11){g=line(62,95,400,48,'#68ffdf')+line(62,95+k,400,48+k,'#ffb3e0')+line(242,70,242,70+k,'#afd6e0','4 4')+word(230,216,'Même direction, écart modifiable.');summary='Les droites gardent la même direction.';}
 if(n===17){g=units(45,50,k,4,34,32,()=>true)+word(240,219,k+' × 4 cases');summary='Aire : '+(k*4)+' cm².';}
 if(n===18){g=line(45,135,435,135,'#edf5ff');for(let i=0;i<=10;i++)g+=line(45+i*39,122,45+i*39,148,'#8eb6bf');g+=word(45,177,'2')+word(435,177,'3')+dot(45+39*k,135)+word(45+39*k,92,(2+k/10).toLocaleString('fr-FR'),'#68ffdf',25);summary='Point placé sur '+(2+k/10).toLocaleString('fr-FR')+'.';}
 if(n===19){g=units(143,15,10,10,19,19,(i,j)=>j*10+i<k)+word(240,230,k+' cases sur 100');summary=k+' % = '+k+' / 100.';}
 if(n===22){const a=Math.PI*k/180,ox=230,oy=183,ex=ox+129*Math.cos(a),ey=oy-129*Math.sin(a),rx=ox+55*Math.cos(a),ry=oy-55*Math.sin(a);g=line(ox,oy,ox+146,oy,'#ffb3e0')+line(ox,oy,ex,ey,'#68ffdf')+'<path d="M285 183 A55 55 0 0 0 '+rx+' '+ry+'" fill="none" stroke="#f8df86" stroke-width="4"/>'+dot(ox,oy)+word(237,221,k+'°');summary='Ouverture : '+k+' degrés.';}
 if(n===23){const r=k*16;g='<circle cx="238" cy="112" r="'+r+'" fill="#284c59" stroke="#68ffdf" stroke-width="4"/>'+line(238,112,238+r,112,'#ffb3e0')+dot(238,112)+word(240,226,'Rayon '+k+' cm · diamètre '+(2*k)+' cm');summary='Rayon '+k+' cm, diamètre '+2*k+' cm.';}
 if(n===25){const m=45+k,hh=8+Math.floor(m/60),mm=m%60;g=line(60,125,424,125,'#aedce8')+dot(60,125)+dot(60+k*4,125)+word(60,177,'8 h 45')+word(250,84,'+'+k+' min','#ffb3e0',24)+word(250,213,hh+' h '+String(mm).padStart(2,'0'),'#68ffdf',27);summary='L’heure d’arrivée est '+hh+' h '+String(mm).padStart(2,'0')+'.';}
 if(n===27){g=units(82,34,8,4,36,36,(i,j)=>!(i>=8-k&&j<2))+word(230,219,'8 × 4 − '+k+' × 2');summary='Aire conservée : '+(32-k*2)+' cm².';}
 if(n===32){g=line(240,24,240,217,'#9cc8e7','6 5')+line(240-22*k,117,240+22*k,117,'#c6aed1','4 5')+dot(240-22*k,117)+dot(240+22*k,117,'#ffb3e0')+word(240-22*k,89,'A')+word(240+22*k,89,'A′')+word(240,230,'Axe de symétrie');summary='A et A′ sont à '+k+' unités de l’axe.';}
 if(n===35){for(let j=k-1;j>=0;j--){const y=152-j*24;g+='<path d="M84 '+y+'l230 0 80 -25 -230 0Z" fill="#347376aa" stroke="#82ddc9"/>';for(let i=1;i<4;i++)g+=line(84+i*57.5,y,164+i*57.5,y-25,'#79becc');for(let i=1;i<3;i++)g+=line(84+i*26.7,y-i*8.3,314+i*26.7,y-i*8.3,'#79becc');}
 g+=word(235,219,'4 × 3 × '+k+' cubes');summary='Le pavé contient '+12*k+' cubes unités.';}
 return [makeSvg(g,h+' : '+summary),summary];
}
window.ZouMaiMathsVisuals={render(n){
 const d=domains[n];if(!d)return null;
 const wrap=mk('div','living-figure'),label=mk('label','',d[1]+' : '),value=mk('output'),input=mk('input'),drawing=mk('div'),desc=mk('p','micro'),live=mk('p','note');
 input.id='visual-range';label.htmlFor=input.id;label.append(value);
 input.type='range';input.min=d[2];input.max=d[3];input.step=d[4];input.value=d[5];value.htmlFor=input.id;
 desc.textContent=d[6];live.setAttribute('role','status');
 const draw=()=>{const k=+input.value,[svg,result]=visual(n,k);value.textContent=k;drawing.innerHTML=svg;live.textContent=result;};
 input.oninput=draw;wrap.append(mk('p','eyebrow',d[0]),drawing,label,input,desc,live);draw();return wrap;
}};
})();
