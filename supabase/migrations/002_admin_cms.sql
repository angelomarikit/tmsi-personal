-- Website admin: about text, essays, books, philosophy, payment methods, download counts.
-- Run in the personal site Supabase project (not the TMSI project).

create table if not exists public.site_settings (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.content_categories (
  id uuid primary key default gen_random_uuid(),
  section text not null check (section in ('essays', 'books', 'philosophy')),
  name text not null,
  description text not null default '',
  created_at timestamptz not null default now(),
  unique (section, name)
);

create table if not exists public.content_entries (
  id uuid primary key default gen_random_uuid(),
  section text not null check (section in ('essays', 'books', 'philosophy')),
  category_id uuid references public.content_categories (id) on delete set null,
  title text not null,
  description text not null default '',
  slug text,
  file_path text,
  published boolean not null default true,
  featured boolean not null default false,
  download_count integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.payment_methods (
  id uuid primary key default gen_random_uuid(),
  label text not null,
  account_name text not null,
  account_detail text,
  instructions text,
  qr_path text,
  active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

grant select, insert, update, delete on public.site_settings to anon, authenticated;
grant select, insert, update, delete on public.content_categories to anon, authenticated;
grant select, insert, update, delete on public.content_entries to anon, authenticated;
grant select, insert, update, delete on public.payment_methods to anon, authenticated;

alter table public.site_settings enable row level security;
alter table public.content_categories enable row level security;
alter table public.content_entries enable row level security;
alter table public.payment_methods enable row level security;

drop policy if exists "settings public read" on public.site_settings;
create policy "settings public read"
  on public.site_settings for select
  using (true);

drop policy if exists "settings staff write" on public.site_settings;
create policy "settings staff write"
  on public.site_settings for all
  using (public.current_user_is_staff())
  with check (public.current_user_is_staff());

drop policy if exists "categories public read" on public.content_categories;
create policy "categories public read"
  on public.content_categories for select
  using (true);

drop policy if exists "categories staff write" on public.content_categories;
create policy "categories staff write"
  on public.content_categories for all
  using (public.current_user_is_staff())
  with check (public.current_user_is_staff());

drop policy if exists "entries public read published" on public.content_entries;
create policy "entries public read published"
  on public.content_entries for select
  using (published = true or public.current_user_is_staff());

drop policy if exists "entries staff write" on public.content_entries;
create policy "entries staff write"
  on public.content_entries for all
  using (public.current_user_is_staff())
  with check (public.current_user_is_staff());

drop policy if exists "payments public read active" on public.payment_methods;
create policy "payments public read active"
  on public.payment_methods for select
  using (active = true or public.current_user_is_staff());

drop policy if exists "payments staff write" on public.payment_methods;
create policy "payments staff write"
  on public.payment_methods for all
  using (public.current_user_is_staff())
  with check (public.current_user_is_staff());

insert into storage.buckets (id, name, public)
values ('site-media', 'site-media', true)
on conflict (id) do nothing;

drop policy if exists "site media public read" on storage.objects;
create policy "site media public read"
  on storage.objects for select
  using (bucket_id = 'site-media');

drop policy if exists "site media staff insert" on storage.objects;
create policy "site media staff insert"
  on storage.objects for insert
  with check (bucket_id = 'site-media' and public.current_user_is_staff());

drop policy if exists "site media staff update" on storage.objects;
create policy "site media staff update"
  on storage.objects for update
  using (bucket_id = 'site-media' and public.current_user_is_staff());

drop policy if exists "site media staff delete" on storage.objects;
create policy "site media staff delete"
  on storage.objects for delete
  using (bucket_id = 'site-media' and public.current_user_is_staff());

create or replace function public.record_download(p_entry_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.content_entries
  set download_count = download_count + 1
  where id = p_entry_id and published = true;
end;
$$;

grant execute on function public.record_download(uuid) to anon, authenticated;
