// One rendering path for Node and Cloudflare Workers.
// Templates are compiled by EJS in "client" + strict mode: each becomes a plain
// function(locals, escapeFn, include). Node compiles them from views/ at startup
// (or per request in dev); Workers import the same functions precompiled into
// src/views.compiled.js by scripts/build-views.mjs, since Workers forbid eval.

// Every variable a template may reference without `locals.` must be listed here.
export const LOCALS = [
  // page chrome
  'title', 'description', 'page', 'bodyClass', 'path', 'canonical', 'year', 'config', 'rates', 'ratesUpdated',
  'cartCount', 'categories', 'collections', 'notice', 'error', 'errors', 'form', 'admin', 'storeKind',
  // helpers
  'inr', 'art', 'velvetOf', 'priceOf', 'metalName', 'fmtDate', 'fmtDateTime', 'purity', 'waLink', 'statusLabel', 'rj', 'sc', 'metal', 'tryable', 'overlayOf', 'days', 'menuPiece',
  // catalogue
  'products', 'product', 'virtual', 'tour', 'start', 'p', 'i', 'related', 'featured', 'bridal', 'filters', 'facets', 'heading', 'intro', 'view', 'q',
  'category', 'collection', 'priceBands', 'gems', 'karats', 'arts', 'metals', 'counts',
  // commerce
  'lines', 'totals', 'waText', 'total', 'order', 'items', 'qrSvg', 'upiHref', 'rzp', 'canUpi', 'canRazorpay', 'method',
  // admin
  'orders', 'appointments', 'stats', 'allProducts',
];

export const EJS_OPTIONS = {
  client: true,
  strict: true,
  _with: false,
  localsName: 'locals',
  destructuredLocals: LOCALS,
  compileDebug: false,
};

// Resolve an include path: "./x" / "../x" are relative to the including
// template, anything else is relative to views/.
function resolveView(from, child) {
  child = child.replace(/\.ejs$/, '');
  if (!child.startsWith('.')) return child.replace(/^\//, '');
  const parts = from.split('/').slice(0, -1);
  for (const seg of child.split('/')) {
    if (seg === '..') parts.pop();
    else if (seg !== '.') parts.push(seg);
  }
  return parts.join('/');
}

/** getTemplates() → { 'home': fn, 'partials/head': fn, … } */
export function createRenderer(getTemplates) {
  function render(name, locals) {
    const templates = getTemplates();
    const fn = templates[name];
    if (!fn) throw new Error(`View not found: ${name}`);
    const include = (child, data) => render(resolveView(name, child), data ? { ...locals, ...data } : locals);
    return fn(locals, undefined, include);
  }
  return render;
}
