-- Run once in the Supabase SQL editor.

-- Public bucket: anyone with a link can view a photo. Only JPEGs up to 2 MB.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('photobooth', 'photobooth', true, 2097152, array['image/jpeg']);

-- Visitors may upload new files only: no listing, overwriting or deleting.
create policy "photobooth: anyone can upload"
on storage.objects for insert
to anon
with check (bucket_id = 'photobooth');
