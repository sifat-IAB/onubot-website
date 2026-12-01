export function initDesignOne(root=document,chat) {
  const form=root.querySelector('#hero-preview-form');
  if(!form||!chat)return;
  for(const button of root.querySelectorAll('[data-preview-prompt]')){
    button.addEventListener('click',()=>{
      if(!chat.submit(button.dataset.previewPrompt))return;
      if(!button.closest('.hero-stage'))form.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
    });
  }
}
