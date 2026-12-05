-- Soundscape backend schema (PostgreSQL + PostGIS + Storage)
-- Run this in the Supabase SQL editor of your project.

create extension if not exists postgis;

create table if not exists public.sound_notes (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 80),
  lat double precision not null,
  lng double precision not null,
  geom geography(point, 4326) generated always as
    (st_setsrid(st_makepoint(lng, lat), 4326)::geography) stored,
  category text not null default 'story'
    check (category in ('story', 'ambient', 'secret')),
  mood text[] not null default '{}',
  audio_url text,
  duration integer not null default 0 check (duration between 0 and 30),
  author text not null default 'Anonymous',
  visibility text not null default 'public'
    check (visibility in ('public', 'friends', 'capsule')),
  reactions jsonb not null default '{"heart":0,"headphones":0,"spark":0}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists sound_notes_geom_idx on public.sound_notes using gist (geom);
create index if not exists sound_notes_created_idx on public.sound_notes (created_at desc);

alter table public.sound_notes enable row level security;

drop policy if exists "read public notes" on public.sound_notes;
create policy "read public notes" on public.sound_notes
  for select using (true);

drop policy if exists "insert own notes" on public.sound_notes;
create policy "insert own notes" on public.sound_notes
  for insert with check (true);

-- Radius query used by the app (meters).
create or replace function public.notes_within(
  p_lat double precision,
  p_lng double precision,
  p_radius_m double precision default 500
)
returns setof public.sound_notes
language sql
stable
as $$
  select *
  from public.sound_notes
  where st_dwithin(
    geom,
    st_setsrid(st_makepoint(p_lng, p_lat), 4326)::geography,
    p_radius_m
  )
  order by created_at desc;
$$;

-- Atomic reaction counter.
create or replace function public.increment_reaction(note_id uuid, reaction text)
returns void
language plpgsql
security definer
as $$
begin
  if reaction not in ('heart', 'headphones', 'spark') then
    raise exception 'unknown reaction %', reaction;
  end if;
  update public.sound_notes
  set reactions = jsonb_set(
    reactions,
    array[reaction],
    to_jsonb(coalesce((reactions ->> reaction)::int, 0) + 1)
  )
  where id = note_id;
end;
$$;

-- Storage bucket for the .m4a / .webm recordings.
insert into storage.buckets (id, name, public)
values ('soundscape-audio', 'soundscape-audio', true)
on conflict (id) do nothing;

drop policy if exists "public audio read" on storage.objects;
create policy "public audio read" on storage.objects
  for select using (bucket_id = 'soundscape-audio');

drop policy if exists "anyone can upload audio" on storage.objects;
create policy "anyone can upload audio" on storage.objects
  for insert with check (bucket_id = 'soundscape-audio');
