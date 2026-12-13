-- TipsPro: liga de palpites. Cada pessoa adivinha o resultado dos jogos das grandes ligas; grátis e sem prémios.
-- Corre uma vez no SQL Editor; pode ser corrido de novo. Usa os jogos da tabela "direto" e o número "Craque" de jogo_jogadores (supabase/jogo.sql).
create table if not exists public.palpite_jogos (
  id bigint primary key, d timestamptz not null, liga text not null, c text not null, f text not null, s text not null, gc integer, gf integer
);
create table if not exists public.palpites (
  user_id uuid not null references auth.users(id) on delete cascade,
  jogo bigint not null references public.palpite_jogos(id) on delete cascade,
  gc integer not null check (gc between 0 and 15), gf integer not null check (gf between 0 and 15),
  em timestamptz not null default now(), pontos integer,
  primary key (user_id, jogo)
);
create index if not exists palpites_jogo_idx on public.palpites(jogo);
create index if not exists palpite_jogos_d_idx on public.palpite_jogos(d);
-- Sem políticas: ninguém lê nem escreve diretamente, só através das funções aqui em baixo.
alter table public.palpite_jogos enable row level security;
alter table public.palpites enable row level security;
revoke all on public.palpite_jogos, public.palpites from anon, authenticated;

-- 3 pontos pelo resultado certo, 1 por acertar só no vencedor ou no empate.
create or replace function public.palpite_pontos(c integer, f integer, rc integer, rf integer) returns integer
language sql immutable set search_path = public as $$
  select case when c = rc and f = rf then 3 when sign(c - f) = sign(rc - rf) then 1 else 0 end;
$$;

-- Guarda ou muda um palpite. Só até à hora do jogo (hora da base de dados, não a do telemóvel).
create or replace function public.palpite_dar(p_jogo bigint, p_c integer, p_f integer) returns void
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); j jsonb;
begin
  if uid is null then raise exception 'login_required'; end if;
  if p_c is null or p_f is null or p_c not between 0 and 15 or p_f not between 0 and 15 then raise exception 'invalid_score'; end if;
  select x into j from public.direto, jsonb_array_elements(jogos) x where (x->>'id')::bigint = p_jogo limit 1;
  if j is null or j->>'s' not in ('TIMED','SCHEDULED') or (j->>'d')::timestamptz <= now() then raise exception 'match_closed'; end if;
  insert into public.palpite_jogos (id, d, liga, c, f, s) values (p_jogo, (j->>'d')::timestamptz, j->>'n', j->>'c', j->>'f', j->>'s')
    on conflict (id) do update set d = excluded.d, c = excluded.c, f = excluded.f, s = excluded.s;
  while not exists (select 1 from public.jogo_jogadores where user_id = uid) loop
    insert into public.jogo_jogadores (user_id, n) values (uid, 100 + floor(random() * 9900)::integer) on conflict do nothing;
  end loop;
  insert into public.palpites (user_id, jogo, gc, gf) values (uid, p_jogo, p_c, p_f)
    on conflict (user_id, jogo) do update set gc = excluded.gc, gf = excluded.gf, em = now();
end $$;

-- Copia os resultados da tabela "direto" e dá os pontos. Se a fonte corrigir um resultado, os pontos são corrigidos também.
create or replace function public.palpites_fecha() returns integer
language plpgsql security definer set search_path = public as $$
declare n integer;
begin
  update public.palpite_jogos p set d = v.d, s = v.s, gc = v.gc, gf = v.gf
  from (select (x->>'id')::bigint id, (x->>'d')::timestamptz d, x->>'s' s, (x->'g'->>0)::integer gc, (x->'g'->>1)::integer gf
        from public.direto, jsonb_array_elements(jogos) x) v
  where v.id = p.id and (p.d, p.s, p.gc, p.gf) is distinct from (v.d, v.s, v.gc, v.gf);
  update public.palpites a set pontos = v.novo
  from (select a2.user_id, a2.jogo, case when j.s = 'FINISHED' and j.gc is not null and j.gf is not null then public.palpite_pontos(a2.gc, a2.gf, j.gc, j.gf) end novo
        from public.palpites a2 join public.palpite_jogos j on j.id = a2.jogo where j.d > now() - interval '10 days') v
  where v.user_id = a.user_id and v.jogo = a.jogo and a.pontos is distinct from v.novo;
  get diagnostics n = row_count;
  return n;
end $$;

-- Os meus palpites dos últimos 8 dias e dos próximos jogos.
drop function if exists public.palpites_meus();
create function public.palpites_meus() returns table (jogo bigint, d timestamptz, liga text, c text, f text, s text, rc integer, rf integer, pc integer, pf integer, pontos integer)
language sql stable security definer set search_path = public as $$
  select j.id, j.d, j.liga, j.c, j.f, j.s, j.gc, j.gf, p.gc, p.gf, p.pontos
  from public.palpites p join public.palpite_jogos j on j.id = p.jogo
  where p.user_id = auth.uid() and j.d > now() - interval '8 days' order by j.d desc limit 300;
$$;

-- Classificação da semana (de segunda a domingo, hora de França): os 10 melhores e, se não estiver lá, o lugar de quem pergunta.
drop function if exists public.palpites_top();
create function public.palpites_top() returns table (lugar integer, n integer, pontos integer, certos integer, eu boolean)
language sql stable security definer set search_path = public as $$
  with t as (
    select p.user_id, sum(p.pontos)::integer pontos, (count(*) filter (where p.pontos = 3))::integer certos
    from public.palpites p join public.palpite_jogos j on j.id = p.jogo
    where p.pontos is not null and j.d >= date_trunc('week', now() at time zone 'Europe/Paris') at time zone 'Europe/Paris'
      and j.d < (date_trunc('week', now() at time zone 'Europe/Paris') + interval '7 days') at time zone 'Europe/Paris'
    group by p.user_id
  ), o as (
    select (rank() over (order by t.pontos desc, t.certos desc))::integer lugar, row_number() over (order by t.pontos desc, t.certos desc, g.n) pos,
      g.n, t.pontos, t.certos, t.user_id is not distinct from auth.uid() eu
    from t join public.jogo_jogadores g using (user_id)
  )
  select o.lugar, o.n, o.pontos, o.certos, o.eu from o where o.pos <= 10 or o.eu order by o.pos;
$$;

revoke all on function public.palpite_pontos(integer, integer, integer, integer) from public, anon, authenticated;
revoke all on function public.palpite_dar(bigint, integer, integer) from public, anon;
revoke all on function public.palpites_fecha() from public, anon, authenticated;
revoke all on function public.palpites_meus() from public, anon;
revoke all on function public.palpites_top() from public;
grant execute on function public.palpite_dar(bigint, integer, integer) to authenticated;
grant execute on function public.palpites_meus() to authenticated;
grant execute on function public.palpites_top() to anon, authenticated;

-- De 5 em 5 minutos, só dentro da base de dados (não gasta pedidos à fonte dos jogos).
select cron.unschedule(jobid) from cron.job where jobname = 'tipspro-palpites';
select cron.schedule('tipspro-palpites', '2-59/5 * * * *', 'select public.palpites_fecha()');
notify pgrst, 'reload schema';
select jobname, schedule, active from cron.job where jobname = 'tipspro-palpites';
