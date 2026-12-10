/* =========================================================
   СмайлНова — интерактив и анимации
   ========================================================= */
(function () {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  /* ---------- Загрузочная последовательность первого экрана ---------- */
  // Ждём шрифт заголовка (не дольше 1,5 с), чтобы анимация не «прыгала» при смене шрифта
  const startIntro = () => document.body.classList.add('is-loaded');
  const fontLink = document.querySelector('link[href*="fonts.googleapis"]');
  const fontsReady = new Promise(resolve => {
    if (!document.fonts || !fontLink) return resolve();
    const loadFace = () => document.fonts.load('600 1em Unbounded').then(resolve, resolve);
    if (fontLink.sheet && fontLink.media === 'all') loadFace();
    else { fontLink.addEventListener('load', loadFace); fontLink.addEventListener('error', resolve); }
  });
  Promise.race([fontsReady, new Promise(r => setTimeout(r, 1500))]).then(startIntro);

  /* ---------- Шапка, прогресс прокрутки, плавающая кнопка ---------- */
  const header = $('.header');
  const progress = $('.progress span');
  const stickyCta = $('.sticky-cta');
  const hero = $('.hero');
  const booking = $('#booking');

  let ticking = false;
  const onScroll = () => {
    const y = window.scrollY;
    header.classList.toggle('is-scrolled', y > 20);
    const max = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.transform = `scaleX(${max > 0 ? Math.min(1, y / max) : 0})`;

    if (stickyCta) {
      const pastHero = y > hero.offsetHeight * 0.8;
      const b = booking.getBoundingClientRect();
      const atBooking = b.top < window.innerHeight && b.bottom > 0;
      stickyCta.classList.toggle('is-shown', pastHero && !atBooking);
    }
    ticking = false;
  };
  window.addEventListener('scroll', () => {
    if (!ticking) { requestAnimationFrame(onScroll); ticking = true; }
  }, { passive: true });
  onScroll();

  /* Подсветка активного пункта меню */
  const navLinks = $$('.nav a');
  const sectionObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const id = entry.target.id;
      navLinks.forEach(a => a.classList.toggle('is-active', a.getAttribute('href') === '#' + id));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  ['services', 'fear', 'tech', 'doctors', 'reviews', 'booking'].forEach(id => {
    const el = document.getElementById(id);
    if (el) sectionObserver.observe(el);
  });

  /* ---------- Мобильное меню ---------- */
  const burger = $('.burger');
  const mobileMenu = $('#mobileMenu');
  const setMenu = open => {
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
    mobileMenu.hidden = !open;
    document.body.style.overflow = open ? 'hidden' : '';
  };
  burger.addEventListener('click', () => setMenu(burger.getAttribute('aria-expanded') !== 'true'));
  mobileMenu.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !mobileMenu.hidden) { setMenu(false); burger.focus(); }
  });
  window.addEventListener('resize', () => { if (window.innerWidth > 1080 && !mobileMenu.hidden) setMenu(false); });

  /* ---------- Появление блоков при прокрутке ---------- */
  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
  $$('[data-reveal]').forEach(el => revealObserver.observe(el));

  /* ---------- Частицы на первом экране ---------- */
  (function particles() {
    const canvas = $('.hero__particles');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let w, h, dpr, dots = [], running = true, mx = 0, my = 0, tx = 0, ty = 0;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.min(110, Math.round((w * h) / 12000));
      dots = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() * 1.5 + 0.3,
        vy: -(Math.random() * 0.22 + 0.04),
        vx: (Math.random() - 0.5) * 0.08,
        z: Math.random() * 0.9 + 0.1,
        tw: Math.random() * Math.PI * 2
      }));
    };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      tx += (mx - tx) * 0.05; ty += (my - ty) * 0.05;
      for (const d of dots) {
        d.y += d.vy; d.x += d.vx; d.tw += 0.02;
        if (d.y < -10) { d.y = h + 10; d.x = Math.random() * w; }
        if (d.x < -10) d.x = w + 10; else if (d.x > w + 10) d.x = -10;
        const a = (0.35 + Math.sin(d.tw) * 0.3) * d.z;
        const px = d.x + tx * d.z * 18, py = d.y + ty * d.z * 18;
        ctx.beginPath();
        ctx.fillStyle = `rgba(101,245,255,${a.toFixed(3)})`;
        ctx.arc(px, py, d.r * (d.z + 0.4), 0, Math.PI * 2);
        ctx.fill();
        if (d.r > 1.45) {
          ctx.beginPath();
          ctx.fillStyle = `rgba(0,220,235,${(a * 0.18).toFixed(3)})`;
          ctx.arc(px, py, d.r * 5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      if (running) requestAnimationFrame(draw);
    };

    resize();
    window.addEventListener('resize', resize);
    if (reduceMotion) { running = false; draw(); return; }

    window.addEventListener('pointermove', e => {
      mx = (e.clientX / window.innerWidth - 0.5) * 2;
      my = (e.clientY / window.innerHeight - 0.5) * 2;
    }, { passive: true });

    new IntersectionObserver(([entry]) => {
      const was = running;
      running = entry.isIntersecting;
      if (running && !was) requestAnimationFrame(draw);
    }).observe(canvas);
    requestAnimationFrame(draw);
  })();

  /* ---------- Шкала страха + кардиомонитор ---------- */
  const fearAnswers = [
    {
      max: 2, status: 'Спокоен',
      title: 'Вы спокойны — отлично',
      text: 'Приходите на осмотр и профессиональную гигиену раз в полгода: так лечить почти ничего не придётся. Мы всё равно спросим, комфортно ли вам, на каждом этапе.'
    },
    {
      max: 5, status: 'Лёгкое волнение',
      title: 'Немного тревожно — это нормально',
      text: 'Подберём анестезию, которая начинает действовать без ощущения укола, и будем объяснять каждый шаг до того, как его сделать.'
    },
    {
      max: 8, status: 'Волнуется',
      title: 'Страшно — мы это понимаем',
      text: 'Начнём со знакомства без кресла: обсудим всё за чашкой чая. Лечение — только с компьютерной анестезией и стоп-сигналом, который контролируете вы.'
    },
    {
      max: 10, status: 'Сильный стресс',
      title: 'Очень страшно? Можно проспать всё лечение',
      text: 'Анестезиолог погрузит вас в медикаментозный сон: вы заснёте и проснётесь, когда работа будет закончена. Всё это время за вашим состоянием следит аппаратура и врач.'
    }
  ];

  const range = $('#fearRange');
  const fearValue = $('#fearValue');
  const fearAnswer = $('.fear__answer');
  const fearTitle = $('#fearTitle');
  const fearText = $('#fearText');
  const statusEl = $('#monitorStatus');
  const bpmEl = $('#bpm');
  const rules = $('.rules');
  const ruleItems = $$('.rule');
  const anxiousToggle = $('#fAnxious');
  let anxiousTouched = false;
  if (anxiousToggle) anxiousToggle.addEventListener('change', () => { anxiousTouched = true; });

  let fear = Number(range.value);
  let targetBpm = 62 + fear * 6.6;
  let currentBpm = targetBpm;
  let lastBucket = -1;

  const updateFear = () => {
    fear = Number(range.value);
    range.style.setProperty('--p', (fear / 10) * 100 + '%');
    range.setAttribute('aria-valuetext', `${fear} из 10`);
    fearValue.innerHTML = `${fear}<small> из 10</small>`;
    targetBpm = 62 + fear * 6.6;

    const bucket = fearAnswers.findIndex(a => fear <= a.max);
    if (bucket !== lastBucket) {
      const a = fearAnswers[bucket];
      fearTitle.textContent = a.title;
      fearText.textContent = a.text;
      statusEl.textContent = a.status;
      fearAnswer.classList.remove('is-changing');
      void fearAnswer.offsetWidth; // перезапуск анимации
      fearAnswer.classList.add('is-changing');
      lastBucket = bucket;
    }

    ruleItems.forEach(li => li.classList.toggle('is-on', fear >= Number(li.dataset.min)));
    rules.classList.add('is-filtered');

    if (anxiousToggle && !anxiousTouched) anxiousToggle.checked = fear >= 8;
    if (reduceMotion) { currentBpm = targetBpm; bpmEl.textContent = Math.round(currentBpm); ecg.redrawStatic(); }
  };

  const ecg = (function () {
    const canvas = $('#ecg');
    const ctx = canvas.getContext('2d');
    let w = 0, h = 0, dpr = 1, buf = new Float32Array(0), head = 0, phase = 0, running = false, last = 0;
    const SPEED = 150; // px в секунду

    const g = (x, mu, s, a) => a * Math.exp(-((x - mu) ** 2) / (2 * s * s));
    const shape = p =>
      g(p, 0.10, 0.025, 0.12) +
      g(p, 0.22, 0.008, -0.12) +
      g(p, 0.25, 0.011, 1) +
      g(p, 0.285, 0.010, -0.28) +
      g(p, 0.45, 0.045, 0.26);

    const sample = dt => {
      phase = (phase + (currentBpm / 60) * dt) % 1;
      const amp = 0.62 + fear * 0.035;
      const noise = (Math.random() - 0.5) * fear * 0.012;
      return shape(phase) * amp + noise;
    };

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = Math.max(1, Math.round(canvas.clientWidth));
      h = Math.max(1, Math.round(canvas.clientHeight));
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const old = buf;
      buf = new Float32Array(w).fill(NaN);
      // заполняем экран сразу, чтобы монитор не был пустым
      for (let i = 0; i < w; i++) buf[i] = i < old.length && !isNaN(old[i]) ? old[i] : sample(1 / SPEED);
      head = head % w;
      draw();
    };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      const mid = h * 0.6, scale = h * 0.42, gap = 26;
      ctx.lineWidth = 2;
      ctx.lineJoin = 'round';
      ctx.strokeStyle = '#65F5FF';
      ctx.shadowColor = '#00DCEB';
      ctx.shadowBlur = 10;
      ctx.beginPath();
      let pen = false;
      for (let x = 0; x < w; x++) {
        const ahead = (x - head + w) % w;
        if ((ahead > 0 && ahead < gap) || isNaN(buf[x])) { pen = false; continue; }
        const y = mid - buf[x] * scale;
        if (!pen) { ctx.moveTo(x, y); pen = true; } else ctx.lineTo(x, y);
        if (x === head) pen = false;
      }
      ctx.stroke();
      // светящаяся «голова» луча
      if (running) {
        const hy = mid - buf[head] * scale;
        ctx.shadowBlur = 18;
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath(); ctx.arc(head, hy, 3, 0, Math.PI * 2); ctx.fill();
      }
      ctx.shadowBlur = 0;
    };

    const loop = now => {
      if (!running) return;
      const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
      last = now;
      currentBpm += (targetBpm - currentBpm) * Math.min(1, dt * 2.2);
      bpmEl.textContent = Math.round(currentBpm);
      let steps = Math.max(1, Math.round(SPEED * dt));
      while (steps--) {
        head = (head + 1) % w;
        buf[head] = sample(1 / SPEED);
      }
      draw();
      requestAnimationFrame(loop);
    };

    const start = () => {
      if (running || reduceMotion) return;
      running = true; last = performance.now();
      requestAnimationFrame(loop);
    };
    const stop = () => { running = false; };

    const redrawStatic = () => {
      phase = 0;
      for (let i = 0; i < w; i++) buf[i] = sample(1 / SPEED);
      draw();
    };

    window.addEventListener('resize', resize);
    resize();
    new IntersectionObserver(([entry]) => (entry.isIntersecting ? start() : stop())).observe(canvas);
    return { redrawStatic };
  })();

  range.addEventListener('input', updateFear);
  updateFear();
  rules.classList.remove('is-filtered'); // до первого касания все пункты в полную силу
  range.addEventListener('input', () => rules.classList.add('is-filtered'), { once: true });

  /* ---------- Вкладки услуг ---------- */
  const tabs = $$('.svc__tab');
  const tabList = $('.svc__tabs');
  const selectTab = (tab, focus) => {
    tabs.forEach(t => {
      const on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
    });
    if (focus) tab.focus({ preventScroll: true });
    // на телефоне прокручиваем ленту вкладок к выбранной
    if (tabList.scrollWidth > tabList.clientWidth) {
      tabList.scrollTo({ left: tab.offsetLeft - 16, behavior: reduceMotion ? 'auto' : 'smooth' });
    }
  };
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => selectTab(tab, false));
    tab.addEventListener('keydown', e => {
      let next = null;
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') next = tabs[(i + 1) % tabs.length];
      if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') next = tabs[(i - 1 + tabs.length) % tabs.length];
      if (e.key === 'Home') next = tabs[0];
      if (e.key === 'End') next = tabs[tabs.length - 1];
      if (next) { e.preventDefault(); selectTab(next, true); }
    });
  });

  /* Кнопка «Записаться» в услуге подставляет направление в форму */
  const serviceSelect = $('#fService');
  $$('[data-service]').forEach(btn => {
    btn.addEventListener('click', () => {
      const opt = Array.from(serviceSelect.options).find(o => o.text === btn.dataset.service);
      if (opt) serviceSelect.value = opt.value;
    });
  });

  /* ---------- Счётчики ---------- */
  const animateCount = el => {
    const target = parseFloat(el.dataset.count);
    const decimals = Number(el.dataset.decimals || 0);
    const suffix = el.dataset.suffix || '';
    const fmt = v => v.toLocaleString('ru-RU', { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) + suffix;
    if (reduceMotion) { el.textContent = fmt(target); return; }
    const dur = 1800, t0 = performance.now();
    const tick = now => {
      const p = Math.min(1, (now - t0) / dur);
      const eased = 1 - Math.pow(2, -10 * p);
      el.textContent = fmt(p === 1 ? target : target * eased);
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  const countObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) { animateCount(entry.target); countObserver.unobserve(entry.target); }
    });
  }, { threshold: 0.6 });
  $$('[data-count]').forEach(el => countObserver.observe(el));

  /* ---------- Индикатор сканирования ---------- */
  (function scanReadout() {
    const el = $('#scanPct');
    if (!el) return;
    if (reduceMotion) { el.textContent = '100'; return; }
    let on = false;
    const loop = now => {
      if (!on) return;
      el.textContent = Math.floor(((now % 4500) / 4500) * 100);
      requestAnimationFrame(loop);
    };
    new IntersectionObserver(([entry]) => {
      const was = on; on = entry.isIntersecting;
      if (on && !was) requestAnimationFrame(loop);
    }).observe(el);
  })();

  /* ---------- Карусель отзывов ---------- */
  (function reviews() {
    const track = $('.reviews__track');
    const [prev, next] = $$('.arrow');
    if (!track) return;
    const step = () => {
      const card = track.querySelector('.review');
      const gap = parseFloat(getComputedStyle(track).columnGap) || 24;
      return card.getBoundingClientRect().width + gap;
    };
    const update = () => {
      prev.disabled = track.scrollLeft <= 4;
      next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 4;
    };
    prev.addEventListener('click', () => track.scrollBy({ left: -step(), behavior: 'smooth' }));
    next.addEventListener('click', () => track.scrollBy({ left: step(), behavior: 'smooth' }));
    track.addEventListener('scroll', () => requestAnimationFrame(update), { passive: true });
    track.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight') { e.preventDefault(); next.click(); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); prev.click(); }
    });
    window.addEventListener('resize', update);
    update();
  })();

  /* ---------- Форма записи ---------- */
  (function bookingForm() {
    const form = $('#bookingForm');
    const success = $('#formSuccess');
    const phone = $('#fPhone');
    const name = $('#fName');
    const consent = $('#fConsent');
    const consentError = $('.field__error--consent');

    const formatPhone = value => {
      let d = value.replace(/\D/g, '');
      if (!d) return '';
      if (d[0] === '8') d = '7' + d.slice(1);
      if (d[0] !== '7') d = '7' + d;
      d = d.slice(0, 11);
      let out = '+7';
      if (d.length > 1) out += ' (' + d.slice(1, 4);
      if (d.length >= 4) out += ')';
      if (d.length > 4) out += ' ' + d.slice(4, 7);
      if (d.length > 7) out += '-' + d.slice(7, 9);
      if (d.length > 9) out += '-' + d.slice(9, 11);
      return out;
    };
    phone.addEventListener('input', () => { phone.value = formatPhone(phone.value); });
    phone.addEventListener('focus', () => { if (!phone.value) phone.value = '+7 ('; });
    phone.addEventListener('blur', () => { if (phone.value.replace(/\D/g, '').length <= 1) phone.value = ''; });

    const setError = (input, msg) => {
      const field = input.closest('.field');
      field.classList.toggle('has-error', !!msg);
      field.querySelector('.field__error').textContent = msg || '';
      input.setAttribute('aria-invalid', msg ? 'true' : 'false');
    };

    const validate = () => {
      let ok = true;
      if (name.value.trim().length < 2) { setError(name, 'Напишите имя, чтобы администратор знал, как к вам обращаться'); ok = false; }
      else setError(name, '');
      if (phone.value.replace(/\D/g, '').length !== 11) { setError(phone, 'Введите номер полностью: +7 и ещё 10 цифр'); ok = false; }
      else setError(phone, '');
      if (!consent.checked) { consentError.textContent = 'Отметьте согласие, без него мы не можем принять заявку'; ok = false; }
      else consentError.textContent = '';
      return ok;
    };

    [name, phone].forEach(el => el.addEventListener('input', () => {
      if (el.closest('.field').classList.contains('has-error')) validate();
    }));
    consent.addEventListener('change', () => { if (consent.checked) consentError.textContent = ''; });

    /*
      Отправка заявки. Сейчас данные никуда не уходят — показывается сообщение об успехе.
      Чтобы заявки приходили, замените тело функции на запрос к вашему серверу
      (например, обработчик, который пересылает заявку в Telegram или на почту).
      Токены и ключи храните только на сервере, не в этом файле.
    */
    const sendLead = data => new Promise(resolve => setTimeout(() => resolve(data), 700));

    form.addEventListener('submit', e => {
      e.preventDefault();
      if (!validate()) {
        const firstBad = form.querySelector('[aria-invalid="true"]') || (consent.checked ? null : consent);
        if (firstBad) firstBad.focus();
        return;
      }
      const btn = form.querySelector('[type="submit"]');
      btn.disabled = true;
      btn.textContent = 'Отправляем…';
      sendLead(Object.fromEntries(new FormData(form))).then(() => {
        form.hidden = true;
        success.hidden = false;
        success.focus();
        btn.disabled = false;
        btn.textContent = 'Отправить заявку';
      });
    });

    $('#formReset').addEventListener('click', () => {
      form.reset();
      anxiousTouched = false;
      success.hidden = true;
      form.hidden = false;
      name.focus();
    });
  })();

  /* ---------- Год в подвале ---------- */
  const year = $('#year');
  if (year) year.textContent = new Date().getFullYear();
})();
