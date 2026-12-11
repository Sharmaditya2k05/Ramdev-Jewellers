-- Generated from import/catalogue.json by scripts/build-catalogue-sql.mjs
begin;
insert into categories (slug, name, blurb, sort) values ('rings', 'Rings', 'Solitaires, cocktail rings and eternity bands.', 1)
  on conflict (slug) do update set name = excluded.name, blurb = excluded.blurb, sort = excluded.sort;
insert into categories (slug, name, blurb, sort) values ('earrings', 'Earrings', 'Temple jhumkas to everyday diamond studs.', 2)
  on conflict (slug) do update set name = excluded.name, blurb = excluded.blurb, sort = excluded.sort;
insert into categories (slug, name, blurb, sort) values ('necklaces', 'Necklaces', 'Rani haars, chokers and diamond fringes.', 3)
  on conflict (slug) do update set name = excluded.name, blurb = excluded.blurb, sort = excluded.sort;
insert into categories (slug, name, blurb, sort) values ('bangles', 'Bangles', 'Kangans, bangles and link bracelets.', 4)
  on conflict (slug) do update set name = excluded.name, blurb = excluded.blurb, sort = excluded.sort;
insert into categories (slug, name, blurb, sort) values ('pendants', 'Pendants', 'Gemstone drops on fine chains.', 5)
  on conflict (slug) do update set name = excluded.name, blurb = excluded.blurb, sort = excluded.sort;
insert into categories (slug, name, blurb, sort) values ('mangalsutra', 'Mangalsutra', 'Traditional vatis and modern everyday designs.', 6)
  on conflict (slug) do update set name = excluded.name, blurb = excluded.blurb, sort = excluded.sort;
insert into collections (slug, name, blurb) values ('bridal', 'The Bridal Trousseau', 'Rani haars, temple jhumkas and kangans in 22K gold with rubies, made for the biggest day of all.')
  on conflict (slug) do update set name = excluded.name, blurb = excluded.blurb;
insert into collections (slug, name, blurb) values ('everyday-diamonds', 'Diamonds, Daily', 'Light, brilliant pieces for the office, the evening and everything in between.')
  on conflict (slug) do update set name = excluded.name, blurb = excluded.blurb;
insert into collections (slug, name, blurb) values ('heritage', 'Heritage Kangan', 'Bangles and jhumkas carved with lotus and peacock motifs from temple architecture.')
  on conflict (slug) do update set name = excluded.name, blurb = excluded.blurb;
insert into products (slug, name, category, collection, karat, metal_tone, gem, art, weight_g, making_pct, stone_value, description, tag, image_url, sizes, huid, featured, active, sort)
  values ('noor-solitaire-ring', 'Noor Solitaire Ring', 'rings', 'everyday-diamonds', '18K', 'rose', 'diamond', 'ring', 3.2, 14, 68000, 'A single brilliant-cut diamond raised on six slim claws over a polished 18K rose-gold band. Simple, bright and made to be worn every day.', 'Bestseller', '/img/v/noor-solitaire-ring.jpg', array['8','10','12','14','16','18','20']::text[], null, true, true, 0)
  on conflict (slug) do update set name = excluded.name, category = excluded.category, collection = excluded.collection, karat = excluded.karat,
    metal_tone = excluded.metal_tone, gem = excluded.gem, art = excluded.art, weight_g = excluded.weight_g, making_pct = excluded.making_pct,
    stone_value = excluded.stone_value, description = excluded.description, tag = excluded.tag, image_url = coalesce(excluded.image_url, products.image_url),
    sizes = excluded.sizes, huid = coalesce(excluded.huid, products.huid), featured = excluded.featured, active = excluded.active, sort = excluded.sort, updated_at = now();
insert into products (slug, name, category, collection, karat, metal_tone, gem, art, weight_g, making_pct, stone_value, description, tag, image_url, sizes, huid, featured, active, sort)
  values ('gulab-ruby-cocktail-ring', 'Gulab Ruby Cocktail Ring', 'rings', 'heritage', '22K', 'gold', 'ruby', 'ring', 6.8, 12, 9500, 'A deep-red ruby held in a high 22K gold setting. It is a statement piece made for festive evenings.', 'New', '/img/v/gulab-ruby-cocktail-ring.jpg', array['10','12','14','16','18']::text[], null, true, true, 1)
  on conflict (slug) do update set name = excluded.name, category = excluded.category, collection = excluded.collection, karat = excluded.karat,
    metal_tone = excluded.metal_tone, gem = excluded.gem, art = excluded.art, weight_g = excluded.weight_g, making_pct = excluded.making_pct,
    stone_value = excluded.stone_value, description = excluded.description, tag = excluded.tag, image_url = coalesce(excluded.image_url, products.image_url),
    sizes = excluded.sizes, huid = coalesce(excluded.huid, products.huid), featured = excluded.featured, active = excluded.active, sort = excluded.sort, updated_at = now();
insert into products (slug, name, category, collection, karat, metal_tone, gem, art, weight_g, making_pct, stone_value, description, tag, image_url, sizes, huid, featured, active, sort)
  values ('tara-eternity-band', 'Tara Eternity Band', 'rings', 'everyday-diamonds', '18K', 'white', 'diamond', 'band', 3.9, 15, 42000, 'A half-eternity band pavé-set with brilliant diamonds in 18K white gold. Stacks with a solitaire or stands on its own.', null, '/img/v/tara-eternity-band.jpg', array['8','10','12','14','16','18']::text[], null, false, true, 2)
  on conflict (slug) do update set name = excluded.name, category = excluded.category, collection = excluded.collection, karat = excluded.karat,
    metal_tone = excluded.metal_tone, gem = excluded.gem, art = excluded.art, weight_g = excluded.weight_g, making_pct = excluded.making_pct,
    stone_value = excluded.stone_value, description = excluded.description, tag = excluded.tag, image_url = coalesce(excluded.image_url, products.image_url),
    sizes = excluded.sizes, huid = coalesce(excluded.huid, products.huid), featured = excluded.featured, active = excluded.active, sort = excluded.sort, updated_at = now();
insert into products (slug, name, category, collection, karat, metal_tone, gem, art, weight_g, making_pct, stone_value, description, tag, image_url, sizes, huid, featured, active, sort)
  values ('padmini-lotus-jhumkas', 'Padmini Lotus Jhumkas', 'earrings', 'bridal', '22K', 'gold', 'ruby', 'jhumka', 14.6, 13, 3200, 'Temple-style jhumkas with ruby lotus studs, granulated domes and a fringe of freshwater pearls.', 'Bestseller', '/img/v/padmini-lotus-jhumkas.jpg', null, null, true, true, 3)
  on conflict (slug) do update set name = excluded.name, category = excluded.category, collection = excluded.collection, karat = excluded.karat,
    metal_tone = excluded.metal_tone, gem = excluded.gem, art = excluded.art, weight_g = excluded.weight_g, making_pct = excluded.making_pct,
    stone_value = excluded.stone_value, description = excluded.description, tag = excluded.tag, image_url = coalesce(excluded.image_url, products.image_url),
    sizes = excluded.sizes, huid = coalesce(excluded.huid, products.huid), featured = excluded.featured, active = excluded.active, sort = excluded.sort, updated_at = now();
insert into products (slug, name, category, collection, karat, metal_tone, gem, art, weight_g, making_pct, stone_value, description, tag, image_url, sizes, huid, featured, active, sort)
  values ('mor-polki-chandbalis', 'Mor Polki Chandbalis', 'earrings', 'heritage', '22K', 'gold', 'diamond', 'jhumka', 12.2, 13, 5400, 'Chandbali-style earrings set with uncut polki diamonds, finished with a fringe of seed pearls. Light enough for a full evening.', null, '/img/v/mor-polki-chandbalis.jpg', null, null, false, true, 4)
  on conflict (slug) do update set name = excluded.name, category = excluded.category, collection = excluded.collection, karat = excluded.karat,
    metal_tone = excluded.metal_tone, gem = excluded.gem, art = excluded.art, weight_g = excluded.weight_g, making_pct = excluded.making_pct,
    stone_value = excluded.stone_value, description = excluded.description, tag = excluded.tag, image_url = coalesce(excluded.image_url, products.image_url),
    sizes = excluded.sizes, huid = coalesce(excluded.huid, products.huid), featured = excluded.featured, active = excluded.active, sort = excluded.sort, updated_at = now();
insert into products (slug, name, category, collection, karat, metal_tone, gem, art, weight_g, making_pct, stone_value, description, tag, image_url, sizes, huid, featured, active, sort)
  values ('chandni-diamond-studs', 'Chandni Diamond Studs', 'earrings', 'everyday-diamonds', '18K', 'gold', 'diamond', 'studs', 2.8, 15, 56000, 'Brilliant-cut diamond studs held in six-prong 18K gold baskets, with secure screw backs.', null, '/img/v/chandni-diamond-studs.jpg', null, null, true, true, 5)
  on conflict (slug) do update set name = excluded.name, category = excluded.category, collection = excluded.collection, karat = excluded.karat,
    metal_tone = excluded.metal_tone, gem = excluded.gem, art = excluded.art, weight_g = excluded.weight_g, making_pct = excluded.making_pct,
    stone_value = excluded.stone_value, description = excluded.description, tag = excluded.tag, image_url = coalesce(excluded.image_url, products.image_url),
    sizes = excluded.sizes, huid = coalesce(excluded.huid, products.huid), featured = excluded.featured, active = excluded.active, sort = excluded.sort, updated_at = now();
insert into products (slug, name, category, collection, karat, metal_tone, gem, art, weight_g, making_pct, stone_value, description, tag, image_url, sizes, huid, featured, active, sort)
  values ('meher-halo-studs', 'Meher Halo Studs', 'earrings', 'everyday-diamonds', '18K', 'gold', 'diamond', 'studs', 3.1, 14, 18500, 'Round studs with concentric rings of pavé diamonds in a two-tone 18K gold frame. A modern everyday statement.', 'New', '/img/v/meher-halo-studs.jpg', null, null, false, true, 6)
  on conflict (slug) do update set name = excluded.name, category = excluded.category, collection = excluded.collection, karat = excluded.karat,
    metal_tone = excluded.metal_tone, gem = excluded.gem, art = excluded.art, weight_g = excluded.weight_g, making_pct = excluded.making_pct,
    stone_value = excluded.stone_value, description = excluded.description, tag = excluded.tag, image_url = coalesce(excluded.image_url, products.image_url),
    sizes = excluded.sizes, huid = coalesce(excluded.huid, products.huid), featured = excluded.featured, active = excluded.active, sort = excluded.sort, updated_at = now();
insert into products (slug, name, category, collection, karat, metal_tone, gem, art, weight_g, making_pct, stone_value, description, tag, image_url, sizes, huid, featured, active, sort)
  values ('rani-haar-temple-necklace', 'Rani Haar Temple Necklace', 'necklaces', 'bridal', '22K', 'gold', 'ruby', 'temple', 62.5, 11, 14000, 'A layered temple haar with coin motifs, ruby cabochons and pearl drops, made as the centrepiece of a bridal trousseau.', 'Bridal', '/img/v/rani-haar-temple-necklace.jpg', null, null, true, true, 7)
  on conflict (slug) do update set name = excluded.name, category = excluded.category, collection = excluded.collection, karat = excluded.karat,
    metal_tone = excluded.metal_tone, gem = excluded.gem, art = excluded.art, weight_g = excluded.weight_g, making_pct = excluded.making_pct,
    stone_value = excluded.stone_value, description = excluded.description, tag = excluded.tag, image_url = coalesce(excluded.image_url, products.image_url),
    sizes = excluded.sizes, huid = coalesce(excluded.huid, products.huid), featured = excluded.featured, active = excluded.active, sort = excluded.sort, updated_at = now();
insert into products (slug, name, category, collection, karat, metal_tone, gem, art, weight_g, making_pct, stone_value, description, tag, image_url, sizes, huid, featured, active, sort)
  values ('shringar-emerald-necklace', 'Shringar Emerald Necklace', 'necklaces', 'bridal', '18K', 'white', 'emerald', 'necklace', 48.2, 12, 26000, 'An 18K white-gold necklace of pear-cut emeralds between diamond links, with a matching drop at the centre. Comes with the pair of earrings shown.', 'Bridal', '/img/v/shringar-emerald-necklace.jpg', null, null, true, true, 8)
  on conflict (slug) do update set name = excluded.name, category = excluded.category, collection = excluded.collection, karat = excluded.karat,
    metal_tone = excluded.metal_tone, gem = excluded.gem, art = excluded.art, weight_g = excluded.weight_g, making_pct = excluded.making_pct,
    stone_value = excluded.stone_value, description = excluded.description, tag = excluded.tag, image_url = coalesce(excluded.image_url, products.image_url),
    sizes = excluded.sizes, huid = coalesce(excluded.huid, products.huid), featured = excluded.featured, active = excluded.active, sort = excluded.sort, updated_at = now();
insert into products (slug, name, category, collection, karat, metal_tone, gem, art, weight_g, making_pct, stone_value, description, tag, image_url, sizes, huid, featured, active, sort)
  values ('aabha-diamond-necklace', 'Aabha Diamond Lariat', 'necklaces', 'everyday-diamonds', '18K', 'gold', 'diamond', 'necklace', 18.4, 16, 185000, 'A Y-shaped lariat of pear and marquise stones in an 18K gold setting, with a long drop that sits beautifully on a neckline.', null, '/img/v/aabha-diamond-necklace.jpg', null, null, false, true, 9)
  on conflict (slug) do update set name = excluded.name, category = excluded.category, collection = excluded.collection, karat = excluded.karat,
    metal_tone = excluded.metal_tone, gem = excluded.gem, art = excluded.art, weight_g = excluded.weight_g, making_pct = excluded.making_pct,
    stone_value = excluded.stone_value, description = excluded.description, tag = excluded.tag, image_url = coalesce(excluded.image_url, products.image_url),
    sizes = excluded.sizes, huid = coalesce(excluded.huid, products.huid), featured = excluded.featured, active = excluded.active, sort = excluded.sort, updated_at = now();
insert into products (slug, name, category, collection, karat, metal_tone, gem, art, weight_g, making_pct, stone_value, description, tag, image_url, sizes, huid, featured, active, sort)
  values ('kangan-heritage-bangles', 'Kangan Heritage Bangles (Pair)', 'bangles', 'bridal', '22K', 'gold', 'diamond', 'bangle', 32, 10, 6000, 'A pair of 22K gold kangans with rows of hand-set uncut stones and a hand-finished antique polish.', 'Bridal', '/img/v/kangan-heritage-bangles.jpg', array['2.2','2.4','2.6','2.8','2.10']::text[], null, true, true, 10)
  on conflict (slug) do update set name = excluded.name, category = excluded.category, collection = excluded.collection, karat = excluded.karat,
    metal_tone = excluded.metal_tone, gem = excluded.gem, art = excluded.art, weight_g = excluded.weight_g, making_pct = excluded.making_pct,
    stone_value = excluded.stone_value, description = excluded.description, tag = excluded.tag, image_url = coalesce(excluded.image_url, products.image_url),
    sizes = excluded.sizes, huid = coalesce(excluded.huid, products.huid), featured = excluded.featured, active = excluded.active, sort = excluded.sort, updated_at = now();
insert into products (slug, name, category, collection, karat, metal_tone, gem, art, weight_g, making_pct, stone_value, description, tag, image_url, sizes, huid, featured, active, sort)
  values ('sitara-gold-bangles', 'Sitara Gold Bangles (Set of 4)', 'bangles', 'everyday-diamonds', '22K', 'gold', 'diamond', 'bangle', 14.2, 15, 72000, 'Four slim 22K gold bangles with stone-set panels and fine engraving. Wear them together or split the set.', 'New', '/img/v/sitara-gold-bangles.jpg', array['2.2','2.4','2.6','2.8']::text[], null, false, true, 11)
  on conflict (slug) do update set name = excluded.name, category = excluded.category, collection = excluded.collection, karat = excluded.karat,
    metal_tone = excluded.metal_tone, gem = excluded.gem, art = excluded.art, weight_g = excluded.weight_g, making_pct = excluded.making_pct,
    stone_value = excluded.stone_value, description = excluded.description, tag = excluded.tag, image_url = coalesce(excluded.image_url, products.image_url),
    sizes = excluded.sizes, huid = coalesce(excluded.huid, products.huid), featured = excluded.featured, active = excluded.active, sort = excluded.sort, updated_at = now();
insert into products (slug, name, category, collection, karat, metal_tone, gem, art, weight_g, making_pct, stone_value, description, tag, image_url, sizes, huid, featured, active, sort)
  values ('kiran-link-bracelet', 'Kiran Link Bracelet', 'bangles', 'everyday-diamonds', '18K', 'rose', 'diamond', 'bracelet', 8.6, 14, 21000, 'A Cuban link bracelet in 18K rose gold, pavé-set with diamonds on every link, with a box clasp and safety lock.', null, '/img/v/kiran-link-bracelet.jpg', null, null, false, true, 12)
  on conflict (slug) do update set name = excluded.name, category = excluded.category, collection = excluded.collection, karat = excluded.karat,
    metal_tone = excluded.metal_tone, gem = excluded.gem, art = excluded.art, weight_g = excluded.weight_g, making_pct = excluded.making_pct,
    stone_value = excluded.stone_value, description = excluded.description, tag = excluded.tag, image_url = coalesce(excluded.image_url, products.image_url),
    sizes = excluded.sizes, huid = coalesce(excluded.huid, products.huid), featured = excluded.featured, active = excluded.active, sort = excluded.sort, updated_at = now();
insert into products (slug, name, category, collection, karat, metal_tone, gem, art, weight_g, making_pct, stone_value, description, tag, image_url, sizes, huid, featured, active, sort)
  values ('bindu-flame-pendant', 'Bindu Flame Pendant', 'pendants', null, '18K', 'gold', 'diamond', 'pendant', 3.4, 14, 12000, 'A sculpted 18K gold flame with a single diamond at its heart, on a fine curb chain.', null, '/img/v/bindu-flame-pendant.jpg', null, null, true, true, 13)
  on conflict (slug) do update set name = excluded.name, category = excluded.category, collection = excluded.collection, karat = excluded.karat,
    metal_tone = excluded.metal_tone, gem = excluded.gem, art = excluded.art, weight_g = excluded.weight_g, making_pct = excluded.making_pct,
    stone_value = excluded.stone_value, description = excluded.description, tag = excluded.tag, image_url = coalesce(excluded.image_url, products.image_url),
    sizes = excluded.sizes, huid = coalesce(excluded.huid, products.huid), featured = excluded.featured, active = excluded.active, sort = excluded.sort, updated_at = now();
insert into products (slug, name, category, collection, karat, metal_tone, gem, art, weight_g, making_pct, stone_value, description, tag, image_url, sizes, huid, featured, active, sort)
  values ('ishq-rose-pendant', 'Ishq Rose Pendant', 'pendants', null, '18K', 'rose', 'diamond', 'pendant', 4.2, 12, 6500, 'An openwork teardrop of diamonds set in 18K rose gold, hung from a delicate chain.', null, '/img/v/ishq-rose-pendant.jpg', null, null, false, true, 14)
  on conflict (slug) do update set name = excluded.name, category = excluded.category, collection = excluded.collection, karat = excluded.karat,
    metal_tone = excluded.metal_tone, gem = excluded.gem, art = excluded.art, weight_g = excluded.weight_g, making_pct = excluded.making_pct,
    stone_value = excluded.stone_value, description = excluded.description, tag = excluded.tag, image_url = coalesce(excluded.image_url, products.image_url),
    sizes = excluded.sizes, huid = coalesce(excluded.huid, products.huid), featured = excluded.featured, active = excluded.active, sort = excluded.sort, updated_at = now();
insert into products (slug, name, category, collection, karat, metal_tone, gem, art, weight_g, making_pct, stone_value, description, tag, image_url, sizes, huid, featured, active, sort)
  values ('anaya-emerald-pendant', 'Anaya Emerald Pendant', 'pendants', null, '18K', 'gold', 'emerald', 'pendant', 3, 15, 16500, 'A small emerald pendant in an 18K gold bezel on a fine chain, made to be worn close every day.', 'New', '/img/v/anaya-emerald-pendant.jpg', null, null, false, true, 15)
  on conflict (slug) do update set name = excluded.name, category = excluded.category, collection = excluded.collection, karat = excluded.karat,
    metal_tone = excluded.metal_tone, gem = excluded.gem, art = excluded.art, weight_g = excluded.weight_g, making_pct = excluded.making_pct,
    stone_value = excluded.stone_value, description = excluded.description, tag = excluded.tag, image_url = coalesce(excluded.image_url, products.image_url),
    sizes = excluded.sizes, huid = coalesce(excluded.huid, products.huid), featured = excluded.featured, active = excluded.active, sort = excluded.sort, updated_at = now();
insert into products (slug, name, category, collection, karat, metal_tone, gem, art, weight_g, making_pct, stone_value, description, tag, image_url, sizes, huid, featured, active, sort)
  values ('saubhagya-mangalsutra', 'Saubhagya Mangalsutra', 'mangalsutra', 'bridal', '22K', 'gold', 'diamond', 'mangalsutra', 9.8, 12, 22000, 'Traditional twin vatis with a diamond drop, strung on black beads with gold spacers.', 'Bestseller', '/img/v/saubhagya-mangalsutra.jpg', null, null, true, true, 16)
  on conflict (slug) do update set name = excluded.name, category = excluded.category, collection = excluded.collection, karat = excluded.karat,
    metal_tone = excluded.metal_tone, gem = excluded.gem, art = excluded.art, weight_g = excluded.weight_g, making_pct = excluded.making_pct,
    stone_value = excluded.stone_value, description = excluded.description, tag = excluded.tag, image_url = coalesce(excluded.image_url, products.image_url),
    sizes = excluded.sizes, huid = coalesce(excluded.huid, products.huid), featured = excluded.featured, active = excluded.active, sort = excluded.sort, updated_at = now();
insert into products (slug, name, category, collection, karat, metal_tone, gem, art, weight_g, making_pct, stone_value, description, tag, image_url, sizes, huid, featured, active, sort)
  values ('nitya-everyday-mangalsutra', 'Nitya Everyday Mangalsutra', 'mangalsutra', 'everyday-diamonds', '18K', 'gold', 'diamond', 'mangalsutra', 5.2, 13, 14000, 'A fine 18K gold mangalsutra with a single diamond drop. Light, modern and made for every day.', null, '/img/v/nitya-everyday-mangalsutra.jpg', null, null, false, true, 17)
  on conflict (slug) do update set name = excluded.name, category = excluded.category, collection = excluded.collection, karat = excluded.karat,
    metal_tone = excluded.metal_tone, gem = excluded.gem, art = excluded.art, weight_g = excluded.weight_g, making_pct = excluded.making_pct,
    stone_value = excluded.stone_value, description = excluded.description, tag = excluded.tag, image_url = coalesce(excluded.image_url, products.image_url),
    sizes = excluded.sizes, huid = coalesce(excluded.huid, products.huid), featured = excluded.featured, active = excluded.active, sort = excluded.sort, updated_at = now();
insert into metal_rates (karat, rate_per_g) values ('24K', 13250) on conflict (karat) do nothing;
insert into metal_rates (karat, rate_per_g) values ('22K', 12145) on conflict (karat) do nothing;
insert into metal_rates (karat, rate_per_g) values ('18K', 9940) on conflict (karat) do nothing;
insert into metal_rates (karat, rate_per_g) values ('14K', 7730) on conflict (karat) do nothing;
insert into metal_rates (karat, rate_per_g) values ('SILVER', 168) on conflict (karat) do nothing;
commit;
