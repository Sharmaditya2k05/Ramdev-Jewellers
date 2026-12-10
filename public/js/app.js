/* Ramdev Jewellers — progressive enhancement. Every page works without this file. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const inr = (n) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(Math.round(n || 0));

  /* ── toast ───────────────────────────────────────── */
  const toastEl = $('[data-toast]');
  let toastT;
  function toast(html) {
    if (!toastEl) return;
    toastEl.querySelector('span').innerHTML = html;
    toastEl.classList.add('on');
    clearTimeout(toastT);
    toastT = setTimeout(() => toastEl.classList.remove('on'), 3200);
  }
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

  /* ── header: solid on scroll, tuck away on scroll down ─ */
  const hdr = $('[data-hdr]');
  if (hdr) {
    let lastY = scrollY;
    const onScroll = () => {
      const y = scrollY;
      hdr.classList.toggle('solid', y > 30);
      hdr.classList.toggle('tuck', y > 400 && y > lastY && !document.body.classList.contains('menu-open'));
      lastY = y;
    };
    addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ── full-screen menu ────────────────────────────── */
  const menu = $('[data-menu]');
  const openBtn = $('[data-menu-open]');
  function setMenu(open) {
    if (!menu) return;
    menu.classList.toggle('open', open);
    menu.setAttribute('aria-hidden', String(!open));
    openBtn?.setAttribute('aria-expanded', String(open));
    document.body.classList.toggle('menu-open', open);
    if (open) setTimeout(() => menu.querySelector('a')?.focus(), 300);
    else openBtn?.focus();
  }
  openBtn?.addEventListener('click', () => setMenu(true));
  $('[data-menu-close]')?.addEventListener('click', () => setMenu(false));
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && menu?.classList.contains('open')) setMenu(false); });

  /* ── spotlight follows the cursor ─────────────────── */
  if (fine && !reduce) {
    $$('[data-spotlight]').forEach((el) => {
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        el.style.setProperty('--sx', `${e.clientX - r.left}px`);
        el.style.setProperty('--sy', `${e.clientY - r.top}px`);
      });
    });
  }

  /* ── reveal on scroll ────────────────────────────── */
  const io = 'IntersectionObserver' in window
    ? new IntersectionObserver((entries) => entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }), { threshold: 0.12, rootMargin: '0px 0px -40px 0px' })
    : null;
  const observe = (root = document) => $$('[data-reveal]:not(.in)', root).forEach((el) => (io ? io.observe(el) : el.classList.add('in')));
  observe();

  /* ── craft: four steps, advancing while on screen ── */
  const craft = $('[data-craft]');
  if (craft) {
    const btns = $$('button', craft);
    const imgs = $$('[data-craft-photos] img');
    let at = 0, timer, visible = false;
    const show = (n) => {
      at = n;
      btns.forEach((b, i) => { b.classList.toggle('on', i === n); b.setAttribute('aria-pressed', String(i === n)); });
      imgs.forEach((im, i) => im.classList.toggle('on', i === n));
      clearTimeout(timer);
      if (visible && !reduce) timer = setTimeout(() => show((at + 1) % btns.length), 4200);
    };
    btns.forEach((b, i) => b.addEventListener('click', () => show(i)));
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([en]) => { visible = en.isIntersecting; show(at); }, { threshold: 0.3 }).observe(craft);
    }
  }

  /* ── the tray: drag to scroll, arrows, progress ─── */
  const tray = $('[data-tray]');
  if (tray) {
    const bar = $('[data-tray-bar]');
    const step = () => (tray.querySelector('.pc')?.offsetWidth || 300) + 24;
    $('[data-tray-prev]')?.addEventListener('click', () => tray.scrollBy({ left: -step() * 2, behavior: 'smooth' }));
    $('[data-tray-next]')?.addEventListener('click', () => tray.scrollBy({ left: step() * 2, behavior: 'smooth' }));
    const progress = () => {
      if (!bar) return;
      const max = tray.scrollWidth - tray.clientWidth;
      const vis = tray.clientWidth / tray.scrollWidth;
      bar.style.width = `${Math.max(10, vis * 100)}%`;
      bar.style.transform = `translateX(${max > 0 ? (tray.scrollLeft / max) * ((1 / vis) - 1) * 100 : 0}%)`;
    };
    tray.addEventListener('scroll', progress, { passive: true });
    addEventListener('resize', progress);
    progress();
    if (fine) {
      let down = false, startX = 0, startLeft = 0, moved = false;
      tray.addEventListener('pointerdown', (e) => { if (e.button !== 0) return; down = true; moved = false; startX = e.clientX; startLeft = tray.scrollLeft; });
      addEventListener('pointermove', (e) => {
        if (!down) return;
        const dx = e.clientX - startX;
        if (Math.abs(dx) > 5) { moved = true; tray.classList.add('dragging'); }
        tray.scrollLeft = startLeft - dx;
      });
      addEventListener('pointerup', () => { if (!down) return; down = false; setTimeout(() => tray.classList.remove('dragging'), 0); });
      tray.addEventListener('click', (e) => { if (moved) { e.preventDefault(); e.stopPropagation(); } }, true);
    }
  }

  /* ── index: preview follows the cursor ───────────── */
  if (fine && !reduce) {
    $$('[data-ix]').forEach((row) => {
      row.addEventListener('pointermove', (e) => {
        const r = row.getBoundingClientRect();
        row.style.setProperty('--mx', `${e.clientX - r.left}px`);
        row.style.setProperty('--my', `${e.clientY - r.top}px`);
      });
    });
  }

  /* ── split-flap rate board ───────────────────────── */
  const flapIO = 'IntersectionObserver' in window && !reduce
    ? new IntersectionObserver((entries) => entries.forEach((en) => {
      if (!en.isIntersecting) return;
      flapIO.unobserve(en.target);
      $$('b', en.target).forEach((b, i) => {
        const final = b.textContent;
        let n = 0;
        const spins = 6 + i * 2;
        const t = setInterval(() => {
          b.classList.remove('flip'); void b.offsetWidth; b.classList.add('flip');
          b.textContent = ++n >= spins ? final : String(Math.floor(Math.random() * 10));
          if (n >= spins) clearInterval(t);
        }, 70);
      });
    }), { threshold: 0.4 })
    : null;
  if (flapIO) $$('[data-flap]').forEach((el) => flapIO.observe(el));

  /* ── wishlist (stored on this device) ───────────── */
  const WKEY = 'rj_wish';
  const getWish = () => { try { return JSON.parse(localStorage.getItem(WKEY)) || []; } catch { return []; } };
  const setWish = (list) => { try { localStorage.setItem(WKEY, JSON.stringify(list)); } catch { /* private mode */ } syncWish(); };
  function syncWish() {
    const list = getWish();
    $$('[data-wish]').forEach((b) => b.setAttribute('aria-pressed', String(list.includes(b.dataset.wish))));
    const c = $('[data-wish-count]');
    if (c) { c.textContent = list.length; c.hidden = !list.length; }
  }
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-wish]');
    if (!b) return;
    e.preventDefault();
    const slug = b.dataset.wish;
    const list = getWish();
    const on = !list.includes(slug);
    setWish(on ? [...list, slug] : list.filter((s) => s !== slug));
    toast(on ? 'Saved to your wishlist <a href="/wishlist">View</a>' : 'Removed from wishlist');
  });
  syncWish();

  const wGrid = $('[data-wishlist-grid]');
  if (wGrid) {
    const list = getWish();
    if (!list.length) $('[data-wishlist-empty]').hidden = false;
    else fetch(`/api/cards?slugs=${encodeURIComponent(list.join(','))}`).then((r) => r.text()).then((html) => {
      wGrid.innerHTML = html;
      if (!wGrid.children.length) $('[data-wishlist-empty]').hidden = false;
      observe(wGrid); syncWish();
    });
  }

  /* ── add to bag without leaving the page ────────── */
  $$('[data-cart-form]').forEach((form) => {
    form.addEventListener('submit', async (e) => {
      if (e.submitter?.name === 'buy') return; // "Buy now" goes straight to checkout
      e.preventDefault();
      const btn = e.submitter;
      btn && (btn.disabled = true);
      try {
        const res = await fetch(form.action, { method: 'POST', body: new URLSearchParams(new FormData(form)), headers: { 'x-requested-with': 'fetch' } });
        const data = await res.json();
        if (!data.ok) throw new Error();
        const c = $('[data-cart-count]');
        if (c) { c.textContent = data.count; c.hidden = false; c.classList.remove('bump'); void c.offsetWidth; c.classList.add('bump'); }
        toast(`${esc(data.name)} is in your bag <a href="/cart">View bag</a>`);
      } catch { form.submit(); } finally { btn && (btn.disabled = false); }
    });
  });

  /* ── product gallery: views + hover zoom ────────── */
  const stage = $('[data-zoom]');
  if (stage) {
    $$('[data-view-btn]').forEach((b) => b.addEventListener('click', () => {
      $$('[data-view-btn]').forEach((x) => x.classList.toggle('on', x === b));
      stage.dataset.view = b.dataset.viewBtn;
    }));
    if (fine) {
      stage.addEventListener('pointerenter', () => stage.dataset.view === '1' && stage.classList.add('zooming'));
      stage.addEventListener('pointerleave', () => stage.classList.remove('zooming'));
      stage.addEventListener('pointermove', (e) => {
        const r = stage.getBoundingClientRect();
        stage.style.setProperty('--zx', `${((e.clientX - r.left) / r.width) * 100}%`);
        stage.style.setProperty('--zy', `${((e.clientY - r.top) / r.height) * 100}%`);
      });
    }
  }

  /* ── shop filters ────────────────────────────────── */
  $$('form[data-autosubmit]').forEach((f) => f.addEventListener('change', (e) => { if (e.target.type !== 'search') f.requestSubmit ? f.requestSubmit() : f.submit(); }));
  const filters = $('[data-filters]');
  $('[data-filters-toggle]')?.addEventListener('click', () => {
    filters?.classList.toggle('open');
    if (filters && !filters.querySelector('.f-close')) {
      const close = document.createElement('button');
      close.type = 'button'; close.className = 'btn btn-line btn-sm f-close'; close.textContent = 'Done';
      close.addEventListener('click', () => filters.classList.remove('open'));
      filters.querySelector('form').prepend(close);
    }
  });

  /* ── gold-rate tools ─────────────────────────────── */
  const tools = $('[data-rates]');
  if (tools) {
    const rates = JSON.parse(tools.dataset.rates);
    const val = (k) => $(`[data-est="${k}"]`).value;
    const est = () => {
      const metal = (+val('weight') || 0) * (rates[val('karat')] || 0);
      const making = metal * ((+val('making') || 0) / 100);
      const stone = +val('stone') || 0;
      const gst = (metal + making + stone) * 0.03;
      const out = { metal, making, stone, gst, total: metal + making + stone + gst };
      $$('[data-o]').forEach((td) => { td.textContent = inr(out[td.dataset.o]); });
    };
    $$('[data-est]').forEach((i) => i.addEventListener('input', est));
    est();

    const range = $('[data-plan]');
    const plan = () => {
      const v = +range.value;
      range.style.setProperty('--p', `${((v - range.min) / (range.max - range.min)) * 100}%`);
      const set = (k, t) => { const el = $(`[data-plan-out="${k}"]`); if (el) el.textContent = t; };
      set('inst', inr(v)); set('pay', inr(v * 10)); set('bonus', inr(v)); set('redeem', inr(v * 11));
      set('grams', `${((v * 11) / (rates['22K'] || 1)).toFixed(2)} g`);
    };
    range?.addEventListener('input', plan);
    range && plan();
  }

  /* ── date inputs can't be in the past ────────────── */
  $$('[data-min-today]').forEach((i) => { i.min = new Date().toISOString().slice(0, 10); });

  /* ── newsletter (front-end only for now) ─────────── */
  $$('[data-news]').forEach((f) => f.addEventListener('submit', (e) => { e.preventDefault(); f.reset(); toast('Thank you, you’re on the list.'); }));

  /* ── Razorpay checkout ───────────────────────────── */
  const payBtn = $('[data-rzp]');
  if (payBtn) {
    const opts = JSON.parse(payBtn.dataset.rzp);
    const form = $('[data-rzp-form]');
    const open = () => {
      if (!window.Razorpay) { toast('Loading secure checkout…'); setTimeout(open, 600); return; }
      const rzp = new window.Razorpay({
        key: opts.key, amount: opts.amount, currency: 'INR', name: opts.name, description: opts.description,
        order_id: opts.orderId, image: '/favicon.png', prefill: opts.prefill, theme: { color: '#5B0F23' },
        handler: (r) => {
          form.razorpay_payment_id.value = r.razorpay_payment_id;
          form.razorpay_order_id.value = r.razorpay_order_id;
          form.razorpay_signature.value = r.razorpay_signature;
          form.submit();
        },
      });
      rzp.on('payment.failed', () => toast('Payment failed. Please try again or use another method.'));
      rzp.open();
    };
    payBtn.addEventListener('click', open);
  }
})();
