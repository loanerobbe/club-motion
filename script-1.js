const one = (selector) => document.querySelector(selector);
const all = (selector) => document.querySelectorAll(selector);
const menu=one('.menu');
const auditBox=one('#auditBox'),auditFrame=one('#auditFrame');
let auditOrigin;
document.addEventListener('click',e=>{
 const a=e.target.closest('a[data-audit]');
 if(!a||window.self!==window.top||e.defaultPrevented||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||!auditBox.showModal)return;
 e.preventDefault();
 auditOrigin=a.classList.contains('onlyMobile')?menu:a;
 auditBox.showModal();
 if(!auditFrame.hasAttribute('src'))auditFrame.src=a.href+'?embedded=true';
});
auditBox.querySelector('button').onclick=()=>auditBox.close();
auditBox.addEventListener('close',()=>auditOrigin?.focus({preventScroll:true}));
auditBox.addEventListener('click',e=>{
 if(e.target!==auditBox)return;
 const r=auditBox.getBoundingClientRect();
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)auditBox.close();
});
function toggleMenu(open){
 menu.setAttribute('aria-expanded',String(open));
 one('nav').classList.toggle('open',open);
 menu.textContent=open?'×':'☰';
}
one('nav .onlyMobile').addEventListener('click',()=>toggleMenu(false));
menu.onclick=()=>toggleMenu(menu.getAttribute('aria-expanded')!=='true');
document.addEventListener('keydown',e=>{if(e.key==='Escape' && one('nav.open')){toggleMenu(false);menu.focus()}});
function updatePrices(months){
 const annual=months===12;
 const prices=annual?[99,399,799]:[129,499,949];
 all('[data-months]').forEach(btn=>btn.setAttribute('aria-pressed',String(+btn.dataset.months===months)));
 all('.price').forEach((el,i)=>el.firstChild.textContent=prices[i]+' € ');
 if(one('.period'))one('.period').textContent='Tarifs mensuels avec engagement de '+(annual?'douze':'trois')+' mois.';
 if(one('.compare'))one('.compare').href=standalone?'#offres-'+months:'offres.html?mois='+months;
 all('.total').forEach((el,i)=>el.textContent=(prices[i]*months).toLocaleString('fr-FR')+' €');
 all('.credit').forEach((el,i)=>el.textContent=(annual?[0,4,12]:[0,1,3])[i]);
}
one('#showLegal').onclick=e=>{e.preventDefault();one('#mentions').showModal()};
const standalone=!!one('template');
function init(hash=location.hash){
 toggleMenu(false);
 const period=standalone?hash.split('-')[1]:new URLSearchParams(location.search).get('mois');
 updatePrices(period==='3'?3:12);
 all('[data-months]').forEach(btn=>btn.onclick=()=>updatePrices(+btn.dataset.months));
 const search=one('input[type=search]');
 const normalize=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();
 if(search)search.oninput=()=>{
 let count=0;
 all('details').forEach(el=>{el.hidden=!normalize(el.textContent).includes(normalize(search.value));if(!el.hidden) count++});
 one('#none').hidden=!!count;
 };
 const ask=one('#askForm');
 if(ask){
  const thanks=one('#askThanks');
  const send=one('#askSend');
  send.addEventListener('click',()=>{
   ask.hidden=true;
   thanks.hidden=false;
   one('#askEmail').value='';
   one('#askQuestion').value='';
   thanks.focus({preventScroll:true});
   thanks.scrollIntoView({block:'center'});
  });
  one('#askEmail').onkeydown=e=>{
   if(e.key==='Enter'&&!e.isComposing){e.preventDefault();send.click()}
  };
  thanks.querySelector('button').onclick=()=>{
   thanks.hidden=true;ask.hidden=false;one('#askEmail').focus();
  };
 }
 if(one('#cmDialog')){
 const dialog=one('#cmDialog'),program=one('#cmProgram'),request=one('#cmRequest'),done=one('#cmDone'),mode=one('#cmMode');
 let name,fee;
 function stage(panel,title){
  for(const item of [program,request,done])item.hidden=item!==panel;
  one('#cmHeading').textContent=title;
  if(!dialog.open)dialog.showModal();
  dialog.scrollTop=0;one('.cmClose').focus({preventScroll:true});
 }
 function reserve(){
  one('#cmSelected').textContent=name;
  mode.onchange=()=>one('#cmCost').textContent=(mode.selectedIndex?'Sur devis':fee+' par club')+' · 1 à 3 participants';
  mode.onchange();stage(request,'Demande de réservation');
 }
 all('[data-course]').forEach(button=>button.onclick=()=>{
  const id=Number(button.dataset.course);
  [name,fee]=[['Communication digitale', '429\xa0€'], ['Création de contenus', '469\xa0€'], ['Sponsoring & partenariats', '469\xa0€'], ['Club Motion 360°', '1\u202f249\xa0€'], ['Stratégie de communication', '249\xa0€'], ['Réseaux sociaux', '249\xa0€'], ['Création graphique', '249\xa0€'], ['Photo et vidéo sportive', '299\xa0€'], ['Recherche de partenaires', '299\xa0€'], ['Fidélisation des partenaires', '249\xa0€']][id];
  mode.selectedIndex=0;
  if(id>=4)return reserve();
  program.querySelectorAll('article').forEach(el=>el.hidden=el.id!=='class'+id);
  stage(program,'Programme du pack');
 });
 one('#cmNext').onclick=reserve;
 one('#cmSend').onclick=()=>{
  const club=one('#cmClub'),email=one('#cmEmail');
  club.value=club.value.trim();
  if(!club.reportValidity()||!email.reportValidity())return;
  one('#cmResult').textContent='Merci, votre demande pour « '+name+' » a bien été prise en compte. '+(mode.selectedIndex?'Le devis reste à confirmer.':'Les dates restent à confirmer.');
  club.value=email.value='';stage(done,'Nos formations');
 };
 one('.cmClose').onclick=one('#cmFinish').onclick=()=>dialog.close();
 dialog.onclick=e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}};
 }
 loadClub();
}
function route(hash=location.hash){
 const id=hash.slice(1).split('-')[0];
 const page=document.getElementById('page-'+id)||one('#page-index');
 one('main').replaceChildren(page.content.cloneNode(true));
 document.title=page.dataset.title+' | Club Motion';
 all('nav a').forEach(a=>{a.removeAttribute('aria-current');if(a.hash==='#'+(id==='formations'?'offres':id))a.setAttribute('aria-current','page')});
 window.scrollTo(0,0);init(hash);
}
if(standalone){
 window.addEventListener('hashchange',()=>route());
 document.addEventListener('click',e=>{
  const a=e.target.closest('a[href^="#"]');
  if(!a||e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button!==0)return;
  if(!document.getElementById('page-'+a.hash.slice(1).split('-')[0]))return;
  if(window===window.top || location.protocol!=='file:')return;
  e.preventDefault();
  route(a.hash);
 });
 route()
}else init();
document.addEventListener("click", e=>{
 if(!e.target.closest(".jump"))return;
 const target=document.getElementById("prestations");
 target.focus({preventScroll:true});
 target.scrollIntoView({block:"start",behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth"});
});function startStudio(){
 const root=document.querySelector('.lab');
 if(!root)return;
 const q=id=>root.querySelector('#'+id), create=(tag,txt)=>{const e=document.createElement(tag);if(txt!=null)e.textContent=txt;return e};
 const msg=t=>q('activity').textContent=t;
 const action=(title,fn,secondary=false)=>{const e=create('button',title);e.type='button';e.onclick=fn;if(secondary)e.className='outline';return e};
 const modules=['Studio de création','Validation','Médiathèque','Partenariats','Réservations'];
 const icons=['M4 20l5-1L21 7l-4-4L5 15z M14 6l4 4','M4 12l5 5L20 6','M3 4h18v16H3z M3 17l6-6 4 4 3-3 5 5 M15 8h1','M3 20v-3q0-4 6-4t6 4v3 M12 7a3 3 0 1 1-6 0 3 3 0 1 1 6 0 M16 4q6 3 0 6 M17 13q5 1 4 7','M3 5h18v16H3z M7 3v5 M17 3v5 M3 11h18 M8 16h2 M14 16h2'];
 const panes=[...root.querySelectorAll('.pane')];
 function show(i,note='Espace du club'){
  panes.forEach((p,j)=>{p.hidden=i!==j;tabs[j].setAttribute('aria-pressed',String(i===j))});
  q('moduleName').textContent=modules[i];msg(note);if(i===1)render();
 }
 const tabs=modules.map((name,i)=>{
  const e=action(name,()=>show(i));
  e.insertAdjacentHTML('afterbegin','<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[i]+'"/></svg>');
  root.querySelector('.modules').append(e);return e;
 });
 const canvas=root.querySelector('canvas'),ctx=canvas.getContext('2d'),defaultPhoto=new Image();
 defaultPhoto.src=root.dataset.photo;
 const urls=[];
let badge=null;
function draw(){
 if(!defaultPhoto.naturalWidth)return;
 const scale=defaultPhoto.naturalWidth/864;
 ctx.drawImage(defaultPhoto,0,0,864,1536);
 function clean(x,y,w,h){
  ctx.save();
  for(let i=8;i>=0;i--){
   ctx.globalAlpha=1/(i+1);
   ctx.drawImage(defaultPhoto,7*scale,1260*scale,42*scale,120*scale,x-i,y-i,w+2*i,h+2*i);
  }
  ctx.restore();
 }
 function textLine(s,x,y,width,size){
  ctx.save();ctx.translate(x,y);ctx.fillStyle='white';ctx.textAlign='center';ctx.font=size+'px StorySlab,serif';
  ctx.scale(width/ctx.measureText(s).width,1);ctx.fillText(s,0,0);
  ctx.strokeStyle='#082248';ctx.lineWidth=2;ctx.strokeText(s,0,0);ctx.restore();
 }
 const a=q('score1').value,b=q('score2').value,k=q('kind').selectedIndex;
 if(k){clean(120,98,630,121);textLine(k===5?'FIN DU MATCH':(k+1)+'e SET',432,201,k===5?728:563,k===5?78:99)}
 if(+a<=+b){
  clean(132,1098,603,97);
  textLine(+a===+b?'Égalité':'Perdu',432,1169,380,78);
 }
 if(a!=='25'||b!=='17'){
  clean(248,1250,355,90);
  textLine(a||'0',322,1326,a.length>1?130:65,71);
  textLine('–',430,1319,35,69);
  textLine(b||'0',540,1326,b.length>1?125:65,71);
 }
 if(badge){
  clean(608,1197,189,207);
  const f=Math.min(177/badge.naturalWidth,190/badge.naturalHeight);
  const w=f*badge.naturalWidth,h=f*badge.naturalHeight;
  ctx.drawImage(badge,701-w/2,1299-h/2,w,h)
 }
}
defaultPhoto.onload=draw;
q('editor').oninput=draw;
const scores=[[25,17],[25,23],[24,26],[25,17],[15,13],[3,1]];
q('kind').onchange=()=>{
 const k=q('kind').selectedIndex;
 ['score1','score2'].forEach((id,i)=>{q(id).max=k===5?3:99;q(id).value=scores[k][i]});draw()
};
q('badge').onchange=async()=>{
 const file=q('badge').files[0];if(!file)return;
 const img=new Image();img.src=URL.createObjectURL(file);urls.push(img.src);
 try{await img.decode();if(file===q('badge').files[0]){badge=img;q('fileName').textContent=file.name;draw();msg('Logo remplacé')}}catch{msg('Image illisible')}
};
q('resetBadge').onclick=()=>{badge=null;q('fileName').textContent='La Courneuve';q('badge').value='';draw();msg('Logo d’origine')};
q('editor').onsubmit=async e=>{
 e.preventDefault();await defaultPhoto.decode();await document.fonts.ready;draw();
 const a=create('a');a.download='Villemomble_story_'+q('kind').value.replaceAll(' ','_')+'.png';a.href=canvas.toDataURL();a.click();msg('Story exportée · 9∶16')
};
const decks=[],limit=510*60000;
let current=0,pos=0;
const model=()=>decks[current],page=()=>model().pages[pos];
function addDeck(name,imgs){
 decks.push({name,deadline:Date.now()+limit,last:0,pages:imgs.map(src=>({src,seen:false,state:'',note:'',draft:''}))});
 q('models').add(new Option(name));
}
const visuals=[...root.querySelectorAll('.originals img')].map(e=>e.src);
addDeck('Annonce de match',[visuals[0]]);
addDeck('Résultats du week-end',visuals.slice(1,4));
addDeck('Présentation de joueur',[visuals[4]]);
function remaining(){
 const open=decks.filter(d=>d.pages.some(p=>!p.state)).length;
 tabs[1].lastChild.textContent='Validation'+(open?' ('+open+')':'')
}
function timer(){
 const now=Date.now();
 for(const d of decks)if(now>=d.deadline)for(const p of d.pages)if(!p.state)p.state='Validé automatiquement';
 const mins=Math.max(0,Math.ceil((model().deadline-now)/60000));
 const time=create('span',Math.floor(mins/60)+' h '+String(mins%60).padStart(2,'0')+' min');
 const line=q('timeLeft');
 if(page().state==='Correction demandée')line.textContent='Correction demandée · Validation automatique suspendue pour cette page.';
 else if(page().state)line.textContent=page().state+' · '+model().name;
 else line.replaceChildren('Il vous reste ',time,' pour examiner ce visuel avant validation automatique.');
 q('decision').textContent=(page().state||'À examiner')+(page().note?' · '+page().note:'');
 remaining()
}
const clock=setInterval(timer,1000);
function render(dir=0){
 const d=model(),p=page();
 if(!q('review').hidden)p.seen=true;
 d.last=pos;q('models').selectedIndex=current;
 q('slide').src=p.src;q('slide').alt=d.name+' · page '+(pos+1);
 if(dir&&!matchMedia('(prefers-reduced-motion: reduce)').matches)q('slide').animate([{transform:'translateX('+dir*55+'%)',opacity:.25},{transform:'translateX(0)',opacity:1}],{duration:210});
 q('counter').textContent=(pos+1)+'/'+d.pages.length;
 q('dots').replaceChildren(...d.pages.map((item,i)=>{const dot=create('i');if(i===pos)dot.className='current';return dot}));
 q('prev').disabled=!pos;q('next').disabled=pos===d.pages.length-1;
 q('afterRead').hidden=!d.pages.every(x=>x.seen);
 q('continue').textContent=current===decks.length-1?'Voir le récapitulatif':'Passer au modèle suivant →';
 q('feedback').hidden=true;q('summary').hidden=true;
 q('commentText').setCustomValidity('');q('commentText').value=p.draft||p.note;
 q('accept').textContent=p.state.startsWith('Validé')?'Validé ✓':'Valider ✓';
 q('comment').textContent=p.note?'Modifier le commentaire':'Commenter';
 timer()
}
function move(step){
 if(pos+step<0||pos+step>=model().pages.length)return;
 pos+=step;render(step)
}
function choose(i,p=decks[i].last){current=i;pos=p;render()}
q('models').onchange=()=>choose(q('models').selectedIndex);
q('prev').onclick=()=>move(-1);q('next').onclick=()=>move(1);
q('again').onclick=()=>{if(pos)move(-1);else if(current)choose(current-1);else q('slideWindow').focus()};
q('continue').onclick=()=>{
 if(current+1<decks.length){choose(current+1,0);return}
 const box=q('summary');box.hidden=false;box.replaceChildren(create('strong','Suivi des supports'));
 decks.forEach((d,i)=>d.pages.forEach((p,j)=>{
 const row=create('p',d.name+' · '+(j+1)+'/'+d.pages.length+' — '+(p.state||'En attente')+' ');
 row.append(action('Revoir',()=>choose(i,j),true));box.append(row)
 }));
 box.scrollIntoView({block:'nearest'})
};
const windowEl=q('slideWindow');
let start=null;
windowEl.onpointerdown=e=>{start=e.clientX;windowEl.setPointerCapture(e.pointerId)};
windowEl.onpointerup=e=>{if(start!==null&&Math.abs(e.clientX-start)>32)move(e.clientX<start?1:-1);start=null};
windowEl.onpointercancel=()=>start=null;
q('review').onkeydown=e=>{if(e.target.matches('input,textarea,select'))return;if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();move(e.key==='ArrowRight'?1:-1)}};
q('comment').onclick=()=>{q('feedback').hidden=false;q('commentText').focus()};
q('commentText').oninput=()=>{page().draft=q('commentText').value;q('commentText').setCustomValidity('')};
q('feedback').onsubmit=e=>{
 e.preventDefault();const n=q('commentText').value.trim();if(!n){q('commentText').setCustomValidity('Ajoutez un commentaire.');q('commentText').reportValidity();return}
 Object.assign(page(),{state:'Correction demandée',draft:'',note:n});render()
};
q('cancelComment').onclick=()=>{page().draft='';render()};
q('accept').onclick=()=>{Object.assign(page(),{state:'Validé',note:'',draft:''});render()};
q('newModel').onsubmit=async e=>{
 e.preventDefault();const form=e.currentTarget,files=[...q('pages').files].sort((a,b)=>a.name.localeCompare(b.name,'fr',{numeric:true}));
 const list=[];
 for(const file of files){const pic=new Image();pic.src=URL.createObjectURL(file);urls.push(pic.src);try{await pic.decode();list.push(pic.src)}catch{msg('Fichier illisible');return}}
 addDeck(q('modelName').value,list);choose(decks.length-1);form.reset();form.parentElement.open=false;
};
remaining();
 q('deposit').onsubmit=async e=>{
  e.preventDefault();const form=e.currentTarget,fields=new FormData(form),files=[...q('files').files],name=fields.get('name').trim();
  if(!files.length||!name)return;
  const album=create('div'),thumbs=create('div');album.className='album';thumbs.className='thumbs';
  album.append(create('strong',name+(fields.get('team')?' · '+fields.get('team'):'')),thumbs);
  for(const file of files){
   if(!/^(image|video)\//.test(file.type))continue;
   const url=URL.createObjectURL(file);urls.push(url);
   if(file.type.startsWith('video/')){const v=create('video');v.src=url;v.controls=true;v.preload='metadata';v.title=file.name;thumbs.append(v)}
   else{
    const img=new Image();img.src=url;img.alt=file.name;
    try{await img.decode()}catch{continue}
    const btn=action('',()=>{badge=img;q('fileName').textContent=img.alt;q('badge').value='';draw();show(0,'Logo adverse importé')});btn.title='Utiliser comme logo adverse';btn.append(img);thumbs.append(btn);
   }
  }
  if(!thumbs.children.length){msg('Format non pris en charge');return}
  q('albums').prepend(album);msg('Nouveau dépôt · '+name+' · '+thumbs.children.length+' fichier(s)');
  album.append(create('p','Notification simulée · '+name+' · Cliquez sur une image pour l’utiliser comme logo adverse.'));
  form.reset();
 };
 const companies=[['Atelier Brique','Bâtiment','Villemomble',1],['Élan Cycles','Sport','Montreuil',3],['Les Terrasses du Parc','Restauration','Rosny',0],['Horizon Optique','Santé','Villemomble',2],['Tempo Sport','Sport','Gagny',0],['Le Four à Graines','Boulangerie','Montreuil',0]];
 const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
 function directory(){
  q('firms').replaceChildren();
  companies.forEach(c=>{
   if(!norm(c.slice(0,3).join(' ')).includes(norm(q('query').value.trim()))||q('filter').selectedIndex&&q('filter').selectedIndex!==c[3]+1)return;
   const line=create('div'),desc=create('div');line.className='firm';desc.append(create('strong',c[0]),create('p',c[1]+' · '+c[2]));line.append(desc);
   if(!c[3])line.append(action('Ajouter au suivi',()=>{c[3]=1;q('filter').selectedIndex=0;directory();msg(c[0]+' ajouté au suivi')}));
   else{
    const select=create('select');select.setAttribute('aria-label','Statut de '+c[0]);[...q('filter').options].slice(2).forEach(o=>select.add(new Option(o.text)));select.selectedIndex=c[3]-1;
    select.onchange=()=>{c[3]=select.selectedIndex+1;directory();msg('Statut mis à jour')};
    const box=create('div');box.append(select);
    const d=create('div');d.className='details pair';
    for(const [key,text,type] of [[4,'Prochaine relance','date'],[5,'Dernier échange','text']]){
     const label=create('label',text),inp=create('input');inp.type=type;inp.value=c[key]||'';inp.oninput=()=>{c[key]=inp.value;msg('Suivi mis à jour')};label.append(inp);d.append(label);
    }
    line.append(box,action('Suivi',()=>{d.hidden=!d.hidden},true),d);d.hidden=!c[6];line.querySelector('button').onclick=()=>{d.hidden=!d.hidden;c[6]=!d.hidden};
   }
   q('firms').append(line);
  });
  if(!q('firms').children.length)q('firms').append(create('p','Aucune entreprise pour ce filtre.'));
 }
 q('query').oninput=q('filter').onchange=directory;directory();
 let credits=4;
 const balance=()=>q('balance').textContent='Accompagnement annuel · '+credits+' / 4 crédits disponibles';
 balance();
 const now=new Date();now.setMinutes(now.getMinutes()-now.getTimezoneOffset());now.setDate(now.getDate()+1);q('day').min=now.toISOString().slice(0,10);
 const slots=new Set();
 q('booking').onsubmit=e=>{
  e.preventDefault();const form=e.currentTarget,cost=q('service').selectedIndex===2?2:1,slot=q('day').value+' '+q('hour').value;
  if(credits<cost){msg('Crédits insuffisants');return}
  if(slots.has(slot)){msg('Créneau déjà réservé');return}
  slots.add(slot);credits-=cost;balance();
  const line=create('div');line.className='session';
  const desc=create('div');desc.append(create('strong',q('eventName').value+' · '+q('day').value.split('-').reverse().join('/')+' à '+q('hour').value),create('p',q('service').value+' · '+q('venue').value));
  line.append(desc,action('Annuler',()=>{line.remove();slots.delete(slot);credits+=cost;balance();msg('Crédits restitués')},true));q('sessions').prepend(line);msg('Réservation simulée');form.reset();
 };
 show(0);
 Promise.all([document.fonts.load('70px StorySlab'),defaultPhoto.decode()]).then(draw).catch(()=>msg('Image indisponible'));return ()=>{clearInterval(clock);urls.forEach(url=>URL.revokeObjectURL(url))};}
function loadClub(){
 if(loadClub.clean)loadClub.clean();
 const lab=document.getElementById('appDemo');
 if(!lab)return;
 const fresh=lab.outerHTML;
 let local;
 if(standalone){
   const code='<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Club Motion • Démo</title><style>'+document.querySelector('style').textContent+'</style><body>'+fresh+'<script>'+startStudio.toString()+';startStudio();<\/script></body></html>';
   local=URL.createObjectURL(new Blob([code],{type:'text/html;charset=utf-8'}));
   const device=one('#device'), os=one('#os'), link=one('#downloadApp');
   const choices=[['Windows','Mac (macOS)','Linux','ChromeOS'],['iOS','Android'],['iPadOS','Android','Windows']];
   const ua=navigator.userAgent;
   const ipad=/iPad/.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1);
   const android=/Android/.test(ua);
   device.selectedIndex=ipad||(android&&!/Mobile/.test(ua))?2:android||/iPhone|iPod/.test(ua)?1:0;
   const preferred=ipad?'iPadOS':android?'Android':/Macintosh/.test(ua)?'Mac (macOS)':/CrOS/.test(ua)?'ChromeOS':/Linux/.test(ua)?'Linux':/Windows/.test(ua)?'Windows':'iOS';
   function selectSystem(){
    const mobile=['Android','iPadOS','iOS'].includes(os.value);
    link.download='ClubMotion_Demo_'+device.value+'_'+os.value.split(' ')[0]+'.html';
    one('#osHelp').textContent='La démo HTML fonctionne sans installation. '+(mobile?'Si votre appareil bloque le fichier, utilisez la démo interactive sur cette page.':'Ouvrez le fichier téléchargé dans votre navigateur.');
   }
   function selectDevice(){
    const list=choices[device.selectedIndex];
    os.replaceChildren(...list.map(name=>new Option(name,name)));
    if(list.includes(preferred))os.value=preferred;
    selectSystem();
   }
   link.href=local;device.onchange=selectDevice;os.onchange=selectSystem;selectDevice();
   const picker=one('#platform'), opener=one('#chooseDevice');
   const dismiss=()=>{if(picker.open)picker.close()};
   opener.onclick=()=>picker.showModal();
   picker.querySelectorAll('button').forEach(button=>button.onclick=dismiss);
   picker.addEventListener('click',e=>{
    if(e.target!==picker)return;
    const rect=picker.getBoundingClientRect();
    if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)dismiss();
   });
   picker.addEventListener('close',()=>{if(opener.isConnected&&!picker.open)opener.focus({preventScroll:true})});
 }
 const clean=startStudio();
 loadClub.clean=()=>{clean();if(local)URL.revokeObjectURL(local)};
}
