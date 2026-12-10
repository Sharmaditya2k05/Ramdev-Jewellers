// Write import/catalogue.sql — paste it into Supabase → SQL editor
// (after migrations/001_init.sql) if you'd rather not run scripts locally.
import { writeFileSync } from 'node:fs';
import path from 'node:path';
import { ROOT } from './_env.mjs';
import { catalogueSql } from './catalogue-sql.mjs';

writeFileSync(path.join(ROOT, 'import', 'catalogue.sql'), catalogueSql());
console.log('Wrote import/catalogue.sql');
