// Cloudflare Workers entry (wrangler.jsonc → "main").
// Runs the same Express app through Workers' Node.js HTTP server support.
// Static files in /public are served by Workers Assets before this code runs.
import { httpServerHandler } from 'cloudflare:node';
import { env } from 'cloudflare:workers';
import templates from './views.compiled.js';
import { createApp } from './app.js';

// Prefer the Hyperdrive connection string when the binding exists.
if (env.HYPERDRIVE?.connectionString) process.env.DATABASE_URL = env.HYPERDRIVE.connectionString;

const PORT = 8080;
createApp({ getTemplates: () => templates }).listen(PORT);

export default httpServerHandler({ port: PORT });
