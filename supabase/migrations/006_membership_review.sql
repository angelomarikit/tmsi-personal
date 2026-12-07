-- Let administrators see and approve every membership application.
-- Safe to run more than once in the personal project SQL editor.

grant select, update on public.tlps_membership_applications to authenticated;

drop policy if exists "tlps apps staff select" on public.tlps_membership_applications;
create policy "tlps apps staff select"
  on public.tlps_membership_applications
  for select
  to authenticated
  using (public.current_user_is_staff());

drop policy if exists "tlps apps staff update" on public.tlps_membership_applications;
create policy "tlps apps staff update"
  on public.tlps_membership_applications
  for update
  to authenticated
  using (public.current_user_is_staff())
  with check (public.current_user_is_staff());
