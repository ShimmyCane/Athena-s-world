-- ============================================================================
-- Athena's world: the play tracker's table (Family project only). Re-runnable.
-- Counts only: seconds, times opened, questions answered, activities finished.
-- No typed words. One row per player, day, device and area; each device sends its
-- own running totals, so sending twice never counts twice.
-- The tutor (ShimmyCane/Index, My Curiosities) reads it.
-- ============================================================================
create table if not exists public.athena_play (
    player      text not null check (player in ('athena', 'felix', 'guest')),
    day         date not null,
    device      text not null check (char_length(device) between 1 and 40),
    area        text not null check (area ~ '^[a-z0-9/-]{1,60}$'),
    seconds     integer not null default 0 check (seconds between 0 and 86400),
    opens       integer not null default 0 check (opens >= 0),
    tries       integer not null default 0 check (tries >= 0),
    firsts      integer not null default 0 check (firsts between 0 and tries),
    finished    integer not null default 0 check (finished >= 0),
    version     text not null default '' check (char_length(version) <= 20),
    updated_at  timestamptz not null default now(),
    primary key (player, day, device, area)
);
alter table public.athena_play enable row level security;
revoke all on public.athena_play from anon, authenticated;
grant select, insert, update on public.athena_play to authenticated;   -- no delete from the browser
drop policy if exists "family login reads athena_play" on public.athena_play;
create policy "family login reads athena_play" on public.athena_play
    for select to authenticated using ((select public.family_role()) is not null);
drop policy if exists "family login adds athena_play" on public.athena_play;
create policy "family login adds athena_play" on public.athena_play
    for insert to authenticated with check ((select public.family_role()) is not null);
drop policy if exists "family login updates athena_play" on public.athena_play;
create policy "family login updates athena_play" on public.athena_play
    for update to authenticated using ((select public.family_role()) is not null) with check ((select public.family_role()) is not null);

insert into public.app_table_registry (app, object_name, object_type, access, description, repo) values
('athena', 'athena_play', 'table', 'owner', 'Athena''s world: play tracker. Seconds, opens, tries and finishes by player, day, device and area. Read by the tutor.', 'ShimmyCane/Athena-s-world')
on conflict (app, object_name) do nothing;
