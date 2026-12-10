// Upsert import/catalogue.json into Postgres. Safe to re-run: existing photos,
// HUIDs and today's rates are kept; names/prices/flags follow the JSON.
import pg from 'pg';
import { requireDb } from './_env.mjs';
import { catalogueSql } from './catalogue-sql.mjs';

const client = new pg.Client(requireDb());
await client.connect();
try {
  await client.query(catalogueSql());
  const { rows } = await client.query('select count(*)::int as n from products');
  console.log(`Catalogue imported. ${rows[0].n} products in the database.`);
} catch (e) {
  console.error('Import failed:', e.message);
  process.exitCode = 1;
} finally {
  await client.end();
}
