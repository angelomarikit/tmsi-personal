-- Let a signed-in member submit a TLPS application and upload their documents.
-- Safe to run more than once in the personal project SQL editor.

grant select, insert, update on public.tlps_membership_applications to anon, authenticated;

drop policy if exists "tlps apps insert public" on public.tlps_membership_applications;
create policy "tlps apps insert public"
  on public.tlps_membership_applications
  for insert
  to anon, authenticated
  with check (true);

drop policy if exists "tlps apps read own" on public.tlps_membership_applications;
create policy "tlps apps read own"
  on public.tlps_membership_applications
  for select
  to authenticated
  using (applicant_id = auth.uid() or public.current_user_is_staff());

drop policy if exists "tlps apps update own" on public.tlps_membership_applications;
create policy "tlps apps update own"
  on public.tlps_membership_applications
  for update
  to authenticated
  using (applicant_id = auth.uid())
  with check (applicant_id = auth.uid());

insert into storage.buckets (id, name, public)
values
  ('membership-documents', 'membership-documents', false),
  ('payment-receipts', 'payment-receipts', false)
on conflict (id) do nothing;

drop policy if exists "membership docs upload" on storage.objects;
create policy "membership docs upload"
  on storage.objects
  for insert
  to authenticated
  with check (bucket_id in ('membership-documents', 'payment-receipts'));

drop policy if exists "membership docs update own" on storage.objects;
create policy "membership docs update own"
  on storage.objects
  for update
  to authenticated
  using (bucket_id in ('membership-documents', 'payment-receipts'))
  with check (bucket_id in ('membership-documents', 'payment-receipts'));

drop policy if exists "membership docs read own" on storage.objects;
create policy "membership docs read own"
  on storage.objects
  for select
  to authenticated
  using (
    bucket_id in ('membership-documents', 'payment-receipts')
    and (owner = auth.uid() or public.current_user_is_staff())
  );
