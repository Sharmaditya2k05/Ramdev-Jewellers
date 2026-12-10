// Apply migrations/*.sql in order, once each (tracked in schema_migrations).
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import pg from 'pg';
import { ROOT, requireDb } from './_env.mjs';

const client = new pg.Client(requireDb());
await client.connect();
await client.query('create table if not exists schema_migrations (name text primary key, applied_at timestamptz not null default now())');
const done = new Set((await client.query('select name from schema_migrations')).rows.map((r) => r.name));
const dir = path.join(ROOT, 'migrations');
let applied = 0;
for (const file of readdirSync(dir).filter((f) => f.endsWith('.sql')).sort()) {
  if (done.has(file)) continue;
  process.stdout.write(`→ ${file} … `);
  await client.query('begin');
  try {
    await client.query(readFileSync(path.join(dir, file), 'utf8'));
    await client.query('insert into schema_migrations (name) values ($1)', [file]);
    await client.query('commit');
    applied++;
    console.log('ok');
  } catch (e) {
    await client.query('rollback');
    console.log('failed');
    console.error(e.message);
    process.exit(1);
  }
}
console.log(applied ? `Applied ${applied} migration(s).` : 'Database is up to date.');
await client.end();
