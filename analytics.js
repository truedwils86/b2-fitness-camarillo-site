// Counts visits and button taps in Google Analytics.
// A tap is only a tap: it does not prove a form, text, call or signup was finished.
// Never send names, phone numbers, message text or anything typed by a visitor.
(() => {
  const ID = 'G-NCJRPE39HL'; // Google Analytics Measurement ID, G-XXXXXXXXXX
  if (navigator.globalPrivacyControl) return;

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  gtag('js', new Date());
  gtag('config', ID, { allow_google_signals: false, allow_ad_personalization_signals: false });

  // Only the real website reports to Google. Previews and tests stay on this computer.
  if (ID && /^(www\.)?b2fitcam\.com$/.test(location.hostname)) {
    const s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID;
    document.head.append(s);
  }

  let lastTopic = 'none';
  const send = (name, topic) => gtag('event', name, { topic, transport_type: 'beacon' });

  document.addEventListener('click', e => {
    const el = e.target.closest('a,button');
    if (!el) return;
    const { contact, gm } = el.dataset;
    if(el.dataset.direct){send('text_tap',el.dataset.direct);return}
    if (contact || gm) {
      lastTopic = contact || gm;
      if (contact === 'january') send('free_week_tap', lastTopic);
      else if (contact) send('contact_tap', lastTopic);
      else if (gm === 'calendar') send('schedule_tap', lastTopic);
      else send('join_tap', lastTopic);
      return;
    }
    const href = el.getAttribute('href') || '';
    if (href.startsWith('sms:')) send('text_tap', lastTopic);
    else if (href.startsWith('tel:')) send('call_tap', 'phone');
    else if (el.id === 'external') send('gymmaster_open_tap', lastTopic);
    else if (href.includes('/portal/login')) send('member_login_tap', 'login');
    else if (href.includes('google.com/maps')) send('directions_tap', 'map');
  }, true);
})();
