-- TipsPro: jogos de todos os países (função "mundo").
create table if not exists public.mundo_jogos (
  id bigint primary key, d timestamptz not null, pais text not null, liga text not null, liga_id bigint not null, epoca int, ronda text,
  c text not null, f text not null, cid bigint, fid bigint, s text not null, m int, gh int, ga int, ph int, pa int, extra boolean not null default false,
  upd timestamptz not null default now()
);
create index if not exists mundo_jogos_d on public.mundo_jogos (d);
alter table public.mundo_jogos enable row level security;
drop policy if exists "todos leem mundo" on public.mundo_jogos;
create policy "todos leem mundo" on public.mundo_jogos for select using (true);
grant select on public.mundo_jogos to anon, authenticated;
-- Estado interno (quota e horas das últimas voltas): ninguém lê de fora.
create table if not exists public.mundo_estado (id int primary key check (id = 1), e jsonb not null);
alter table public.mundo_estado enable row level security;
select cron.unschedule(jobid) from cron.job where jobname = 'tipspro-mundo';
select cron.schedule('tipspro-mundo', '* * * * *', replace(replace(command, '/auto-results', '/mundo'), '60000', '140000')) from cron.job where jobname = 'tipspro-auto-results';
select jobname, schedule, active from cron.job;
