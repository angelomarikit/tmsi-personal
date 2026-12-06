-- Add a description to categories created in the website admin.

alter table public.content_categories
  add column if not exists description text not null default '';
