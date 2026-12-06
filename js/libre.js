/* ==========================================================================
   JMX — libre.js  (libre.html only)
   LIBRE Aesthetics & Wellness case study interactions
   ========================================================================== */
(function () {
  'use strict';
  const J = window.JMX;
  if (!J) return;
  const { $, $$, clamp, lerp, reduce, finePointer } = J;
  const desktop = () => window.innerWidth > 980;

  /* run fn once when el scrolls into view (or straight away without IO / with reduced motion) */
  const once = (el, fn, threshold = 0.3) => {
    if (!el) return;
    if (!('IntersectionObserver' in window)) { fn(); return; }
    const io = new IntersectionObserver(([en]) => { if (en.isIntersecting) { io.disconnect(); fn(); } }, { threshold });
    io.observe(el);
  };
  /* keep a flag in sync with whether el is on screen */
  const watch = (el, cb) => {
    if (!el || !('IntersectionObserver' in window)) return;
    new IntersectionObserver(([en]) => cb(en.isIntersecting), { threshold: 0.15 }).observe(el);
  };
  const wait = ms => new Promise(r => setTimeout(r, ms));

  /* --- hero: slow parallax on the coastal photo */
  function hero() {
    const img = $('.lb-hero__bg > img');
    if (!img || reduce) return;
    J.onScroll((y, changed) => { if (changed && y < window.innerHeight * 1.2) img.style.setProperty('--hy', (y * 0.25).toFixed(1) + 'px'); });
  }

  /* --- hero: system pulse log fills in, then keeps "ticking" */
  function pulse() {
    const box = $('.lb-pulse'), items = $$('#pulse li');
    if (!box || !items.length || reduce) return;
    box.classList.add('is-live');
    let on = true;
    watch(box, v => { on = v; });
    once(box, async () => {
      for (const li of items) { li.classList.add('is-on'); await wait(420); }
      let i = 0;
      setInterval(() => {
        if (!on) return;
        items.forEach(x => x.classList.remove('is-new'));
        items[i % items.length].classList.add('is-new');
        i++;
      }, 1800);
    }, 0.2);
  }

  /* --- 161 → 5 countdowns */
  function countdowns() {
    $$('.lb-down').forEach(el => {
      const from = +el.dataset.from, to = +el.dataset.to;
      if (reduce) { el.textContent = to; return; }
      el.textContent = from;
      once(el, () => {
        const t0 = performance.now(), dur = 2200;
        (function step(now) {
          const t = clamp((now - t0) / dur, 0, 1), e = 1 - Math.pow(1 - t, 4);
          el.textContent = Math.round(lerp(from, to, e));
          if (t < 1) requestAnimationFrame(step);
        })(t0);
      }, 0.6);
    });
  }

  /* --- before / after drag compare, with a short demo sweep */
  function compare() {
    const root = $('#compare');
    if (!root) return;
    const range = $('.lb-compare__range', root);
    let touched = false;
    const set = v => root.style.setProperty('--pos', v + '%');
    range.addEventListener('input', () => { touched = true; set(range.value); });
    if (reduce) return;
    once(root, async () => {
      const path = [50, 82, 18, 62];
      for (const target of path) {
        if (touched) return;
        const start = +range.value, t0 = performance.now(), dur = 900;
        await new Promise(res => {
          (function step(now) {
            if (touched) return res();
            const t = clamp((now - t0) / dur, 0, 1), e = t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
            const v = lerp(start, target, e);
            range.value = v; set(v);
            t < 1 ? requestAnimationFrame(step) : res();
          })(t0);
        });
        await wait(250);
      }
    }, 0.5);
  }

  /* --- the build: isometric layers assemble while the section is pinned */
  function stack() {
    const sec = $('#stack');
    if (!sec) return;
    const layers = $$('.lb-layer', sec), items = $$('#stackList li'), bar = $('#stackBar');
    const n = layers.length;
    let last = -1;
    const paint = idx => {
      if (idx === last) return;
      last = idx;
      layers.forEach((l, i) => { l.classList.toggle('is-on', i === idx); l.classList.toggle('is-built', i < idx); });
      items.forEach((li, i) => { li.classList.toggle('is-on', i === idx); li.classList.toggle('is-past', i < idx); });
    };
    paint(0);
    J.onScroll((y, changed) => {
      if (!changed || !desktop()) return;
      const p = J.stickyProgress(sec);
      if (bar) bar.style.setProperty('--p', p.toFixed(3));
      paint(Math.min(n - 1, Math.floor(p * n)));
    });
  }

  /* --- website: device duo follows the pointer, phone floats on scroll */
  function devices() {
    const root = $('#devices');
    if (!root || reduce) return;
    const phone = $('.lb-devices__phone', root);
    if (finePointer) {
      root.addEventListener('pointermove', e => {
        const r = root.getBoundingClientRect();
        root.style.setProperty('--dx', ((e.clientX - r.left) / r.width - .5).toFixed(3));
        root.style.setProperty('--dy', ((e.clientY - r.top) / r.height - .5).toFixed(3));
      });
      root.addEventListener('pointerleave', () => { root.style.setProperty('--dx', 0); root.style.setProperty('--dy', 0); });
    }
    J.onScroll((y, changed) => {
      if (!changed) return;
      const t = J.viewProgress(root);
      if (t > 0 && t < 1) phone.style.setProperty('--py', ((0.5 - t) * 90).toFixed(1) + 'px');
    });
  }

  /* --- website: EN / ES flip card (auto-flips until someone clicks) */
  function langFlip() {
    const root = $('#langFlip');
    if (!root) return;
    const btns = $$('[data-lang]', root);
    let auto = !reduce, on = false;
    const show = lang => {
      root.classList.toggle('is-es', lang === 'es');
      btns.forEach(b => b.classList.toggle('is-on', b.dataset.lang === lang));
    };
    btns.forEach(b => b.addEventListener('click', () => { auto = false; show(b.dataset.lang); }));
    watch(root, v => { on = v; });
    setInterval(() => { if (auto && on) show(root.classList.contains('is-es') ? 'en' : 'es'); }, 3200);
  }

  /* --- Laura: chat plays out, and each tool she uses lights up */
  function chat() {
    const box = $('#chat'), msgs = $$('#chatBody .lb-msg'), acts = $$('#acts li');
    if (!box || !msgs.length) return;
    const labels = {};
    acts.forEach(li => { labels[li.dataset.act] = $('b', li).textContent; });
    msgs.forEach(m => { if (m.dataset.act) m.dataset.label = 'Action · ' + labels[m.dataset.act]; });
    const fire = key => {
      const li = acts.find(x => x.dataset.act === key);
      if (!li) return;
      li.classList.add('is-fire');
      setTimeout(() => li.classList.remove('is-fire'), 1600);
    };
    if (reduce) return;
    box.classList.add('is-play');
    const body = $('#chatBody');
    once(box, async () => {
      for (const m of msgs) {
        const laura = !m.classList.contains('lb-msg--me');
        if (laura) {
          const dots = document.createElement('div');
          dots.className = 'lb-typing'; dots.innerHTML = '<i></i><i></i><i></i>';
          body.insertBefore(dots, m);
          await wait(1100);
          dots.remove();
        }
        m.classList.add('is-on');
        if (m.dataset.act) fire(m.dataset.act);
        await wait(laura ? 900 : 650);
      }
      /* then the rest of her toolbox takes turns */
      let i = 0, on = true;
      watch(box, v => { on = v; });
      setInterval(() => { if (on) fire(acts[i++ % acts.length].dataset.act); }, 1700);
    }, 0.35);
  }

  /* --- calendars: tap to flip on touch screens */
  function calendars() {
    $$('.lb-cal').forEach(c => {
      c.addEventListener('click', () => { if (!finePointer) c.classList.toggle('is-flip'); });
      c.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); c.classList.toggle('is-flip'); } });
    });
  }

  /* --- pipeline: the patient card travels stage to stage while pinned */
  function pipeline() {
    const sec = $('#pipeline'), board = $('#board'), card = $('#pcard'), note = $('#pcardNote');
    if (!sec || !board || !card) return;
    const cols = $$('.lb-col', board).filter(c => !c.classList.contains('lb-col--off'));
    const notes = ['Inquiry from the website', 'Free consultation booked', 'Showed · plan explained', 'Package paid · forms sent', 'Review request sent ★'];
    let lastIdx = -1;
    const place = () => {
      if (!desktop()) return;
      const p = J.stickyProgress(sec);
      const f = p * (cols.length - 1);
      const i = Math.min(cols.length - 2, Math.floor(f)), t = f - i;
      const br = board.getBoundingClientRect();
      const a = cols[i].getBoundingClientRect(), b = cols[i + 1].getBoundingClientRect();
      const x = lerp(a.left, b.left, t) - br.left - 20;
      const hop = Math.sin(t * Math.PI) * -26;
      card.style.setProperty('--cx', x.toFixed(1) + 'px');
      card.style.setProperty('--cy', (24 + hop).toFixed(1) + 'px');
      card.style.setProperty('--cr', (Math.sin(t * Math.PI) * (reduce ? 0 : 3)).toFixed(2) + 'deg');
      const idx = Math.round(f);
      if (idx !== lastIdx) {
        lastIdx = idx;
        cols.forEach((c, k) => c.classList.toggle('is-on', k === idx));
        note.textContent = notes[idx];
      }
    };
    J.onScroll((y, changed) => { if (changed) place(); });
    window.addEventListener('resize', place, { passive: true });
    place();
  }

  /* --- workflow map: folder tabs + a signal that pings through the workflows */
  function map() {
    const root = $('#map');
    if (!root) return;
    const tabs = $$('[data-f]', $('.lb-map__tabs', root)), folds = $$('.lb-fold', root);
    tabs.forEach(t => t.addEventListener('click', () => {
      const f = t.dataset.f;
      tabs.forEach(x => { const on = x === t; x.classList.toggle('is-on', on); x.setAttribute('aria-selected', on); });
      root.classList.toggle('is-filter', f !== 'all');
      folds.forEach(x => x.classList.toggle('is-on', x.dataset.f === f));
    }));
    if (reduce) return;
    const all = $$('.lb-fold li', root);
    let on = false, i = 0;
    watch(root, v => { on = v; });
    setInterval(() => {
      if (!on) return;
      const active = root.classList.contains('is-filter') ? $$('.lb-fold.is-on li', root) : all;
      if (!active.length) return;
      const li = active[i++ % active.length];
      li.classList.add('is-ping');
      setTimeout(() => li.classList.remove('is-ping'), 900);
    }, 260);
  }

  /* --- consent fan: each stage lights in turn */
  function fan() {
    const root = $('#fan');
    if (!root || reduce) return;
    const s = $$('span', root);
    let on = false, i = 0;
    watch(root, v => { on = v; });
    setInterval(() => {
      if (!on) return;
      s.forEach(x => x.classList.remove('is-on'));
      s[i++ % s.length].classList.add('is-on');
    }, 700);
  }

  /* --- timeline line draws with scroll */
  function timeline() {
    const tl = $('#lbTl');
    if (!tl) return;
    const line = $('.lb-tl__line i', tl);
    if (reduce) { line.style.setProperty('--tl', 1); return; }
    J.onScroll((y, changed) => {
      if (!changed) return;
      const r = tl.getBoundingClientRect();
      const t = clamp((window.innerHeight * 0.75 - r.top) / r.height, 0, 1);
      line.style.setProperty('--tl', t.toFixed(3));
    });
  }

  hero(); pulse(); countdowns(); compare(); stack(); devices(); langFlip();
  chat(); calendars(); pipeline(); map(); fan(); timeline();
})();
