const hints=['আমার মাথা ব্যথা করছে…','ডাক্তার দেখাবো…','প্রেসক্রিপশনটা বুঝতে চাই…','কার্ডিওলজির ডাক্তার খুঁজছি…'];

export function initTypingHints(form=document.querySelector('#hero-preview-form')) {
  if(!form)return;
  const field=form.querySelector('#hero-question'),overlay=form.querySelector('[data-typing-hint]'),text=form.querySelector('[data-typing-text]');
  if(!field||!overlay||!text)return;
  const original=field.placeholder,motion=matchMedia('(prefers-reduced-motion: reduce)');
  // Segment by visible graphemes, keeping Bengali vowel marks and conjuncts together.
  const segmenter=typeof Intl.Segmenter==='function'?new Intl.Segmenter('bn',{granularity:'grapheme'}):null;
  const phrases=hints.map(hint=>segmenter?[...segmenter.segment(hint)].map(part=>part.segment):[hint]);
  let phrase=0,count=0,phase='typing',timer=0,inView=false;
  const delay=()=>phase==='holding'?2000:phase==='between'?450:phase==='deleting'?45:90;
  const paint=()=>{text.textContent=phrases[phrase].slice(0,count).join('');};
  function tick(){
    timer=0;
    if(!form.hasAttribute('data-hint-running'))return;
    const length=phrases[phrase].length;
    if(phase==='typing'){
      count=Math.min(count+1,length);
      if(count===length)phase='holding';
    }else if(phase==='holding'){
      phase='deleting';count=Math.max(0,count-1);
    }else if(phase==='deleting'){
      count=Math.max(0,count-1);
      if(count===0)phase='between';
    }else{
      phrase=(phrase+1)%phrases.length;count=1;phase=phrases[phrase].length===1?'holding':'typing';
    }
    paint();timer=setTimeout(tick,delay());
  }
  function update(){
    clearTimeout(timer);timer=0;
    const focused=document.activeElement===field;
    const chatting=form.classList.contains('chat-started');
    const running=inView&&!document.hidden&&!motion.matches&&!focused&&!chatting&&field.value.length===0;
    field.placeholder=chatting?'বাংলা or English…':motion.matches&&!focused?hints[0]:original;
    form.toggleAttribute('data-hint-running',running);overlay.hidden=!running;
    if(running){paint();timer=setTimeout(tick,delay());}
  }
  for(const event of ['focus','blur','input','compositionstart','compositionend'])field.addEventListener(event,update);
  form.addEventListener('reset',()=>queueMicrotask(update));
  form.addEventListener('hero-chat-statechange',update);
  document.addEventListener('visibilitychange',update);
  motion.addEventListener('change',update);
  if('IntersectionObserver' in window){
    const observer=new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;update();});observer.observe(field);
  }else inView=true;
  update();
}
