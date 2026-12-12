-- TipsPro: notícias próprias, escritas pela função "noticias" a partir dos dados oficiais dos jogos.
create table if not exists public.noticias (
  id uuid primary key default gen_random_uuid(),
  source_id text not null unique,
  slug text not null unique,
  kind text not null,
  league text not null,
  title text not null,
  summary text not null,
  body jsonb not null,
  image text not null,
  published_at timestamptz not null default now()
);
create index if not exists noticias_data on public.noticias (published_at desc);
alter table public.noticias enable row level security;
drop policy if exists "todos leem noticias" on public.noticias;
create policy "todos leem noticias" on public.noticias for select using (true);
drop policy if exists "admin gere noticias" on public.noticias;
create policy "admin gere noticias" on public.noticias for all using (public.is_admin()) with check (public.is_admin());
grant select on public.noticias to anon, authenticated;

-- De 15 em 15 minutos, fora dos minutos em que correm os outros robôs.
select cron.unschedule(jobid) from cron.job where jobname = 'tipspro-noticias';
select cron.schedule('tipspro-noticias', '10,25,40,55 * * * *',
  replace(command, '/auto-results', '/noticias'))
from cron.job where jobname = 'tipspro-auto-results';
select jobname, schedule, active from cron.job;
