/* Décor local automatique. Aucun sélecteur, aucun diaporama interactif public. */
(() => {
  'use strict';
  const root=document.querySelector('[data-local-photo]');
  if(!root)return;
  const image=root.querySelector('#local-image'), outgoing=root.querySelector('#local-previous');
  const mq=matchMedia('(prefers-reduced-motion: reduce)');
  const motion=()=>!mq.matches&&document.documentElement.dataset.motion!=='off';
  const slug=v=>String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
  const ids={'amsterdam-nl':'amsterdam','paris-fr':'paris','new-york-us':'new-york','new-york-city-us':'new-york','manhattan-us':'new-york','brooklyn-us':'new-york','queens-us':'new-york','bronx-us':'new-york','staten-island-us':'new-york','evry-fr':'evry','courcouronnes-fr':'evry','evry-courcouronnes-fr':'evry','evry-courcouronnes-cedex-fr':'evry','evry-cedex-fr':'evry','metz-fr':'metz','nancy-fr':'nancy','strasbourg-fr':'strasbourg','luxembourg-lu':'luxembourg','luxembourg-city-lu':'luxembourg','luxembourg-ville-lu':'luxembourg'};
  let catalog={neutral:[{file:'desk'}]}, key='neutral', index=0, serial=0, timer=0, loaded=false, visible=true;
  const scenes=()=>catalog[key]||catalog.neutral;
  const asset=p=>'assets/photographs/'+p.file+'.webp';
  function schedule(){
    clearTimeout(timer);
    const playing=motion()&&!document.hidden&&visible;
    root.dataset.motion=playing?'on':'off';
    if(loaded&&scenes().length>1&&playing)timer=setTimeout(()=>showIndex(index+1),7500);
  }
  function preloadNext(){
    if(scenes().length>1&&motion()){const pre=new Image();pre.src=asset(scenes()[(index+1)%scenes().length]);}
  }
  function showIndex(i){
    clearTimeout(timer);
    const list=scenes(),target=(i%list.length+list.length)%list.length,p=list[target],src=asset(p),n=++serial;
    const pending=new Image();
    loaded=false;
    pending.onload=()=>{
      if(n!==serial)return;
      const previousSrc=image.getAttribute('src');
      outgoing.classList.remove('is-fading');
      if(root.dataset.state==='ready'&&previousSrc!==src&&motion()&&!document.hidden&&visible){
        outgoing.src=previousSrc;
        outgoing.style.scale=getComputedStyle(image).scale;
        void outgoing.offsetWidth;
        outgoing.classList.add('is-fading');
      }
      image.classList.remove('is-living');
      image.src=src;
      void image.offsetWidth;
      if(key!=='neutral')image.classList.add('is-living');
      index=target;loaded=true;
      root.dataset.city=key;root.dataset.scene=p.file;root.dataset.state='ready';
      schedule();preloadNext();
    };
    pending.onerror=()=>{
      if(n!==serial)return;
      // Preserve the last correctly loaded scene and try the next on a later tick.
      index=target;loaded=true;root.dataset.state='error';schedule();
    };
    pending.src=src;
  }
  document.addEventListener('visibilitychange',schedule);
  mq.addEventListener('change',schedule);
  new MutationObserver(schedule).observe(document.documentElement,{attributes:true,attributeFilter:['data-motion']});
  if('IntersectionObserver' in window){
    new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;schedule();},{threshold:.1}).observe(root);
  }
  Promise.all([
    fetch('data/city-photographs.json',{credentials:'same-origin'}).then(r=>{if(!r.ok)throw Error('catalog');return r.json();}),
    fetch('/api/contexte',{headers:{Accept:'application/json'},cache:'no-store',credentials:'same-origin'}).then(r=>r.ok?r.json():null).catch(()=>null)
  ]).then(([data,ctx])=>{
    Object.assign(catalog,data);
    key=ctx?ids[slug(ctx.cityId||(ctx.city&&ctx.country?ctx.city+'-'+ctx.country:''))]||'neutral':'neutral';
    // A cross-region timezone mismatch makes IP inference unreliable.
    const continent = (zone) => String(zone || '').split('/')[0];
    const deviceZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const ipRegion = continent(ctx?.timezone) || (key==='new-york'?'America':key==='neutral'?'':'Europe'), deviceRegion = continent(deviceZone);
    const zoneGroups=['Europe','America','Asia','Africa','Australia','Pacific','Indian'];
    if(zoneGroups.includes(ipRegion)&&zoneGroups.includes(deviceRegion)&&ipRegion!==deviceRegion)key='neutral';
    showIndex(0);
  }).catch(()=>{root.dataset.city='neutral';root.dataset.scene='desk';root.dataset.state='ready';});
})();
