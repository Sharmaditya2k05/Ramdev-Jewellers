import express from 'express';
import cookieParser from 'cookie-parser';
import { config, KARATS, PURITY, GEMS, METALS, ARTS, PRICE_BANDS } from './config.js';
import { priceOf, inr, metalName } from './pricing.js';
import { art, velvetOf } from './art.js';
import { createRenderer } from './views.js';
import { getStore } from '../pg/index.js';
import { VIRTUAL, TOUR } from './virtual.js';
import { newOrderNo, safeEqual } from './crypto.js';
import { createRazorpayOrder, verifyCheckoutSignature, verifyWebhookSignature } from './payments/razorpay.js';
import { upiLink, upiQrSvg, isValidUtr } from './payments/upi.js';

const DAY = 86_400_000;
const STATUS_LABEL = {
  awaiting_payment: 'Awaiting payment',
  verifying: 'Verifying UPI payment',
  paid: 'Paid',
  dispatched: 'Dispatched',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
};
const ORDER_STATUSES = Object.keys(STATUS_LABEL);
const fmtDate = (d) => (d ? new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' }) : '');
const fmtDateTime = (d) => (d ? new Date(d).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Kolkata' }) : '');
const str = (v, max = 300) => String(v ?? '').trim().slice(0, max);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/* Catalogue label helpers: "RJ 008", sentence-case names, "22K yellow gold". */
const rj = (p) => `RJ ${String(p.id).padStart(3, '0')}`;
const sc = (s) => { const t = String(s || ''); return t.charAt(0) + t.slice(1).toLowerCase(); };
const metal = (p) => metalName(p).replace(/ (Yellow|Rose|White) Gold/, (m) => m.toLowerCase());
/* Try-on: which flat cut-out is layered over the camera picture, by kind of piece. */
/* Try-on cut-outs exist only for these pieces, so the mirror never shows a different piece than the one named. */
const OVERLAY = {
  'padmini-lotus-jhumkas': { src: '/img/v/overlay-jhumka.png', kind: 'ear' },
  'chandni-diamond-studs': { src: '/img/v/overlay-studs.png', kind: 'ear' },
  'rani-haar-temple-necklace': { src: '/img/v/overlay-ranihaar.png', kind: 'neck' },
  'shringar-emerald-necklace': { src: '/img/v/overlay-emerald.png', kind: 'neck' },
  'saubhagya-mangalsutra': { src: '/img/v/overlay-mangalsutra.png', kind: 'neck' },
};
const overlayOf = (p) => OVERLAY[p.slug] || null;
const tryable = (p) => !!OVERLAY[p.slug];
/* The next seven days in India, for the appointment form. */
function nextDays(n = 7) {
  const out = [];
  for (let i = 1; i <= n; i++) {
    const d = new Date(Date.now() + i * DAY);
    const iso = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(d);
    const part = (o) => new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', ...o }).format(d);
    out.push({ iso, wd: part({ weekday: 'short' }), day: part({ day: 'numeric', month: 'short' }) });
  }
  return out;
}

/* ─────────────────────────── cart (signed cookie) ─────────────────────────── */
function readCart(req) {
  const raw = req.signedCookies?.rj_cart;
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((l) => l && Number.isInteger(l.id) && Number.isInteger(l.qty))
    .map((l) => ({ id: l.id, qty: Math.min(5, Math.max(1, l.qty)), size: l.size ? str(l.size, 8) : null }))
    .slice(0, 20);
}
function writeCart(res, cart) {
  res.cookie('rj_cart', cart, { signed: true, httpOnly: true, sameSite: 'lax', secure: config().isProd, maxAge: 30 * DAY, path: '/' });
}
async function cartLines(store, rates, cart) {
  const all = await store.listProducts();
  const byId = new Map(all.map((p) => [p.id, p]));
  const lines = [];
  cart.forEach((l, index) => {
    const product = byId.get(l.id);
    if (!product) return;
    const price = priceOf(product, rates);
    lines.push({ index, product, qty: l.qty, size: l.size, price, lineTotal: price.total * l.qty });
  });
  const totals = lines.reduce(
    (t, l) => ({ subtotal: t.subtotal + l.price.subtotal * l.qty, gst: t.gst + l.price.gst * l.qty, total: t.total + l.lineTotal, count: t.count + l.qty }),
    { subtotal: 0, gst: 0, total: 0, count: 0 },
  );
  return { lines, totals };
}

/* ─────────────────────────── admin session ─────────────────────────── */
const isAdmin = (req) => Number(req.signedCookies?.rj_admin || 0) > Date.now();
function requireAdmin(req, res, next) {
  if (isAdmin(req)) return next();
  return res.redirect('/admin/login');
}

/* ─────────────────────────── catalogue filtering ─────────────────────────── */
function applyFilters(products, f, rates) {
  let list = products.filter((p) =>
    (!f.category || p.category === f.category) &&
    (!f.collection || p.collection === f.collection) &&
    (!f.karat || p.karat === f.karat) &&
    (!f.gem || p.gem === f.gem) &&
    (!f.metal || p.metal === f.metal));
  if (f.price) {
    const band = PRICE_BANDS.find((b) => b.id === f.price);
    if (band) list = list.filter((p) => { const t = priceOf(p, rates).total; return t >= band.min && t < band.max; });
  }
  if (f.q) {
    const q = f.q.toLowerCase();
    list = list.filter((p) => `${p.name} ${p.description} ${p.category} ${p.gem} ${p.karat}`.toLowerCase().includes(q));
  }
  const by = {
    'price-asc': (a, b) => priceOf(a, rates).total - priceOf(b, rates).total,
    'price-desc': (a, b) => priceOf(b, rates).total - priceOf(a, rates).total,
    weight: (a, b) => b.weight - a.weight,
    featured: (a, b) => Number(b.featured) - Number(a.featured) || a.sort - b.sort,
  }[f.sort] || ((a, b) => a.sort - b.sort);
  return [...list].sort(by);
}

/* ═══════════════════════════════ app ═══════════════════════════════ */
export function createApp({ getTemplates, beforeRoutes } = {}) {
  const app = express();
  const render = createRenderer(getTemplates);

  app.disable('x-powered-by');
  app.set('trust proxy', true);
  beforeRoutes?.(app);

  /* Razorpay webhook needs the raw body for its signature, so it goes first. */
  app.post('/api/razorpay/webhook', express.raw({ type: '*/*', limit: '1mb' }), async (req, res) => {
    const c = config();
    const raw = Buffer.isBuffer(req.body) ? req.body.toString('utf8') : '';
    if (!(await verifyWebhookSignature(c.razorpay, raw, req.get('x-razorpay-signature')))) {
      return res.status(400).json({ ok: false });
    }
    const evt = JSON.parse(raw || '{}');
    const pay = evt?.payload?.payment?.entity;
    const rzpOrderId = pay?.order_id || evt?.payload?.order?.entity?.id;
    if (['payment.captured', 'order.paid'].includes(evt.event) && rzpOrderId) {
      const store = await getStore();
      const order = await store.findOrderByRazorpayId(rzpOrderId);
      if (order && ['awaiting_payment', 'verifying'].includes(order.status)) {
        await store.updateOrder(order.orderNo, { status: 'paid', razorpayPaymentId: pay?.id || null, paidAt: new Date() });
      }
    }
    res.json({ ok: true });
  });

  app.use(express.urlencoded({ extended: false, limit: '100kb' }));
  app.use((req, res, next) => cookieParser(config().sessionSecret)(req, res, next));
  app.use((req, res, next) => {
    res.set({
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
      'X-Frame-Options': 'SAMEORIGIN',
      'Permissions-Policy': 'camera=(self), microphone=(), geolocation=()',
    });
    next();
  });

  /* Shared locals for every page. */
  app.use(async (req, res, next) => {
    const c = config();
    const store = await getStore();
    const [{ rates, updatedAt }, categories, collections, catalogue] = await Promise.all([store.getRates(), store.listCategories(), store.listCollections(), store.listProducts()]);
    const cart = readCart(req);
    req.store = store;
    req.rates = rates;
    req.cart = cart;
    Object.assign(res.locals, {
      config: c, rates, ratesUpdated: updatedAt, categories, collections, storeKind: store.kind,
      cartCount: cart.reduce((s, l) => s + l.qty, 0),
      path: req.path, year: new Date().getFullYear(), canonical: c.siteUrl + req.path,
      title: '', description: '', bodyClass: '', notice: null, error: null, errors: null, form: {}, admin: false,
      inr, art, velvetOf, metalName, fmtDate, fmtDateTime, purity: PURITY, rj, sc, metal, tryable, overlayOf,
      menuPiece: catalogue.find((p) => p.featured) || catalogue[0] || null,
      priceOf: (p) => priceOf(p, rates),
      waLink: (text) => (c.whatsapp ? `https://wa.me/${c.whatsapp}?text=${encodeURIComponent(text)}` : ''),
      statusLabel: (s) => STATUS_LABEL[s] || s,
    });
    res.view = (name, data = {}) => res.send(render(name, { ...res.locals, ...data }));
    next();
  });

  /* ─────────────── storefront ─────────────── */
  app.get('/', async (req, res) => {
    const products = await req.store.listProducts();
    const counts = Object.fromEntries(res.locals.categories.map((c) => [c.slug, products.filter((p) => p.category === c.slug).length]));
    const featured = products.filter((p) => p.featured);
    res.view('home', {
      title: 'Ramdev Jewellers: Hallmarked Gold, Certified Diamonds & Bridal Jewellery',
      description: 'BIS hallmarked gold, certified diamonds and bridal heirlooms, with transparent pricing based on the live gold rate.',
      bodyClass: 'is-home',
      featured: featured.length ? featured : products.slice(0, 8),
      bridal: products.filter((p) => p.collection === 'bridal'),
      counts,
      virtual: VIRTUAL,
      products,
    });
  });

  async function shopPage(req, res, fixed = {}) {
    const q = req.query;
    const filters = {
      category: fixed.category || (res.locals.categories.some((c) => c.slug === q.category) ? q.category : ''),
      collection: fixed.collection || '',
      karat: KARATS.includes(q.karat) ? q.karat : '',
      gem: GEMS.includes(q.gem) ? q.gem : '',
      metal: METALS.includes(q.metal) ? q.metal : '',
      price: PRICE_BANDS.some((b) => b.id === q.price) ? q.price : '',
      sort: ['featured', 'price-asc', 'price-desc', 'weight'].includes(q.sort) ? q.sort : 'featured',
      q: str(q.q, 60),
    };
    const view = q.view === 'list' ? 'list' : 'grid';
    const all = await req.store.listProducts();
    const products = applyFilters(all, filters, req.rates);
    const counts = Object.fromEntries(res.locals.categories.map((c) => [c.slug, all.filter((p) => p.category === c.slug).length]));
    const category = res.locals.categories.find((c) => c.slug === filters.category) || null;
    const collection = res.locals.collections.find((c) => c.slug === filters.collection) || null;
    const heading = collection?.name || category?.name || (filters.q ? `“${filters.q}”` : 'All Jewellery');
    res.view('shop', {
      title: `${heading} | Ramdev Jewellers`,
      description: collection?.blurb || category?.blurb || 'Shop hallmarked gold and certified diamond jewellery at Ramdev Jewellers.',
      products, filters, view, counts, category, collection, heading,
      intro: collection?.blurb || category?.blurb || 'Every piece is BIS hallmarked, and every price is worked out live from today’s gold rate.',
      priceBands: PRICE_BANDS, gems: GEMS, karats: KARATS, total: all.length,
    });
  }
  app.get('/shop', (req, res) => shopPage(req, res));
  app.get('/shop/:category', (req, res, next) =>
    res.locals.categories.some((c) => c.slug === req.params.category) ? shopPage(req, res, { category: req.params.category }) : next());
  app.get('/collections/:slug', (req, res, next) =>
    res.locals.collections.some((c) => c.slug === req.params.slug) ? shopPage(req, res, { collection: req.params.slug }) : next());

  app.get('/product/:slug', async (req, res, next) => {
    const product = await req.store.getProductBySlug(req.params.slug);
    if (!product) return next();
    const all = await req.store.listProducts();
    const related = all.filter((p) => p.id !== product.id && (p.category === product.category || p.collection === product.collection)).slice(0, 4);
    res.view('product', {
      title: `${product.name} | ${metalName(product)} | Ramdev Jewellers`,
      description: product.description,
      product, related,
      category: res.locals.categories.find((c) => c.slug === product.category),
    });
  });

  /* ─────────────── cart ─────────────── */
  app.post('/cart/add', async (req, res) => {
    const product = await req.store.getProductById(Number(req.body.id));
    const wantsJson = req.get('x-requested-with') === 'fetch';
    if (!product || !product.active) return wantsJson ? res.status(404).json({ ok: false }) : res.redirect('/shop');
    const size = product.sizes?.includes(req.body.size) ? req.body.size : product.sizes?.length ? product.sizes[Math.floor(product.sizes.length / 2)] : null;
    const cart = req.cart;
    const line = cart.find((l) => l.id === product.id && l.size === size);
    if (line) line.qty = Math.min(5, line.qty + 1);
    else cart.push({ id: product.id, qty: 1, size });
    writeCart(res, cart.slice(-20));
    if (wantsJson) return res.json({ ok: true, count: cart.reduce((s, l) => s + l.qty, 0), name: product.name });
    res.redirect(req.body.buy ? '/checkout' : '/cart');
  });
  app.post('/cart/update', (req, res) => {
    const cart = req.cart;
    const i = Number(req.body.index);
    if (cart[i]) {
      const qty = Number(req.body.qty);
      if (qty <= 0) cart.splice(i, 1);
      else cart[i].qty = Math.min(5, Math.max(1, qty || 1));
    }
    writeCart(res, cart);
    res.redirect('/cart');
  });
  app.get('/cart', async (req, res) => {
    const { lines, totals } = await cartLines(req.store, req.rates, req.cart);
    const c = res.locals.config;
    const waText = lines.length
      ? `Hello Ramdev Jewellers, I'd like to order:\n${lines.map((l) => `• ${l.product.name}${l.size ? ` (size ${l.size})` : ''} × ${l.qty}: ${inr(l.lineTotal)}`).join('\n')}\nTotal: ${inr(totals.total)}`
      : '';
    res.view('cart', { title: 'Your Bag | Ramdev Jewellers', lines, totals, waText, canUpi: c.upi.enabled && totals.total <= c.upi.max });
  });

  /* ─────────────── checkout & payment ─────────────── */
  app.get('/checkout', async (req, res) => {
    const { lines, totals } = await cartLines(req.store, req.rates, req.cart);
    if (!lines.length) return res.redirect('/cart');
    const c = res.locals.config;
    res.view('checkout', {
      title: 'Checkout | Ramdev Jewellers', lines, totals, form: {}, slim: { href: '/cart', text: 'Back to bag' },
      canRazorpay: c.razorpay.enabled, canUpi: c.upi.enabled && totals.total <= c.upi.max,
    });
  });

  app.post('/checkout', async (req, res) => {
    const c = res.locals.config;
    const { lines, totals } = await cartLines(req.store, req.rates, req.cart);
    if (!lines.length) return res.redirect('/cart');
    const canRazorpay = c.razorpay.enabled;
    const canUpi = c.upi.enabled && totals.total <= c.upi.max;
    const b = req.body;
    const form = {
      name: str(b.name, 80), phone: str(b.phone, 20).replace(/[^\d+]/g, ''), email: str(b.email, 120),
      address: str(b.address, 300), city: str(b.city, 60), pincode: str(b.pincode, 6), notes: str(b.notes, 300), method: str(b.method, 10),
    };
    const errors = {};
    if (form.name.length < 2) errors.name = 'Please enter your full name.';
    if (!/^\+?\d{10,13}$/.test(form.phone)) errors.phone = 'Enter a valid mobile number.';
    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errors.email = 'That email doesn’t look right.';
    if (form.address.length < 8) errors.address = 'Please enter your full delivery address.';
    if (form.city.length < 2) errors.city = 'City is required.';
    if (!/^\d{6}$/.test(form.pincode)) errors.pincode = 'Enter a 6-digit PIN code.';
    if (!((form.method === 'razorpay' && canRazorpay) || (form.method === 'upi' && canUpi))) errors.method = 'Choose a payment method.';
    if (Object.keys(errors).length) {
      return res.status(422).view('checkout', { title: 'Checkout | Ramdev Jewellers', lines, totals, form, errors, canRazorpay, canUpi, slim: { href: '/cart', text: 'Back to bag' } });
    }

    const orderNo = newOrderNo();
    const items = lines.map((l) => ({
      productId: l.product.id, slug: l.product.slug, name: l.product.name, karat: l.product.karat, weight: l.product.weight,
      size: l.size, qty: l.qty, rateUsed: l.price.rate, unitPrice: l.price.total,
    }));
    await req.store.createOrder({
      orderNo, status: 'awaiting_payment', paymentMethod: form.method,
      customerName: form.name, phone: form.phone, email: form.email || null,
      address: form.address, city: form.city, pincode: form.pincode, notes: form.notes || null,
      subtotal: totals.subtotal, gst: totals.gst, total: totals.total,
    }, items);
    writeCart(res, []);
    res.redirect(`/pay/${orderNo}`);
  });

  app.get('/pay/:orderNo', async (req, res, next) => {
    const found = await req.store.getOrder(req.params.orderNo);
    if (!found) return next();
    const { order, items } = found;
    if (order.status !== 'awaiting_payment') return res.redirect(`/order/${order.orderNo}`);
    const c = res.locals.config;
    const data = { title: `Pay for order ${order.orderNo} | Ramdev Jewellers`, order, items, method: order.paymentMethod, slim: { href: `/order/${order.orderNo}`, text: 'Order details' }, notice: req.query.failed ? 'The payment didn’t go through. You can try again, nothing was charged twice.' : null };

    if (order.paymentMethod === 'razorpay') {
      if (!c.razorpay.enabled) return res.view('pay', { ...data, error: 'Card/netbanking payments are not configured yet. Please contact the store.' });
      let rzpOrderId = order.razorpayOrderId;
      if (!rzpOrderId) {
        const rzp = await createRazorpayOrder(c.razorpay, { amountPaise: Math.round(order.total * 100), receipt: order.orderNo, notes: { order_no: order.orderNo } });
        rzpOrderId = rzp.id;
        await req.store.updateOrder(order.orderNo, { razorpayOrderId: rzpOrderId });
      }
      return res.view('pay', {
        ...data,
        rzp: {
          key: c.razorpay.keyId, orderId: rzpOrderId, amount: Math.round(order.total * 100), name: c.siteName,
          description: `Order ${order.orderNo}`, prefill: { name: order.customerName, email: order.email || '', contact: order.phone },
        },
      });
    }

    if (!c.upi.enabled) return res.view('pay', { ...data, error: 'UPI payments are not configured yet. Please contact the store.' });
    const upiHref = upiLink(c.upi, { amount: order.total, orderNo: order.orderNo });
    res.view('pay', { ...data, upiHref, qrSvg: await upiQrSvg(upiHref) });
  });

  app.post('/pay/:orderNo/razorpay', async (req, res, next) => {
    const found = await req.store.getOrder(req.params.orderNo);
    if (!found) return next();
    const { order } = found;
    const c = res.locals.config;
    const ok = order.razorpayOrderId && req.body.razorpay_order_id === order.razorpayOrderId &&
      (await verifyCheckoutSignature(c.razorpay, { orderId: order.razorpayOrderId, paymentId: req.body.razorpay_payment_id, signature: req.body.razorpay_signature }));
    if (!ok) return res.redirect(`/pay/${order.orderNo}?failed=1`);
    if (order.status === 'awaiting_payment') {
      await req.store.updateOrder(order.orderNo, { status: 'paid', razorpayPaymentId: str(req.body.razorpay_payment_id, 40), paidAt: new Date() });
    }
    res.redirect(`/order/${order.orderNo}?thanks=1`);
  });

  app.post('/pay/:orderNo/upi', async (req, res, next) => {
    const found = await req.store.getOrder(req.params.orderNo);
    if (!found) return next();
    const { order, items } = found;
    const utr = str(req.body.utr, 20).replace(/\s/g, '');
    if (order.paymentMethod !== 'upi' || order.status !== 'awaiting_payment') return res.redirect(`/order/${order.orderNo}`);
    if (!isValidUtr(utr)) {
      const c = res.locals.config;
      const upiHref = upiLink(c.upi, { amount: order.total, orderNo: order.orderNo });
      return res.status(422).view('pay', { title: 'Pay | Ramdev Jewellers', order, items, method: 'upi', slim: { href: `/order/${order.orderNo}`, text: 'Order details' }, upiHref, qrSvg: await upiQrSvg(upiHref), errors: { utr: 'The UTR / UPI reference is the 12-digit number in your UPI app’s payment details.' }, form: { utr } });
    }
    await req.store.updateOrder(order.orderNo, { status: 'verifying', upiUtr: utr });
    res.redirect(`/order/${order.orderNo}?thanks=1`);
  });

  app.get('/order/:orderNo', async (req, res, next) => {
    const found = await req.store.getOrder(req.params.orderNo);
    if (!found) return next();
    const all = await req.store.listProducts({ includeInactive: true });
    res.view('order', { title: `Order ${found.order.orderNo} | Ramdev Jewellers`, ...found, products: all, notice: req.query.thanks ? 'thanks' : null });
  });

  /* ─────────────── content pages ─────────────── */
  app.get('/gold-rate', (req, res) => res.view('gold-rate', {
    title: 'Today’s Gold Rate & Savings Plan | Ramdev Jewellers',
    description: 'Today’s 24K, 22K, 18K and 14K gold rates per gram at Ramdev Jewellers, with a jewellery price estimator and the Swarn Sanchay savings plan.',
    karats: KARATS,
  }));
  app.get('/our-story', (req, res) => res.view('story', { title: 'Our Craft | Ramdev Jewellers', bodyClass: 'is-paper' }));
  app.get('/visit', async (req, res) => {
    const product = req.query.product ? await req.store.getProductBySlug(str(req.query.product, 80)) : null;
    res.view('visit', { title: 'Visit & Book an Appointment | Ramdev Jewellers', product, form: { interest: product || str(req.query.interest, 30) === 'piece' ? 'A specific piece' : str(req.query.interest, 30) === 'savings' ? 'Gold savings plan' : '', message: str(req.query.note, 80) }, days: nextDays(), notice: req.query.booked ? 'booked' : null });
  });
  app.post('/visit', async (req, res) => {
    const b = req.body;
    const form = { name: str(b.name, 80), phone: str(b.phone, 20).replace(/[^\d+]/g, ''), visitDate: str(b.date, 10), interest: str(b.interest, 60), product: str(b.product, 80), message: [/^\d{2}:\d{2} [ap]m$/.test(b.time || '') ? `Preferred time ${b.time}` : '', str(b.message, 460)].filter(Boolean).join('. ') };
    const errors = {};
    if (form.name.length < 2) errors.name = 'Please tell us your name.';
    if (!/^\+?\d{10,13}$/.test(form.phone)) errors.phone = 'Enter a valid mobile number.';
    if (form.visitDate && !/^\d{4}-\d{2}-\d{2}$/.test(form.visitDate)) errors.date = 'Pick a date.';
    if (Object.keys(errors).length) return res.status(422).view('visit', { title: 'Visit | Ramdev Jewellers', form, errors, days: nextDays(), product: null });
    await req.store.createAppointment(form);
    res.redirect('/visit?booked=1#book');
  });
  app.get('/try-on', async (req, res) => {
    const all = (await req.store.listProducts()).filter(tryable);
    const want = str(req.query.piece, 80);
    const start = (VIRTUAL.find((v) => v.slug === want) || all.find((p) => p.slug === want) || all.find((p) => p.art === 'jhumka') || all[0] || VIRTUAL[0] || {}).slug || '';
    res.view('try-on', {
      title: 'Try It On | Ramdev Jewellers',
      description: 'See Ramdev earrings, necklaces and mangalsutras on yourself with your camera. Your picture never leaves your device.',
      products: all, virtual: VIRTUAL, start,
    });
  });
  app.get('/virtual-shop', async (req, res) => res.view('virtual-shop', {
    title: 'Virtual Shop | Ramdev Jewellers',
    description: 'Pieces from the Ramdev showroom counter, photographed as they are. Pick one and try it on with your camera.',
    virtual: VIRTUAL,
    products: (await req.store.listProducts()).filter(tryable),
  }));
  app.get('/virtual-shop/walk', async (req, res) => res.view('walk', {
    title: 'Step Inside the Showroom | Ramdev Jewellers',
    description: 'Step inside the Ramdev Jewellers showroom, see the necklaces on the wall, and try one on.',
    virtual: VIRTUAL, tour: TOUR, products: (await req.store.listProducts()).filter(tryable),
  }));
  app.get('/wishlist', (req, res) => res.view('wishlist', { title: 'Wishlist | Ramdev Jewellers' }));

  /* ─────────────── small JSON/HTML APIs ─────────────── */
  app.get('/api/rates', (req, res) => res.json({ rates: req.rates, updatedAt: res.locals.ratesUpdated }));
  app.get('/api/cards', async (req, res) => {
    const slugs = str(req.query.slugs, 2000).split(',').filter(Boolean).slice(0, 50);
    const all = await req.store.listProducts();
    const products = slugs.map((s) => all.find((p) => p.slug === s)).filter(Boolean);
    res.send(products.map((p, i) => render('partials/product-card', { ...res.locals, p, i })).join(''));
  });
  app.get('/sitemap.xml', async (req, res) => {
    const base = res.locals.config.siteUrl || `${req.protocol}://${req.get('host')}`;
    const products = await req.store.listProducts();
    const urls = ['/', '/shop', '/virtual-shop', '/virtual-shop/walk', '/try-on', '/gold-rate', '/our-story', '/visit',
      ...res.locals.categories.map((c) => `/shop/${c.slug}`),
      ...res.locals.collections.map((c) => `/collections/${c.slug}`),
      ...products.map((p) => `/product/${p.slug}`)];
    res.type('application/xml').send(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map((u) => `<url><loc>${base}${u}</loc></url>`).join('')}</urlset>`);
  });

  /* ─────────────── admin ─────────────── */
  app.use('/admin', (req, res, next) => { res.locals.admin = true; res.locals.bodyClass = 'is-admin'; res.set('X-Robots-Tag', 'noindex'); next(); });
  app.get('/admin/login', (req, res) => (isAdmin(req) ? res.redirect('/admin') : res.view('admin/login', { title: 'Admin | Ramdev Jewellers' })));
  app.post('/admin/login', async (req, res) => {
    const c = res.locals.config;
    if (!c.adminPassword) return res.status(503).view('admin/login', { title: 'Admin', error: 'Set ADMIN_PASSWORD in .dev.vars (or as a Cloudflare secret) to enable the admin.' });
    if (!safeEqual(String(req.body.password || ''), c.adminPassword)) {
      await sleep(700);
      return res.status(401).view('admin/login', { title: 'Admin', error: 'Incorrect password.' });
    }
    res.cookie('rj_admin', String(Date.now() + DAY / 2), { signed: true, httpOnly: true, sameSite: 'strict', secure: c.isProd, path: '/admin', maxAge: DAY / 2 });
    res.redirect('/admin');
  });
  app.post('/admin/logout', (req, res) => { res.clearCookie('rj_admin', { path: '/admin' }); res.redirect('/admin/login'); });

  app.get('/admin', requireAdmin, async (req, res) => {
    const [orders, appointments] = await Promise.all([req.store.listOrders(200), req.store.listAppointments(50)]);
    const stats = {
      orders: orders.length,
      verifying: orders.filter((o) => o.status === 'verifying').length,
      toShip: orders.filter((o) => o.status === 'paid').length,
      revenue: orders.filter((o) => ['paid', 'dispatched', 'delivered'].includes(o.status)).reduce((s, o) => s + o.total, 0),
      newAppointments: appointments.filter((a) => a.status === 'new').length,
    };
    res.view('admin/dashboard', { title: 'Dashboard | Admin', stats, orders: orders.slice(0, 8), appointments: appointments.slice(0, 6), karats: KARATS, notice: req.query.saved ? 'Rates updated, and every price on the site now uses them.' : null });
  });
  app.post('/admin/rates', requireAdmin, async (req, res) => {
    const b = req.body;
    const n = (v) => { const x = Number(String(v || '').replace(/[,\s₹]/g, '')); return Number.isFinite(x) && x > 0 && x < 10_000_000 ? Math.round(x * 100) / 100 : null; };
    const map = {};
    const r24 = n(b['24K']);
    if (r24) map['24K'] = r24;
    if (b.derive && r24) {
      map['22K'] = Math.round(r24 * 0.916);
      map['18K'] = Math.round(r24 * 0.75);
      map['14K'] = Math.round(r24 * 0.585);
    } else {
      for (const k of ['22K', '18K', '14K']) if (n(b[k])) map[k] = n(b[k]);
    }
    if (n(b.SILVER)) map.SILVER = n(b.SILVER);
    if (Object.keys(map).length) await req.store.setRates(map);
    res.redirect('/admin?saved=1');
  });
  app.get('/admin/orders', requireAdmin, async (req, res) => {
    const status = ORDER_STATUSES.includes(req.query.status) ? req.query.status : '';
    const orders = (await req.store.listOrders(500)).filter((o) => !status || o.status === status);
    res.view('admin/orders', { title: 'Orders | Admin', orders, filters: { status }, stats: { statuses: ORDER_STATUSES } });
  });
  app.get('/admin/orders/:orderNo', requireAdmin, async (req, res, next) => {
    const found = await req.store.getOrder(req.params.orderNo);
    if (!found) return next();
    res.view('admin/order', { title: `Order ${found.order.orderNo} | Admin`, ...found, stats: { statuses: ORDER_STATUSES }, notice: req.query.saved ? 'Order updated.' : null });
  });
  app.post('/admin/orders/:orderNo', requireAdmin, async (req, res, next) => {
    const found = await req.store.getOrder(req.params.orderNo);
    if (!found) return next();
    const status = ORDER_STATUSES.includes(req.body.status) ? req.body.status : found.order.status;
    const patch = { status };
    if (status === 'paid' && !found.order.paidAt) patch.paidAt = new Date();
    await req.store.updateOrder(found.order.orderNo, patch);
    res.redirect(`/admin/orders/${found.order.orderNo}?saved=1`);
  });
  app.get('/admin/products', requireAdmin, async (req, res) => {
    res.view('admin/products', { title: 'Products | Admin', allProducts: await req.store.listProducts({ includeInactive: true }), notice: req.query.saved ? 'Product saved.' : null });
  });
  app.get('/admin/products/:id', requireAdmin, async (req, res, next) => {
    const product = await req.store.getProductById(Number(req.params.id));
    if (!product) return next();
    res.view('admin/product-edit', { title: `${product.name} | Admin`, product, karats: KARATS, gems: GEMS, metals: METALS, arts: ARTS });
  });
  app.post('/admin/products/:id', requireAdmin, async (req, res, next) => {
    const product = await req.store.getProductById(Number(req.params.id));
    if (!product) return next();
    const b = req.body;
    const num = (v, d) => { const x = Number(v); return Number.isFinite(x) && x >= 0 ? x : d; };
    const imageUrl = str(b.imageUrl, 500);
    await req.store.updateProduct(product.id, {
      name: str(b.name, 120) || product.name,
      description: str(b.description, 1000),
      karat: KARATS.includes(b.karat) ? b.karat : product.karat,
      metal: METALS.includes(b.metal) ? b.metal : product.metal,
      gem: GEMS.includes(b.gem) ? b.gem : product.gem,
      art: ARTS.includes(b.art) ? b.art : product.art,
      weight: num(b.weight, product.weight) || product.weight,
      making: num(b.making, product.making),
      stone: num(b.stone, product.stone),
      tag: str(b.tag, 30) || null,
      imageUrl: /^(https:\/\/|\/)[^\s"'<>]+$/.test(imageUrl) ? imageUrl : null,
      sizes: str(b.sizes, 200) ? str(b.sizes, 200).split(',').map((s) => s.trim()).filter(Boolean) : null,
      huid: str(b.huid, 12) || null,
      featured: !!b.featured,
      active: !!b.active,
    });
    res.redirect('/admin/products?saved=1');
  });
  app.post('/admin/appointments/:id', requireAdmin, async (req, res) => {
    if (['new', 'confirmed', 'done', 'cancelled'].includes(req.body.status)) await req.store.updateAppointment(Number(req.params.id), req.body.status);
    res.redirect('/admin#appointments');
  });

  /* ─────────────── 404 / errors ─────────────── */
  app.use((req, res) => {
    if (!res.view) return res.status(404).send('Not found');
    res.status(404).view('404', { title: 'Page not found | Ramdev Jewellers' });
  });
  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    console.error('[ramdev]', err);
    if (res.headersSent) return;
    if (!res.view) return res.status(500).send('Something went wrong.');
    try {
      res.status(500).view('error', { title: 'Something went wrong | Ramdev Jewellers', error: config().isProd ? null : err.message });
    } catch {
      res.status(500).send('Something went wrong.');
    }
  });

  return app;
}
