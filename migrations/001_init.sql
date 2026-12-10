-- Ramdev Jewellers — core schema
-- Run with `npm run db:migrate`, or paste into Supabase → SQL editor.

create table if not exists categories (
  slug        text primary key,
  name        text not null,
  blurb       text,
  sort        int  not null default 0
);

create table if not exists collections (
  slug        text primary key,
  name        text not null,
  blurb       text
);

create table if not exists products (
  id           serial primary key,
  slug         text unique not null,
  name         text not null,
  category     text not null references categories(slug) on update cascade,
  collection   text references collections(slug) on update cascade on delete set null,
  karat        text not null check (karat in ('24K','22K','18K','14K')),
  metal_tone   text not null default 'gold' check (metal_tone in ('gold','rose','white')),
  gem          text check (gem in ('ruby','emerald','sapphire','diamond','pearl')),
  art          text,                         -- illustration used when image_url is empty
  weight_g     numeric(9,3)  not null check (weight_g > 0),
  making_pct   numeric(5,2)  not null default 12 check (making_pct >= 0),
  stone_value  numeric(12,2) not null default 0 check (stone_value >= 0),
  description  text,
  tag          text,
  image_url    text,
  sizes        text[],
  huid         text,                         -- BIS hallmark unique ID, if you want to show it
  featured     boolean not null default false,
  active       boolean not null default true,
  sort         int not null default 0,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create index if not exists products_category_idx on products(category) where active;
create index if not exists products_collection_idx on products(collection) where active;

-- One row per purity; prices on the site are computed from these.
create table if not exists metal_rates (
  karat       text primary key,             -- 24K, 22K, 18K, 14K, SILVER
  rate_per_g  numeric(10,2) not null check (rate_per_g > 0),
  updated_at  timestamptz not null default now()
);

create table if not exists orders (
  id                   serial primary key,
  order_no             text unique not null,
  status               text not null default 'awaiting_payment'
                       check (status in ('awaiting_payment','verifying','paid','dispatched','delivered','cancelled')),
  payment_method       text not null check (payment_method in ('razorpay','upi')),
  customer_name        text not null,
  phone                text not null,
  email                text,
  address              text not null,
  city                 text not null,
  pincode              text not null,
  notes                text,
  subtotal             numeric(12,2) not null,
  gst                  numeric(12,2) not null,
  total                numeric(12,2) not null,
  razorpay_order_id    text,
  razorpay_payment_id  text,
  upi_utr              text,
  created_at           timestamptz not null default now(),
  paid_at              timestamptz
);
create index if not exists orders_created_idx on orders(created_at desc);

create table if not exists order_items (
  id          serial primary key,
  order_id    int not null references orders(id) on delete cascade,
  product_id  int references products(id) on delete set null,
  slug        text not null,
  name        text not null,
  karat       text not null,
  weight_g    numeric(9,3) not null,
  size        text,
  qty         int not null check (qty > 0),
  rate_used   numeric(10,2) not null,       -- gold rate locked at checkout
  unit_price  numeric(12,2) not null
);

create table if not exists appointments (
  id          serial primary key,
  name        text not null,
  phone       text not null,
  visit_date  date,
  interest    text,
  product     text,
  message     text,
  status      text not null default 'new' check (status in ('new','confirmed','done','cancelled')),
  created_at  timestamptz not null default now()
);

-- Supabase exposes tables over its REST API; this app connects directly with
-- the service connection string, so lock the tables down for anon/auth roles.
alter table categories   enable row level security;
alter table collections  enable row level security;
alter table products     enable row level security;
alter table metal_rates  enable row level security;
alter table orders       enable row level security;
alter table order_items  enable row level security;
alter table appointments enable row level security;
