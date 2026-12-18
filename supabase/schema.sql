-- ============================================================================
-- Sri Mobiles Jagtial — Supabase PostgreSQL Schema & RLS Policies
-- ============================================================================

create extension if not exists "pgcrypto";

-- 1. Products Table
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  brand text not null,
  model text not null,
  category text not null check (category in (
    'Smartphones',
    'Premium Smartphones',
    'Budget Smartphones',
    '5G Smartphones',
    'Pre-Owned Phones',
    'Laptops',
    'Smart TVs & Audio',
    'Accessories',
    'Smartwatches'
  )),
  tagline text not null default '',
  description text not null default '',
  original_price integer not null check (original_price > 0),
  discounted_price integer not null check (discounted_price > 0),
  rating numeric(2,1) not null default 4.7,
  review_count integer not null default 0,
  is_5g boolean not null default true,
  is_bestseller boolean not null default false,
  is_new_launch boolean not null default false,
  is_featured boolean not null default false,
  stock_count integer not null default 10,
  screen_size_inches numeric(3,1),
  battery_mah integer,
  main_camera_mp integer,
  colors jsonb not null default '[]'::jsonb,
  variants jsonb not null default '[]'::jsonb,
  specs jsonb not null default '{}'::jsonb,
  images jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_products_brand on public.products (brand);
create index if not exists idx_products_category on public.products (category);
create index if not exists idx_products_slug on public.products (slug);

-- 2. Special Offer Banners (Admin-controlled homepage banners)
create table if not exists public.offer_banners (
  id uuid primary key default gen_random_uuid(),
  badge text not null default 'Special Store Offer',
  title text not null,
  subtitle text not null default '',
  cta_label text not null default 'Enquire on WhatsApp',
  cta_href text not null default '/shop',
  theme text not null default 'cobalt' check (theme in ('cobalt', 'amber', 'emerald', 'slate')),
  is_active boolean not null default true,
  display_order integer not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. Store Pickup / WhatsApp Reservations Table
create table if not exists public.store_reservations (
  id uuid primary key default gen_random_uuid(),
  reference_code text unique not null,
  customer_name text not null,
  mobile_number text not null,
  email text,
  local_area text,
  notes text,
  payment_preference text not null check (payment_preference in ('pay_at_store', 'cod_local_enquiry')),
  promo_code text,
  subtotal integer not null,
  discount_amount integer not null default 0,
  total_amount integer not null,
  items jsonb not null default '[]'::jsonb,
  status text not null default 'pending_enquiry' check (status in (
    'pending_enquiry',
    'confirmed',
    'ready_for_pickup',
    'completed',
    'cancelled'
  )),
  created_at timestamptz not null default now()
);

-- 4. Footer & Contact Page Owner Inquiries Table
create table if not exists public.contact_inquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text not null,
  email text,
  subject text not null default 'Store Enquiry',
  message text not null,
  source text not null default 'footer_form',
  created_at timestamptz not null default now()
);

-- 5. Admin Profiles (Supabase Auth RBAC role check)
create table if not exists public.admin_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text unique not null,
  role text not null default 'customer' check (role in ('admin', 'customer')),
  created_at timestamptz not null default now()
);

-- ============================================================================
-- Row Level Security (RLS)
-- ============================================================================
alter table public.products enable row level security;
alter table public.offer_banners enable row level security;
alter table public.store_reservations enable row level security;
alter table public.contact_inquiries enable row level security;
alter table public.admin_profiles enable row level security;

-- Public read access to products and active offer banners
drop policy if exists "Public can read products" on public.products;
create policy "Public can read products"
  on public.products for select
  to anon, authenticated
  using (true);

drop policy if exists "Public can read active offer banners" on public.offer_banners;
create policy "Public can read active offer banners"
  on public.offer_banners for select
  to anon, authenticated
  using (is_active = true);

-- Validated public insert for store reservations & owner contact inquiries
drop policy if exists "Public can insert reservations" on public.store_reservations;
create policy "Public can insert reservations"
  on public.store_reservations for insert
  to anon, authenticated
  with check (
    char_length(trim(customer_name)) >= 2
    and char_length(trim(mobile_number)) >= 10
    and char_length(trim(reference_code)) >= 4
  );

drop policy if exists "Public can insert contact inquiries" on public.contact_inquiries;
create policy "Public can insert contact inquiries"
  on public.contact_inquiries for insert
  to anon, authenticated
  with check (
    char_length(trim(name)) >= 2
    and char_length(trim(phone)) >= 10
    and char_length(trim(message)) >= 6
  );

-- Users can read only their own admin profile
drop policy if exists "Users can read own admin profile" on public.admin_profiles;
create policy "Users can read own admin profile"
  on public.admin_profiles for select
  to authenticated
  using ((select auth.uid()) = user_id);

-- ============================================================================
-- Storage Bucket for Product Photography
-- ============================================================================
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;

drop policy if exists "Public read product images" on storage.objects;
create policy "Public read product images"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'product-images');
