-- Customer documents and reports must not be public.
-- APPLY ONLY AFTER the code that reads files through signed links is deployed.

update storage.buckets set public = false where id = 'assessment-files';

drop policy if exists "Allow file access cnwomk_0" on storage.objects;
drop policy if exists "Allow file access cnwomk_1" on storage.objects;
drop policy if exists "Allow file access cnwomk_2" on storage.objects;
drop policy if exists "Allow file access cnwomk_3" on storage.objects;

-- Signed-in users reach only their own folder (<user id>/...). The server uses the service role.
-- Reports are read only through /api/files, so one held for review cannot be fetched directly.
create policy "assessment files: read own" on storage.objects for select to authenticated
  using (bucket_id = 'assessment-files' and (storage.foldername(name))[1] = auth.uid()::text
         and storage.filename(name) not like 'report\_%');

create policy "assessment files: add own" on storage.objects for insert to authenticated
  with check (bucket_id = 'assessment-files' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "assessment files: update own" on storage.objects for update to authenticated
  using (bucket_id = 'assessment-files' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "assessment files: delete own" on storage.objects for delete to authenticated
  using (bucket_id = 'assessment-files' and (storage.foldername(name))[1] = auth.uid()::text);
