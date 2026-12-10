# Ramdev Jewellers

Online showroom and shop for Ramdev Jewellers. Prices are worked out live from the day's gold rate. Payments go through Razorpay or a direct UPI QR, and enquiries go to WhatsApp.

**Stack:** Express 5 + EJS · Supabase Postgres · Vercel or Cloudflare Workers · Razorpay + UPI QR

## Design: "The Atelier"
Editorial and quiet: ivory paper, ink and gold, with very large Cormorant Garamond type and photographs in arched frames.
- **Palette:** ivory `#f8f4ec`, ink `#1d1512`, gold `#d9b56a` (graphics) and `#8a6535` (small text), a ruby accent `#8e1230` from the logo.
- **Type:** Cormorant Garamond for headings and prices, Jost for text.
- **Hero:** the headline runs through an arched photograph and inverts where it crosses it; on scroll the arch opens to a full-screen image.
- **Curtain:** the full-screen menu's reveal is reused as the transition between pages.
- **Homepage:** hero, running line of promises, category index beside a framed photo that changes with the row, bestsellers tray, full-width bridal photograph and suite, today's gold rate with an itemised bill, three collection "doors", a pinned four-step craft story, and the showroom.
- **Motion:** driven by scroll or by the visitor's action; everything is switched off under `prefers-reduced-motion`.
- **Photography:** real photos in `public/img/` (free Pexels and Unsplash stock; see `docs/PHOTO-CREDITS.md`). Replace the product photos with your own pieces before launch.

## Run locally
```bash
npm install
cp .dev.vars.example .dev.vars   # fill in what you have; everything is optional for a demo
npm run dev                      # http://localhost:3000
npm run check                    # 39-step end-to-end smoke test
```
Without `DATABASE_URL`, the site runs on an in-memory store seeded from `import/catalogue.json`. Changes made this way are lost on restart.

## Folders
| Folder | What's in it |
|---|---|
| `brand/` | Original logo and transparent master (`scripts/make-logo-variants.py` regenerates `public/brand/*`) |
| `docs/` | Setup, deploy and payment notes |
| `import/` | `catalogue.json` (rates, categories, collections, products) and the generated `catalogue.sql` |
| `migrations/` | Postgres schema |
| `pg/` | Data layer: `postgres.js` (Supabase) and `memory.js` (demo), same interface |
| `public/` | CSS, JS, logo and favicon (served as static assets on Cloudflare) |
| `scripts/` | Build views, migrate, import catalogue, smoke test |
| `api/` | Vercel serverless entry (see `vercel.json`) |
| `src/` | App routes, pricing, payments, SVG jewellery art, Workers entry |
| `views/` | EJS pages, partials and admin |

## Admin
Visit `/admin` and sign in with `ADMIN_PASSWORD`. From there you can:
- update gold rates (or derive every karat from 24K)
- verify UPI payments by UTR, then move orders through paid → dispatched → delivered
- edit products and their weight, making charge and stone value
- see showroom appointments

See `docs/SETUP.md`, `docs/DEPLOY.md` and `docs/PAYMENTS.md`.
