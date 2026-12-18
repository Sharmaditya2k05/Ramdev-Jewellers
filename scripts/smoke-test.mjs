// End-to-end smoke test against the in-memory store:
// every page renders, filters work, a UPI order goes through, admin works,
// and the precompiled (Workers) templates render identically.
//   npm run check
import path from 'node:path';
import assert from 'node:assert/strict';
import { ROOT } from './_env.mjs';

delete process.env.DATABASE_URL;
Object.assign(process.env, {
  NODE_ENV: 'test', UPI_VPA: 'ramdev@testbank', UPI_MAX: '1000000', ADMIN_PASSWORD: 'smoke-pass',
  SESSION_SECRET: 'smoke-secret', WHATSAPP_NUMBER: '919999999999', RAZORPAY_KEY_ID: '', RAZORPAY_KEY_SECRET: '',
});

const { createApp } = await import('../src/app.js');
const { compileViewsFromDisk } = await import('../src/views-node.js');
const templates = compileViewsFromDisk(path.join(ROOT, 'views'));
const server = createApp({ getTemplates: () => templates }).listen(0);
const base = `http://127.0.0.1:${server.address().port}`;

let jar = {};
const cookieHeader = () => Object.entries(jar).map(([k, v]) => `${k}=${v}`).join('; ');
async function req(method, url, body) {
  const res = await fetch(base + url, {
    method, redirect: 'manual',
    headers: { cookie: cookieHeader(), ...(body ? { 'content-type': 'application/x-www-form-urlencoded' } : {}) },
    body: body ? new URLSearchParams(body) : undefined,
  });
  for (const c of res.headers.getSetCookie?.() || []) {
    const [pair] = c.split(';');
    const i = pair.indexOf('=');
    jar[pair.slice(0, i)] = pair.slice(i + 1);
  }
  return { status: res.status, location: res.headers.get('location'), text: await res.text() };
}
let passed = 0;
const ok = (name, cond, extra = '') => { assert.ok(cond, `${name} ${extra}`); passed++; console.log(`  ✓ ${name}`); };

try {
  for (const url of ['/', '/shop', '/shop/rings', '/shop?view=list&sort=price-desc', '/shop?gem=emerald&karat=22K', '/collections/bridal',
    '/product/rani-haar-temple-necklace', '/try-on', '/try-on?piece=saubhagya-mangalsutra', '/virtual-shop', '/virtual-shop/walk', '/try-on?piece=vs-paisley', '/visit?interest=piece&note=VS%2001', '/gold-rate', '/our-story', '/visit', '/visit?product=noor-solitaire-ring', '/wishlist', '/cart', '/sitemap.xml', '/api/rates']) {
    const r = await req('GET', url);
    ok(`GET ${url} → 200`, r.status === 200, `(got ${r.status}: ${r.text.slice(0, 300)})`);
  }
  ok('404 page', (await req('GET', '/nope')).status === 404);
  ok('unknown product → 404', (await req('GET', '/product/nope')).status === 404);

  const pdp = await req('GET', '/product/noor-solitaire-ring');
  ok('price breakup shown', pdp.text.includes('Price breakup') && pdp.text.includes('GST (3%)'));
  const filtered = await req('GET', '/shop?gem=emerald');
  ok('gem filter narrows results', !filtered.text.includes('Noor Solitaire Ring') && filtered.text.includes('Anaya Emerald Pendant'));

  // cart → checkout → UPI pay → UTR
  ok('add to bag', (await req('POST', '/cart/add', { id: '1', size: '12' })).location === '/cart');
  await req('POST', '/cart/add', { id: '6' });
  const cart = await req('GET', '/cart');
  ok('bag lists items', cart.text.includes('Noor Solitaire Ring') && cart.text.includes('Chandni Diamond Studs'));
  const bad = await req('POST', '/checkout', { name: 'A', phone: '12', address: 'x', city: '', pincode: '1', method: 'upi' });
  ok('checkout validates', bad.status === 422 && bad.text.includes('6-digit PIN'));
  const placed = await req('POST', '/checkout', { name: 'Asha Verma', phone: '9876543210', address: '12 Lotus Lane, Civil Lines', city: 'Jaipur', pincode: '302001', method: 'upi' });
  ok('order placed → pay page', placed.status === 302 && placed.location.startsWith('/pay/RJ'));
  const orderNo = placed.location.split('/').pop();
  const pay = await req('GET', placed.location);
  ok('UPI QR rendered', pay.text.includes('<svg') && pay.text.includes('upi://pay?pa=ramdev%40testbank'));
  ok('bag emptied after order', !(await req('GET', '/cart')).text.includes('bag-line'));
  ok('bad UTR rejected', (await req('POST', `/pay/${orderNo}/upi`, { utr: '123' })).status === 422);
  const utr = await req('POST', `/pay/${orderNo}/upi`, { utr: '412345678901' });
  ok('UTR accepted', utr.location === `/order/${orderNo}?thanks=1`);
  const order = await req('GET', utr.location);
  ok('order page shows verifying', order.text.includes('Asha') && order.text.includes('Payment received'));

  // appointment
  const appt = await req('POST', '/visit', { name: 'Ravi', phone: '9812345678', date: '2030-01-10', interest: 'Bridal jewellery' });
  ok('appointment booked', appt.location === '/visit?booked=1#book');

  // admin
  ok('admin guarded', (await req('GET', '/admin')).location === '/admin/login');
  ok('wrong password refused', (await req('POST', '/admin/login', { password: 'nope' })).status === 401);
  ok('admin login', (await req('POST', '/admin/login', { password: 'smoke-pass' })).location === '/admin');
  const dash = await req('GET', '/admin');
  ok('dashboard shows UPI to verify + appointment', dash.status === 200 && dash.text.includes(orderNo) && dash.text.includes('Ravi'));
  await req('POST', '/admin/rates', { '24K': '14000', derive: '1', SILVER: '170' });
  const rates = JSON.parse((await req('GET', '/api/rates')).text).rates;
  ok('rates derived from 24K', rates['24K'] === 14000 && rates['22K'] === 12824 && rates['18K'] === 10500);
  await req('POST', `/admin/orders/${orderNo}`, { status: 'paid' });
  ok('order marked paid', (await req('GET', `/order/${orderNo}`)).text.includes('Confirmed'));
  await req('POST', '/admin/products/1', { name: 'Noor Solitaire Ring', karat: '18K', metal: 'white', gem: 'diamond', art: 'ring', weight: '3.5', making: '14', stone: '68000', active: '1' });
  ok('product edit saved', (await req('GET', '/product/noor-solitaire-ring')).text.includes('3.5 g'));
  ok('admin products list', (await req('GET', '/admin/products')).status === 200);
  ok('admin order detail', (await req('GET', `/admin/orders/${orderNo}`)).text.includes('412345678901'));

  // precompiled templates (what Cloudflare runs) render the same pages
  const { writeFileSync, mkdtempSync } = await import('node:fs');
  const os = await import('node:os');
  const body = Object.entries(templates).map(([n, fn]) => `${JSON.stringify(n)}: ${fn.toString()}`).join(',\n');
  const tmp = path.join(mkdtempSync(path.join(os.tmpdir(), 'rj-')), 'views.mjs');
  writeFileSync(tmp, `export default {\n${body}\n};\n`);
  const compiled = (await import((await import('node:url')).pathToFileURL(tmp).href)).default;
  const s2 = createApp({ getTemplates: () => compiled }).listen(0);
  const r2 = await fetch(`http://127.0.0.1:${s2.address().port}/product/rani-haar-temple-necklace`);
  ok('precompiled templates render', r2.status === 200 && (await r2.text()).includes('Rani Haar Temple Necklace'));
  s2.close();

  console.log(`\n${passed} checks passed.`);
} catch (e) {
  console.error('\n✗', e.message);
  process.exitCode = 1;
} finally {
  server.close();
}
