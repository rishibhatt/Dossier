-- Links sells "unlimited links" with a fair-use ceiling of 1,000 (MAX_LINKS in src/features/tools/linkPage.ts).
-- 1,000 links at roughly 200 bytes each needs about 200 KB, so the 16 KB page cap rises to 256 KB.
alter table public.link_pages drop constraint if exists link_pages_page_size;
alter table public.link_pages add constraint link_pages_page_size check (pg_column_size(page) <= 262144);
