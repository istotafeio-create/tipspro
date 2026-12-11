-- TipsPro: resultados automáticos.
-- 1) Guarda o resultado final de cada jogo.
alter table public.tips add column if not exists score text;

-- 2) De 30 em 30 minutos chama a função auto-results, que marca os palpites como ganhou/perdeu.
create extension if not exists pg_cron;
create extension if not exists pg_net;

select cron.unschedule(jobid) from cron.job where jobname = 'tipspro-auto-results';
select cron.schedule(
  'tipspro-auto-results',
  '*/30 * * * *',
  $$ select net.http_post(
       url := 'https://ueulmxornbtwnyhtaafk.supabase.co/functions/v1/auto-results',
       headers := '{"Content-Type":"application/json","Authorization":"Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVldWxteG9ybmJ0d255aHRhYWZrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTcwMDcxODIsImV4cCI6MjExMjU4MzE4Mn0.1cCLrwFGcw_ycR1PqE16l_gFhCjXXC2J1Kjz_v5iGJE"}'::jsonb,
       body := '{}'::jsonb,
       timeout_milliseconds := 60000
     ) $$
);
