// Postgres (Supabase) store.
// Node: one shared pool. Cloudflare Workers: a short-lived client per query,
// because Workers can't share sockets between requests (use Hyperdrive for pooling).
import pg from 'pg';

const onWorkers = typeof navigator !== 'undefined' && navigator.userAgent === 'Cloudflare-Workers';

const num = (v) => (v == null ? null : Number(v));

const mapProduct = (r) => ({
  id: r.id,
  slug: r.slug,
  name: r.name,
  category: r.category,
  collection: r.collection,
  karat: r.karat,
  metal: r.metal_tone,
  gem: r.gem,
  art: r.art,
  weight: num(r.weight_g),
  making: num(r.making_pct),
  stone: num(r.stone_value),
  description: r.description || '',
  tag: r.tag,
  imageUrl: r.image_url,
  sizes: r.sizes,
  huid: r.huid,
  featured: r.featured,
  active: r.active,
  sort: r.sort,
});

const mapOrder = (r) => r && ({
  id: r.id,
  orderNo: r.order_no,
  status: r.status,
  paymentMethod: r.payment_method,
  customerName: r.customer_name,
  phone: r.phone,
  email: r.email,
  address: r.address,
  city: r.city,
  pincode: r.pincode,
  notes: r.notes,
  subtotal: num(r.subtotal),
  gst: num(r.gst),
  total: num(r.total),
  razorpayOrderId: r.razorpay_order_id,
  razorpayPaymentId: r.razorpay_payment_id,
  upiUtr: r.upi_utr,
  createdAt: r.created_at,
  paidAt: r.paid_at,
});

const mapItem = (r) => ({
  productId: r.product_id,
  slug: r.slug,
  name: r.name,
  karat: r.karat,
  weight: num(r.weight_g),
  size: r.size,
  qty: r.qty,
  rateUsed: num(r.rate_used),
  unitPrice: num(r.unit_price),
});

const mapAppt = (r) => ({
  id: r.id, name: r.name, phone: r.phone, visitDate: r.visit_date, interest: r.interest,
  product: r.product, message: r.message, status: r.status, createdAt: r.created_at,
});

// camelCase patch keys → column names (whitelist)
const ORDER_COLS = {
  status: 'status', razorpayOrderId: 'razorpay_order_id', razorpayPaymentId: 'razorpay_payment_id',
  upiUtr: 'upi_utr', paidAt: 'paid_at', notes: 'notes',
};
const PRODUCT_COLS = {
  name: 'name', category: 'category', collection: 'collection', karat: 'karat', metal: 'metal_tone',
  gem: 'gem', art: 'art', weight: 'weight_g', making: 'making_pct', stone: 'stone_value',
  description: 'description', tag: 'tag', imageUrl: 'image_url', sizes: 'sizes', huid: 'huid',
  featured: 'featured', active: 'active', sort: 'sort',
};

function buildSet(patch, cols) {
  const sets = [];
  const vals = [];
  for (const [k, v] of Object.entries(patch)) {
    if (!cols[k]) continue;
    vals.push(v);
    sets.push(`${cols[k]} = $${vals.length}`);
  }
  return { sets, vals };
}

export class PgStore {
  kind = 'postgres';

  constructor(connectionString) {
    this.connectionString = connectionString;
    const ssl = /localhost|127\.0\.0\.1/.test(connectionString) ? false : { rejectUnauthorized: false };
    this.clientConfig = { connectionString, ssl };
    if (!onWorkers) this.pool = new pg.Pool({ ...this.clientConfig, max: 5 });
  }

  async q(text, params = []) {
    if (this.pool) return this.pool.query(text, params);
    const client = new pg.Client(this.clientConfig);
    await client.connect();
    try { return await client.query(text, params); } finally { client.end().catch(() => {}); }
  }

  async tx(fn) {
    const client = this.pool ? await this.pool.connect() : new pg.Client(this.clientConfig);
    if (!this.pool) await client.connect();
    try {
      await client.query('begin');
      const out = await fn(client);
      await client.query('commit');
      return out;
    } catch (e) {
      await client.query('rollback').catch(() => {});
      throw e;
    } finally {
      if (this.pool) client.release(); else client.end().catch(() => {});
    }
  }

  async listCategories() {
    return (await this.q('select slug, name, blurb, sort from categories order by sort, name')).rows;
  }
  async listCollections() {
    return (await this.q('select slug, name, blurb from collections order by name')).rows;
  }
  async listProducts({ includeInactive = false } = {}) {
    const where = includeInactive ? '' : 'where active';
    return (await this.q(`select * from products ${where} order by sort, id`)).rows.map(mapProduct);
  }
  async getProductBySlug(slug) {
    const r = (await this.q('select * from products where slug = $1 and active', [slug])).rows[0];
    return r ? mapProduct(r) : null;
  }
  async getProductById(id) {
    const r = (await this.q('select * from products where id = $1', [id])).rows[0];
    return r ? mapProduct(r) : null;
  }
  async updateProduct(id, patch) {
    const { sets, vals } = buildSet(patch, PRODUCT_COLS);
    if (!sets.length) return this.getProductById(id);
    vals.push(id);
    const r = await this.q(`update products set ${sets.join(', ')}, updated_at = now() where id = $${vals.length} returning *`, vals);
    return r.rows[0] ? mapProduct(r.rows[0]) : null;
  }

  async getRates() {
    const rows = (await this.q('select karat, rate_per_g, updated_at from metal_rates')).rows;
    const rates = {};
    let updatedAt = null;
    for (const r of rows) {
      rates[r.karat] = Number(r.rate_per_g);
      if (!updatedAt || r.updated_at > updatedAt) updatedAt = r.updated_at;
    }
    return { rates, updatedAt };
  }
  async setRates(map) {
    await this.tx(async (c) => {
      for (const [karat, rate] of Object.entries(map)) {
        await c.query(
          `insert into metal_rates (karat, rate_per_g, updated_at) values ($1, $2, now())
           on conflict (karat) do update set rate_per_g = excluded.rate_per_g, updated_at = now()`,
          [karat, rate],
        );
      }
    });
  }

  async createOrder(o, items) {
    return this.tx(async (c) => {
      const r = await c.query(
        `insert into orders (order_no, status, payment_method, customer_name, phone, email, address, city, pincode, notes, subtotal, gst, total)
         values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13) returning *`,
        [o.orderNo, o.status, o.paymentMethod, o.customerName, o.phone, o.email, o.address, o.city, o.pincode, o.notes, o.subtotal, o.gst, o.total],
      );
      const order = r.rows[0];
      for (const it of items) {
        await c.query(
          `insert into order_items (order_id, product_id, slug, name, karat, weight_g, size, qty, rate_used, unit_price)
           values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)`,
          [order.id, it.productId, it.slug, it.name, it.karat, it.weight, it.size, it.qty, it.rateUsed, it.unitPrice],
        );
      }
      return mapOrder(order);
    });
  }
  async getOrder(orderNo) {
    const o = (await this.q('select * from orders where order_no = $1', [orderNo])).rows[0];
    if (!o) return null;
    const items = (await this.q('select * from order_items where order_id = $1 order by id', [o.id])).rows.map(mapItem);
    return { order: mapOrder(o), items };
  }
  async updateOrder(orderNo, patch) {
    const { sets, vals } = buildSet(patch, ORDER_COLS);
    if (!sets.length) return null;
    vals.push(orderNo);
    const r = await this.q(`update orders set ${sets.join(', ')} where order_no = $${vals.length} returning *`, vals);
    return mapOrder(r.rows[0]);
  }
  async findOrderByRazorpayId(id) {
    return mapOrder((await this.q('select * from orders where razorpay_order_id = $1', [id])).rows[0]) || null;
  }
  async listOrders(limit = 100) {
    return (await this.q('select * from orders order by created_at desc limit $1', [limit])).rows.map(mapOrder);
  }

  async createAppointment(a) {
    const r = await this.q(
      `insert into appointments (name, phone, visit_date, interest, product, message) values ($1,$2,$3,$4,$5,$6) returning *`,
      [a.name, a.phone, a.visitDate || null, a.interest, a.product, a.message],
    );
    return mapAppt(r.rows[0]);
  }
  async listAppointments(limit = 100) {
    return (await this.q('select * from appointments order by created_at desc limit $1', [limit])).rows.map(mapAppt);
  }
  async updateAppointment(id, status) {
    await this.q('update appointments set status = $1 where id = $2', [status, id]);
  }
}
