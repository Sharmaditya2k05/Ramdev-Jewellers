# Ramdev Jewellers

Online showroom and shop for Ramdev Jewellers. Prices are worked out live from the day's gold rate. Payments go through Razorpay or a direct UPI QR, and enquiries go to WhatsApp.

**Stack:** Express 5 + EJS · Supabase Postgres · Vercel or Cloudflare Workers · Razorpay + UPI QR

## Design: "The Velvet Box"
The site borrows from the inside of a jewellery box: ivory paper, a deep ruby lining and real gold, all taken from the logo.
- **Palette:** ivory `#fbf6ee`, ruby-maroon `#5b0f23` / `#3b0916`, gold `#e2bb68` for graphics and `#8a5a14` for small text.
- **Type:** Cormorant Garamond for headings and prices, Manrope for text, Noto Serif Devanagari for the Hindi line.
- **Shapes:** portraits and category photos sit in arched frames; one marquise ornament marks section headings.
- **Motion:** one easing curve, a single hero entrance and quiet reveals. The full-screen menu and its opening reveal are unchanged.
- **Homepage:** maroon hero with today's rate along its base, category arches, bestsellers tray, pinned bridal portrait, collections, an itemised bill for a real piece, the four craft steps, and the showroom.
- **Photography:** real photos in `public/img/` (free Pexels stock; see `docs/PHOTO-CREDITS.md`). Replace the product photos with your own pieces before launch.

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
