# Setup

1. `npm install`
2. `cp .dev.vars.example .dev.vars` and fill in:
   - `STORE_PHONE`, `WHATSAPP_NUMBER` (digits only, with 91), `STORE_ADDRESS`, `STORE_HOURS`, `MAPS_URL`
   - `ADMIN_PASSWORD` and a long random `SESSION_SECRET`
3. Database (Supabase):
   - Create a project and copy the **connection string** (Session pooler) into `DATABASE_URL`.
   - Run `npm run db:migrate`. This creates the tables.
   - Run `npm run db:import`. This loads `import/catalogue.json` (rates, categories, collections, products).
4. `npm run dev`, then open http://localhost:3000.

## Editing the catalogue
- Edit products in `/admin/products`, or edit `import/catalogue.json` and run `npm run db:import` again. The import is an upsert keyed by slug.
- Product fields:
  - `karat`: 24K / 22K / 18K / 14K / SILVER
  - `metal`: yellow / rose / white
  - `gem`: none / ruby / emerald / sapphire / diamond / pearl
  - `art`: the illustration style
  - `weight`: grams
  - `making`: % of metal value
  - `stone`: ₹ value of stones
- To use real photos, set `image_url` on a product. Until then the SVG illustration is shown.
