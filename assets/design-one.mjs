export function initDesignOne(root=document) {
  const chatForm=root.querySelector('#chat-form'),chatInput=root.querySelector('#chat-input'),chatSubmit=chatForm?.querySelector('button');
  const demo=root.querySelector('#demo');
  if(!chatForm||!chatInput||!chatSubmit||!demo)return;
  const openPreview=value=>{
    const text=String(value??'').trim().slice(0,1000);
    if(!text||chatSubmit.disabled)return false;
    chatInput.value=text;
    chatForm.requestSubmit();
    demo.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
    chatInput.focus({preventScroll:true});
    return true;
  };
  for(const form of root.querySelectorAll('[data-preview-composer]')){
    const field=form.elements.namedItem('question'),status=form.querySelector('[data-composer-status]');
    form.querySelector('button').disabled=false;
    field.addEventListener('input',()=>{field.setCustomValidity('');status.hidden=true;});
    form.addEventListener('submit',event=>{
      event.preventDefault();
      if(!field.value.trim()){field.setCustomValidity('Please enter a question.');field.reportValidity();return;}
      if(openPreview(field.value)){form.reset();status.hidden=true;}
      else{status.hidden=false;status.textContent='The previous preview is still loading. Please try again in a moment.';}
    });
  }
  for(const button of root.querySelectorAll('[data-preview-prompt]'))button.addEventListener('click',()=>openPreview(button.dataset.previewPrompt));
  const dock=root.querySelector('[data-preview-dock]'),hero=root.querySelector('.hero-stage');
  if(dock&&hero&&'IntersectionObserver' in window){
    const visible=new Set();let heroPassed=false;
    const observer=new IntersectionObserver(entries=>{
      for(const entry of entries){
        if(entry.target===hero)heroPassed=!entry.isIntersecting&&entry.boundingClientRect.bottom<=0;
        else if(entry.isIntersecting)visible.add(entry.target);else visible.delete(entry.target);
      }
      dock.hidden=!heroPassed||visible.size>0;
    });
    for(const section of [hero,demo,...root.querySelectorAll('#download,#footer')])observer.observe(section);
  }
}
