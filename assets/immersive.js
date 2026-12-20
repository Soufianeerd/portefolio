/* Native, low-cost photo parallax and interactive service depth. No scroll hijacking. */
(() => {
  'use strict';
  const hero = document.querySelector('.cinematic-hero');
  const stage = document.querySelector('.scene-stage');
  if (!hero || !stage) return;
  const mq = matchMedia('(prefers-reduced-motion: reduce)');
  const motion = () => !mq.matches && document.documentElement.dataset.motion !== 'off';
  let tick = false;
  function onScroll() {
    if (tick) return;
    tick = true;
    requestAnimationFrame(() => {
      tick = false;
      const rect = hero.getBoundingClientRect();
      if (motion() && innerWidth > 760 && rect.bottom > 0 && rect.top < innerHeight)
        hero.style.setProperty('--hero-progress', String(Math.max(0, Math.min(1,-rect.top/rect.height))));
      else hero.style.setProperty('--hero-progress','0');
    });
  }
  addEventListener('scroll', onScroll, {passive:true});
  addEventListener('resize', onScroll, {passive:true});
  onScroll();
  function pointerDepth(el, cb, reset) {
    el.addEventListener('pointermove', e => {
      if (!motion() || e.pointerType !== 'mouse') return;
      const r=el.getBoundingClientRect();
      cb((e.clientX-r.left)/r.width-.5, (e.clientY-r.top)/r.height-.5);
    }, {passive:true});
    el.addEventListener('pointerleave', reset, {passive:true});
  }
  pointerDepth(hero,(x,y) => {
    hero.style.setProperty('--hero-x', (x*12).toFixed(1)+'px');
    hero.style.setProperty('--hero-y', (y*8).toFixed(1)+'px');
  },()=>{hero.style.setProperty('--hero-x','0px');hero.style.setProperty('--hero-y','0px');});
  pointerDepth(stage,(x,y) => {
    stage.style.setProperty('--rotate-x',(-y*10).toFixed(1)+'deg');
    stage.style.setProperty('--rotate-y',(x*12).toFixed(1)+'deg');
  },()=>{stage.style.setProperty('--rotate-x','0deg');stage.style.setProperty('--rotate-y','0deg');});
  const cards = Array.from(stage.querySelectorAll('.scene-card'));
  const details = Array.from(document.querySelectorAll('.service-detail'));
  const status = document.querySelector('#scene-status');
  let active=0, guard=false;
  stage.classList.add('is-ready');
  function activate(i, expand=false) {
    active=(i+cards.length)%cards.length;
    cards.forEach((card,j) => {
      let delta=(j-active+cards.length)%cards.length;
      if (delta>cards.length/2) delta-=cards.length;
      card.dataset.pos=delta;
      card.tabIndex = Math.abs(delta)<=1?0:-1;
      card.setAttribute('aria-pressed', String(delta===0));
      card.setAttribute('aria-hidden', String(Math.abs(delta)>1));
    });
    status.textContent=cards[active].getAttribute('aria-label');
    details.forEach((d,j)=>d.classList.toggle('is-selected',j===active));
    if (expand) {
      guard=true;
      details.forEach((d,j)=>{ d.open=j===active; });
      guard=false;
    }
  }
  cards.forEach((card,i)=>card.addEventListener('click',()=>activate(i,true)));
  document.querySelectorAll('[data-scene-step]').forEach(btn=>btn.addEventListener('click',()=>activate(active+Number(btn.dataset.sceneStep),true)));
  details.forEach((d,i)=>d.addEventListener('toggle',()=>{if(d.open&&!guard)activate(i,false);}));
  stage.addEventListener('keydown',e=>{
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
      e.preventDefault();activate(active+(e.key==='ArrowRight'?1:-1),true);cards[active].focus();
    }
  });
  let touchStart=null;
  stage.addEventListener('touchstart', e=>{const t=e.changedTouches[0];touchStart={x:t.clientX,y:t.clientY};},{passive:true});
  stage.addEventListener('touchend', e=>{
    if(!touchStart)return;
    const t=e.changedTouches[0], dx=t.clientX-touchStart.x, dy=t.clientY-touchStart.y;touchStart=null;
    if(Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy)*1.6)activate(active+(dx<0?1:-1),true);
  },{passive:true});
  activate(0);
  if ('IntersectionObserver' in window) {
    const entrance=new IntersectionObserver(entries=>{
      if(entries.some(e=>e.isIntersecting)){if(motion()){stage.classList.add('scene-entered');setTimeout(()=>stage.classList.remove('scene-entered'),950);}entrance.disconnect();}
    },{threshold:.35});
    entrance.observe(stage);
    const observer = new IntersectionObserver(entries=>{
      entries.forEach(e=>{if(e.isIntersecting){if(motion())e.target.classList.add('in-view');observer.unobserve(e.target);}});
    },{threshold:.15});
    document.querySelectorAll('.motion-reveal').forEach(el=>observer.observe(el));
  }
})();
