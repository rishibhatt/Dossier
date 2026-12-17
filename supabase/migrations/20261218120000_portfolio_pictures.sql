-- Pictures uploaded in the studio, 2026-12-18. Public to read (published sites show them); only the server writes
-- (service role), so no insert/update policies are added. Paths are <user id>/<content hash>.<type>.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('portfolio-pictures', 'portfolio-pictures', true, 2097152, array['image/webp', 'image/jpeg', 'image/png', 'image/gif', 'image/avif'])
on conflict (id) do nothing;
