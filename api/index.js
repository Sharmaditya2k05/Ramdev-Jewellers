// Vercel entry (vercel.json rewrites every non-static request here).
// Runs the same Express app as server.js / src/worker.js as one serverless function.
// Static files in /public are served by Vercel's CDN before this code runs.
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createApp } from '../src/app.js';
import { compileViewsFromDisk } from '../src/views-node.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

// views/**/*.ejs ship with the function (vercel.json → functions.includeFiles)
// and are compiled once per cold start.
const templates = compileViewsFromDisk(path.join(ROOT, 'views'));

export default createApp({ getTemplates: () => templates });
