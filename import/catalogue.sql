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
  values ('noor-solitaire-ring', 'Noor Solitaire Ring', 'rings', 'everyday-diamonds', '18K', 'white', 'diamond', 'ring', 3.2, 14, 68000, 'A single brilliant-cut solitaire on a classic four-prong crown, set in 18K white gold. Simple, timeless and made for a proposal.', 'Bestseller', null, array['8','10','12','14','16','18','20']::text[], null, true, true, 0)
  on conflict (slug) do update set name = excluded.name, category = excluded.category, collection = excluded.collection, karat = excluded.karat,
    metal_tone = excluded.metal_tone, gem = excluded.gem, art = excluded.art, weight_g = excluded.weight_g, making_pct = excluded.making_pct,
    stone_value = excluded.stone_value, description = excluded.description, tag = excluded.tag, image_url = coalesce(excluded.image_url, products.image_url),
    sizes = excluded.sizes, huid = coalesce(excluded.huid, products.huid), featured = excluded.featured, active = excluded.active, sort = excluded.sort, updated_at = now();
insert into products (slug, name, category, collection, karat, metal_tone, gem, art, weight_g, making_pct, stone_value, description, tag, image_url, sizes, huid, featured, active, sort)
  values ('gulab-ruby-cocktail-ring', 'Gulab Ruby Cocktail Ring', 'rings', 'heritage', '22K', 'gold', 'ruby', 'ring', 6.8, 12, 9500, 'A deep-red ruby held in a high 22K gold setting. It is a statement piece made for festive evenings.', 'New', null, array['10','12','14','16','18']::text[], null, true, true, 1)
  on conflict (slug) do update set name = excluded.name, category = excluded.category, collection = excluded.collection, karat = excluded.karat,
    metal_tone = excluded.metal_tone, gem = excluded.gem, art = excluded.art, weight_g = excluded.weight_g, making_pct = excluded.making_pct,
    stone_value = excluded.stone_value, description = excluded.description, tag = excluded.tag, image_url = coalesce(excluded.image_url, products.image_url),
    sizes = excluded.sizes, huid = coalesce(excluded.huid, products.huid), featured = excluded.featured, active = excluded.active, sort = excluded.sort, updated_at = now();
insert into products (slug, name, category, collection, karat, metal_tone, gem, art, weight_g, making_pct, stone_value, description, tag, image_url, sizes, huid, featured, active, sort)
  values ('tara-eternity-band', 'Tara Eternity Band', 'rings', 'everyday-diamonds', '18K', 'rose', 'diamond', 'band', 3.9, 15, 42000, 'A row of brilliant diamonds set in warm rose gold, chosen to stack or to wear on its own.', null, null, array['8','10','12','14','16','18']::text[], null, false, true, 2)
  on conflict (slug) do update set name = excluded.name, category = excluded.category, collection = excluded.collection, karat = excluded.karat,
    metal_tone = excluded.metal_tone, gem = excluded.gem, art = excluded.art, weight_g = excluded.weight_g, making_pct = excluded.making_pct,
    stone_value = excluded.stone_value, description = excluded.description, tag = excluded.tag, image_url = coalesce(excluded.image_url, products.image_url),
    sizes = excluded.sizes, huid = coalesce(excluded.huid, products.huid), featured = excluded.featured, active = excluded.active, sort = excluded.sort, updated_at = now();
insert into products (slug, name, category, collection, karat, metal_tone, gem, art, weight_g, making_pct, stone_value, description, tag, image_url, sizes, huid, featured, active, sort)
  values ('padmini-lotus-jhumkas', 'Padmini Lotus Jhumkas', 'earrings', 'bridal', '22K', 'gold', 'ruby', 'jhumka', 14.6, 13, 3200, 'Temple-style jhumkas with ruby lotus studs, granulated domes and a fringe of freshwater pearls.', 'Bestseller', null, null, null, true, true, 3)
  on conflict (slug) do update set name = excluded.name, category = excluded.category, collection = excluded.collection, karat = excluded.karat,
    metal_tone = excluded.metal_tone, gem = excluded.gem, art = excluded.art, weight_g = excluded.weight_g, making_pct = excluded.making_pct,
    stone_value = excluded.stone_value, description = excluded.description, tag = excluded.tag, image_url = coalesce(excluded.image_url, products.image_url),
    sizes = excluded.sizes, huid = coalesce(excluded.huid, products.huid), featured = excluded.featured, active = excluded.active, sort = excluded.sort, updated_at = now();
insert into products (slug, name, category, collection, karat, metal_tone, gem, art, weight_g, making_pct, stone_value, description, tag, image_url, sizes, huid, featured, active, sort)
  values ('mor-emerald-jhumkas', 'Mor Emerald Jhumkas', 'earrings', 'heritage', '22K', 'gold', 'emerald', 'jhumka', 12.2, 13, 5400, 'Peacock-green emeralds crown these bell jhumkas, finished with a soft pearl fringe.', null, null, null, null, false, true, 4)
  on conflict (slug) do update set name = excluded.name, category = excluded.category, collection = excluded.collection, karat = excluded.karat,
    metal_tone = excluded.metal_tone, gem = excluded.gem, art = excluded.art, weight_g = excluded.weight_g, making_pct = excluded.making_pct,
    stone_value = excluded.stone_value, description = excluded.description, tag = excluded.tag, image_url = coalesce(excluded.image_url, products.image_url),
    sizes = excluded.sizes, huid = coalesce(excluded.huid, products.huid), featured = excluded.featured, active = excluded.active, sort = excluded.sort, updated_at = now();
insert into products (slug, name, category, collection, karat, metal_tone, gem, art, weight_g, making_pct, stone_value, description, tag, image_url, sizes, huid, featured, active, sort)
  values ('chandni-diamond-studs', 'Chandni Diamond Studs', 'earrings', 'everyday-diamonds', '18K', 'white', 'diamond', 'studs', 2.8, 15, 56000, 'Flower-cluster studs that look like one large diamond, finished in 18K white gold.', null, null, null, null, true, true, 5)
  on conflict (slug) do update set name = excluded.name, category = excluded.category, collection = excluded.collection, karat = excluded.karat,
    metal_tone = excluded.metal_tone, gem = excluded.gem, art = excluded.art, weight_g = excluded.weight_g, making_pct = excluded.making_pct,
    stone_value = excluded.stone_value, description = excluded.description, tag = excluded.tag, image_url = coalesce(excluded.image_url, products.image_url),
    sizes = excluded.sizes, huid = coalesce(excluded.huid, products.huid), featured = excluded.featured, active = excluded.active, sort = excluded.sort, updated_at = now();
insert into products (slug, name, category, collection, karat, metal_tone, gem, art, weight_g, making_pct, stone_value, description, tag, image_url, sizes, huid, featured, active, sort)
  values ('meher-emerald-studs', 'Meher Emerald Studs', 'earrings', 'everyday-diamonds', '18K', 'gold', 'emerald', 'studs', 3.1, 14, 18500, 'Zambian emeralds framed by a ring of petals. A fresh green for everyday wear.', 'New', null, null, null, false, true, 6)
  on conflict (slug) do update set name = excluded.name, category = excluded.category, collection = excluded.collection, karat = excluded.karat,
    metal_tone = excluded.metal_tone, gem = excluded.gem, art = excluded.art, weight_g = excluded.weight_g, making_pct = excluded.making_pct,
    stone_value = excluded.stone_value, description = excluded.description, tag = excluded.tag, image_url = coalesce(excluded.image_url, products.image_url),
    sizes = excluded.sizes, huid = coalesce(excluded.huid, products.huid), featured = excluded.featured, active = excluded.active, sort = excluded.sort, updated_at = now();
insert into products (slug, name, category, collection, karat, metal_tone, gem, art, weight_g, making_pct, stone_value, description, tag, image_url, sizes, huid, featured, active, sort)
  values ('rani-haar-temple-necklace', 'Rani Haar Temple Necklace', 'necklaces', 'bridal', '22K', 'gold', 'ruby', 'temple', 62.5, 11, 14000, 'A layered temple haar with coin motifs, ruby cabochons and pearl drops, made as the centrepiece of a bridal trousseau.', 'Bridal', null, null, null, true, true, 7)
  on conflict (slug) do update set name = excluded.name, category = excluded.category, collection = excluded.collection, karat = excluded.karat,
    metal_tone = excluded.metal_tone, gem = excluded.gem, art = excluded.art, weight_g = excluded.weight_g, making_pct = excluded.making_pct,
    stone_value = excluded.stone_value, description = excluded.description, tag = excluded.tag, image_url = coalesce(excluded.image_url, products.image_url),
    sizes = excluded.sizes, huid = coalesce(excluded.huid, products.huid), featured = excluded.featured, active = excluded.active, sort = excluded.sort, updated_at = now();
insert into products (slug, name, category, collection, karat, metal_tone, gem, art, weight_g, making_pct, stone_value, description, tag, image_url, sizes, huid, featured, active, sort)
  values ('shringar-emerald-necklace', 'Shringar Emerald Necklace', 'necklaces', 'bridal', '22K', 'gold', 'emerald', 'necklace', 48.2, 12, 26000, 'A graduated fringe of emerald-set gold drops, each finished with a pearl, sitting high and regal on the collarbone.', 'Bridal', null, null, null, true, true, 8)
  on conflict (slug) do update set name = excluded.name, category = excluded.category, collection = excluded.collection, karat = excluded.karat,
    metal_tone = excluded.metal_tone, gem = excluded.gem, art = excluded.art, weight_g = excluded.weight_g, making_pct = excluded.making_pct,
    stone_value = excluded.stone_value, description = excluded.description, tag = excluded.tag, image_url = coalesce(excluded.image_url, products.image_url),
    sizes = excluded.sizes, huid = coalesce(excluded.huid, products.huid), featured = excluded.featured, active = excluded.active, sort = excluded.sort, updated_at = now();
insert into products (slug, name, category, collection, karat, metal_tone, gem, art, weight_g, making_pct, stone_value, description, tag, image_url, sizes, huid, featured, active, sort)
  values ('aabha-diamond-necklace', 'Aabha Diamond Necklace', 'necklaces', 'everyday-diamonds', '18K', 'white', 'diamond', 'necklace', 18.4, 16, 185000, 'A shimmering fringe of diamonds in 18K white gold with a pear-shaped centre drop.', null, null, null, null, false, true, 9)
  on conflict (slug) do update set name = excluded.name, category = excluded.category, collection = excluded.collection, karat = excluded.karat,
    metal_tone = excluded.metal_tone, gem = excluded.gem, art = excluded.art, weight_g = excluded.weight_g, making_pct = excluded.making_pct,
    stone_value = excluded.stone_value, description = excluded.description, tag = excluded.tag, image_url = coalesce(excluded.image_url, products.image_url),
    sizes = excluded.sizes, huid = coalesce(excluded.huid, products.huid), featured = excluded.featured, active = excluded.active, sort = excluded.sort, updated_at = now();
insert into products (slug, name, category, collection, karat, metal_tone, gem, art, weight_g, making_pct, stone_value, description, tag, image_url, sizes, huid, featured, active, sort)
  values ('kangan-heritage-bangles', 'Kangan Heritage Bangles (Pair)', 'bangles', 'bridal', '22K', 'gold', 'ruby', 'bangle', 32, 10, 6000, 'A pair of 22K gold kangans set with a row of rubies, polished to a mirror finish.', 'Bridal', null, array['2.2','2.4','2.6','2.8','2.10']::text[], null, true, true, 10)
  on conflict (slug) do update set name = excluded.name, category = excluded.category, collection = excluded.collection, karat = excluded.karat,
    metal_tone = excluded.metal_tone, gem = excluded.gem, art = excluded.art, weight_g = excluded.weight_g, making_pct = excluded.making_pct,
    stone_value = excluded.stone_value, description = excluded.description, tag = excluded.tag, image_url = coalesce(excluded.image_url, products.image_url),
    sizes = excluded.sizes, huid = coalesce(excluded.huid, products.huid), featured = excluded.featured, active = excluded.active, sort = excluded.sort, updated_at = now();
insert into products (slug, name, category, collection, karat, metal_tone, gem, art, weight_g, making_pct, stone_value, description, tag, image_url, sizes, huid, featured, active, sort)
  values ('sitara-diamond-bangle', 'Sitara Diamond Bangle', 'bangles', 'everyday-diamonds', '18K', 'rose', 'diamond', 'bangle', 14.2, 15, 72000, 'A slim rose-gold bangle set with diamonds, the kind you put on and forget you are wearing.', 'New', null, array['2.2','2.4','2.6','2.8']::text[], null, false, true, 11)
  on conflict (slug) do update set name = excluded.name, category = excluded.category, collection = excluded.collection, karat = excluded.karat,
    metal_tone = excluded.metal_tone, gem = excluded.gem, art = excluded.art, weight_g = excluded.weight_g, making_pct = excluded.making_pct,
    stone_value = excluded.stone_value, description = excluded.description, tag = excluded.tag, image_url = coalesce(excluded.image_url, products.image_url),
    sizes = excluded.sizes, huid = coalesce(excluded.huid, products.huid), featured = excluded.featured, active = excluded.active, sort = excluded.sort, updated_at = now();
insert into products (slug, name, category, collection, karat, metal_tone, gem, art, weight_g, making_pct, stone_value, description, tag, image_url, sizes, huid, featured, active, sort)
  values ('kiran-link-bracelet', 'Kiran Link Bracelet', 'bangles', 'everyday-diamonds', '18K', 'gold', 'diamond', 'bracelet', 8.6, 14, 21000, 'Interlocking oval links with diamond stations every few links.', null, null, null, null, false, true, 12)
  on conflict (slug) do update set name = excluded.name, category = excluded.category, collection = excluded.collection, karat = excluded.karat,
    metal_tone = excluded.metal_tone, gem = excluded.gem, art = excluded.art, weight_g = excluded.weight_g, making_pct = excluded.making_pct,
    stone_value = excluded.stone_value, description = excluded.description, tag = excluded.tag, image_url = coalesce(excluded.image_url, products.image_url),
    sizes = excluded.sizes, huid = coalesce(excluded.huid, products.huid), featured = excluded.featured, active = excluded.active, sort = excluded.sort, updated_at = now();
insert into products (slug, name, category, collection, karat, metal_tone, gem, art, weight_g, making_pct, stone_value, description, tag, image_url, sizes, huid, featured, active, sort)
  values ('bindu-sapphire-drop', 'Bindu Sapphire Drop', 'pendants', null, '18K', 'gold', 'sapphire', 'pendant', 3.4, 14, 12000, 'A pear-cut blue sapphire in a fine gold frame, topped with a diamond bale.', null, null, null, null, true, true, 13)
  on conflict (slug) do update set name = excluded.name, category = excluded.category, collection = excluded.collection, karat = excluded.karat,
    metal_tone = excluded.metal_tone, gem = excluded.gem, art = excluded.art, weight_g = excluded.weight_g, making_pct = excluded.making_pct,
    stone_value = excluded.stone_value, description = excluded.description, tag = excluded.tag, image_url = coalesce(excluded.image_url, products.image_url),
    sizes = excluded.sizes, huid = coalesce(excluded.huid, products.huid), featured = excluded.featured, active = excluded.active, sort = excluded.sort, updated_at = now();
insert into products (slug, name, category, collection, karat, metal_tone, gem, art, weight_g, making_pct, stone_value, description, tag, image_url, sizes, huid, featured, active, sort)
  values ('ishq-ruby-pendant', 'Ishq Ruby Pendant', 'pendants', null, '22K', 'gold', 'ruby', 'pendant', 4.2, 12, 6500, 'A teardrop ruby in 22K gold on a delicate chain. A warm, romantic gift.', null, null, null, null, false, true, 14)
  on conflict (slug) do update set name = excluded.name, category = excluded.category, collection = excluded.collection, karat = excluded.karat,
    metal_tone = excluded.metal_tone, gem = excluded.gem, art = excluded.art, weight_g = excluded.weight_g, making_pct = excluded.making_pct,
    stone_value = excluded.stone_value, description = excluded.description, tag = excluded.tag, image_url = coalesce(excluded.image_url, products.image_url),
    sizes = excluded.sizes, huid = coalesce(excluded.huid, products.huid), featured = excluded.featured, active = excluded.active, sort = excluded.sort, updated_at = now();
insert into products (slug, name, category, collection, karat, metal_tone, gem, art, weight_g, making_pct, stone_value, description, tag, image_url, sizes, huid, featured, active, sort)
  values ('anaya-emerald-pendant', 'Anaya Emerald Pendant', 'pendants', null, '18K', 'white', 'emerald', 'pendant', 3, 15, 16500, 'A cool emerald drop in white gold, minimal enough for every day.', 'New', null, null, null, false, true, 15)
  on conflict (slug) do update set name = excluded.name, category = excluded.category, collection = excluded.collection, karat = excluded.karat,
    metal_tone = excluded.metal_tone, gem = excluded.gem, art = excluded.art, weight_g = excluded.weight_g, making_pct = excluded.making_pct,
    stone_value = excluded.stone_value, description = excluded.description, tag = excluded.tag, image_url = coalesce(excluded.image_url, products.image_url),
    sizes = excluded.sizes, huid = coalesce(excluded.huid, products.huid), featured = excluded.featured, active = excluded.active, sort = excluded.sort, updated_at = now();
insert into products (slug, name, category, collection, karat, metal_tone, gem, art, weight_g, making_pct, stone_value, description, tag, image_url, sizes, huid, featured, active, sort)
  values ('saubhagya-mangalsutra', 'Saubhagya Mangalsutra', 'mangalsutra', 'bridal', '22K', 'gold', 'diamond', 'mangalsutra', 9.8, 12, 22000, 'Traditional twin vatis with a diamond drop, strung on black beads with gold spacers.', 'Bestseller', null, null, null, true, true, 16)
  on conflict (slug) do update set name = excluded.name, category = excluded.category, collection = excluded.collection, karat = excluded.karat,
    metal_tone = excluded.metal_tone, gem = excluded.gem, art = excluded.art, weight_g = excluded.weight_g, making_pct = excluded.making_pct,
    stone_value = excluded.stone_value, description = excluded.description, tag = excluded.tag, image_url = coalesce(excluded.image_url, products.image_url),
    sizes = excluded.sizes, huid = coalesce(excluded.huid, products.huid), featured = excluded.featured, active = excluded.active, sort = excluded.sort, updated_at = now();
insert into products (slug, name, category, collection, karat, metal_tone, gem, art, weight_g, making_pct, stone_value, description, tag, image_url, sizes, huid, featured, active, sort)
  values ('nitya-everyday-mangalsutra', 'Nitya Everyday Mangalsutra', 'mangalsutra', 'everyday-diamonds', '18K', 'rose', 'diamond', 'mangalsutra', 5.2, 13, 14000, 'A light, modern mangalsutra in rose gold that is comfortable to wear every day.', null, null, null, null, false, true, 17)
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
