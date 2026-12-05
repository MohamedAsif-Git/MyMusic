-- Run in Supabase: SQL Editor > New query
create table songs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  title text not null, artist text, album text,
  duration int, file_path text not null,
  created_at timestamptz default now());
create table playlists (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  name text not null, mood text, created_at timestamptz default now());
create table playlist_songs (
  playlist_id uuid references playlists on delete cascade,
  song_id uuid references songs on delete cascade,
  added_at timestamptz default now(),
  primary key (playlist_id, song_id));

alter table songs enable row level security;
alter table playlists enable row level security;
alter table playlist_songs enable row level security;
create policy "own songs" on songs for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own playlists" on playlists for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own playlist_songs" on playlist_songs for all
  using (exists (select 1 from playlists p where p.id = playlist_id and p.user_id = auth.uid()))
  with check (exists (select 1 from playlists p where p.id = playlist_id and p.user_id = auth.uid()));

-- Private storage bucket; files live under <user_id>/...
insert into storage.buckets (id, name, public) values ('songs','songs',false) on conflict do nothing;
create policy "own files read" on storage.objects for select
  using (bucket_id='songs' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "own files write" on storage.objects for insert
  with check (bucket_id='songs' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "own files delete" on storage.objects for delete
  using (bucket_id='songs' and (storage.foldername(name))[1] = auth.uid()::text);
