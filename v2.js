(() => {
  const all = s => Array.from(document.querySelectorAll(s));
  const one = s => document.querySelector(s);
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const lowData=()=>reduce.matches || !!navigator.connection?.saveData;
  const track=(eventName,topic)=>{
    if(!navigator.globalPrivacyControl && window.dataLayer){
      (function(){window.dataLayer.push(arguments)})('event',eventName,{topic,transport_type:'beacon'});
    }
  };
  const tabs=all('#roomNav button'), rooms=all('.room');
  function selectRoom(i, focus=false){
    rooms.forEach((room,k)=>{
      room.hidden=k!==i;
      room.setAttribute('role','tabpanel');
      room.setAttribute('aria-labelledby',tabs[k].id);
      tabs[k].setAttribute('aria-selected',String(k===i));
      tabs[k].tabIndex=k===i?0:-1;
      if(k!==i) room.querySelector('video').pause();
    });
    one('#roomCount').textContent='0'+(i+1)+' / 04';
    if(focus){tabs[i].focus({preventScroll:true});track('room_select',rooms[i].dataset.name)}
  }
  tabs.forEach((tab,i)=>{
    tab.onclick=()=>selectRoom(i,true);
    tab.onkeydown=e=>{
      const target={ArrowRight:(i+1)%4,ArrowLeft:(i+3)%4,Home:0,End:3}[e.key];
      if(target!==undefined){e.preventDefault();selectRoom(target,true)}
    };
  });
  selectRoom(0);one('#roomNav').hidden=false;
  const plans=all('.prices .plan');
  const filters=all('[data-plan]');
  filters.forEach(btn=>btn.onclick=()=>{
    const choice=btn.dataset.plan;
    const groups={gym:['annual','paidyear','join'],cycle:['cycleplan','premium'],studio:['studioplan','premium']};
    plans.forEach(plan=>plan.hidden=choice!=='all'&&!groups[choice].includes(plan.querySelector('[data-gm]').dataset.gm));
    filters.forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));
    track('plan_filter',choice);
  });
  one('.filters').hidden=false;
  all('a[href="#memberships"]').forEach(a=>a.addEventListener('click',()=>{
    if(filters[0].getAttribute('aria-pressed')==='false')filters[0].click();
  }));
  const dock=one('.dock');
  const updateDock=()=>{dock.hidden=one('.opener .actions').getBoundingClientRect().bottom>0 || one('#visit').getBoundingClientRect().top<innerHeight-70};
  window.addEventListener('scroll',updateDock,{passive:true});window.addEventListener('resize',updateDock);updateDock();
  const wide=one('#wideplayer');
  const videos=all('.film video');
  videos.forEach((video,i)=>{
    const box=video.closest('.film'),btn=box.querySelector('button'),bar=box.querySelector('b'),clock=box.querySelector('time');
    const name=box.querySelector('span').textContent;
    let wanted=!lowData(),visible=i===0,finished=false,failed=false;
    box.classList.add('enhanced');
    video.controls=false;
    btn.hidden=false;
    function paint(){
      const stopped=video.paused||video.ended;
      box.classList.toggle('stopped',stopped);
      box.classList.toggle('failed',failed);
      btn.setAttribute('aria-label',failed?'Retry '+name:(stopped?(finished?'Replay ':'Play '):'Pause ')+name);
      btn.querySelector('path').setAttribute('d',stopped?'M7 4L20 12 7 20Z':'M5 4H10V20H5ZM14 4H19V20H14Z');
      clock.textContent=finished?'Replay':'0:'+String(Math.floor(video.currentTime)).padStart(2,'0');
      bar.style.transform='scaleX('+(video.currentTime/video.duration||0)+')';
    }
    function sync(){
      if(failed||!wanted||!visible||document.hidden||document.querySelector('dialog[open]')){video.pause();return}
      if(!video.src)video.src=video.dataset.file;
      video.muted=true;video.play().catch(paint);
    }
    function toggle(){
      if(failed){failed=false;video.load()}
      wanted=video.paused;
      if(finished){finished=false;video.currentTime=0}
      visible=true;sync();
      track(wanted?'tour_play':'tour_pause',i?rooms[i-1].dataset.name:'entrance');
    };
    btn.onclick=toggle;
    if(i===0)box.onclick=e=>{if(!e.target.closest('.filmbar'))toggle()};
    video.onplaying=()=>{video.classList.add('ready');paint()};
    video.ontimeupdate=video.onpause=paint;
    video.onended=()=>{wanted=false;finished=true;if(i===1||i===2)video.classList.remove('ready');paint()};
    video.onerror=()=>{failed=true;video.classList.remove('ready');paint()};
    document.addEventListener('visibilitychange',sync);
    all('dialog').forEach(dialog=>new MutationObserver(sync).observe(dialog,{attributes:true,attributeFilter:['open']}));
    reduce.addEventListener('change',()=>{if(reduce.matches){wanted=false;video.classList.remove('ready');sync()}});
    if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>{
      visible=entry.isIntersecting&&entry.intersectionRatio>=.22;sync();
    },{threshold:[0,.22]}).observe(box);
    else {
      const check=()=>{const r=box.getBoundingClientRect();visible=r.bottom>0&&r.top<innerHeight&&r.height>0;sync()};
      window.addEventListener('scroll',check,{passive:true});
      tabs.forEach(t=>t.addEventListener('click',check));
      check();
    }
    paint();
    if(i===0)sync();
  });
  function setupWidePlayer(){
    const hero=videos[0],film=wide.querySelector('video');
    const btn=document.createElement('button');
    btn.type='button';btn.className='wideview';btn.title='Watch the widescreen tour';
    btn.setAttribute('aria-label',btn.title); btn.setAttribute('aria-haspopup','dialog');
    btn.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9V4h6m6 0h6v5m0 6v5h-6m-6 0H3v-5"/></svg>';
    document.querySelector('.walk .filmbar').append(btn);
    btn.onclick=()=>{
      wide.showModal();
      hero.pause();
      if(!film.src)film.src=hero.src;
      film.currentTime=hero.currentTime;
      film.muted=true;
      film.play().catch(()=>{});
    };
    wide.querySelector('button').onclick=()=>wide.close();
    wide.addEventListener('close',()=>{
      film.pause();
      if(film.readyState)hero.currentTime=film.ended?0:film.currentTime;
      btn.focus({preventScroll:true});
    });
    wide.onclick=e=>{if(e.target===wide)wide.close()};
  }
  setupWidePlayer();
  if(!lowData() && 'IntersectionObserver' in window){
    const reveal=new IntersectionObserver(entries=>entries.forEach(entry=>{
      if(entry.isIntersecting){entry.target.classList.add('came-in');reveal.unobserve(entry.target)}
    }),{threshold:.08});
    all('.v2 main h2').forEach(h=>reveal.observe(h));
  }
})();
/* Fit both the hosted and system display fonts without hiding text at large zoom. */
(() => {
  const title=document.querySelector('.opener h1');
  const fit=()=>{
    title.style.removeProperty('font-size');
    if(innerWidth<=720)return;
    const size=parseFloat(getComputedStyle(title).fontSize);
    if(title.scrollWidth>title.clientWidth)title.style.fontSize=Math.max(36,Math.floor(size*title.clientWidth/title.scrollWidth)-1)+'px';
  };
  document.fonts.ready.then(fit);window.addEventListener('resize',fit);
})();
