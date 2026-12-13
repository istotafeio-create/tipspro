-- TipsPro: mais desportos (função "desportos"). Corre uma vez no SQL Editor; pode ser corrido de novo.
alter table public.tips drop constraint if exists tips_sport_check;
alter table public.tips add constraint tips_sport_check check (sport in ('futebol','basquetebol','hoquei','tenis','andebol','americano','basebol','raguebi'));

-- Todos os dias às 06:50 UTC, antes do auto-tips, para entrarem também na combinada do dia.
select cron.unschedule(jobid) from cron.job where jobname = 'tipspro-desportos';
select cron.schedule('tipspro-desportos', '50 6 * * *', replace(command, '/auto-tips', '/desportos'))
from cron.job where jobname = 'tipspro-auto-tips';
select jobname, schedule, active from cron.job;
