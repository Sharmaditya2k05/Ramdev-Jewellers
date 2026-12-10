// In-memory store used when DATABASE_URL is not set.
// Seeds itself from import/catalogue.json; orders/appointments vanish on restart.
import catalogue from '../import/catalogue.json' with { type: 'json' };

const clone = (v) => JSON.parse(JSON.stringify(v));

export class MemoryStore {
  kind = 'memory';

  constructor() {
    const c = clone(catalogue);
    this.categories = c.categories;
    this.collections = c.collections;
    this.products = c.products.map((p, i) => ({
      id: i + 1,
      slug: p.slug,
      name: p.name,
      category: p.category,
      collection: p.collection || null,
      karat: p.karat,
      metal: p.metal || 'gold',
      gem: p.gem || null,
      art: p.art || null,
      weight: Number(p.weight),
      making: Number(p.making),
      stone: Number(p.stone || 0),
      description: p.description || '',
      tag: p.tag || null,
      imageUrl: p.image_url || null,
      sizes: p.sizes || null,
      huid: p.huid || null,
      featured: !!p.featured,
      active: p.active !== false,
      sort: i,
    }));
    this.rates = { ...c.rates };
    this.ratesUpdatedAt = new Date();
    this.orders = [];
    this.items = [];
    this.appointments = [];
  }

  async listCategories() { return clone(this.categories).sort((a, b) => a.sort - b.sort); }
  async listCollections() { return clone(this.collections); }
  async listProducts({ includeInactive = false } = {}) {
    return clone(this.products.filter((p) => includeInactive || p.active));
  }
  async getProductBySlug(slug) { return clone(this.products.find((p) => p.slug === slug && p.active) || null); }
  async getProductById(id) { return clone(this.products.find((p) => p.id === Number(id)) || null); }
  async updateProduct(id, patch) {
    const p = this.products.find((x) => x.id === Number(id));
    if (p) Object.assign(p, patch);
    return clone(p);
  }

  async getRates() { return { rates: { ...this.rates }, updatedAt: this.ratesUpdatedAt }; }
  async setRates(map) {
    Object.assign(this.rates, map);
    this.ratesUpdatedAt = new Date();
  }

  async createOrder(order, items) {
    const id = this.orders.length + 1;
    const row = { ...order, id, createdAt: new Date(), paidAt: null };
    this.orders.push(row);
    items.forEach((it) => this.items.push({ ...it, orderId: id }));
    return clone(row);
  }
  async getOrder(orderNo) {
    const o = this.orders.find((x) => x.orderNo === orderNo);
    if (!o) return null;
    return { order: clone(o), items: clone(this.items.filter((i) => i.orderId === o.id)) };
  }
  async updateOrder(orderNo, patch) {
    const o = this.orders.find((x) => x.orderNo === orderNo);
    if (o) Object.assign(o, patch);
    return clone(o);
  }
  async findOrderByRazorpayId(rzpOrderId) {
    return clone(this.orders.find((x) => x.razorpayOrderId === rzpOrderId) || null);
  }
  async listOrders(limit = 100) { return clone([...this.orders].reverse().slice(0, limit)); }

  async createAppointment(a) {
    const row = { ...a, id: this.appointments.length + 1, status: 'new', createdAt: new Date() };
    this.appointments.push(row);
    return clone(row);
  }
  async listAppointments(limit = 100) { return clone([...this.appointments].reverse().slice(0, limit)); }
  async updateAppointment(id, status) {
    const a = this.appointments.find((x) => x.id === Number(id));
    if (a) a.status = status;
  }
}
