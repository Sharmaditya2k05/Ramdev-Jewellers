// Node entry: `npm run dev` (live template reload) or `npm start`.
// For Cloudflare Workers the entry is src/worker.js (see wrangler.jsonc).
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';

const ROOT = path.dirname(fileURLToPath(import.meta.url));

// Load .dev.vars (shared with `wrangler dev`) and/or .env without overriding real env vars.
for (const file of ['.dev.vars', '.env']) {
  const full = path.join(ROOT, file);
  if (!existsSync(full)) continue;
  for (const line of readFileSync(full, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/i);
    if (!m || line.trim().startsWith('#')) continue;
    const value = m[2].replace(/^(['"])(.*)\1$/, '$2');
    if (process.env[m[1]] === undefined && value !== '') process.env[m[1]] = value;
  }
}

const { createApp } = await import('./src/app.js');
const { compileViewsFromDisk } = await import('./src/views-node.js');

const VIEWS = path.join(ROOT, 'views');
const isProd = process.env.NODE_ENV === 'production';
let cached = isProd ? compileViewsFromDisk(VIEWS) : null;

const app = createApp({
  getTemplates: () => cached || compileViewsFromDisk(VIEWS), // dev: recompile so edits show on refresh
  beforeRoutes: (a) => a.use(express.static(path.join(ROOT, 'public'), { maxAge: isProd ? '7d' : 0, index: false })),
});

const port = Number(process.env.PORT || 3000);
app.listen(port, () => {
  console.log(`\n  Ramdev Jewellers → http://localhost:${port}`);
  console.log(`  data: ${process.env.DATABASE_URL ? 'Postgres' : 'in-memory demo catalogue'} · admin: /admin\n`);
});
