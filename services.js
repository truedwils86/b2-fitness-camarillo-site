// Enhancements for V2 subpages. site.js owns GymMaster URLs and contact topics.
(() => {
  const one = s => document.querySelector(s);
  const dock = one('.dock');
  if (dock) {
    const first = one('.opener .actions'), visit = one('#visit');
    function positionDock() {
      dock.hidden = first.getBoundingClientRect().bottom > 0 ||
        visit.getBoundingClientRect().top < innerHeight - 70;
    }
    for (const event of ['scroll','resize','pageshow']) addEventListener(event,positionDock,{passive:true});
    positionDock();
  }

  const sheet = one('.ride-request');
  if (sheet) {
    sheet.querySelector('.round').onclick = () => sheet.close();
    sheet.onclick = e => {
      const r=sheet.getBoundingClientRect();
      if (e.target===sheet && (e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom)) sheet.close();
    };
    document.querySelectorAll('[data-contact="cycle"]').forEach(button => {
      const inquire = button.onclick;
      if (!inquire) return;
      button.onclick = () => {
        sheet.querySelector('.textlink').onclick = () => { sheet.close(); inquire.call(button); };
        sheet.showModal();
      };
    });
  }

  const filters = one('.filters');
  if (filters) {
    const choices = [...filters.querySelectorAll('button')], trainers = [...document.querySelectorAll('.trainer')];
    function choose(btn) {
      choices.forEach(b => b.setAttribute('aria-pressed',String(b===btn)));
      trainers.forEach(t => t.hidden = !t.textContent.toLowerCase().includes(btn.dataset.specialty));
      const count = trainers.filter(t => !t.hidden).length;
      one('.result').textContent = count + (count===1?' trainer':' trainers') + ' shown';
    }
    choices.forEach(btn => btn.onclick = () => choose(btn));
    choose(choices[0]);
    filters.hidden = false;
  }

  const box = one('.film');
  if (!box) return;
  const video = box.querySelector('video'), button = box.querySelector('button');
  if (!video.canPlayType('video/mp4')) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const label = box.querySelector('span').textContent;
  const topic = document.body.dataset.page;
  let wanted = !reduced.matches && !navigator.connection?.saveData;
  let failed = false, visible = false;

  function paint() {
    const stopped = video.paused || video.ended;
    box.classList.toggle('stopped',stopped);
    box.classList.toggle('failed',failed);
    const action = failed?'Retry':video.ended?'Replay':stopped?'Play':'Pause';
    button.setAttribute('aria-label',action+' '+label);
    button.querySelector('path').setAttribute('d',stopped?'M7 4L20 12 7 20Z':'M5 4H10V20H5ZM14 4H19V20H14Z');
    box.querySelector('time').textContent = video.ended?'Replay':'0:'+String(Math.floor(video.currentTime)).padStart(2,'0');
    box.querySelector('b').style.transform = 'scaleX('+(video.currentTime/video.duration || 0)+')';
  }
  function sync() {
    if (!wanted || failed || !visible || document.hidden || one('dialog[open]')) {
      video.pause();
      return;
    }
    if (!video.src) video.src = video.dataset.file;
    video.muted = true;
    video.play().catch(paint);
  }
  function toggle() {
    wanted = failed || video.paused || video.ended;
    if (failed) { failed = false; video.load(); }
    if (video.ended) video.currentTime = 0;
    visible = true;
    sync();
    if (!navigator.globalPrivacyControl && window.dataLayer) {
      (function(){window.dataLayer.push(arguments)})('event',wanted?'tour_play':'tour_pause',{topic,transport_type:'beacon'});
    }
  }
  video.onplaying = () => { video.classList.add('ready'); paint(); };
  video.onpause = video.ontimeupdate = paint;
  video.onended = () => { wanted = false; video.classList.remove('ready'); paint(); };
  video.onerror = () => { failed = true; video.classList.remove('ready'); paint(); };
  button.onclick = toggle;
  box.onclick = e => { if (!e.target.closest('.filmbar')) toggle(); };
  button.hidden = false;
  box.classList.add('enhanced');
  paint();
  reduced.addEventListener('change',() => {
    if (reduced.matches) { wanted=false; video.classList.remove('ready'); sync(); }
  });
  document.addEventListener('visibilitychange',sync);
  document.querySelectorAll('dialog').forEach(d => new MutationObserver(sync).observe(d,{attributes:true,attributeFilter:['open']}));
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([e]) => {
      visible = e.isIntersecting && e.intersectionRatio>=.2;
      sync();
    },{threshold:[0,.2]}).observe(box);
  }
})();

