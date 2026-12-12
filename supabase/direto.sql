-- TipsPro: jogos em direto. Uma só linha com a lista de jogos, atualizada pela função "direto".
create table if not exists public.direto (
  id int primary key check (id = 1),
  em timestamptz not null,
  jogos jsonb not null
);
alter table public.direto enable row level security;
drop policy if exists "todos leem direto" on public.direto;
create policy "todos leem direto" on public.direto for select using (true);
grant select on public.direto to anon, authenticated;

-- De 20 em 20 segundos (a fonte aceita 10 pedidos por minuto); a função só pede dados à fonte quando há jogos.
select cron.unschedule(jobid) from cron.job where jobname = 'tipspro-direto';
select cron.schedule('tipspro-direto', '20 seconds',
  replace(command, '/auto-results', '/direto'))
from cron.job where jobname = 'tipspro-auto-results';
-- Esta tarefa deixa três linhas de registo por minuto: guarda só 1 dia (só desta tarefa).
select cron.unschedule(jobid) from cron.job where jobname = 'tipspro-limpa-registo';
select cron.schedule('tipspro-limpa-registo', '20 4 * * *',
  $$ delete from cron.job_run_details where end_time < now() - interval '1 day' and jobid in (select jobid from cron.job where jobname = 'tipspro-direto') $$);
select jobname, schedule, active, command like '%/v1/direto%' as direto from cron.job;
