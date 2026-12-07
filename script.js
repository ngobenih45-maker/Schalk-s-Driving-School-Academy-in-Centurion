/* ===== Schalk's Driving Academy – shared script ===== */
(() => {
  'use strict';
  const WA_NUMBER = '27826519915';
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  /* ---------- WhatsApp automation ---------- */
  const greeting = () => {
    const h = new Date().getHours();
    return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
  };
  const waLink = (msg) =>
    `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(`${greeting()} Schalk, ${msg}\n\n(Sent from your website)`)}`;

  // Every element with data-wa becomes a WhatsApp link with a message matching what was clicked
  $$('[data-wa]').forEach((el) => {
    el.setAttribute('href', waLink(el.dataset.wa));
    el.setAttribute('target', '_blank');
    el.setAttribute('rel', 'noopener');
  });

  /* ---------- Floating WhatsApp menu ---------- */
  const fab = $('#waFab'), panel = $('#waPanel');
  if (fab && panel) {
    fab.addEventListener('click', () => panel.classList.toggle('open'));
    document.addEventListener('click', (e) => {
      if (!e.target.closest('.wa-float')) panel.classList.remove('open');
    });
  }

  /* ---------- Open / closed status (South African time) ---------- */
  const HOURS = { 1: [8, 17], 2: [8, 17], 3: [8, 17], 4: [8, 17], 5: [8, 17], 6: [9, 16], 0: null };
  const sa = new Date(new Date().toLocaleString('en-US', { timeZone: 'Africa/Johannesburg' }));
  const day = sa.getDay(), hr = sa.getHours() + sa.getMinutes() / 60;
  const today = HOURS[day];
  const isOpen = today && hr >= today[0] && hr < today[1];
  $$('.status').forEach((s) => {
    s.classList.add(isOpen ? 'open' : 'closed');
    const label = $('.label', s);
    if (label) label.textContent = isOpen ? `Open now · until ${today[1] > 12 ? today[1] - 12 : today[1]} pm` : 'Closed now · message us on WhatsApp';
  });
  $$('.hours li').forEach((li) => { if (+li.dataset.day === day) li.classList.add('today'); });

  /* ---------- Header, burger, progress, back-to-top ---------- */
  const header = $('header.site'), burger = $('.burger'), menu = $('.menu');
  const bar = $('#progress'), toTop = $('#toTop');
  const onScroll = () => {
    const y = window.scrollY, h = document.documentElement.scrollHeight - innerHeight;
    header && header.classList.toggle('scrolled', y > 40);
    bar && (bar.style.width = (h > 0 ? (y / h) * 100 : 0) + '%');
    toTop && toTop.classList.toggle('show', y > 600);
    const hero = $('.hero');
    if (hero && y < innerHeight) $$('.blob').forEach((b, i) => (b.style.transform = `translateY(${y * (i ? -0.15 : 0.2)}px)`));
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  burger && burger.addEventListener('click', () => {
    burger.classList.toggle('open'); menu.classList.toggle('open');
    burger.setAttribute('aria-expanded', burger.classList.contains('open'));
  });
  $$('.menu a').forEach((a) => a.addEventListener('click', () => { burger.classList.remove('open'); menu.classList.remove('open'); }));
  toTop && toTop.addEventListener('click', () => scrollTo({ top: 0, behavior: 'smooth' }));

  /* ---------- Scroll reveal ---------- */
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: 0.12 });
  $$('.reveal').forEach((el) => io.observe(el));

  /* ---------- Animated counters ---------- */
  const co = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      const el = e.target, end = parseFloat(el.dataset.count), dec = +(el.dataset.dec || 0);
      const t0 = performance.now(), dur = 1600;
      const tick = (t) => {
        const p = Math.min((t - t0) / dur, 1), eased = 1 - Math.pow(1 - p, 3);
        el.textContent = (end * eased).toFixed(dec) + (el.dataset.suffix || '');
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick); co.unobserve(el);
    });
  }, { threshold: 0.6 });
  $$('[data-count]').forEach((el) => co.observe(el));

  /* ---------- Typed headline ---------- */
  const typed = $('#typed');
  if (typed) {
    const words = ['Learner’s licence', 'Driving lessons', 'Your driving test', 'Safe driving for life'];
    let w = 0, c = 0, del = false;
    const loop = () => {
      const word = words[w];
      typed.textContent = word.slice(0, c);
      if (!del && c === word.length) { del = true; return setTimeout(loop, 1600); }
      if (del && c === 0) { del = false; w = (w + 1) % words.length; }
      c += del ? -1 : 1;
      setTimeout(loop, del ? 40 : 85);
    };
    loop();
  }

  /* ---------- 3D tilt on cards ---------- */
  if (matchMedia('(hover:hover)').matches) {
    $$('.card').forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = `perspective(900px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg) translateY(-6px)`;
      });
      card.addEventListener('pointerleave', () => (card.style.transform = ''));
    });
  }

  /* ---------- Button ripple ---------- */
  $$('.btn').forEach((b) => b.addEventListener('click', (e) => {
    const r = b.getBoundingClientRect(), s = Math.max(r.width, r.height);
    const sp = document.createElement('span');
    sp.className = 'ripple';
    sp.style.cssText = `width:${s}px;height:${s}px;left:${e.clientX - r.left - s / 2}px;top:${e.clientY - r.top - s / 2}px`;
    b.appendChild(sp); setTimeout(() => sp.remove(), 700);
  }));

  /* ---------- Review marquee: duplicate for seamless loop ---------- */
  const mq = $('.marquee');
  if (mq) mq.innerHTML += mq.innerHTML;

  /* ---------- Gallery lightbox + hide broken images ---------- */
  $$('img[data-opt]').forEach((img) => img.addEventListener('error', () => {
    img.classList.add('missing');
    const f = img.closest('figure'); if (f) f.classList.add('missing');
  }));
  const lb = $('#lightbox');
  if (lb) {
    $$('.gallery figure').forEach((f) => f.addEventListener('click', () => {
      $('img', lb).src = $('img', f).src; lb.classList.add('show');
    }));
    lb.addEventListener('click', () => lb.classList.remove('show'));
    addEventListener('keydown', (e) => e.key === 'Escape' && lb.classList.remove('show'));
  }

  /* ---------- Contact form -> WhatsApp (or email) ---------- */
  const form = $('#contactForm');
  if (form) {
    const compose = () => {
      const d = Object.fromEntries(new FormData(form));
      return [
        `my name is ${d.name || '(name)'}.`,
        `I'm interested in: ${d.service}.`,
        d.phone ? `My number: ${d.phone}.` : '',
        d.area ? `Pick-up area in Centurion: ${d.area}.` : '',
        d.when ? `Preferred date/time: ${d.when}.` : '',
        d.message ? `Message: ${d.message}` : ''
      ].filter(Boolean).join('\n');
    };
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!form.reportValidity()) return;
      window.open(waLink(compose()), '_blank', 'noopener');
    });
    const mail = $('#mailBtn');
    mail && mail.addEventListener('click', () => {
      if (!form.reportValidity()) return;
      const d = Object.fromEntries(new FormData(form));
      location.href = `mailto:schalksda@icloud.com?subject=${encodeURIComponent('Website enquiry: ' + d.service)}&body=${encodeURIComponent(compose())}`;
    });
    // preselect service from ?service= query
    const q = new URLSearchParams(location.search).get('service');
    if (q) { const sel = $('select[name=service]', form); if (sel) [...sel.options].forEach((o) => { if (o.value === q) sel.value = q; }); }
  }

  const y = $('#year'); if (y) y.textContent = new Date().getFullYear();
})();
