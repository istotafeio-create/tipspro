-- TipsPro: avisos no telemóvel (notificações do navegador). Corre no SQL Editor; pode ser corrido de novo.
-- Ninguém precisa de conta: cada aparelho guarda o seu endereço de avisos, a língua e o que quer receber.
create table if not exists public.avisos (
  endpoint text primary key,
  p256dh text not null,
  auth text not null,
  lingua text not null default 'pt',
  equipas text[] not null default '{}',
  dicas boolean not null default true,
  novo boolean not null default true,
  em timestamptz not null default now()
);
-- Chaves que assinam os avisos. A função "avisos" cria-as sozinha na primeira vez; a privada nunca sai daqui.
create table if not exists public.avisos_chave (id int primary key check (id = 1), publica text not null, privada jsonb not null);
-- O que a função já viu de cada jogo, para só avisar do que é novo.
create table if not exists public.avisos_estado (id int primary key check (id = 1), em timestamptz not null, jogos jsonb not null, dia date);
-- Equipas que se podem escolher; enche-se sozinha com as equipas dos jogos que vão aparecendo.
create table if not exists public.avisos_equipas (nome text primary key, liga text not null, em timestamptz not null default now());
alter table public.avisos enable row level security;
alter table public.avisos_chave enable row level security;
alter table public.avisos_estado enable row level security;
alter table public.avisos_equipas enable row level security;
revoke all on public.avisos, public.avisos_chave, public.avisos_estado, public.avisos_equipas from anon, authenticated;
grant all on public.avisos, public.avisos_chave, public.avisos_estado, public.avisos_equipas to service_role;

-- Primeira lista de equipas, com os jogos que já estão guardados.
insert into public.avisos_equipas (nome, liga)
select distinct on (n) n, l from public.direto, jsonb_array_elements(jogos) j, lateral (values (j->>'c'), (j->>'f')) v(n), lateral (select j->>'l' as l) q
where n <> 'A definir' order by n, (l = 'CL') on conflict (nome) do nothing;

create or replace function public.avisos_dados() returns json
language sql stable security definer set search_path = public as $$
  select json_build_object('chave', (select publica from avisos_chave where id = 1),
    'equipas', (select coalesce(json_agg(json_build_array(nome, liga) order by nome), '[]'::json) from avisos_equipas where em > now() - interval '300 days'));
$$;

-- Guarda ou muda os avisos deste aparelho. Só aceita endereços dos serviços de avisos dos navegadores.
create or replace function public.avisos_guardar(p_endpoint text, p_p256dh text, p_auth text, p_lingua text, p_equipas text[], p_dicas boolean) returns void
language plpgsql security definer set search_path = public as $$
begin
  if p_endpoint is null or length(p_endpoint) > 1000 or p_endpoint !~ '^https://(fcm\.googleapis\.com|[a-z0-9.-]+\.push\.services\.mozilla\.com|[a-z0-9.-]+\.push\.apple\.com|[a-z0-9.-]+\.notify\.windows\.com)/[^[:space:]]+$'
    or p_p256dh !~ '^[A-Za-z0-9_-]{87}$' or p_auth !~ '^[A-Za-z0-9_-]{22}$' or p_lingua !~ '^[a-z]{2}$' or coalesce(cardinality(p_equipas), 0) > 30 then
    raise exception 'invalid_subscription';
  end if;
  if not exists (select 1 from avisos where endpoint = p_endpoint) and (select count(*) from avisos) >= 20000 then raise exception 'full'; end if;
  insert into avisos (endpoint, p256dh, auth, lingua, equipas, dicas)
  values (p_endpoint, p_p256dh, p_auth, p_lingua, coalesce((select array_agg(distinct e.nome) from avisos_equipas e where e.nome = any(p_equipas)), '{}'), coalesce(p_dicas, true))
  on conflict (endpoint) do update set p256dh = excluded.p256dh, auth = excluded.auth, lingua = excluded.lingua, equipas = excluded.equipas, dicas = excluded.dicas;
end $$;

create or replace function public.avisos_apagar(p_endpoint text) returns void
language sql security definer set search_path = public as $$ delete from avisos where endpoint = p_endpoint $$;

revoke all on function public.avisos_dados() from public;
revoke all on function public.avisos_guardar(text, text, text, text, text[], boolean) from public;
revoke all on function public.avisos_apagar(text) from public;
grant execute on function public.avisos_dados() to anon, authenticated;
grant execute on function public.avisos_guardar(text, text, text, text, text[], boolean) to anon, authenticated;
grant execute on function public.avisos_apagar(text) to anon, authenticated;

-- De minuto a minuto, com a mesma chamada das outras funções.
select cron.unschedule(jobid) from cron.job where jobname = 'tipspro-avisos';
select cron.schedule('tipspro-avisos', '* * * * *', replace(command, '/auto-results', '/avisos')) from cron.job where jobname = 'tipspro-auto-results';
select cron.unschedule(jobid) from cron.job where jobname = 'tipspro-limpa-registo';
select cron.schedule('tipspro-limpa-registo', '20 4 * * *',
  $$ delete from cron.job_run_details where end_time < now() - interval '1 day' and jobid in (select jobid from cron.job where jobname in ('tipspro-direto', 'tipspro-avisos')) $$);
notify pgrst, 'reload schema';
select 'equipas ' || (select count(*) from public.avisos_equipas) || ' tarefa ' || (select count(*) from cron.job where jobname = 'tipspro-avisos' and command like '%/v1/avisos%') as avisos;
