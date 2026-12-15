/* ==========================================================================
   JMX — ncr.js  (north-city-roofing.html only)
   North City Roofing case study interactions
   ========================================================================== */
(function () {
  'use strict';
  const J = window.JMX;
  if (!J) return;
  const { $, $$, clamp, reduce, esc } = J;
  const once = (el, fn, threshold = 0.3) => {
    if (!el) return;
    if (!('IntersectionObserver' in window)) { fn(); return; }
    const io = new IntersectionObserver(([en]) => { if (en.isIntersecting) { io.disconnect(); fn(); } }, { threshold });
    io.observe(el);
  };
  const watch = (el, cb, threshold = 0.1) => {
    if (!el || !('IntersectionObserver' in window)) { cb(true); return; }
    new IntersectionObserver(([en]) => cb(en.isIntersecting), { threshold }).observe(el);
  };
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const onS = fn => { let dirty = true; window.addEventListener('resize', () => { dirty = true; }, { passive: true }); J.onScroll((y, ch) => { if (!ch && !dirty) return; dirty = false; fn(); }); };
  const playSafe = v => { const p = v.play(); if (p && p.catch) p.catch(() => {}); };

  const EPS = [
    { s: 'rain', series: 'Rain season', id: 'rain-season-5-spots', title: 'Rain Season Is Here', dur: '0:45',
      desc: 'Five spots to check before the storms hit, counted down one by one on a rain-soaked California home.', beats: ['01 / 05 countdown', 'Valleys', 'Flashing', 'Booking CTA'] },
    { s: 'rain', series: 'Rain season', id: 'skylight-leak', title: 'Water Dripping From Your Skylight?', dur: '0:38',
      desc: 'Follows the water from the bucket on the floor back up to the rusted, lifted flashing that let it in.', beats: ['Hook question', 'Follow the water', '01 / 04 Flashing', 'Fix it now'] },
    { s: 'rain', series: 'Rain season', id: 'cost-of-waiting', title: 'The Cost of Waiting', dur: '0:34',
      desc: 'A small roof problem, month by month: a damage meter climbs while water soaks into the roof deck.', beats: ['Month timeline', 'Damage meter', 'Water soaks the deck', 'Call before month 12'] },
    { s: 'city', series: 'City series', id: 'hollister', title: 'Hollister: Wind & Sun Damage', dur: '0:38',
      desc: 'Built for San Benito County: local landscape, local name, and how heavy rain finds every gap that sun and wind opened.', beats: ['Local hook', 'Heavy rain finds every gap', 'Small leak today', 'Local offer'] },
    { s: 'city', series: 'City series', id: 'ridgecrest', title: 'Ridgecrest: High Desert', dur: '0:38',
      desc: 'The same story rebuilt for the High Desert, so the two cities can be compared side by side.', beats: ['Desert hook', 'Sun-cracked shingles', 'Small leak today', 'Local offer'] },
    { s: 'explain', series: 'Explainers', id: 'roof-anatomy', title: 'Roof Anatomy, Layer by Layer', dur: '0:51',
      desc: 'An illustrated house builds itself from rafters to ridge vent, then every part gets its label.', beats: ['Rafters', 'Underlayment', 'Ice & water shield', 'Valleys, ridge, gutters'] }
  ];
  const src = e => `assets/video/ncr/${e.id}.mp4`, poster = e => `assets/video/ncr/covers/${e.id}.jpg`;

  /* --- hero: rain streaks and the occasional lightning flash */
  function rain() {
    const c = $('#ncRain'), hero = $('.nc-hero'), flash = $('.nc-hero__flash');
    if (!c || reduce) return;
    const ctx = c.getContext('2d');
    let w, h, drops = [], on = true;
    const size = () => {
      const d = Math.min(devicePixelRatio || 1, 2);
      w = c.offsetWidth; h = c.offsetHeight; c.width = w * d; c.height = h * d; ctx.setTransform(d, 0, 0, d, 0, 0);
      drops = Array.from({ length: Math.round(clamp(w * h / 5200, 80, 320)) }, () => ({ x: Math.random() * w, y: Math.random() * h, l: Math.random() * 18 + 8, v: Math.random() * 8 + 10, a: Math.random() * .25 + .06 }));
    };
    size(); window.addEventListener('resize', size, { passive: true });
    watch(hero, v => { on = v; });
    (function frame() {
      requestAnimationFrame(frame);
      if (!on || document.hidden) return;
      ctx.clearRect(0, 0, w, h);
      ctx.lineWidth = 1;
      for (const d of drops) {
        d.y += d.v; d.x -= d.v * .18;
        if (d.y > h) { d.y = -20; d.x = Math.random() * (w + 200); }
        ctx.strokeStyle = `rgba(180,200,255,${d.a})`;
        ctx.beginPath(); ctx.moveTo(d.x, d.y); ctx.lineTo(d.x + d.l * .18, d.y - d.l); ctx.stroke();
      }
    })();
    (async function bolt() {
      for (;;) {
        await wait(7000 + Math.random() * 7000);
        if (!on || document.hidden) continue;
        flash.classList.remove('is-on'); void flash.offsetWidth; flash.classList.add('is-on');
      }
    })();
  }

  /* --- hero: phone fan plays previews and shuffles */
  function fan() {
    const box = $('#ncFan');
    if (!box) return;
    const phones = $$('.nc-phone', box), vids = phones.map(p => $('video', p));
    const POS = [{ x: '-46%', r: '-14deg', z: 1 }, { x: '46%', r: '12deg', z: 1 }, { x: '0%', r: '-2deg', z: 3 }];
    let order = [0, 1, 2], loaded = false;
    const apply = () => phones.forEach((p, i) => {
      const q = POS[order[i]];
      p.style.setProperty('--x', q.x); p.style.setProperty('--r', q.r); p.style.zIndex = q.z;
      p.classList.toggle('nc-phone--front', order[i] === 2);
    });
    watch(box, on => {
      if (on && !loaded) { vids.forEach(v => { v.src = v.dataset.src; }); loaded = true; }
      vids.forEach(v => (on && !reduce) ? playSafe(v) : v.pause());
    });
    if (reduce) return;
    setInterval(() => {
      if (document.hidden) return;
      order = order.map(o => (o + 1) % 3);
      box.classList.add('is-shuffle'); apply();
      setTimeout(() => box.classList.remove('is-shuffle'), 700);
    }, 5200);
  }

  /* --- cinema: episodes with a venetian-blind transition */
  function cinema() {
    const vid = $('#ncVid'), blinds = $('#ncBlinds'), list = $('#ncEps');
    if (!vid || !list) return;
    const N = 9;
    blinds.innerHTML = Array.from({ length: N }, (_, k) => `<i style="--k:${k};background-position:0 ${(k / (N - 1) * 100).toFixed(2)}%"></i>`).join('');
    const slats = $$('i', blinds);
    list.innerHTML = EPS.map((e, i) => `<li><button type="button" class="nc-ep" data-i="${i}" data-s="${e.s}">
      <img src="${poster(e)}" alt="" loading="lazy" width="720" height="1280"><span><b>${esc(e.title)}</b><small>${esc(e.series)} · ${e.dur}</small></span></button></li>`).join('');
    const btns = $$('.nc-ep', list), info = $('.nc-info');
    let cur = -1, inView = false, filter = 'all';
    const show = (i, animate = true) => {
      if (i === cur) return;
      const prev = cur; cur = i;
      const e = EPS[i];
      if (animate && prev >= 0 && !reduce) {
        slats.forEach(s => { s.style.backgroundImage = `url(${poster(EPS[prev])})`; });
        blinds.classList.remove('is-run'); void blinds.offsetWidth; blinds.classList.add('is-run');
        setTimeout(() => blinds.classList.remove('is-run'), 1500);
      }
      vid.poster = poster(e); vid.src = src(e); vid.preload = 'auto';
      if (inView && !reduce) playSafe(vid);
      $('#ncBadge').textContent = String(i + 1).padStart(2, '0') + ' / ' + String(EPS.length).padStart(2, '0');
      $('#ncSeries').textContent = e.series; $('#ncTitle').textContent = e.title; $('#ncDesc').textContent = e.desc;
      $('#ncBeats').innerHTML = e.beats.map((b, k) => `<li style="--i:${k}">${esc(b)}</li>`).join('');
      info.classList.remove('is-swap'); void info.offsetWidth; info.classList.add('is-swap');
      btns.forEach((b, k) => { b.classList.toggle('is-on', k === i); b.setAttribute('aria-pressed', String(k === i)); b.style.removeProperty('--p'); });
    };
    const visible = () => EPS.map((e, i) => i).filter(i => filter === 'all' || EPS[i].s === filter);
    vid.addEventListener('timeupdate', () => {
      const p = vid.duration ? vid.currentTime / vid.duration : 0;
      $('#ncProg').parentElement.style.setProperty('--p', p.toFixed(3));
      if (btns[cur]) btns[cur].style.setProperty('--p', p.toFixed(3));
    });
    vid.addEventListener('ended', () => { const v = visible(), k = v.indexOf(cur); show(v[(k + 1) % v.length]); });
    btns.forEach(b => b.addEventListener('click', () => show(+b.dataset.i)));
    $('#ncPlay').addEventListener('click', () => {
      const e = EPS[cur]; vid.pause();
      J.openVideo({ src: src(e), poster: poster(e), title: e.title, desc: e.desc, tag: 'North City Roofing · ' + e.series });
    });
    document.addEventListener('jmx:modalclose', () => { if (inView && !reduce) playSafe(vid); });
    $$('.nc-tabs button').forEach(t => t.addEventListener('click', () => {
      filter = t.dataset.s;
      $$('.nc-tabs button').forEach(x => x.classList.toggle('is-on', x === t));
      btns.forEach(b => b.closest('li').classList.toggle('is-hidden', filter !== 'all' && b.dataset.s !== filter));
      const v = visible(); if (!v.includes(cur)) show(v[0]);
    }));
    watch($('#ncCine'), on => { inView = on; if (cur < 0) show(0, false); if (on && !reduce) playSafe(vid); else vid.pause(); }, .25);
  }

  /* --- render pipeline: the bar fills and lights each step, then loops */
  function render() {
    const box = $('#ncRender');
    if (!box) return;
    const steps = $$('.nc-render__steps li', box), bar = $('.nc-render__bar', box), pct = $('#ncRenderPct');
    once(box, async () => {
      for (;;) {
        for (let t = 0; t <= 100; t += 2) {
          bar.style.setProperty('--p', t / 100); pct.textContent = t + '%';
          steps.forEach((s, i) => s.classList.toggle('is-on', t >= i * 20 + 4));
          await wait(reduce ? 0 : 70);
        }
        pct.textContent = 'Scheduled ✓';
        if (reduce) return;
        await wait(3200);
      }
    }, .35);
  }

  /* --- film strip: seamless loop + click to watch */
  function strip() {
    const row = $('#ncStrip .nc-strip__row');
    if (!row) return;
    $$('.nc-frame', row).forEach(f => {
      const c = f.cloneNode(true); c.setAttribute('aria-hidden', 'true'); c.tabIndex = -1; row.appendChild(c);
    });
    row.addEventListener('click', e => {
      const f = e.target.closest('.nc-frame'); if (!f) return;
      J.openVideo({ src: f.dataset.src, poster: f.dataset.poster, title: f.dataset.title, desc: f.dataset.desc, tag: 'North City Roofing · Earlier reels' });
    });
  }

  /* --- static wall: columns drift at different speeds */
  function wall() {
    const sec = $('#ncWall');
    if (!sec || reduce) return;
    const cols = $$('.nc-wall__col', sec);
    onS(() => {
      const p = J.viewProgress(sec) - .5;
      cols.forEach(c => { c.style.transform = `translate3d(0,${(p * parseFloat(c.dataset.v) * 900).toFixed(1)}px,0)`; });
    });
  }

  rain(); fan(); cinema(); render(); strip(); wall();
  J.a11yLb();
})();
