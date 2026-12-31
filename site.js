function mobileView() {
  return matchMedia('(max-width:720px), (max-width:1024px) and (max-height:540px)').matches ||
    navigator.userAgentData?.mobile ||
    /Android|iPhone|iPod|iPad|Mobile/i.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
}
function selectPhoneFilms() {
  // Choose once. Rotating a playing video must not restart it or fetch a second file.
  if (!mobileView()) return;
  for (const video of document.querySelectorAll('video')) {
    for (const attr of ['src', 'data-file']) {
      const file = video.getAttribute(attr);
      if (file && /\/(B2-Floor-Web|gym-tour)\.mp4$/.test(file)) {
        video.setAttribute(attr, file.replace(/\.mp4$/, '-phone.mp4'));
      }
    }
  }
}
selectPhoneFilms();
const $=s=>document.querySelector(s);
const portal='https://b2fitnesscamarillo.gymmasteronline.com/portal/';
const pages={
  calendar:['Class schedule','Choose a class in GymMaster for availability and booking. First visit? Ask B2 about your free class.','classcalendar?logo=0'],
  join:['Gym only · $54.99/month','This is B2’s live GymMaster signup. Continue only if you’re ready to join.','membership/728066475c78737d94e2352521500ca7'],
  premium:['B2 Premium · $199.99/month','In the GymMaster list below, choose B2 Premium Membership under Classes.','signup'],
  annual:['Gym only, annual · $44.99/month','In the GymMaster list below, choose the Annual Contract membership. It has a $25 signup fee.','signup'],
  paidyear:['Gym only, paid up front · $519/year','In the GymMaster list below, choose PIF Full Access Annual Contract Membership.','signup'],
  cycleplan:['Cycle + gym · $149.99/month','In the GymMaster list below, choose B2 Cycle Classes with full gym access.','signup'],
  studioplan:['Studio + gym · $149.99/month','In the GymMaster list below, choose B2 Studio Unlimited Classes with full gym access.','signup'],
  passes:['Passes and class bundles','Choose a gym pass, class bundle or single class from the GymMaster list below.','signup'],
  contact:['Contact B2','Include your preferred day and time. B2 will confirm your visit.','enquiry?logo=0']
};
const contacts={
  visit:['Plan a visit','Tell us when you’d like to tour the gym, try a free class or work out.'],
  class:['Try a free class','Tell us which class you’d like to try and when you’re available.'],
  cycle:['Try B2 Cycle','Ask about your first free ride and tell us which days work best.'],
  strength:['Try a strength class','Tell us whether you’d like to try TRX or barre, and which days work best.'],
  movement:['Find a first class','Let us know which class interests you and what time works for you.'],
  camp:['Morning boot camp','Ask about days, pricing and availability for Danny’s early group.'],
  coach:['Talk to a trainer','Tell us what you’d like to work on and when you prefer to train.'],
  january:['Request your free week','Tell us which day in January you’d like to start your free seven days. We’ll get back to you to set it up.'],
  plans:['Membership options','Tell us which plan, pass or discount you’d like to know about.'],
  question:['Ask B2','What would you like to know before coming in?'],
  free:['Free gym visit','Ask for a free first visit and include a day and time that work for you.'],
  sauna:['Red light sauna','Tell us when you’d like to book a session.'],
  over55:['Getting started after 55','Tell us what you’d like to work on and which times of day suit you.'],
  tour:['Book a tour','Tell us a day and time that work for you. Tours are by appointment.']
};
// The January offer hides itself at midnight Pacific on 1 Feb 2027.
if(Date.now()>=Date.UTC(2027,1,1,8)) document.querySelectorAll('.trial,.januaryonly').forEach(e=>e.hidden=true);
const hero=$('.hero');
document.querySelectorAll('.controls button').forEach(b=>b.onclick=()=>{
  const f=$('#floor');if(!f.src){f.srcset=f.dataset.srcset;f.sizes=f.dataset.sizes;f.src=f.dataset.src}
  const floor=hero.toggleAttribute('data-floor');
  $('.caption').textContent=floor?'The gym floor':'B2 Cycle studio';
  $('#floor').ariaHidden=String(!floor);$('#bikes').ariaHidden=String(floor);
});
function menu(open){$('#nav').classList.toggle('open',open);$('.menu').setAttribute('aria-expanded',String(open))}
if($('.menu')) $('.menu').onclick=()=>menu(!$('#nav').classList.contains('open'));
document.addEventListener('click',e=>{if(!e.target.closest('.menu')) menu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape' && $('#nav').classList.contains('open')){menu(false);$('.menu').focus()}});
const modal=$('dialog'),frame=$('iframe');
function showPortal(button){
  const mode=button.dataset.gm||'contact',info=pages[mode];
  const [title,note]=contacts[button.dataset.contact]||info;
  const url=portal+info[2];
  if (mobileView()) {
    window.location.assign(url);
    return;
  }
  modal.dataset.mode=mode;
  $('#dialogTitle').textContent=title;
  $('#dialogIntro').textContent=note+(mode==='contact'?' Please mention “'+title+'” in the Inquiry box.':'');
  $('#external').href=url;
  const subject=button.dataset.contact||mode;
  const sms={
    visit:'Could we set up a time for a tour?',class:'Can I try a free class?',cycle:'I’d love to try a cycling class. When can I come in?',
    strength:'Could I try a TRX or barre class?',movement:'Could you help me choose a first studio class?',camp:'Do you have spots in the 5 am boot camp?',
    coach:'Could you help me find a personal trainer?',january:'I’d like to start the free seven-day trial in January.',
    premium:'Could you help me join B2 Premium?',paidyear:'Could you help me pay for a full year of the gym?',cycleplan:'Could you help me join the Cycle + gym plan?',studioplan:'Could you help me join the Studio + gym plan?',annual:'Could you help me join on the annual gym plan?',passes:'Could you help me pick a gym pass or class bundle?',plans:'Could you help me pick a membership or class bundle?',
    question:'I have a question about the gym.',free:'Can I schedule a free gym visit?',sauna:'Could you tell me how to book a red light sauna session?',
    over55:'I’m over 55 and would like help getting started.',tour:'Could we set up a time for a tour?',
    calendar:'Could you help me book a class?',join:'Could you help me join the gym?'
  };
  $('#sms').href='sms:+18052335608?body='+encodeURIComponent('Hi B2! '+sms[subject]);
  if(mode==='contact'){const smsButton=modal.querySelector('#quickText'); if(smsButton)smsButton.href=$('#sms').href}
  frame.title=title+' | B2 Fitness Camarillo on GymMaster';
  frame.src=url;
  modal.showModal();
}
document.querySelectorAll('[data-gm],[data-contact]').forEach(button=>{
  if (!mobileView() || (button.dataset.contact === 'cycle' && document.querySelector('.ride-request'))) button.setAttribute('aria-haspopup','dialog');
  button.onclick=()=>showPortal(button);
});
$('#close').onclick=()=>modal.close();
modal.onclick=e=>{if(e.target===modal)modal.close()};
modal.onclose=()=>frame.removeAttribute('src');
