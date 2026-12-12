-- TipsPro: cotas de referência (públicas, não revelam o palpite) e "Combinada cota 50".
alter table public.tips add column if not exists odds jsonb;

-- Todos os dias às 07:15 UTC, depois do auto-tips, e às 18:15 UTC (o ficheiro de cotas sai à tarde, à terça e à sexta).
select cron.unschedule(jobid) from cron.job where jobname = 'tipspro-odds';
select cron.schedule('tipspro-odds', '15 7,18 * * *',
  replace(replace(command, '/auto-tips', '/odds'), '120000', '60000'))
from cron.job where jobname = 'tipspro-auto-tips';
select jobname, schedule, active from cron.job;
