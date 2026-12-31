-- SIAM (สยาม) — Supabase PostgreSQL Schema (Free Tier + Cloudflare R2 Ready)
-- Run this SQL in Supabase SQL Editor to provision profiles, games, orders, and RLS policies.

-- =============================================================================
-- 1. PROFILES (Linked 1:1 with auth.users)
-- =============================================================================
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null default '',
  handle text unique,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Auto-create profile row when a new user signs up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name, handle)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'display_name', split_part(new.email, '@', 1)),
    '@' || lower(regexp_replace(split_part(new.email, '@', 1), '[^a-zA-Z0-9_]', '', 'g')) || '_' || substr(new.id::text, 1, 4)
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

-- Lock down SECURITY DEFINER trigger function so it is not callable via public RPC
revoke execute on function public.handle_new_user() from public, anon, authenticated;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- =============================================================================
-- 2. GAMES CATALOG (Google Sheets -> Supabase CMS + WebGL Free-to-Play Portal)
-- =============================================================================
create table if not exists public.games (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  thai_title text not null default '',
  tagline text not null default '',
  description text not null default '',
  developer text not null default 'Thai Indie Dev',
  developer_location text not null default 'Thailand',
  release_date date not null default current_date,
  file_size text not null default 'WebGL Instant Play',
  -- WebGL / playable URL from Google Form Column D
  play_url text,
  -- Key Art (16:9) & extra screenshots from Google Form Column E
  cover_image_url text,
  screenshot_urls text[] not null default '{}',
  -- Moderation status synced from Google Sheets Column G
  status text not null default 'pending'
    check (status in ('pending', 'approved', 'rejected')),
  has_in_game_purchases boolean not null default false,
  -- Private fields (revoked from public Data API below)
  file_key text,
  contact_info text,
  sheet_row_key text unique,
  platforms text[] not null default '{WebGL}',
  categories text[] not null default '{WebGL Demo,Free}',
  badges text[] not null default '{THAI DEV,WebGL,NEW}',
  price_thb integer not null default 0 check (price_thb >= 0),
  original_price_thb integer check (original_price_thb is null or original_price_thb >= price_thb),
  cover_image text not null default '',
  banner_image text not null default '',
  has_webgl_demo boolean not null default true,
  webgl_demo_url text,
  open_external boolean not null default false,
  is_featured boolean not null default false,
  is_ai_assisted boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_games_status_created_at
  on public.games (status, created_at desc);

-- Column-level protection: prevent public Data API clients from reading private file_key or developer contact_info
revoke select (file_key, contact_info) on public.games from anon, authenticated;

-- =============================================================================
-- 3. ORDERS (PromptPay Slip & Approval Gate -> Unlocks Player Library)
-- =============================================================================
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  game_id uuid not null references public.games (id) on delete restrict,
  amount_thb integer not null default 0 check (amount_thb >= 0),
  slip_url text,
  status text not null default 'pending'
    check (status in ('pending', 'approved', 'rejected')),
  order_ref text unique not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Performance indexes for RLS ownership checks and download authorization lookups
create index if not exists idx_orders_user_id_status
  on public.orders (user_id, status);

create index if not exists idx_orders_game_id
  on public.orders (game_id);

create unique index if not exists idx_orders_unique_approved_user_game
  on public.orders (user_id, game_id)
  where status = 'approved';

-- =============================================================================
-- 4. ROW LEVEL SECURITY (RLS)
-- =============================================================================
alter table public.profiles enable row level security;
alter table public.games enable row level security;
alter table public.orders enable row level security;

-- PROFILES: Users can read and update only their own profile
drop policy if exists "Users can view own profile" on public.profiles;
create policy "Users can view own profile"
  on public.profiles
  for select
  to authenticated
  using ((select auth.uid()) = id);

drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile"
  on public.profiles
  for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- GAMES: ONLY approved games are publicly readable (file_key & contact_info revoked above)
drop policy if exists "Games catalog is publicly readable" on public.games;
drop policy if exists "Approved games are publicly readable" on public.games;
create policy "Approved games are publicly readable"
  on public.games
  for select
  to anon, authenticated
  using (status = 'approved');

-- GAMES (ADMIN): Strict owner management locked to verified admin email
drop policy if exists "Admin can view all games" on public.games;
create policy "Admin can view all games"
  on public.games
  for select
  to authenticated
  using (lower(coalesce((select auth.jwt() ->> 'email'), '')) = 'snuktz89@gmail.com');

drop policy if exists "Admin can insert games" on public.games;
create policy "Admin can insert games"
  on public.games
  for insert
  to authenticated
  with check (lower(coalesce((select auth.jwt() ->> 'email'), '')) = 'snuktz89@gmail.com');

drop policy if exists "Admin can update games" on public.games;
create policy "Admin can update games"
  on public.games
  for update
  to authenticated
  using (lower(coalesce((select auth.jwt() ->> 'email'), '')) = 'snuktz89@gmail.com')
  with check (lower(coalesce((select auth.jwt() ->> 'email'), '')) = 'snuktz89@gmail.com');

drop policy if exists "Admin can delete games" on public.games;
create policy "Admin can delete games"
  on public.games
  for delete
  to authenticated
  using (lower(coalesce((select auth.jwt() ->> 'email'), '')) = 'snuktz89@gmail.com');

-- GAMES (PUBLIC SUBMIT): Developers can submit games directly into 'pending' review queue
drop policy if exists "Anyone can submit a pending game" on public.games;
create policy "Anyone can submit a pending game"
  on public.games
  for insert
  to anon, authenticated
  with check (
    status = 'pending'
    and is_featured = false
    and price_thb = 0
    and length(trim(title)) between 2 and 120
    and length(trim(coalesce(play_url, ''))) > 0
  );

-- SUBMISSION CONTACTS: Write-only for submitters, read/delete strictly for Admin
create table if not exists public.submission_contacts (
  game_slug text primary key,
  contact_info text not null,
  created_at timestamptz not null default now()
);

alter table public.submission_contacts enable row level security;

drop policy if exists "Anyone can submit contact info with game" on public.submission_contacts;
create policy "Anyone can submit contact info with game"
  on public.submission_contacts
  for insert
  to anon, authenticated
  with check (
    length(trim(game_slug)) > 0
    and length(trim(contact_info)) between 2 and 240
  );

drop policy if exists "Admin can view submission contacts" on public.submission_contacts;
create policy "Admin can view submission contacts"
  on public.submission_contacts
  for select
  to authenticated
  using (lower(coalesce((select auth.jwt() ->> 'email'), '')) = 'snuktz89@gmail.com');

drop policy if exists "Admin can delete submission contacts" on public.submission_contacts;
create policy "Admin can delete submission contacts"
  on public.submission_contacts
  for delete
  to authenticated
  using (lower(coalesce((select auth.jwt() ->> 'email'), '')) = 'snuktz89@gmail.com');

-- ORDERS: Users can ONLY read their own orders
drop policy if exists "Users can view own orders" on public.orders;
create policy "Users can view own orders"
  on public.orders
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

-- ORDERS: Users can create orders ONLY for themselves and ONLY in 'pending' state
-- (Prevents client-side self-approval; only admin / service_role approves orders)
drop policy if exists "Users can create own pending orders" on public.orders;
create policy "Users can create own pending orders"
  on public.orders
  for insert
  to authenticated
  with check (
    (select auth.uid()) = user_id
    and status = 'pending'
  );

-- ORDERS: Users can attach/update slip_url only while their own order is still 'pending'
drop policy if exists "Users can update own pending order slip" on public.orders;
create policy "Users can update own pending order slip"
  on public.orders
  for update
  to authenticated
  using (
    (select auth.uid()) = user_id
    and status = 'pending'
  )
  with check (
    (select auth.uid()) = user_id
    and status = 'pending'
  );

-- =============================================================================
-- 5. PLAYER FREE-TO-PLAY LIBRARY (WebGL Portal Bookmarks per User)
-- =============================================================================
create table if not exists public.user_library (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  game_slug text not null,
  added_at timestamptz not null default now(),
  unique (user_id, game_slug)
);

create index if not exists idx_user_library_user_id
  on public.user_library (user_id);

alter table public.user_library enable row level security;

drop policy if exists "Users can view own library" on public.user_library;
create policy "Users can view own library"
  on public.user_library
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Users can add games to own library" on public.user_library;
create policy "Users can add games to own library"
  on public.user_library
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can remove games from own library" on public.user_library;
create policy "Users can remove games from own library"
  on public.user_library
  for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- =============================================================================
-- 6. PUBLIC STORAGE BUCKET FOR GAME COVERS (Max 5MB, Images Only)
-- =============================================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'game-covers',
  'game-covers',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Public can view game covers" on storage.objects;
create policy "Public can view game covers"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'game-covers');

drop policy if exists "Anyone can upload game covers" on storage.objects;
create policy "Anyone can upload game covers"
  on storage.objects for insert
  to anon, authenticated
  with check (bucket_id = 'game-covers');

drop policy if exists "Admin can delete game covers" on storage.objects;
create policy "Admin can delete game covers"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'game-covers'
    and lower(coalesce((select auth.jwt() ->> 'email'), '')) = 'snuktz89@gmail.com'
  );

-- =============================================================================
-- 7. PRIVATE STORAGE BUCKET FOR PROMPTPAY SLIPS (Optional - run once)
-- =============================================================================
-- insert into storage.buckets (id, name, public)
-- values ('payment-slips', 'payment-slips', false)
-- on conflict (id) do nothing;
