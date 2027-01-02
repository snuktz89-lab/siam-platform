-- =============================================================================
-- SIAM GAMING NEWS (news_articles)
-- Applied on Supabase project: lbyjbomqpfrxaumdyteq
-- =============================================================================

create table if not exists public.news_articles (
  id uuid primary key default gen_random_uuid(),
  title text not null check (length(trim(title)) between 2 and 240),
  slug text unique not null,
  summary text not null check (length(trim(summary)) >= 10),
  category text not null default 'indie'
    check (category in ('featured', 'breaking', 'indie', 'thai', 'general')),
  source_name text not null,
  source_url text unique not null,
  image_url text,
  is_featured boolean not null default false,
  is_breaking boolean not null default false,
  published_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create index if not exists idx_news_articles_published_at
  on public.news_articles (published_at desc);

create index if not exists idx_news_articles_category_published
  on public.news_articles (category, published_at desc);

create index if not exists idx_news_articles_featured
  on public.news_articles (is_featured, published_at desc)
  where is_featured = true;

create index if not exists idx_news_articles_breaking
  on public.news_articles (is_breaking, published_at desc)
  where is_breaking = true;

alter table public.news_articles enable row level security;

drop policy if exists "Anyone can read news articles" on public.news_articles;
create policy "Anyone can read news articles"
  on public.news_articles
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Admin can insert news articles" on public.news_articles;
create policy "Admin can insert news articles"
  on public.news_articles
  for insert
  to authenticated
  with check (
    (select auth.uid()) = '68ab4b95-03d3-46f8-b40c-38c479ad5f41'::uuid
    and lower(coalesce((select auth.jwt() ->> 'email'), '')) = 'snuktz89@gmail.com'
  );

drop policy if exists "Admin can update news articles" on public.news_articles;
create policy "Admin can update news articles"
  on public.news_articles
  for update
  to authenticated
  using (
    (select auth.uid()) = '68ab4b95-03d3-46f8-b40c-38c479ad5f41'::uuid
    and lower(coalesce((select auth.jwt() ->> 'email'), '')) = 'snuktz89@gmail.com'
  )
  with check (
    (select auth.uid()) = '68ab4b95-03d3-46f8-b40c-38c479ad5f41'::uuid
    and lower(coalesce((select auth.jwt() ->> 'email'), '')) = 'snuktz89@gmail.com'
  );

drop policy if exists "Admin can delete news articles" on public.news_articles;
create policy "Admin can delete news articles"
  on public.news_articles
  for delete
  to authenticated
  using (
    (select auth.uid()) = '68ab4b95-03d3-46f8-b40c-38c479ad5f41'::uuid
    and lower(coalesce((select auth.jwt() ->> 'email'), '')) = 'snuktz89@gmail.com'
  );
