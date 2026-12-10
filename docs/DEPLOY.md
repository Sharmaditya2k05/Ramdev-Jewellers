# Deploy to Vercel

The repo is Vercel-ready: `vercel.json` serves `public/` from the CDN and sends every other request to the Express app in `api/index.js`.

1. vercel.com → **Add New… → Project** → import this GitHub repo. Leave every build setting at its default and press **Deploy**.
2. Project → **Settings → Environment Variables**, add what you have, then redeploy:

| Variable | Notes |
|---|---|
| `SESSION_SECRET` | **Required.** Long random string; signs the cart and admin cookies |
| `ADMIN_PASSWORD` | Enables `/admin` |
| `DATABASE_URL` | Supabase connection string. Use the **Transaction pooler** (port 6543) URI on Vercel |
| `UPI_VPA` | e.g. `ramdev@okaxis`; turns on direct UPI QR |
| `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET` | Optional |
| `STORE_PHONE`, `WHATSAPP_NUMBER`, `STORE_ADDRESS`, `STORE_HOURS`, `STORE_EMAIL`, `MAPS_URL` | Store details |
| `SITE_URL` | Optional; defaults to the project's production domain. Set it once you add a custom domain |

- Without `DATABASE_URL` the site shows the demo catalogue from `import/catalogue.json`, but orders, appointments and admin edits are **not kept** (serverless functions have no shared memory). Set it before taking real orders, after running `npm run db:migrate` and `npm run db:import` locally.
- Razorpay webhook URL: `https://<your-domain>/api/razorpay/webhook`.
- CLI alternative: `npx vercel` then `npx vercel --prod`.

# Deploy to Cloudflare Workers

```bash
npx wrangler login
npx wrangler secret put DATABASE_URL          # Supabase connection string
npx wrangler secret put ADMIN_PASSWORD
npx wrangler secret put SESSION_SECRET
npx wrangler secret put RAZORPAY_KEY_ID        # optional
npx wrangler secret put RAZORPAY_KEY_SECRET    # optional
npx wrangler secret put RAZORPAY_WEBHOOK_SECRET
npx wrangler secret put UPI_VPA                # e.g. ramdev@okaxis
npm run cf:deploy
```
- Put non-secret values (phone, address, hours, `SITE_URL`) under `vars` in `wrangler.jsonc`.
- EJS templates are precompiled at build time (`scripts/build-views.mjs`), because Workers do not allow `eval`.
- Optional: create a Hyperdrive config for the Supabase database and uncomment the `hyperdrive` block in `wrangler.jsonc` for pooled, faster queries.
- Custom domain: Workers → your worker → Settings → Domains & Routes.
