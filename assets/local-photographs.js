/* Photographies locales vérifiées, auto-détection approximative et diaporama accessible. */
(() => {
  'use strict';
  const root=document.querySelector('[data-local-photo]');
  if(!root)return;
  const image=root.querySelector('#local-image'), outgoing=root.querySelector('#local-previous'),
    label=root.querySelector('#photo-location'), credit=root.querySelector('#photo-credit'),
    select=root.querySelector('#city-choice'), status=root.querySelector('#city-status'),
    playback=root.querySelector('.city-playback'), count=root.querySelector('#city-count'),
    pause=root.querySelector('#city-pause'), previous=root.querySelector('#city-prev'), next=root.querySelector('#city-next');
  const commons='https://commons.wikimedia.org/wiki/File:';
  const mq=matchMedia('(prefers-reduced-motion: reduce)');
  const motion=()=>!mq.matches&&document.documentElement.dataset.motion!=='off';
  const slug=v=>String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
  const ids={'amsterdam-nl':'amsterdam','paris-fr':'paris','new-york-us':'new-york','new-york-city-us':'new-york','manhattan-us':'new-york','brooklyn-us':'new-york','queens-us':'new-york','bronx-us':'new-york','staten-island-us':'new-york','evry-fr':'evry','courcouronnes-fr':'evry','evry-courcouronnes-fr':'evry','metz-fr':'metz','nancy-fr':'nancy','strasbourg-fr':'strasbourg','luxembourg-lu':'luxembourg','luxembourg-city-lu':'luxembourg','luxembourg-ville-lu':'luxembourg'};
  let catalog={neutral:[{file:'desk',place:'Un espace de travail numérique',alt:'Mains sur un ordinateur portable dans un espace de travail lumineux',source:'Work_space_(Unsplash).jpg',author:'NordWood Themes',license:'CC0'}]};
  let key='neutral', index=0, serial=0, timer=0, paused=false, loaded=false, visible=true;
  let automatic='neutral',autoStatus='Photographie d’illustration';
  const scenes=()=>catalog[key]||catalog.neutral;
  const asset=p=>'assets/photographs/'+p.file+'.webp';
  function refreshControls(){
    const total=scenes().length;
    playback.hidden=total<2;
    count.textContent=(index+1)+' / '+total;
    pause.disabled=!motion();
    pause.setAttribute('aria-pressed',String(paused||!motion()));
    pause.setAttribute('aria-label',paused?'Reprendre le diaporama':'Mettre en pause le diaporama');
    pause.textContent=paused||!motion()?'▶':'Ⅱ';
  }
  function schedule(){
    clearTimeout(timer);
    refreshControls();
    if(loaded&&scenes().length>1&&motion()&&!paused&&!document.hidden&&visible)
      timer=setTimeout(()=>showIndex(index+1,false),7500);
  }
  function preloadNext(){
    if(scenes().length>1&&motion()&&!paused){const pre=new Image();pre.src=asset(scenes()[(index+1)%scenes().length]);}
  }
  function showIndex(i,manual){
    clearTimeout(timer);
    let list=scenes(), target=(i%list.length+list.length)%list.length;
    const p=list[target], src=asset(p), n=++serial;
    loaded=false;
    const pending=new Image();
    pending.onload=()=>{
      if(n!==serial)return;
      const previousSrc=image.getAttribute('src');
      outgoing.classList.remove('is-fading');
      if(previousSrc!==src&&motion()){
        outgoing.src=previousSrc;
        // Restart the fade even when a visitor skips photos rapidly.
        void outgoing.offsetWidth;
        outgoing.classList.add('is-fading');
      }
      image.src=src;image.alt=p.alt;label.textContent=p.place;
      credit.href=commons+encodeURIComponent(p.source);credit.textContent=p.author+' · '+p.license+' ↗';
      index=target;loaded=true;
      refreshControls();schedule();preloadNext();
    };
    pending.onerror=()=>{
      if(n!==serial)return;
      loaded=true;
      status.textContent='Photographie indisponible · choisissez une autre vue';
      refreshControls();
      // Keep the last successfully displayed photo; never label a mismatched scene.
    };
    pending.src=src;
  }
  function showCity(k,message){
    key=Object.hasOwn(catalog,k)?k:'neutral';
    index=0;status.textContent=message;
    refreshControls();showIndex(0,false);
  }
  select.addEventListener('change',()=>{
    if(select.value==='auto')showCity(automatic,autoStatus);
    else showCity(select.value,select.value==='neutral'?'Photographie d’illustration':'Ville sélectionnée manuellement');
  });
  previous.addEventListener('click',()=>showIndex(index-1,true));
  next.addEventListener('click',()=>showIndex(index+1,true));
  pause.addEventListener('click',()=>{paused=!paused;schedule();});
  document.addEventListener('visibilitychange',schedule);
  mq.addEventListener('change',schedule);
  new MutationObserver(schedule).observe(document.documentElement,{attributes:true,attributeFilter:['data-motion']});
  if('IntersectionObserver' in window){
    new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;schedule();},{threshold:.1}).observe(root);
  }
  // No third-party image request or precise location: local catalog and Netlify city context only.
  Promise.all([
    fetch('data/city-photographs.json',{credentials:'same-origin'}).then(r=>{if(!r.ok)throw Error('catalog');return r.json();}),
    fetch('/api/contexte',{headers:{Accept:'application/json'},cache:'no-store',credentials:'same-origin'}).then(r=>r.ok?r.json():null).catch(()=>null)
  ]).then(([data,ctx])=>{
    Object.assign(catalog,data);
    automatic=ctx?ids[slug(ctx.cityId||(ctx.city&&ctx.country?ctx.city+'-'+ctx.country:''))]||'neutral':'neutral';
    autoStatus=automatic!=='neutral'?'Ville approximative détectée':ctx?'Pas de photographie vérifiée pour cette ville · choisissez une ville':'Choisissez une ville pour personnaliser la photographie';
    const manual=new URLSearchParams(location.search).get('ville');
    if(manual&&Object.hasOwn(catalog,manual))select.value=manual;
    if(select.value==='auto')showCity(automatic,autoStatus);
    else showCity(select.value,select.value==='neutral'?'Photographie d’illustration':'Ville sélectionnée manuellement');
  }).catch(()=>{status.textContent='Catalogue photo indisponible · illustration';});
})();
