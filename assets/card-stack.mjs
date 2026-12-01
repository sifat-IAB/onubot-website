export function initCardStack(root=document.querySelector('[data-card-stack]')) {
  if(!root)return;
  const cards=[...root.querySelectorAll(':scope > [data-stack-card]')];
  if(cards.length<2)return;
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const header=document.querySelector('.site-header');
  let states=[],active=false,inView=false,keyboardReading=false,pointerFocus=false,measureFrame=0,renderFrame=0;
  function render(){
    renderFrame=0;
    if(!active||document.hidden)return;
    const tops=cards.map(card=>card.getBoundingClientRect().top);
    for(let index=0;index<states.length;index++){
      const state=states[index],next=tops[index+1];
      const distance=state.height*.8;
      const progress=next===undefined?0:Math.max(0,Math.min(1,(distance-(next-state.top))/distance));
      state.progress=progress;
      state.card.style.setProperty('--stack-progress',progress.toFixed(3));
    }
  }
  function scheduleRender(){if(active&&inView&&!renderFrame)renderFrame=requestAnimationFrame(render);}
  function measure(){
    measureFrame=0;
    root.removeAttribute('data-stack-active');
    active=!motion.matches&&!keyboardReading&&CSS.supports('position','sticky');
    const headerBottom=header?.getBoundingClientRect().bottom||0;
    states=cards.map((card,index)=>{
      const height=card.getBoundingClientRect().height;
      // Tall panels finish their natural reading scroll before they pin at the bottom.
      // Reserve space for the floating composer so low controls remain reachable.
      return {card,height,top:Math.min(headerBottom+20+index*16,innerHeight-height-100),progress:0};
    });
    for(const state of states){
      state.card.style.setProperty('--stack-top',`${state.top.toFixed(1)}px`);
      state.card.style.setProperty('--stack-progress','0');
    }
    root.toggleAttribute('data-stack-active',active);
    if(active)render();
  }
  function scheduleMeasure(){if(!measureFrame)measureFrame=requestAnimationFrame(measure);}
  window.addEventListener('scroll',scheduleRender,{passive:true});
  window.addEventListener('resize',scheduleMeasure,{passive:true});
  motion.addEventListener('change',scheduleMeasure);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)scheduleMeasure();});
  if('ResizeObserver' in window){const observer=new ResizeObserver(scheduleMeasure);for(const card of cards)observer.observe(card);}
  else root.addEventListener('load',scheduleMeasure,true);
  if('IntersectionObserver' in window){
    const observer=new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;if(inView)scheduleRender();});observer.observe(root);
  }else inView=true;
  // A previously covered card must never leave its focused control hidden behind another card.
  root.addEventListener('pointerdown',()=>{pointerFocus=true;},{passive:true,capture:true});
  window.addEventListener('pointerup',()=>{pointerFocus=false;},{passive:true,capture:true});
  window.addEventListener('pointercancel',()=>{pointerFocus=false;},{passive:true,capture:true});
  root.addEventListener('focusin',event=>{
    const state=states.find(state=>state.card.contains(event.target));
    if(!active||pointerFocus||!state||state.progress<=.01)return;
    keyboardReading=true;measure();
    event.target.scrollIntoView({block:'center',behavior:'instant'});
  });
  root.addEventListener('focusout',()=>queueMicrotask(()=>{
    if(keyboardReading&&!root.contains(document.activeElement)){keyboardReading=false;scheduleMeasure();}
  }));
  measure();
}
