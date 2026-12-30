-- Report photos. Run once in the Supabase SQL Editor, after 0002_reports.sql.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'report-photos',
  'report-photos',
  false,
  5242880, -- 5 MB
  array['image/jpeg', 'image/png', 'image/webp', 'image/heic']
);

-- A report may only point at a photo in its author's own folder.
alter table public.reports
  add column photo_path text
  check (photo_path is null or starts_with(photo_path, created_by::text || '/'));

grant insert (photo_path) on public.reports to authenticated;

-- Files are stored as <user id>/<report id>.
create policy "signed-in users view report photos" on storage.objects
  for select to authenticated
  using (bucket_id = 'report-photos');

create policy "upload own report photos" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'report-photos'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create policy "replace own report photos" on storage.objects
  for update to authenticated
  using (
    bucket_id = 'report-photos'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  )
  with check (
    bucket_id = 'report-photos'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create policy "delete own report photos, admins delete any" on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'report-photos'
    and (
      (storage.foldername(name))[1] = (select auth.uid())::text
      or (select private.is_admin())
    )
  );
