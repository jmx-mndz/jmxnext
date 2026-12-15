/* ==========================================================================
   JMX — dreamsculpt.js  (dreamsculpt.html only)
   DreamSculpt Academy case study interactions
   ========================================================================== */
(function () {
  'use strict';
  const J = window.JMX;
  if (!J) return;
  const { $, $$, clamp, reduce } = J;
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
  /* run on scroll changes only (plus once at start and after a resize) */
  const onS = fn => { let dirty = true; window.addEventListener('resize', () => { dirty = true; }, { passive: true }); J.onScroll((y, ch) => { if (!ch && !dirty) return; dirty = false; fn(); }); };

  /* --- gold dust over the hero film */
  function dust() {
    const c = $('#dsDust');
    if (!c || reduce) return;
    const ctx = c.getContext('2d');
    let w, h, dpr, parts = [], on = true;
    const size = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = c.offsetWidth; h = c.offsetHeight;
      c.width = w * dpr; c.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.round(clamp(w * h / 9000, 40, 160));
      parts = Array.from({ length: n }, () => ({ x: Math.random() * w, y: Math.random() * h, r: Math.random() * 1.8 + .3, v: Math.random() * .35 + .08, d: Math.random() * Math.PI * 2, a: Math.random() * .6 + .2 }));
    };
    size(); window.addEventListener('resize', size, { passive: true });
    watch($('.ds-hero'), v => { on = v; });
    let mx = .5, my = .5;
    window.addEventListener('pointermove', e => { mx = e.clientX / innerWidth; my = e.clientY / innerHeight; }, { passive: true });
    (function frame(t) {
      requestAnimationFrame(frame);
      if (!on || document.hidden) return;
      ctx.clearRect(0, 0, w, h);
      for (const p of parts) {
        p.y -= p.v; p.x += Math.sin(t / 2400 + p.d) * .25 + (mx - .5) * .4;
        if (p.y < -4) { p.y = h + 4; p.x = Math.random() * w; }
        const tw = .6 + .4 * Math.sin(t / 600 + p.d * 3);
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(243,220,160,${(p.a * tw).toFixed(3)})`;
        ctx.shadowColor = 'rgba(243,220,160,.9)'; ctx.shadowBlur = p.r * 4;
        ctx.fill();
      }
    })(0);
  }

  /* --- live countdown to the next masterclass (Jan 15, 2027 · 1 PM ET) */
  function countdown() {
    const box = $('#dsCount');
    if (!box) return;
    const target = Date.parse('2027-01-15T13:00:00-05:00');
    const els = { d: $('[data-u="d"]', box), h: $('[data-u="h"]', box), m: $('[data-u="m"]', box), s: $('[data-u="s"]', box) };
    const prev = {};
    const tick = () => {
      let t = Math.max(0, target - Date.now());
      const v = { d: Math.floor(t / 864e5), h: Math.floor(t / 36e5) % 24, m: Math.floor(t / 6e4) % 60, s: Math.floor(t / 1e3) % 60 };
      for (const k in v) {
        const s = String(v[k]).padStart(2, '0');
        if (prev[k] !== s) {
          els[k].textContent = s;
          if (prev[k] !== undefined && !reduce) { els[k].classList.remove('is-flip'); void els[k].offsetWidth; els[k].classList.add('is-flip'); }
          prev[k] = s;
        }
      }
    };
    tick(); setInterval(tick, 1000);
  }

  /* --- the brief: gold thread draws with scroll and lights each step */
  function thread() {
    const wrap = $('#dsThread'), path = $('#dsThreadPath');
    if (!wrap || !path) return;
    const len = path.getTotalLength();
    path.style.strokeDasharray = len; path.style.strokeDashoffset = len;
    const steps = $$('.ds-thread__steps li', wrap), at = [0, .27, .5, .72, .98];
    const set = p => {
      path.style.strokeDashoffset = (len * (1 - p)).toFixed(1);
      steps.forEach((s, i) => s.classList.toggle('is-on', p >= at[i] - .02));
    };
    if (reduce) { set(1); return; }
    onS(() => {
      const r = wrap.getBoundingClientRect();
      set(clamp((innerHeight * .85 - r.top) / (r.height + innerHeight * .35), 0, 1));
    });
  }

  /* --- pinned horizontal page strip */
  function strip() {
    const sec = $('#dsStrip'), track = $('#dsStripTrack');
    if (!sec || !track) return;
    const frames = $$('.ds-frame', track), num = $('#dsStripNum'), bar = $('#dsStripBar').parentElement;
    let max = 0;
    const size = () => {
      max = Math.max(0, track.scrollWidth - innerWidth);
      sec.style.setProperty('--strip-h', (innerHeight + max * 1.05) + 'px');
    };
    size(); window.addEventListener('resize', size, { passive: true });
    window.addEventListener('load', size);
    onS(() => {
      const p = J.stickyProgress(sec);
      track.style.transform = `translate3d(${(-max * p).toFixed(1)}px,0,0)`;
      bar.style.setProperty('--p', p.toFixed(3));
      const cx = innerWidth / 2;
      let best = 0, bd = 1e9;
      frames.forEach((f, i) => {
        const r = f.getBoundingClientRect(), fc = r.left + r.width / 2, o = (fc - cx) / innerWidth;
        if (Math.abs(o) < bd) { bd = Math.abs(o); best = i; }
        if (!reduce) {
          f.style.setProperty('--ry', clamp(-o * 26, -26, 26).toFixed(1) + 'deg');
          f.style.setProperty('--sc', (1 - Math.min(Math.abs(o) * .18, .14)).toFixed(3));
          f.style.setProperty('--op', (1 - Math.min(Math.abs(o) * .7, .55)).toFixed(3));
        }
      });
      num.textContent = String(best + 1).padStart(2, '0');
    });
  }

  /* --- 22-step dial + week checklists tick off with scroll */
  function build() {
    const dial = $('#dsDial'), num = $('#dsDialNum'), items = $$('#dsWeeks li'), sec = $('#build');
    if (!dial || !items.length) return;
    const N = items.length;
    const set = p => {
      const k = Math.round(p * N);
      items.forEach((li, i) => li.classList.toggle('is-done', i < k));
      num.textContent = Math.min(22, Math.round(p * 22));
      dial.style.setProperty('--p', p.toFixed(3));
    };
    if (reduce) { set(1); return; }
    onS(() => {
      const r = $('#dsWeeks').getBoundingClientRect();
      set(clamp((innerHeight * .8 - r.top) / (r.height * .95), 0, 1));
    });
  }

  /* --- journey: a student rides the gold track through 10 stages */
  function journey() {
    const sec = $('#journey'), path = $('#dsTrackPath'), stu = $('#dsStudent'), track = $('#dsTrack');
    if (!sec || !path) return;
    const stages = $$('#dsStages li'), mover = $('#dsMover'), lab = $('#dsStageLabel');
    const svg = path.ownerSVGElement, len = path.getTotalLength();
    path.style.strokeDasharray = len;
    const mobile = () => innerWidth < 760;
    /* mobile: a tall snake in a narrow box */
    const D = 'M40 70 H 860 C 960 70, 960 230, 860 230 H 40', DM = 'M150 20 V 900 C 150 980, 850 980, 850 900 V 20';
    let stageAt = [];
    const place = () => {
      const m = mobile();
      path.setAttribute('d', m ? DM : D); $('.ds-track__ghost').setAttribute('d', m ? DM : D);
      svg.setAttribute('viewBox', m ? '0 0 1000 1000' : '0 0 1000 300');
      const L = path.getTotalLength(); path.style.strokeDasharray = L;
      const vb = svg.viewBox.baseVal, W = track.offsetWidth, H = track.offsetHeight;
      stageAt = stages.map((_, i) => (i + .5) / stages.length);
      stages.forEach((li, i) => {
        const pt = path.getPointAtLength(L * stageAt[i]);
        li.style.left = (pt.x / vb.width * W) + 'px';
        li.style.top = (pt.y / vb.height * H) + 'px';
      });
      return L;
    };
    let L = place();
    window.addEventListener('resize', () => { L = place(); }, { passive: true });
    let cur = -1;
    const set = p => {
      const q = clamp(p * 1.04, 0, 1);
      path.style.strokeDashoffset = (L * (1 - q)).toFixed(1);
      const vb = svg.viewBox.baseVal, pt = path.getPointAtLength(L * q);
      stu.style.setProperty('--sx', (pt.x / vb.width * track.offsetWidth).toFixed(1) + 'px');
      stu.style.setProperty('--sy', (pt.y / vb.height * track.offsetHeight).toFixed(1) + 'px');
      let k = 0;
      stageAt.forEach((a, i) => { if (q >= a - .01) k = i; });
      stages.forEach((li, i) => { li.classList.toggle('is-on', i <= k); li.classList.toggle('is-cur', i === k); });
      if (k !== cur) { cur = k; mover.innerHTML = stages[k].dataset.m; lab.textContent = $('b', stages[k]).textContent; }
    };
    if (reduce) { set(1); return; }
    onS(() => set(J.stickyProgress(sec)));
    set(0);
  }

  /* --- Natalie: sample call with waveform, fillers and actions */
  function natalie() {
    const box = $('#dsCall'), list = $('#dsLines'), acts = $('#dsActs'), state = $('#dsCallState'), time = $('#dsCallTime'), cv = $('#dsWave');
    if (!box) return;
    const SCRIPT = [
      ['ai', 'Hi, thanks for calling DreamSculpt Academy! This is Natalie, the Academy’s virtual assistant. How can I help you today?'],
      ['me', 'Hi! I’m a nurse practitioner in Houston and I want to learn Endolift.'],
      ['ai', '<em>Ahh, great.</em> We have three ways to train: online, a live Zoom masterclass, or hands-on in Houston. Have you done any laser work before?', 'Tag · ds-interested'],
      ['me', 'Some, but nothing like Endolift yet.'],
      ['ai', '<em>Mm-hmm,</em> got it. Then I’d start with a quick discovery call. <em>Umm,</em> would Tuesday at 11 AM Eastern work?'],
      ['me', 'Tuesday works.'],
      ['ai', 'Perfect, you’re booked. I’ll text and email the Zoom link, plus the January 15 masterclass details.', 'Booked · Discovery call', 'Sent · Masterclass link', 'Stage → Consultation']
    ];
    const ctx = cv.getContext('2d');
    let speaking = 0, live = false, t0 = 0;
    const size = () => { const d = Math.min(devicePixelRatio || 1, 2); cv.width = cv.offsetWidth * d; cv.height = cv.offsetHeight * d; ctx.setTransform(d, 0, 0, d, 0, 0); };
    size(); window.addEventListener('resize', size, { passive: true });
    let vis = false;
    watch(box, v => { vis = v; });
    (function draw(t) {
      requestAnimationFrame(draw);
      if (!vis || document.hidden) return;
      const w = cv.offsetWidth, h = cv.offsetHeight, n = 64, bw = w / n;
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < n; i++) {
        const base = .08 + .04 * Math.sin(i * .5 + t / 900);
        const amp = speaking ? (.25 + .6 * Math.abs(Math.sin(i * .9 + t / (speaking === 1 ? 110 : 160)) * Math.sin(i * .21 + t / 300))) : base;
        const bh = Math.max(2, amp * h);
        const g = ctx.createLinearGradient(0, h / 2 - bh / 2, 0, h / 2 + bh / 2);
        if (speaking === 2) { g.addColorStop(0, 'rgba(255,255,255,.5)'); g.addColorStop(1, 'rgba(255,255,255,.15)'); }
        else { g.addColorStop(0, '#f3dca0'); g.addColorStop(1, '#8a6427'); }
        ctx.fillStyle = g;
        ctx.fillRect(i * bw + bw * .2, h / 2 - bh / 2, bw * .6, bh);
      }
      if (live) { const s = Math.floor((Date.now() - t0) / 1000); time.textContent = String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); }
    })(0);
    const run = async () => {
      if (reduce) {
        list.innerHTML = SCRIPT.map(l => `<li class="ds-line ds-line--${l[0]} is-in"><small>${l[0] === 'ai' ? 'Natalie' : 'Caller'}</small>${l[1]}</li>`).join('');
        acts.innerHTML = SCRIPT.flatMap(l => l.slice(2)).map(a => `<span class="ds-act is-in">${a}</span>`).join('');
        return;
      }
      for (;;) {
        while (!vis) await wait(400);
        list.innerHTML = ''; acts.innerHTML = '';
        state.textContent = 'Incoming call · (302) 208-6579'; box.classList.remove('is-live'); time.textContent = '00:00';
        await wait(1400);
        box.classList.add('is-live'); state.textContent = 'On a call · Voice AI'; live = true; t0 = Date.now();
        for (const l of SCRIPT) {
          const li = document.createElement('li');
          li.className = `ds-line ds-line--${l[0]}`;
          li.innerHTML = `<small>${l[0] === 'ai' ? 'Natalie' : 'Caller'}</small>${l[1]}`;
          speaking = l[0] === 'ai' ? 1 : 2;
          await wait(l[0] === 'ai' ? 700 : 300);
          list.appendChild(li); requestAnimationFrame(() => li.classList.add('is-in'));
          while (list.scrollHeight > list.clientHeight && list.firstChild) { list.firstChild.remove(); }
          await wait(Math.min(3600, 900 + l[1].replace(/<[^>]+>/g, '').length * 28));
          for (const a of l.slice(2)) {
            const s = document.createElement('span'); s.className = 'ds-act'; s.textContent = a;
            acts.appendChild(s); requestAnimationFrame(() => s.classList.add('is-in'));
            await wait(420);
          }
          speaking = 0; await wait(380);
        }
        live = false; state.textContent = 'Call ended · summary saved to the contact';
        await wait(5200);
      }
    };
    once(box, run, .35);
  }

  /* --- 2027 flip board with filters */
  function year() {
    const grid = $('#dsYear');
    if (!grid) return;
    const M = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const E = [
      [0, 15, 'endo'], [2, 12, 'endo'], [4, 7, 'endo'], [6, 2, 'endo'], [8, 10, 'endo'], [10, 5, 'endo'],
      [1, 12, 'bbl'], [3, 9, 'bbl'], [5, 4, 'bbl'], [7, 13, 'bbl'], [9, 8, 'bbl'], [11, 3, 'bbl'],
      [1, 26, 'hou'], [3, 23, 'hou'], [5, 25, 'hou'], [7, 27, 'hou'], [9, 29, 'hou'], [11, 10, 'hou']
    ];
    const NAME = { endo: ['Endolift® Zoom', '1–4 PM ET · 30 seats'], bbl: ['BBL Zoom', '1–4 PM ET · 30 seats'], hou: ['Houston hands-on', 'In person · CT'] };
    let n = 0;
    grid.innerHTML = M.map((m, mi) => {
      const ev = E.filter(e => e[0] === mi).sort((a, b) => a[1] - b[1]);
      return `<div class="ds-month"><small>${m} 2027</small>${ev.map(e => `<span class="ds-ev ds-ev--${e[2]}" data-k="${e[2]}" style="--i:${n++}"><b>${m} ${e[1]}</b>${NAME[e[2]][0]}<br>${NAME[e[2]][1]}</span>`).join('')}</div>`;
    }).join('');
    once(grid, () => grid.classList.add('is-in'), .2);
    $$('.ds-filter button').forEach(b => b.addEventListener('click', () => {
      $$('.ds-filter button').forEach(x => { x.classList.toggle('is-on', x === b); x.setAttribute('aria-selected', String(x === b)); });
      const k = b.dataset.k;
      $$('.ds-ev', grid).forEach(e => e.classList.toggle('is-dim', k !== 'all' && e.dataset.k !== k));
    }));
  }

  /* --- upgrade credit: a coin walks down the steps, then is spent */
  function credit() {
    const box = $('#dsCredit');
    if (!box) return;
    const steps = $$('.ds-credit__step', box), coin = $('.ds-credit__coin', box);
    const go = async () => {
      for (;;) {
        box.classList.remove('is-spent');
        steps.forEach(s => s.classList.remove('is-on'));
        for (let i = 0; i < steps.length; i++) {
          const s = steps[i];
          coin.style.setProperty('--cy', (s.offsetTop + s.offsetHeight / 2 - 14) + 'px');
          await wait(500); s.classList.add('is-on'); await wait(reduce ? 0 : 900);
        }
        box.classList.add('is-spent');
        if (reduce) return;
        await wait(3200);
      }
    };
    once(box, go, .4);
  }

  /* --- timeline line draws with scroll */
  function timeline() {
    const tl = $('#dsTl');
    if (!tl) return;
    const line = $('.lb-tl__line i', tl);
    if (reduce) { line.style.setProperty('--tl', 1); return; }
    onS(() => {
      const r = tl.getBoundingClientRect();
      line.style.setProperty('--tl', clamp((innerHeight * .75 - r.top) / r.height, 0, 1).toFixed(3));
    });
  }

  /* --- pause the hero film when it is off screen */
  function film() {
    const v = $('.ds-hero__vid');
    if (!v) return;
    if (reduce) { v.removeAttribute('autoplay'); v.pause(); return; }
    watch($('.ds-hero'), on => { if (on) { const p = v.play(); if (p && p.catch) p.catch(() => {}); } else v.pause(); });
  }

  dust(); countdown(); thread(); strip(); build(); journey(); natalie(); year(); credit(); timeline(); film();
})();
