/* Ramdev Jewellers — progressive enhancement. Every page works without this file
   (except the try-on mirror, which is a camera tool). */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const inr = (n) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(Math.round(n || 0));
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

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

  /* ── full-screen menu ────────────────────────────── */
  const menu = $('[data-menu]');
  const openBtn = $('[data-menu-open]');
  function setMenu(open) {
    if (!menu) return;
    menu.classList.toggle('open', open);
    menu.setAttribute('aria-hidden', String(!open));
    openBtn?.setAttribute('aria-expanded', String(open));
    document.body.classList.toggle('menu-open', open);
    if (open) setTimeout(() => $('.menu-main a', menu)?.focus(), 300);
    else openBtn?.focus();
  }
  openBtn?.addEventListener('click', () => setMenu(true));
  $('[data-menu-close]')?.addEventListener('click', () => setMenu(false));
  addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (menu?.classList.contains('open')) setMenu(false);
    $$('details[open].flt, details[open].hdr-search').forEach((d) => { d.open = false; });
  });

  /* dropdowns (filters, search) close when you click elsewhere */
  document.addEventListener('click', (e) => {
    $$('details[open].flt, details[open].hdr-search').forEach((d) => { if (!d.contains(e.target)) d.open = false; });
  });
  $('.hdr-search')?.addEventListener('toggle', (e) => { if (e.target.open) $('input', e.target)?.focus(); });

  /* ── curtain between pages (the menu's reveal) ─── */
  const curtain = $('[data-curtain]');
  if (curtain && !reduce) {
    document.addEventListener('click', (e) => {
      const a = e.target.closest('a[href]');
      if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if (a.target === '_blank' || a.hasAttribute('download')) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || !/^https?:$/.test(url.protocol)) return;
      if (url.pathname === location.pathname && (url.search === location.search || url.hash)) return;
      e.preventDefault();
      curtain.classList.add('leaving');
      setTimeout(() => { location.href = url.href; }, 420);
    });
    addEventListener('pageshow', (e) => { if (e.persisted) curtain.classList.remove('leaving'); });
  }

  /* ── home opening: the photo trails the scroll and leans toward the pointer ── */
  const intro = $('[data-intro]');
  if (intro && !reduce) {
    let tick = false;
    const onScroll = () => {
      if (tick) return;
      tick = true;
      requestAnimationFrame(() => {
        tick = false;
        const y = Math.min(scrollY, intro.offsetHeight);
        intro.style.setProperty('--sy', `${(y * 0.16).toFixed(1)}px`);
        intro.style.setProperty('--cy', `${(y * -0.08).toFixed(1)}px`);
        intro.style.setProperty('--fo', Math.max(0, 1 - y / (intro.offsetHeight * 0.95)).toFixed(3));
      });
    };
    addEventListener('scroll', onScroll, { passive: true });
    if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
      intro.addEventListener('pointermove', (e) => {
        const r = intro.getBoundingClientRect();
        intro.style.setProperty('--mx', `${(((e.clientX - r.left) / r.width - 0.5) * -14).toFixed(1)}px`);
        intro.style.setProperty('--my', `${(((e.clientY - r.top) / r.height - 0.5) * -10).toFixed(1)}px`);
      });
      intro.addEventListener('pointerleave', () => { intro.style.setProperty('--mx', '0px'); intro.style.setProperty('--my', '0px'); });
    }
  }

  /* ── saved pieces (kept on this device) ──────────── */
  const WKEY = 'rj_wish';
  const getWish = () => { try { return JSON.parse(localStorage.getItem(WKEY)) || []; } catch { return []; } };
  const setWish = (list) => { try { localStorage.setItem(WKEY, JSON.stringify(list)); } catch { /* private mode */ } syncWish(); };
  function syncWish() {
    const list = getWish();
    $$('[data-wish]').forEach((b) => b.setAttribute('aria-pressed', String(list.includes(b.dataset.wish))));
    const c = $('[data-wish-count]');
    if (c) { c.textContent = list.length; c.hidden = !list.length; }
  }
  const wGrid = $('[data-wishlist-grid]');
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-wish]');
    if (!b || !b.dataset.wish) return;
    e.preventDefault();
    const slug = b.dataset.wish;
    const list = getWish();
    const on = !list.includes(slug);
    setWish(on ? [...list, slug] : list.filter((s) => s !== slug));
    if (!on && wGrid) {
      b.closest('.pc')?.remove();
      if (!wGrid.children.length) $('[data-wishlist-empty]').hidden = false;
    }
    toast(on ? 'Saved <a href="/wishlist">View saved</a>' : 'Removed from saved pieces');
  });
  syncWish();
  if (wGrid) {
    const list = getWish();
    if (!list.length) $('[data-wishlist-empty]').hidden = false;
    else fetch(`/api/cards?slugs=${encodeURIComponent(list.join(','))}`).then((r) => r.text()).then((html) => {
      wGrid.innerHTML = html;
      if (!wGrid.children.length) $('[data-wishlist-empty]').hidden = false;
      syncWish();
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
        if (c) { c.textContent = data.count; c.hidden = false; }
        toast(`${esc(data.name)} is in your bag <a href="/cart">View bag</a>`);
      } catch { form.submit(); } finally { btn && (btn.disabled = false); }
    });
  });

  /* ── product: whole piece, closer, detail ────────── */
  const stage = $('[data-stage]');
  if (stage) {
    $$('[data-view-btn]').forEach((b) => b.addEventListener('click', () => {
      $$('[data-view-btn]').forEach((x) => x.classList.toggle('on', x === b));
      stage.dataset.view = b.dataset.viewBtn;
    }));
  }

  /* ── sliders show how far along they are ─────────── */
  const fill = (r) => r.style.setProperty('--p', `${((r.value - r.min) / (r.max - r.min)) * 100}%`);
  $$('.range').forEach((r) => { fill(r); r.addEventListener('input', () => fill(r)); });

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
      const set = (k, t) => { const el = $(`[data-plan-out="${k}"]`); if (el) el.textContent = t; };
      set('inst', inr(v)); set('pay', inr(v * 10)); set('bonus', inr(v)); set('redeem', inr(v * 11));
      set('grams', `${((v * 11) / (rates['22K'] || 1)).toFixed(2)} g`);
    };
    range?.addEventListener('input', plan);
    range && plan();
  }

  /* ── copy the UPI ID ─────────────────────────────── */
  $('[data-copy]')?.addEventListener('click', async (e) => {
    try { await navigator.clipboard.writeText($('[data-copy-src]').textContent.trim()); e.target.textContent = 'Copied'; }
    catch { toast('Press and hold the UPI ID to copy it.'); }
  });

  /* ── newsletter (front-end only for now) ─────────── */
  $$('[data-news]').forEach((f) => f.addEventListener('submit', (e) => { e.preventDefault(); f.reset(); toast('Thank you, you are on the list.'); }));

  /* ── Razorpay checkout ───────────────────────────── */
  const payBtn = $('[data-rzp]');
  if (payBtn) {
    const opts = JSON.parse(payBtn.dataset.rzp);
    const form = $('[data-rzp-form]');
    const open = () => {
      if (!window.Razorpay) { toast('Loading secure checkout…'); setTimeout(open, 600); return; }
      const rzp = new window.Razorpay({
        key: opts.key, amount: opts.amount, currency: 'INR', name: opts.name, description: opts.description,
        order_id: opts.orderId, image: '/favicon.png', prefill: opts.prefill, theme: { color: '#141414' },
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

  /* ── the mirror: try a piece on ──────────────────── */
  const mirror = $('[data-mirror]');
  if (mirror) {
    const pieces = JSON.parse(mirror.dataset.pieces);
    const frame = $('[data-frame]', mirror), layer = $('[data-layer]', mirror);
    const photo = $('[data-photo]', mirror), video = $('[data-video]', mirror);
    const size = $('[data-size]', mirror), pos = $('[data-pos]', mirror), msg = $('[data-msg]', mirror);
    const strip = $('[data-strip]', mirror);
    /* where a piece sits by default, as fractions of the frame: x = centre, y = top edge, w = width */
    const HOME = { ear: { x: 0.51, y: 0.385, w: 0.085, gap: 0.19 }, neck: { x: 0.51, y: 0.585, w: 0.42, gap: 0 } };
    const TUNE = { 'overlay-studs': { w: 0.034, y: 0.39, gap: 0.195 }, 'overlay-emerald': { w: 0.5, y: 0.6 }, 'overlay-mangalsutra': { w: 0.4, y: 0.57 } };
    const home = (p) => ({ kind: p.kind, src: p.src, ...HOME[p.kind], ...TUNE[p.src.split('/').pop().replace(/\.\w+$/, '')], ...(p.cat === 'showroom' ? { w: 0.4, y: 0.515 } : null), ...(p.fit || null) });
    let cur = null, at = null, stream = null;

    const say = (t) => { msg.textContent = t; };
    function place() {
      if (!cur) return;
      const k = +size.value / 100, dy = +pos.value / 100;
      $$('img', layer).forEach((im, i) => {
        const side = cur.kind === 'ear' ? (i ? 1 : -1) : 0;
        im.style.width = `${at.w * k * 100}%`;
        im.style.left = `${(at.x + side * at.gap) * 100}%`;
        im.style.top = `${(at.y + dy) * 100}%`;
      });
    }
    function show(slug, keep) {
      cur = pieces.find((p) => p.slug === slug) || pieces[0];
      if (!cur) return;
      if (!keep || !at || at.src !== cur.src) { at = home(cur); size.value = 100; pos.value = 0; fill(size); fill(pos); }
      layer.innerHTML = cur.kind === 'ear'
        ? `<img src="${cur.src}" alt="" draggable="false"><img class="flip" src="${cur.src}" alt="" draggable="false">`
        : `<img src="${cur.src}" alt="" draggable="false">`;
      place();
      const t = (k) => $(`[data-t="${k}"]`, mirror);
      t('no').textContent = cur.no; t('name').textContent = cur.name; t('name').href = cur.href || `/product/${cur.slug}`;
      t('spec').textContent = cur.spec; t('price').textContent = cur.price; t('price').hidden = !cur.price;
      t('id').value = cur.id; t('buy').hidden = !cur.id; t('acts').hidden = !cur.id;
      t('ask').hidden = !!cur.id; if (cur.href) t('ask').href = cur.href;
      t('wish').dataset.wish = cur.id ? cur.slug : ''; syncWish();
      $$('[data-kind]', mirror).forEach((b) => b.classList.toggle('on', b.dataset.kind === cur.cat));
      strip.innerHTML = pieces.filter((p) => p.cat === cur.cat).map((p) =>
        `<button type="button" data-piece="${p.slug}" class="${p.slug === cur.slug ? 'on' : ''}"><span class="ph${p.id ? '' : ' ph-cut'}">${p.img ? `<img src="${p.img}" alt="">` : ''}</span><span class="lbl">${esc(p.no)}</span><span>${esc(p.name)}</span></button>`).join('');
      history.replaceState(null, '', `?piece=${cur.slug}`);
    }
    strip.addEventListener('click', (e) => { const b = e.target.closest('[data-piece]'); if (b) show(b.dataset.piece, true); });
    $$('[data-kind]', mirror).forEach((b) => b.addEventListener('click', () => {
      const first = pieces.find((p) => p.cat === b.dataset.kind);
      if (first) show(first.slug);
    }));
    size.addEventListener('input', place);
    pos.addEventListener('input', place);

    /* drag the piece (earrings move together, mirrored) */
    let drag = null;
    layer.addEventListener('pointerdown', (e) => {
      const im = e.target.closest('img');
      if (!im) return;
      e.preventDefault();
      layer.setPointerCapture(e.pointerId);
      drag = { x: e.clientX, y: e.clientY, ax: at.x, ay: at.y, gap: at.gap, right: im.classList.contains('flip') };
    });
    layer.addEventListener('pointermove', (e) => {
      if (!drag) return;
      const r = frame.getBoundingClientRect();
      const dx = (e.clientX - drag.x) / r.width, dy = (e.clientY - drag.y) / r.height;
      at.y = drag.ay + dy;
      if (cur.kind === 'ear') at.gap = Math.max(0.04, drag.gap + (drag.right ? dx : -dx));
      else at.x = drag.ax + dx;
      place();
    });
    const drop = () => { drag = null; };
    layer.addEventListener('pointerup', drop);
    layer.addEventListener('pointercancel', drop);

    /* camera, or a photo from the device; nothing is sent anywhere */
    const stopCam = () => { stream?.getTracks().forEach((t) => t.stop()); stream = null; video.hidden = true; };
    $('[data-cam]', mirror).addEventListener('click', async () => {
      if (stream) { stopCam(); photo.hidden = false; say(''); return; }
      if (!navigator.mediaDevices?.getUserMedia) { say('This browser cannot open the camera. Upload a photo instead.'); return; }
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 1600 } }, audio: false });
        video.srcObject = stream; video.hidden = false; photo.hidden = true;
        await video.play();
        say('Line your face up, then drag the piece into place.');
      } catch { stream = null; say('The camera is blocked. Allow it in the browser, or upload a photo.'); }
    });
    $('[data-upload]', mirror).addEventListener('change', (e) => {
      const f = e.target.files?.[0];
      if (!f) return;
      stopCam();
      if (photo.dataset.blob) URL.revokeObjectURL(photo.dataset.blob);
      photo.dataset.blob = photo.src = URL.createObjectURL(f);
      photo.hidden = false;
      say('Drag the piece into place and set its size.');
    });
    $('[data-ba]', mirror).addEventListener('click', (e) => {
      const on = frame.classList.toggle('before');
      e.currentTarget.setAttribute('aria-pressed', String(on));
    });
    $('[data-reset]', mirror).addEventListener('click', () => { if (cur) show(cur.slug); frame.classList.remove('before'); });
    addEventListener('pagehide', stopCam);

    /* capture: draw what the frame shows and download it */
    $('[data-shot]', mirror).addEventListener('click', () => {
      const r = frame.getBoundingClientRect();
      const W = 1080, H = Math.round(W * (r.height / r.width));
      const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
      const g = cv.getContext('2d');
      const live = !video.hidden;
      const src = live ? video : photo;
      const sw = live ? video.videoWidth : photo.naturalWidth, sh = live ? video.videoHeight : photo.naturalHeight;
      if (!sw) return;
      const s = Math.max(W / sw, H / sh), dw = sw * s, dh = sh * s;
      g.save();
      if (live) { g.translate(W, 0); g.scale(-1, 1); }
      g.drawImage(src, (W - dw) / 2, (H - dh) / 2, dw, dh);
      g.restore();
      const f = W / r.width;
      $$('img', layer).forEach((im) => {
        const b = im.getBoundingClientRect();
        const x = (b.left - r.left) * f, y = (b.top - r.top) * f, w = b.width * f, h = b.height * f;
        g.save();
        if (im.classList.contains('flip')) { g.translate(x + w, y); g.scale(-1, 1); g.drawImage(im, 0, 0, w, h); }
        else g.drawImage(im, x, y, w, h);
        g.restore();
      });
      try {
        const a = document.createElement('a');
        a.download = `ramdev-${cur.slug}.jpg`; a.href = cv.toDataURL('image/jpeg', 0.92); a.click();
        say('Saved to your device.');
      } catch { say('This picture could not be saved.'); }
    });

    show(mirror.dataset.start);
  }
})();
