// Shared: turn import/catalogue.json into idempotent upsert SQL.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { ROOT } from './_env.mjs';

const q = (v) => (v === null || v === undefined || v === '' ? 'null' : `'${String(v).replace(/'/g, "''")}'`);
const arr = (a) => (a && a.length ? `array[${a.map(q).join(',')}]::text[]` : 'null');

export function catalogueSql() {
  const c = JSON.parse(readFileSync(path.join(ROOT, 'import', 'catalogue.json'), 'utf8'));
  const out = ['-- Generated from import/catalogue.json by scripts/build-catalogue-sql.mjs', 'begin;'];
  for (const k of c.categories) {
    out.push(`insert into categories (slug, name, blurb, sort) values (${q(k.slug)}, ${q(k.name)}, ${q(k.blurb)}, ${k.sort || 0})
  on conflict (slug) do update set name = excluded.name, blurb = excluded.blurb, sort = excluded.sort;`);
  }
  for (const k of c.collections) {
    out.push(`insert into collections (slug, name, blurb) values (${q(k.slug)}, ${q(k.name)}, ${q(k.blurb)})
  on conflict (slug) do update set name = excluded.name, blurb = excluded.blurb;`);
  }
  c.products.forEach((p, i) => {
    out.push(`insert into products (slug, name, category, collection, karat, metal_tone, gem, art, weight_g, making_pct, stone_value, description, tag, image_url, sizes, huid, featured, active, sort)
  values (${q(p.slug)}, ${q(p.name)}, ${q(p.category)}, ${q(p.collection)}, ${q(p.karat)}, ${q(p.metal || 'gold')}, ${q(p.gem)}, ${q(p.art)}, ${Number(p.weight)}, ${Number(p.making)}, ${Number(p.stone || 0)}, ${q(p.description)}, ${q(p.tag)}, ${q(p.image_url)}, ${arr(p.sizes)}, ${q(p.huid)}, ${p.featured ? 'true' : 'false'}, ${p.active === false ? 'false' : 'true'}, ${i})
  on conflict (slug) do update set name = excluded.name, category = excluded.category, collection = excluded.collection, karat = excluded.karat,
    metal_tone = excluded.metal_tone, gem = excluded.gem, art = excluded.art, weight_g = excluded.weight_g, making_pct = excluded.making_pct,
    stone_value = excluded.stone_value, description = excluded.description, tag = excluded.tag, image_url = coalesce(excluded.image_url, products.image_url),
    sizes = excluded.sizes, huid = coalesce(excluded.huid, products.huid), featured = excluded.featured, active = excluded.active, sort = excluded.sort, updated_at = now();`);
  });
  for (const [karat, rate] of Object.entries(c.rates)) {
    out.push(`insert into metal_rates (karat, rate_per_g) values (${q(karat)}, ${Number(rate)}) on conflict (karat) do nothing;`);
  }
  out.push('commit;');
  return out.join('\n') + '\n';
}
