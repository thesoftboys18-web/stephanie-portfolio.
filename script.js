document.addEventListener('DOMContentLoaded', () => {
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const WHATSAPP = '2349040319823';

  /* ---------- 0. Footer year ---------- */
  const yearEl = $('#year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- 1. Toast ---------- */
  const toastEl = $('#toast');
  let toastTimer;
  const toast = (msg) => {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2400);
  };

  /* ---------- 2. Image fallbacks (if a photo is missing) ---------- */
  $$('img[data-fallback]').forEach((img) => {
    const swap = () => {
      const box = document.createElement('div');
      box.className = 'img-fallback';
      box.textContent = img.dataset.fallback;
      box.setAttribute('role', 'img');
      box.setAttribute('aria-label', img.alt);
      img.replaceWith(box);
    };
    if (img.complete && img.naturalWidth === 0) swap();
    else img.addEventListener('error', swap, { once: true });
  });

  /* ---------- 3. Split hero title into letters ---------- */
  let ci = 0;
  $$('[data-split]').forEach((line) => {
    const text = line.textContent;
    line.textContent = '';
    line.setAttribute('aria-hidden', 'true');
    [...text].forEach((ch) => {
      const s = document.createElement('span');
      s.className = 'char' + (ch === ' ' ? ' space' : '');
      s.textContent = ch === ' ' ? ' ' : ch;
      s.style.setProperty('--ci', ci++);
      line.appendChild(s);
    });
  });

  /* ---------- 4. Hero entrance (no loading screen — content shows instantly) ---------- */
  const hero = $('#home');
  requestAnimationFrame(() => setTimeout(() => hero?.classList.add('in'), 80));

  /* ---------- 5. Custom cursor ---------- */
  const dot = $('#cursorDot');
  const ring = $('#cursorRing');
  const label = $('#cursorLabel');
  if (finePointer && dot && ring && !reduceMotion) {
    document.documentElement.classList.add('has-cursor');
    let mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my;
    window.addEventListener('mousemove', (e) => {
      mx = e.clientX; my = e.clientY;
      dot.style.transform = `translate3d(${mx}px, ${my}px, 0)`;
    }, { passive: true });
    const loop = () => {
      rx += (mx - rx) * 0.18;
      ry += (my - ry) * 0.18;
      ring.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
      requestAnimationFrame(loop);
    };
    loop();

    document.addEventListener('mouseover', (e) => {
      const t = e.target.closest('a, button, [data-cursor], .item-card');
      if (t) {
        ring.classList.add('hover');
        label.textContent = t.dataset.cursor || (t.closest('.item-card') && !t.matches('a,button') ? 'View' : '');
      }
    });
    document.addEventListener('mouseout', (e) => {
      const t = e.target.closest('a, button, [data-cursor], .item-card');
      if (t && !t.contains(e.relatedTarget)) {
        ring.classList.remove('hover');
        label.textContent = '';
      }
    });
    window.addEventListener('mousedown', () => ring.classList.add('down'));
    window.addEventListener('mouseup', () => ring.classList.remove('down'));
    document.addEventListener('mouseleave', () => { dot.style.opacity = ring.style.opacity = 0; });
    document.addEventListener('mouseenter', () => { dot.style.opacity = ring.style.opacity = 1; });
  }

  /* ---------- 6. Background spotlight ---------- */
  const bgSpotlight = $('#bgSpotlight');
  const updateSpotlight = (x, y) => {
    if (!bgSpotlight) return;
    bgSpotlight.style.setProperty('--spot-x', `${x}px`);
    bgSpotlight.style.setProperty('--spot-y', `${y}px`);
  };
  window.addEventListener('mousemove', (e) => updateSpotlight(e.clientX, e.clientY), { passive: true });
  window.addEventListener('touchmove', (e) => {
    if (e.touches && e.touches[0]) updateSpotlight(e.touches[0].clientX, e.touches[0].clientY);
  }, { passive: true });

  /* ---------- 7. Particle constellation ---------- */
  const canvas = $('#particles');
  if (canvas && !reduceMotion) {
    const ctx = canvas.getContext('2d');
    let w, h, dpr, pts = [];
    const mouse = { x: -999, y: -999 };
    const resize = () => {
      dpr = Math.min(devicePixelRatio || 1, 2);
      w = canvas.width = innerWidth * dpr;
      h = canvas.height = innerHeight * dpr;
      const n = Math.round(Math.min(70, (innerWidth * innerHeight) / 22000));
      pts = Array.from({ length: n }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.25 * dpr,
        vy: (Math.random() - 0.5) * 0.25 * dpr,
        r: (Math.random() * 1.4 + 0.6) * dpr,
        lime: Math.random() > 0.6
      }));
    };
    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('mousemove', (e) => { mouse.x = e.clientX * dpr; mouse.y = e.clientY * dpr; }, { passive: true });

    let running = true;
    document.addEventListener('visibilitychange', () => {
      running = !document.hidden;
      if (running) requestAnimationFrame(draw);
    });

    const link = 120;
    function draw() {
      if (!running) return;
      ctx.clearRect(0, 0, w, h);
      for (const p of pts) {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > w) p.vx *= -1;
        if (p.y < 0 || p.y > h) p.vy *= -1;
        const dx = p.x - mouse.x, dy = p.y - mouse.y;
        const d = Math.hypot(dx, dy);
        if (d < 140 * dpr && d > 0) { p.x += (dx / d) * 0.8; p.y += (dy / d) * 0.8; }
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.lime ? 'rgba(230,244,74,0.6)' : 'rgba(167,139,250,0.6)';
        ctx.fill();
      }
      for (let i = 0; i < pts.length; i++) {
        for (let j = i + 1; j < pts.length; j++) {
          const a = pts[i], b = pts[j];
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < link * dpr) {
            ctx.strokeStyle = `rgba(167,139,250,${0.14 * (1 - d / (link * dpr))})`;
            ctx.lineWidth = dpr * 0.8;
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
          }
        }
      }
      requestAnimationFrame(draw);
    }
    requestAnimationFrame(draw);
  }

  /* ---------- 8. Scroll: progress bar, nav state, back-to-top, process line ---------- */
  const progress = $('#scrollProgress');
  const navbar = $('#navbar');
  const fabTop = $('#fabTop');
  const processWrap = $('#processTrack');
  const processFill = $('#processFill');
  const processSteps = $$('.process-step');
  let lastY = scrollY;

  const onScroll = () => {
    const y = scrollY;
    const max = document.documentElement.scrollHeight - innerHeight;
    if (progress) progress.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
    navbar?.classList.toggle('scrolled', y > 20);
    const menuOpen = $('#navLinks')?.classList.contains('open');
    navbar?.classList.toggle('hidden-up', !menuOpen && y > 400 && y > lastY + 4);
    if (y < lastY - 4) navbar?.classList.remove('hidden-up');
    lastY = y;
    fabTop?.classList.toggle('show', y > 700);

    if (processWrap && processFill) {
      const r = processWrap.getBoundingClientRect();
      const t = Math.min(1, Math.max(0, (innerHeight * 0.75 - r.top) / (r.height + innerHeight * 0.25)));
      const horizontal = innerWidth >= 768;
      processFill.style.width = horizontal ? `${t * 100}%` : '';
      processFill.style.height = horizontal ? '' : `${t * 100}%`;
      processSteps.forEach((s, i) => s.classList.toggle('lit', t >= (i / processSteps.length) + 0.02));
    }
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  fabTop?.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  /* ---------- 9. Active nav link + sliding indicator ---------- */
  const navLinks = $('#navLinks');
  const indicator = $('#navIndicator');
  const links = $$('a[data-section]', navLinks || document);
  const moveIndicator = (el) => {
    if (!indicator || !el || innerWidth < 768) return;
    indicator.style.width = el.offsetWidth + 'px';
    indicator.style.transform = `translateX(${el.offsetLeft}px)`;
    indicator.style.opacity = 1;
  };
  const setActive = (id) => {
    links.forEach((a) => a.classList.toggle('active', a.dataset.section === id));
    moveIndicator(links.find((a) => a.dataset.section === id));
  };
  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) setActive(e.target.id); });
  }, { rootMargin: '-45% 0px -50% 0px' });
  links.forEach((a) => { const s = document.getElementById(a.dataset.section); if (s) sectionObserver.observe(s); });
  window.addEventListener('resize', () => moveIndicator($('a.active', navLinks || document)));

  /* ---------- 10. Mobile menu ---------- */
  const menuToggle = $('#menuToggle');
  if (menuToggle && navLinks) {
    menuToggle.addEventListener('click', () => {
      const open = navLinks.classList.toggle('open');
      menuToggle.setAttribute('aria-expanded', open);
    });
    $$('a', navLinks).forEach((link) => link.addEventListener('click', () => {
      navLinks.classList.remove('open');
      menuToggle.setAttribute('aria-expanded', 'false');
    }));
  }

  /* ---------- 11. Typewriter rotator ---------- */
  const rotator = $('#rotatorWord');
  const words = ['source products', 'import kitchenware', 'manage sales', 'grow brands', 'usher events', 'deliver nationwide'];
  if (rotator && !reduceMotion) {
    let wi = 0, chars = words[0].length, deleting = true;
    const type = () => {
      const word = words[wi];
      if (deleting) {
        chars--;
        rotator.textContent = word.slice(0, chars);
        if (chars === 0) { deleting = false; wi = (wi + 1) % words.length; }
        setTimeout(type, 40);
      } else {
        const next = words[wi];
        chars++;
        rotator.textContent = next.slice(0, chars);
        if (chars === next.length) { deleting = true; setTimeout(type, 1800); }
        else setTimeout(type, 70);
      }
    };
    setTimeout(type, 1800);
  }

  /* ---------- 12. Scroll reveal (with stagger) + count-up ---------- */
  const animateCount = (el) => {
    const target = +el.dataset.count;
    const comma = el.dataset.format === 'comma';
    if (reduceMotion) { el.textContent = comma ? target.toLocaleString() : target; return; }
    const start = performance.now();
    const dur = 1800;
    const step = (now) => {
      const t = Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - t, 4);
      const v = Math.round(target * eased);
      el.textContent = comma ? v.toLocaleString() : v;
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const siblings = el.parentElement ? [...el.parentElement.children].filter((c) => c.classList.contains('reveal')) : [];
      const idx = Math.max(0, siblings.indexOf(el));
      el.style.setProperty('--rd', `${Math.min(idx, 5) * 0.09}s`);
      el.classList.add('visible');
      $$('[data-count]', el).forEach(animateCount);
      revealObserver.unobserve(el);
    });
  }, { threshold: 0.12 });
  $$('.reveal').forEach((el) => revealObserver.observe(el));

  /* ---------- 13. Hero card parallax + glare ---------- */
  const heroCard = $('#heroVisualCard');
  const jagged = $('#jaggedCutout');
  const glare = $('#frameGlare');
  if (heroCard && jagged && finePointer) {
    heroCard.addEventListener('mousemove', (e) => {
      const r = heroCard.getBoundingClientRect();
      const relX = (e.clientX - r.left) / r.width - 0.5;
      const relY = (e.clientY - r.top) / r.height - 0.5;
      jagged.style.transform = `translate3d(${relX * 22}px, ${relY * 18}px, 0) rotate(${relX * 4}deg)`;
      if (glare) {
        glare.style.setProperty('--gx', `${(relX + 0.5) * 100}%`);
        glare.style.setProperty('--gy', `${(relY + 0.5) * 100}%`);
      }
    });
    heroCard.addEventListener('mouseleave', () => { jagged.style.transform = ''; });
  }

  /* ---------- 14. Magnetic buttons ---------- */
  if (finePointer && !reduceMotion) {
    $$('.magnetic').forEach((btn) => {
      btn.addEventListener('mousemove', (e) => {
        const r = btn.getBoundingClientRect();
        const x = e.clientX - r.left - r.width / 2;
        const y = e.clientY - r.top - r.height / 2;
        btn.style.transform = `translate(${x * 0.25}px, ${y * 0.35}px)`;
      });
      btn.addEventListener('mouseleave', () => { btn.style.transform = ''; });
    });
  }

  /* ---------- 15. Spotlight cards (pointer-follow glow) ---------- */
  $$('.spotlight-card').forEach((card) => {
    card.addEventListener('mousemove', (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - r.left}px`);
      card.style.setProperty('--my', `${e.clientY - r.top}px`);
    });
  });

  /* ---------- 16. 3D tilt catalog cards ---------- */
  if (finePointer && !reduceMotion) {
    $$('.tilt-card').forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;
        card.classList.add('tilting');
        card.style.setProperty('--tilt', `rotateX(${(0.5 - py) * 10}deg) rotateY(${(px - 0.5) * 12}deg) translateY(-4px)`);
        card.style.setProperty('--gx', `${px * 100}%`);
        card.style.setProperty('--gy', `${py * 100}%`);
      });
      card.addEventListener('mouseleave', () => {
        card.classList.remove('tilting');
        card.style.setProperty('--tilt', 'none');
      });
    });
  }

  /* ---------- 17. Marquee: duplicate for seamless loop ---------- */
  $$('[data-marquee]').forEach((track) => { track.innerHTML += track.innerHTML; });

  /* ---------- 18. Catalog filtering ---------- */
  const filterButtons = $$('.filter-btn');
  const itemCards = $$('.item-card');
  const applyFilter = (category) => {
    filterButtons.forEach((b) => {
      const on = b.dataset.filter === category;
      b.classList.toggle('active', on);
      b.setAttribute('aria-selected', on);
    });
    itemCards.forEach((card) => {
      const show = category === 'all' || card.dataset.category === category;
      card.classList.toggle('hidden', !show);
      if (show) {
        card.classList.remove('pop-in');
        void card.offsetWidth;
        card.classList.add('pop-in', 'visible');
      }
    });
  };
  filterButtons.forEach((b) => b.addEventListener('click', () => applyFilter(b.dataset.filter)));
  $$('[data-filter-jump]').forEach((a) => a.addEventListener('click', () => applyFilter(a.dataset.filterJump)));

  /* ---------- 19. Skills explorer ---------- */
  const skillDetail = $('#skillDetail');
  $$('.skill-chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      $$('.skill-chip').forEach((c) => c.classList.remove('active'));
      chip.classList.add('active');
      if (skillDetail) {
        skillDetail.textContent = chip.dataset.desc;
        skillDetail.classList.remove('swap');
        void skillDetail.offsetWidth;
        skillDetail.classList.add('swap');
      }
    });
  });

  /* ---------- 20. Copy buttons ---------- */
  const copyText = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      let ok = false;
      try { ok = document.execCommand('copy'); } catch { ok = false; }
      ta.remove();
      return ok;
    }
  };
  $$('button.copy-btn[data-copy]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const ok = await copyText(btn.dataset.copy);
      toast(ok ? `Copied ${btn.dataset.copy}` : `Copy this: ${btn.dataset.copy}`);
      if (ok) {
        btn.textContent = 'Copied!';
        btn.classList.add('copied');
        setTimeout(() => { btn.textContent = 'Copy'; btn.classList.remove('copied'); }, 1800);
      }
    });
  });

  /* ---------- 21. Inquiry type chips ---------- */
  const typeInput = $('#inquiryType');
  const typeChips = $$('.type-chip');
  const setType = (value) => {
    if (typeInput) typeInput.value = value;
    typeChips.forEach((c) => {
      const on = c.dataset.value === value;
      c.classList.toggle('active', on);
      c.setAttribute('aria-checked', on);
    });
  };
  typeChips.forEach((c) => {
    c.setAttribute('role', 'radio');
    c.addEventListener('click', () => setType(c.dataset.value));
  });
  setType(typeInput?.value || typeChips[0]?.dataset.value);

  /* ---------- 22. Message box: char counter ---------- */
  const messageBox = $('#clientMessage');
  const charCount = $('#charCount');
  const updateCount = () => {
    if (charCount && messageBox) charCount.textContent = `${messageBox.value.length} / ${messageBox.maxLength}`;
  };
  messageBox?.addEventListener('input', updateCount);

  /* ---------- 23. Inquiry basket ---------- */
  const basket = new Map();
  try {
    const saved = JSON.parse(localStorage.getItem('stephBasket') || '[]');
    saved.forEach(([k, v]) => basket.set(k, v));
  } catch { /* storage unavailable */ }

  const basketBtn = $('#basketBtn');
  const basketCount = $('#basketCount');
  const drawer = $('#drawer');
  const overlay = $('#drawerOverlay');
  const drawerList = $('#drawerList');
  const formBasket = $('#formBasket');
  const formBasketList = $('#formBasketList');

  const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const renderBasket = () => {
    const total = [...basket.values()].reduce((a, b) => a + b, 0);
    if (basketCount) {
      basketCount.textContent = total;
      basketCount.classList.toggle('show', total > 0);
    }
    drawer?.classList.toggle('empty', basket.size === 0);
    const mbCount = $('#mbCount');
    if (mbCount) { mbCount.textContent = total; mbCount.hidden = total === 0; }
    if (drawerList) {
      drawerList.innerHTML = [...basket.entries()].map(([name, qty]) => `
        <li class="drawer-item" data-name="${esc(name)}">
          <div><strong>${esc(name)}</strong><small style="color:var(--text-muted)">Qty for quote</small></div>
          <div class="qty">
            <button type="button" data-step="-1" aria-label="Decrease">−</button>
            <span>${qty}</span>
            <button type="button" data-step="1" aria-label="Increase">+</button>
          </div>
        </li>`).join('');
    }
    if (formBasket && formBasketList) {
      formBasket.hidden = basket.size === 0;
      formBasketList.innerHTML = [...basket.entries()].map(([n, q]) => `<li><span>${esc(n)}</span><b>× ${q}</b></li>`).join('');
    }
    $$('.btn-add').forEach((b) => {
      const inList = basket.has(b.dataset.add);
      b.textContent = inList ? `✓ Added (${basket.get(b.dataset.add)})` : '+ Add';
      b.classList.toggle('added', inList);
    });
    try { localStorage.setItem('stephBasket', JSON.stringify([...basket.entries()])); } catch { /* ignore */ }
  };

  const flyToBasket = (from) => {
    if (reduceMotion || !basketBtn) return;
    const a = from.getBoundingClientRect();
    const mb = $('#mbList');
    const target = mb && mb.offsetParent ? mb : basketBtn;
    const b = target.getBoundingClientRect();
    const d = document.createElement('span');
    d.className = 'fly-dot';
    d.style.left = `${a.left + a.width / 2 - 7}px`;
    d.style.top = `${a.top + a.height / 2 - 7}px`;
    document.body.appendChild(d);
    requestAnimationFrame(() => {
      d.style.transform = `translate(${b.left + b.width / 2 - (a.left + a.width / 2)}px, ${b.top + b.height / 2 - (a.top + a.height / 2)}px) scale(0.5)`;
      d.style.opacity = '0.3';
    });
    setTimeout(() => {
      d.remove();
      basketBtn.classList.remove('bump');
      void basketBtn.offsetWidth;
      basketBtn.classList.add('bump');
    }, 700);
  };

  $$('.btn-add').forEach((btn) => {
    btn.addEventListener('click', () => {
      const name = btn.dataset.add;
      basket.set(name, (basket.get(name) || 0) + 1);
      renderBasket();
      flyToBasket(btn);
      toast(`Added ${name} — open your list to send`);
    });
  });

  drawerList?.addEventListener('click', (e) => {
    const step = e.target.closest('[data-step]');
    if (!step) return;
    const name = step.closest('.drawer-item').dataset.name;
    const key = [...basket.keys()].find((k) => esc(k) === name || k === name);
    if (!key) return;
    const next = basket.get(key) + Number(step.dataset.step);
    if (next <= 0) basket.delete(key); else basket.set(key, next);
    renderBasket();
  });

  const openDrawer = () => {
    drawer?.classList.add('open');
    overlay?.classList.add('open');
    drawer?.setAttribute('aria-hidden', 'false');
    $('#drawerClose')?.focus();
  };
  const closeDrawer = () => {
    drawer?.classList.remove('open');
    overlay?.classList.remove('open');
    drawer?.setAttribute('aria-hidden', 'true');
  };
  basketBtn?.addEventListener('click', openDrawer);
  $('#mbList')?.addEventListener('click', openDrawer);
  $('#drawerBrowse')?.addEventListener('click', closeDrawer);
  overlay?.addEventListener('click', closeDrawer);
  $('#drawerClose')?.addEventListener('click', closeDrawer);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeDrawer(); });
  $('#drawerClear')?.addEventListener('click', () => { basket.clear(); renderBasket(); toast('List cleared'); });
  $('#drawerCheckout')?.addEventListener('click', () => {
    closeDrawer();
    setType('Imported Kitchen & Home Utensils Order');
    $('#contact')?.scrollIntoView({ behavior: 'smooth' });
    setTimeout(() => $('#clientName')?.focus({ preventScroll: true }), 700);
  });

  renderBasket();

  /* ---------- 24. Catalog "quote" buttons prefill the form ---------- */
  $$('.btn-card-action').forEach((btn) => {
    btn.addEventListener('click', () => {
      const itemTitle = btn.dataset.order;
      if (btn.dataset.type) setType(btn.dataset.type);
      if (messageBox) {
        messageBox.value = `Hello Stephanie, I would like details on: ${itemTitle}. Please share pricing, availability, or next steps.`;
        updateCount();
      }
      $('#contact')?.scrollIntoView({ behavior: 'smooth' });
      setTimeout(() => $('#clientName')?.focus({ preventScroll: true }), 700);
    });
  });

  /* ---------- 25. Confetti ---------- */
  const confetti = (x, y) => {
    if (reduceMotion) return;
    const colors = ['#e6f44a', '#a78bfa', '#ffffff', '#ff7ab6'];
    for (let i = 0; i < 70; i++) {
      const c = document.createElement('span');
      c.className = 'confetti';
      c.style.left = x + 'px';
      c.style.top = y + 'px';
      c.style.background = colors[i % colors.length];
      document.body.appendChild(c);
      const angle = Math.random() * Math.PI * 2;
      const v = 6 + Math.random() * 10;
      let vx = Math.cos(angle) * v, vy = Math.sin(angle) * v - 8;
      let px = 0, py = 0, rot = Math.random() * 360, life = 0;
      const fall = () => {
        vy += 0.45; vx *= 0.98;
        px += vx; py += vy; rot += 12; life++;
        c.style.transform = `translate(${px}px, ${py}px) rotate(${rot}deg)`;
        c.style.opacity = Math.max(0, 1 - life / 90);
        if (life < 90) requestAnimationFrame(fall); else c.remove();
      };
      requestAnimationFrame(fall);
    }
  };

  /* ---------- 26. Send to WhatsApp ---------- */
  const inquiryForm = $('#inquiryForm');
  if (inquiryForm) {
    inquiryForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const nameField = $('#clientName');
      const name = nameField.value.trim();
      const message = messageBox.value.trim();
      let bad = false;

      [[nameField, name], [messageBox, message || (basket.size ? 'list' : '')]].forEach(([field, val]) => {
        const wrap = field.closest('.field');
        wrap.classList.remove('error');
        if (!val) { void wrap.offsetWidth; wrap.classList.add('error'); bad = true; }
      });
      if (bad) { toast('Please add your name and a short message'); return; }

      const items = [...basket.entries()].map(([n, q]) => `• ${n} × ${q}`).join('\n');
      const whatsappText = encodeURIComponent(
        `Hello Stephanie! My name is ${name}.\n` +
        `Inquiry Type: ${typeInput.value}\n` +
        (items ? `Items:\n${items}\n` : '') +
        (message ? `Details: ${message}` : '')
      );

      const sendBtn = $('.send-btn', inquiryForm);
      const r = sendBtn.getBoundingClientRect();
      confetti(r.left + r.width / 2, r.top + r.height / 2);
      sendBtn.classList.add('sent');
      $('.send-label', sendBtn).textContent = 'Opening WhatsApp…';
      setTimeout(() => {
        sendBtn.classList.remove('sent');
        $('.send-label', sendBtn).textContent = 'Send via WhatsApp';
      }, 2500);

      window.open(`https://wa.me/${WHATSAPP}?text=${whatsappText}`, '_blank', 'noopener');
    });

    $$('.field input, .field textarea', inquiryForm).forEach((f) =>
      f.addEventListener('input', () => f.closest('.field').classList.remove('error'))
    );
  }
  /* ---------- 27. Mobile action bar: tuck away while typing ---------- */
  const mobileBar = $('.mobile-bar');
  document.addEventListener('focusin', (e) => {
    if (e.target.matches('input, textarea')) mobileBar?.classList.add('tuck');
  });
  document.addEventListener('focusout', () => mobileBar?.classList.remove('tuck'));

  /* ---------- 28. Save contact (downloads a vCard) ---------- */
  const saveContact = () => {
    const vcf = [
      'BEGIN:VCARD',
      'VERSION:3.0',
      'N:Ejiogu;Onyinyechi Stephanie;;;',
      'FN:Ejiogu Onyinyechi Stephanie',
      'TITLE:Sales, Product Management & Import Supply',
      'TEL;TYPE=CELL,VOICE:+2349040319823',
      'EMAIL;TYPE=WORK:Stephanie.ejiogu3@gmail.com',
      'EMAIL;TYPE=HOME:stephqnieejiogu963@gmail.com',
      location.protocol.startsWith('http') ? `URL:${location.origin}${location.pathname}` : '',
      'NOTE:Imported kitchen & home supply • Sales & product management • Event ushering',
      'END:VCARD'
    ].filter(Boolean).join('\r\n');
    const blob = new Blob([vcf], { type: 'text/vcard' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'Stephanie Ejiogu.vcf';
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
    toast('Contact card downloaded — open it to save');
  };
  $$('.save-contact').forEach((b) => b.addEventListener('click', saveContact));

  /* ---------- 29. Referral sharing ---------- */
  const pageUrl = location.protocol.startsWith('http') ? location.href.split('#')[0] : 'https://wa.me/' + WHATSAPP;
  const referMsgs = {
    kitchen: `Hi! If you need quality cookware, blenders, kettles or kitchen utensils, check out Stephanie — she supplies 2,000+ customers nationwide and delivers anywhere.\n${pageUrl}`,
    hire: `Hi! If your team needs someone strong in sales and product management, look at Stephanie Ejiogu — great with customers and buying & selling.\n${pageUrl}`,
    event: `Hi! For polished, professional event ushering, I recommend Stephanie Ejiogu.\n${pageUrl}`
  };
  let referKey = 'kitchen';
  const referPreview = $('#referPreview');
  const showRefer = () => {
    if (!referPreview) return;
    referPreview.textContent = referMsgs[referKey];
    referPreview.classList.remove('swap');
    void referPreview.offsetWidth;
    referPreview.classList.add('swap');
  };
  $$('.refer-tab').forEach((t) => t.addEventListener('click', () => {
    $$('.refer-tab').forEach((x) => { x.classList.toggle('active', x === t); x.setAttribute('aria-selected', x === t); });
    referKey = t.dataset.msg;
    showRefer();
  }));
  showRefer();

  $('#referWhatsApp')?.addEventListener('click', (e) => {
    window.open(`https://wa.me/?text=${encodeURIComponent(referMsgs[referKey])}`, '_blank', 'noopener');
    const r = e.currentTarget.getBoundingClientRect();
    confetti(r.left + r.width / 2, r.top + r.height / 2);
    toast('Thank you for the referral! 💛');
  });
  $('#referCopy')?.addEventListener('click', async (e) => {
    const ok = await copyText(pageUrl);
    toast(ok ? 'Link copied — paste it anywhere' : pageUrl);
    if (ok) { e.currentTarget.textContent = 'Copied ✓'; setTimeout(() => { $('#referCopy').textContent = 'Copy link'; }, 1800); }
  });
  const nativeBtn = $('#referNative');
  if (nativeBtn && navigator.share) {
    nativeBtn.hidden = false;
    nativeBtn.addEventListener('click', () => {
      navigator.share({ title: 'Stephanie Ejiogu', text: referMsgs[referKey].replace(pageUrl, '').trim(), url: pageUrl }).catch(() => {});
    });
  }

  /* ---------- 30. Star review prompt ---------- */
  const starBtns = $$('#stars button');
  const paintStars = (n) => starBtns.forEach((b) => b.classList.toggle('on', +b.dataset.star <= n));
  starBtns.forEach((b) => {
    b.setAttribute('role', 'radio');
    b.addEventListener('mouseenter', () => paintStars(+b.dataset.star));
    b.addEventListener('focus', () => paintStars(+b.dataset.star));
    b.addEventListener('click', () => {
      const n = +b.dataset.star;
      paintStars(n);
      starBtns.forEach((x) => x.setAttribute('aria-checked', x === b));
      const msg = `Hi Stephanie! I'd rate my experience ${'⭐'.repeat(n)} (${n}/5).\nMy review: `;
      setTimeout(() => window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener'), 350);
      toast('Opening WhatsApp so you can add a few words');
    });
  });
  $('#stars')?.addEventListener('mouseleave', () => {
    const chosen = starBtns.find((x) => x.getAttribute('aria-checked') === 'true');
    paintStars(chosen ? +chosen.dataset.star : 0);
  });

  /* ---------- 31. FAQ: keep one open at a time ---------- */
  $$('.faq-item').forEach((d) => d.addEventListener('toggle', () => {
    if (d.open) $$('.faq-item').forEach((o) => { if (o !== d) o.open = false; });
  }));
});
