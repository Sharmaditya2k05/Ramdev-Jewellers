// Node-only: compile every views/**/*.ejs into template functions.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import ejs from 'ejs';
import { EJS_OPTIONS } from './views.js';

export function listViews(dir, base = dir) {
  const out = [];
  for (const entry of readdirSync(dir)) {
    const full = path.join(dir, entry);
    if (statSync(full).isDirectory()) out.push(...listViews(full, base));
    else if (entry.endsWith('.ejs')) out.push({ full, name: path.relative(base, full).replace(/\\/g, '/').replace(/\.ejs$/, '') });
  }
  return out;
}

export function compileViewsFromDisk(dir) {
  const templates = {};
  for (const { full, name } of listViews(dir)) {
    try {
      templates[name] = ejs.compile(readFileSync(full, 'utf8'), { ...EJS_OPTIONS, filename: full });
    } catch (e) {
      e.message = `[${name}.ejs] ${e.message}`;
      throw e;
    }
  }
  return templates;
}
