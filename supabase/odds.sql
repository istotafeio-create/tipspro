-- TipsPro: cotas de referência (públicas, não revelam o palpite) e "Combinada cota 50".
alter table public.tips add column if not exists odds jsonb;

-- Todos os dias às 07:45 UTC, depois do auto-tips e da função mundo, e às 18:45 UTC.
select cron.unschedule(jobid) from cron.job where jobname = 'tipspro-odds';
select cron.schedule('tipspro-odds', '45 7,18 * * *',
  replace(replace(command, '/auto-tips', '/odds'), '120000', '60000'))
from cron.job where jobname = 'tipspro-auto-tips';
select jobname, schedule, active from cron.job;
