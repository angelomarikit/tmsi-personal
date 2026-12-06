-- Let the website read and update tables the administrator screens use.
-- Safe to run more than once.

grant select, insert, update, delete on public.profiles to anon, authenticated;
grant select, insert, update, delete on public.tlps_membership_applications to anon, authenticated;
grant select, insert, update, delete on public.contact_inquiries to anon, authenticated;
grant select, insert, update, delete on public.essays to anon, authenticated;
grant select, insert, update, delete on public.announcements to anon, authenticated;
grant select, insert, update, delete on public.site_settings to anon, authenticated;
grant select, insert, update, delete on public.content_categories to anon, authenticated;
grant select, insert, update, delete on public.content_entries to anon, authenticated;
grant select, insert, update, delete on public.payment_methods to anon, authenticated;

grant execute on function public.current_user_is_staff() to anon, authenticated;
grant execute on function public.record_download(uuid) to anon, authenticated;
