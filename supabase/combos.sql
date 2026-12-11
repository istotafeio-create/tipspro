-- TipsPro: combinadas automáticas (vários jogos num só prognóstico).
alter table public.tips add column if not exists legs uuid[];

-- Tira do site os prognósticos de exemplo (com resultados inventados), mas guarda-os noutra tabela.
create table if not exists public.tips_examples_backup as select * from public.tips where false;
create table if not exists public.tip_secrets_examples_backup as select * from public.tip_secrets where false;
alter table public.tips_examples_backup enable row level security;
alter table public.tip_secrets_examples_backup enable row level security;
insert into public.tips_examples_backup select * from public.tips where source_id is null;
insert into public.tip_secrets_examples_backup
  select s.* from public.tip_secrets s join public.tips t on t.id = s.tip_id where t.source_id is null;
delete from public.tips where source_id is null;

select (select count(*) from public.tips_examples_backup) as exemplos_guardados,
       (select count(*) from public.tips) as prognosticos_no_site;
