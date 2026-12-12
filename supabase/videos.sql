-- TipsPro: resumos em vídeo dos canais oficiais (função "videos"). Guarda só o número do vídeo e o jogo.
create table if not exists public.videos (
  v text primary key check (v ~ '^[A-Za-z0-9_-]{11}$'), jogo text not null unique, canal text not null, liga text not null,
  c text not null, f text not null, gh int not null, ga int not null, d timestamptz not null, pub timestamptz not null
);
create index if not exists videos_pub on public.videos (pub desc);
alter table public.videos enable row level security;
drop policy if exists "todos leem videos" on public.videos;
create policy "todos leem videos" on public.videos for select using (true);
drop policy if exists "admin gere videos" on public.videos;
create policy "admin gere videos" on public.videos for all using (public.is_admin()) with check (public.is_admin());
grant select on public.videos to anon, authenticated;
select cron.unschedule(jobid) from cron.job where jobname = 'tipspro-videos';
select cron.schedule('tipspro-videos', '3,13,23,33,43,53 * * * *', replace(replace(command, '/auto-results', '/videos'), '60000', '120000')) from cron.job where jobname = 'tipspro-auto-results';
select jobname, schedule, active, command like '%/v1/videos%' as videos from cron.job;
