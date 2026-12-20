/* Progressive enhancement: no JavaScript leaves a complete ordinary form. */
(() => {
  const form=document.querySelector('[data-journey]');
  if(!form)return;
  const steps=[...form.querySelectorAll('[data-journey-step]')];
  const next=form.querySelector('[data-journey-next]');
  const back=form.querySelector('[data-journey-back]');
  const submit=form.querySelector('button[type="submit"]');
  const progress=form.querySelector('.journey-progress');
  const meter=progress.querySelector('progress');
  const count=progress.querySelector('[data-journey-count]');
  const status=form.querySelector('.status-msg');
  let active=0;
  function show(index,focus=true){
    active=index;
    steps.forEach((s,i)=>s.hidden=i!==active);
    next.hidden=active===steps.length-1;
    submit.hidden=!next.hidden;
    back.hidden=active===0;
    progress.hidden=false;
    meter.value=active+1;
    count.textContent='Étape '+(active+1)+' sur '+steps.length;
    if(focus){const field=steps[active].querySelector('input,textarea,select');field?.focus({preventScroll:true});}
  }
  function valid(){
    const fields=[...steps[active].querySelectorAll('input,textarea,select')];
    for(const field of fields){
      if(!field.checkValidity()){field.reportValidity();return false;}
    }
    return true;
  }
  next.addEventListener('click',()=>{if(valid())show(active+1);});
  back.addEventListener('click',()=>show(active-1));
  form.addEventListener('submit',e=>{
    if(active<steps.length-1){e.preventDefault();e.stopImmediatePropagation();if(valid())show(active+1);return;}
    if(!valid()){e.preventDefault();e.stopImmediatePropagation();}
  },true);
  new MutationObserver(()=>{
    if(status.dataset.kind==='ok'){
      status.classList.add('journey-confirmed');
      steps.forEach(step=>step.hidden=true);
      next.hidden=back.hidden=submit.hidden=true;
      count.textContent='Demande transmise';
      meter.value=steps.length;
      status.tabIndex=-1;
      status.focus();
    }
  }).observe(status,{attributes:true,childList:true,subtree:true,attributeFilter:['data-kind']});
  show(0,false);
})();
