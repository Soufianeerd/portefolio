/* Editorial scroll choreography: progressive, native, never blocks content. */
(() => {
  'use strict';
  const hero = document.querySelector('.cinematic-hero');
  if (!hero) return;
  const mq = matchMedia('(prefers-reduced-motion: reduce)');
  const motion = () => !mq.matches && document.documentElement.dataset.motion !== 'off';
  const header = document.querySelector('.site-header');
  let scheduled = false;
  function paint() {
    scheduled = false;
    const rect = hero.getBoundingClientRect();
    const progress = motion() ? Math.max(0, Math.min(1,-rect.top/rect.height)) : 0;
    hero.style.setProperty('--hero-progress',progress.toFixed(3));
    header?.classList.toggle('is-scrolled',rect.bottom < 100);
  }
  function scroll() { if (!scheduled) { scheduled=true; requestAnimationFrame(paint); } }
  addEventListener('scroll',scroll,{passive:true});
  addEventListener('resize',scroll,{passive:true});
  mq.addEventListener('change',scroll);
  new MutationObserver(scroll).observe(document.documentElement,{attributes:true,attributeFilter:['data-motion']});
  paint();
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries=>{
      entries.forEach(e=>{
        if(e.isIntersecting){
          if(motion())e.target.classList.add('in-view');
          observer.unobserve(e.target);
        }
      });
    },{threshold:.12});
    document.querySelectorAll('.motion-reveal').forEach(el=>observer.observe(el));
  }
})();
