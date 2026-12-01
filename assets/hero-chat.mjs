import { getDemoReply, getDemoExample } from '../demo.mjs';

function addDoctorExample(bubble, example) {
  const heading = document.createElement('h4');
  heading.className = 'demo-doctor-heading';
  heading.lang = 'bn';
  heading.textContent = example.heading;
  const introduction = document.createElement('p');
  introduction.lang = 'bn';
  introduction.textContent = example.introduction;
  const cards = document.createElement('ul');
  cards.className = 'demo-doctor-cards';
  cards.setAttribute('aria-label', 'Example cardiology doctors');
  for (const doctor of example.doctors) {
    const card = document.createElement('li');
    card.className = 'demo-doctor-card';
    const identity = document.createElement('div');
    identity.className = 'demo-doctor-identity';
    const avatar = document.createElement('span');
    avatar.className = `demo-doctor-avatar doctor-avatar-${doctor.avatar}`;
    avatar.setAttribute('aria-hidden', 'true');
    const details = document.createElement('div');
    const name = document.createElement('h5');
    name.lang = 'en';
    name.textContent = doctor.name;
    const verified = document.createElement('span');
    verified.className = 'demo-doctor-verified';
    verified.setAttribute('role', 'img');
    verified.setAttribute('aria-label', 'Verified doctor in this example');
    const icon = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    icon.setAttribute('class', 'icon');
    icon.setAttribute('aria-hidden', 'true');
    const mark = document.createElementNS('http://www.w3.org/2000/svg', 'use');
    mark.setAttribute('href', '#i-check');
    icon.append(mark);
    verified.append(icon);
    name.append(' ', verified);
    const qualifications = document.createElement('p');
    qualifications.className = 'demo-doctor-qualifications';
    qualifications.lang = 'en';
    qualifications.textContent = doctor.qualifications;
    details.append(name, qualifications);
    identity.append(avatar, details);
    const booking = document.createElement('div');
    booking.className = 'demo-doctor-booking';
    const fee = document.createElement('div');
    fee.className = 'demo-doctor-fee';
    const label = document.createElement('span');
    label.textContent = 'Consultation Fee';
    label.lang = 'en';
    const amount = document.createElement('strong');
    amount.textContent = doctor.fee.replace(/[০-৯]/g, digit => '০১২৩৪৫৬৭৮৯'.indexOf(digit));
    fee.append(label, amount);
    const link = document.createElement('a');
    link.className = 'demo-appointment-link';
    link.href = '#download';
    link.lang = 'en';
    link.textContent = 'Make Appointment';
    link.setAttribute('aria-label', `Continue in the Onubot app to make an appointment with ${doctor.name}`);
    booking.append(fee, link);
    card.append(identity, booking);
    cards.append(card);
  }
  const note = document.createElement('p');
  note.className = 'demo-example-note';
  note.lang = 'bn';
  note.textContent = example.compact ? 'নমুনা প্রোফাইল। বর্তমান প্রাপ্যতা ও ফি অ্যাপে দেখুন।' : 'এটি একটি নমুনা তালিকা। বর্তমান প্রাপ্যতা ও ফি অ্যাপে যাচাই করুন। অ্যাপে চালিয়ে যেতে Make Appointment চাপুন।';
  bubble.append(heading, introduction, cards, note);
}


export function initHeroChat(root=document) {
  const form=root.querySelector('#hero-preview-form'),field=root.querySelector('#hero-question'),messages=root.querySelector('#chat-messages');
  const template=root.querySelector('#hero-app-card'),hero=root.querySelector('.hero-stage');
  if(!form||!field||!messages||!template||!hero)return null;
  const sendButton=form.querySelector('button[type="submit"]'),sendLabel=sendButton.querySelector('span');
  const toolbar=form.querySelector('[data-chat-toolbar]'),status=form.querySelector('[data-composer-status]');
  let pending=false,replyTimer=0;
  const stateChanged=()=>form.dispatchEvent(new Event('hero-chat-statechange'));
  const scrollLog=()=>{messages.scrollTop=messages.scrollHeight;};
  function addMessage(text,role,example=null) {
    const row=document.createElement('div');row.className=`message ${role}-message`;
    const avatar=document.createElement('span');avatar.className='message-avatar';avatar.setAttribute('aria-hidden','true');
    if(role==='user')avatar.textContent='You';
    else{const logo=document.createElement('img');logo.src='assets/onubot-mark.png';logo.width=18;logo.height=24;logo.alt='';avatar.append(logo);}
    const bubble=document.createElement('div');bubble.className='message-bubble';
    if(example?.doctors){row.classList.add('message-with-doctors');addDoctorExample(bubble,example);}
    else{const paragraph=document.createElement('p');paragraph.className='message-text';paragraph.textContent=text;if(/[\u0980-\u09ff]/.test(text))paragraph.lang='bn';bubble.append(paragraph);}
    if(role==='assistant')bubble.append(template.content.firstElementChild.cloneNode(true));
    row.append(avatar,bubble);messages.append(row);
    while(messages.children.length>30){messages.firstElementChild.remove();messages.firstElementChild?.remove();}
    if(role==='assistant'){
      const top=row.getBoundingClientRect().top-messages.getBoundingClientRect().top+messages.scrollTop-9;
      messages.scrollTo({top:Math.max(0,top),behavior:'instant'});
    }else scrollLog();
    return row;
  }
  function setPending(value) {
    pending=value;sendButton.disabled=value;sendLabel.textContent=value?'Loading…':'Ask Onu';
    if(value)form.setAttribute('aria-busy','true');else form.removeAttribute('aria-busy');
  }
  function submit(value) {
    const text=String(value??'').trim().slice(0,1000);
    if(!text||pending)return false;
    const reply=getDemoReply(text),example=getDemoExample(text);
    if(!reply)return false;
    form.classList.add('chat-started');hero.classList.add('hero-has-conversation');
    toolbar.hidden=false;messages.hidden=false;status.hidden=true;
    addMessage(text,'user');field.value='';field.setCustomValidity('');stateChanged();setPending(true);
    const typing=document.createElement('div');typing.className='message assistant-message typing-message';typing.setAttribute('aria-hidden','true');
    const dots=document.createElement('div');dots.className='message-bubble';
    for(let index=0;index<3;index++)dots.append(document.createElement('i'));
    typing.append(dots);messages.append(typing);scrollLog();
    field.focus({preventScroll:true});
    replyTimer=setTimeout(()=>{replyTimer=0;typing.remove();addMessage(reply,'assistant',example);setPending(false);},650);
    return true;
  }
  function reset() {
    clearTimeout(replyTimer);replyTimer=0;setPending(false);
    messages.replaceChildren();messages.hidden=true;toolbar.hidden=true;
    form.classList.remove('chat-started');hero.classList.remove('hero-has-conversation');
    form.reset();field.setCustomValidity('');status.hidden=true;stateChanged();field.focus({preventScroll:true});
  }
  form.addEventListener('submit',event=>{
    event.preventDefault();
    if(!field.value.trim()){field.setCustomValidity('Please enter a question.');field.reportValidity();return;}
    submit(field.value);
  });
  field.addEventListener('input',()=>{field.setCustomValidity('');status.hidden=true;});
  form.querySelector('[data-chat-reset]').addEventListener('click',reset);
  sendButton.disabled=false;
  return {submit,reset};
}
