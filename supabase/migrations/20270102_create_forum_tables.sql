-- =============================================================================
-- SIAM COMMUNITY WEBBOARD (forum_posts & forum_comments)
-- Applied on Supabase project: lbyjbomqpfrxaumdyteq
-- =============================================================================

create table if not exists public.forum_posts (
  id uuid primary key default gen_random_uuid(),
  title text not null check (length(trim(title)) between 2 and 160),
  content text not null check (length(trim(content)) between 2 and 8000),
  category text not null default 'general'
    check (category in ('general', 'devlog', 'feedback', 'team')),
  user_id uuid not null references auth.users (id) on delete cascade,
  author_name text not null default 'สมาชิก SIAM',
  author_avatar text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_forum_posts_created_at
  on public.forum_posts (created_at desc);

create index if not exists idx_forum_posts_category_created_at
  on public.forum_posts (category, created_at desc);

create index if not exists idx_forum_posts_user_id
  on public.forum_posts (user_id);

create table if not exists public.forum_comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.forum_posts (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  author_name text not null default 'สมาชิก SIAM',
  author_avatar text,
  content text not null check (length(trim(content)) between 1 and 4000),
  created_at timestamptz not null default now()
);

create index if not exists idx_forum_comments_post_id_created_at
  on public.forum_comments (post_id, created_at asc);

create index if not exists idx_forum_comments_user_id
  on public.forum_comments (user_id);

-- Auto-update updated_at on forum_posts edit
create or replace function public.set_forum_post_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_forum_posts_updated_at on public.forum_posts;
create trigger trg_forum_posts_updated_at
  before update on public.forum_posts
  for each row execute procedure public.set_forum_post_updated_at();

-- Enable Row Level Security
alter table public.forum_posts enable row level security;
alter table public.forum_comments enable row level security;

-- FORUM_POSTS RLS
drop policy if exists "Anyone can read forum posts" on public.forum_posts;
create policy "Anyone can read forum posts"
  on public.forum_posts
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Authenticated users can create forum posts" on public.forum_posts;
create policy "Authenticated users can create forum posts"
  on public.forum_posts
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Owner or admin can update forum posts" on public.forum_posts;
create policy "Owner or admin can update forum posts"
  on public.forum_posts
  for update
  to authenticated
  using (
    (select auth.uid()) = user_id
    or (
      (select auth.uid()) = '68ab4b95-03d3-46f8-b40c-38c479ad5f41'::uuid
      and lower(coalesce((select auth.jwt() ->> 'email'), '')) = 'snuktz89@gmail.com'
    )
  )
  with check (
    (select auth.uid()) = user_id
    or (
      (select auth.uid()) = '68ab4b95-03d3-46f8-b40c-38c479ad5f41'::uuid
      and lower(coalesce((select auth.jwt() ->> 'email'), '')) = 'snuktz89@gmail.com'
    )
  );

drop policy if exists "Owner or admin can delete forum posts" on public.forum_posts;
create policy "Owner or admin can delete forum posts"
  on public.forum_posts
  for delete
  to authenticated
  using (
    (select auth.uid()) = user_id
    or (
      (select auth.uid()) = '68ab4b95-03d3-46f8-b40c-38c479ad5f41'::uuid
      and lower(coalesce((select auth.jwt() ->> 'email'), '')) = 'snuktz89@gmail.com'
    )
  );

-- FORUM_COMMENTS RLS
drop policy if exists "Anyone can read forum comments" on public.forum_comments;
create policy "Anyone can read forum comments"
  on public.forum_comments
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Authenticated users can create forum comments" on public.forum_comments;
create policy "Authenticated users can create forum comments"
  on public.forum_comments
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Owner or admin can update forum comments" on public.forum_comments;
create policy "Owner or admin can update forum comments"
  on public.forum_comments
  for update
  to authenticated
  using (
    (select auth.uid()) = user_id
    or (
      (select auth.uid()) = '68ab4b95-03d3-46f8-b40c-38c479ad5f41'::uuid
      and lower(coalesce((select auth.jwt() ->> 'email'), '')) = 'snuktz89@gmail.com'
    )
  )
  with check (
    (select auth.uid()) = user_id
    or (
      (select auth.uid()) = '68ab4b95-03d3-46f8-b40c-38c479ad5f41'::uuid
      and lower(coalesce((select auth.jwt() ->> 'email'), '')) = 'snuktz89@gmail.com'
    )
  );

drop policy if exists "Owner or admin can delete forum comments" on public.forum_comments;
create policy "Owner or admin can delete forum comments"
  on public.forum_comments
  for delete
  to authenticated
  using (
    (select auth.uid()) = user_id
    or (
      (select auth.uid()) = '68ab4b95-03d3-46f8-b40c-38c479ad5f41'::uuid
      and lower(coalesce((select auth.jwt() ->> 'email'), '')) = 'snuktz89@gmail.com'
    )
  );
