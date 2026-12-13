-- TipsPro: jogos em direto nos canais oficiais do YouTube (função "aovivo"). Guarda só o número do vídeo e o jogo.
create table if not exists public.aovivo (
  v text primary key check (v ~ '^[A-Za-z0-9_-]{11}$'), jogo text not null, canal text not null, liga text not null,
  c text not null, f text not null, d timestamptz not null
);
alter table public.aovivo drop constraint if exists aovivo_jogo_key;
create unique index if not exists aovivo_jogo_canal on public.aovivo (jogo, canal);
alter table public.aovivo enable row level security;
drop policy if exists "todos leem aovivo" on public.aovivo;
create policy "todos leem aovivo" on public.aovivo for select using (true);
drop policy if exists "admin gere aovivo" on public.aovivo;
create policy "admin gere aovivo" on public.aovivo for all using (public.is_admin()) with check (public.is_admin());
grant select on public.aovivo to anon, authenticated;
select cron.unschedule(jobid) from cron.job where jobname = 'tipspro-aovivo';
select cron.schedule('tipspro-aovivo', '8,18,28,38,48,58 * * * *', replace(command, '/videos', '/aovivo')) from cron.job where jobname = 'tipspro-videos';
select jobname, schedule, active, command like '%/v1/aovivo%' as aovivo from cron.job;
