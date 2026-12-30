-- SIAM (สยาม) — Supabase PostgreSQL Schema (Free Tier Ready)
-- Run this SQL in Supabase SQL Editor when connecting a live backend.

-- 1. Games Catalog
create table if not exists public.games (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  thai_title text not null,
  tagline text not null,
  description text not null,
  developer text not null,
  developer_location text default 'Thailand',
  release_date date not null,
  file_size text not null,
  platforms text[] not null default '{}',
  categories text[] not null default '{}',
  badges text[] not null default '{}',
  price_thb integer not null default 0 check (price_thb >= 0),
  original_price_thb integer check (original_price_thb is null or original_price_thb >= price_thb),
  cover_image text not null,
  banner_image text not null,
  has_webgl_demo boolean not null default false,
  webgl_demo_url text,
  download_url text,
  is_featured boolean not null default false,
  is_ai_assisted boolean not null default false,
  created_at timestamptz not null default now()
);

-- 2. Manual PromptPay Orders
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  game_id uuid not null references public.games (id) on delete restrict,
  amount_thb integer not null check (amount_thb >= 0),
  order_ref text unique not null,
  slip_url text,
  status text not null default 'pending_verification'
    check (status in ('pending_verification', 'verified', 'rejected')),
  created_at timestamptz not null default now()
);

-- 3. Player Library
create table if not exists public.user_library (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  game_id uuid not null references public.games (id) on delete cascade,
  order_id uuid references public.orders (id) on delete set null,
  acquired_at timestamptz not null default now(),
  unique (user_id, game_id)
);

-- 4. Community Reviews
create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  game_id uuid not null references public.games (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  rating smallint not null check (rating between 1 and 5),
  recommended boolean not null default true,
  comment text not null,
  created_at timestamptz not null default now(),
  unique (game_id, user_id)
);

-- Row Level Security (RLS)
alter table public.games enable row level security;
alter table public.orders enable row level security;
alter table public.user_library enable row level security;
alter table public.reviews enable row level security;

-- Public read access for games & reviews
create policy "Games are viewable by everyone"
  on public.games for select using (true);

create policy "Reviews are viewable by everyone"
  on public.reviews for select using (true);

-- Authenticated users manage their own orders, library, and reviews
create policy "Users can view own orders"
  on public.orders for select using (auth.uid() = user_id);

create policy "Users can create own orders"
  on public.orders for insert with check (auth.uid() = user_id);

create policy "Users can view own library"
  on public.user_library for select using (auth.uid() = user_id);

create policy "Users can write own reviews"
  on public.reviews for insert with check (auth.uid() = user_id);
