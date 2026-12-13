-- TipsPro: jogo dos penáltis. Cada partida a contar custa 1 moeda; não dá moedas nem prémios.
-- Corre uma vez no SQL Editor. Pode ser corrido de novo.
create table if not exists public.jogo_jogadores (
  user_id uuid primary key references auth.users(id) on delete cascade,
  n integer not null unique
);
create table if not exists public.jogo_partidas (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  inicio timestamptz not null default now(),
  fim timestamptz,
  pontos integer
);
create index if not exists jogo_partidas_inicio_idx on public.jogo_partidas(inicio desc);
-- Sem políticas: ninguém lê nem escreve diretamente, só através das funções aqui em baixo.
alter table public.jogo_jogadores enable row level security;
alter table public.jogo_partidas enable row level security;
revoke all on public.jogo_jogadores, public.jogo_partidas from anon, authenticated;

create or replace function public.jogo_comecar() returns json
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); c integer; g uuid;
begin
  if uid is null then raise exception 'login_required'; end if;
  update public.profiles set coins = coins - 1 where id = uid and coins >= 1 returning coins into c;
  if c is null then raise exception 'not_enough_coins'; end if;
  insert into public.coin_ledger (user_id, delta, reason) values (uid, -1, 'Jogo dos penáltis');
  while not exists (select 1 from public.jogo_jogadores where user_id = uid) loop
    insert into public.jogo_jogadores (user_id, n) values (uid, 100 + floor(random() * 9900)::integer) on conflict do nothing;
  end loop;
  insert into public.jogo_partidas (user_id) values (uid) returning id into g;
  return json_build_object('id', g, 'coins', c);
end $$;

-- Guarda os pontos uma só vez e recusa resultados impossíveis (3 pontos por remate, 1 remate por 1,3 s).
create or replace function public.jogo_acabar(p_id uuid, p_pontos integer, p_remates integer) returns void
language plpgsql security definer set search_path = public as $$
begin
  update public.jogo_partidas set fim = now(), pontos = p_pontos
  where id = p_id and user_id = auth.uid() and fim is null and inicio > now() - interval '2 hours'
    and p_remates between 3 and 1000 and p_pontos between 0 and (p_remates - 3) * 3
    and extract(epoch from now() - inicio) >= p_remates * 1.3;
  if not found then raise exception 'invalid_game'; end if;
end $$;

-- Os 10 melhores da semana (de segunda a domingo, hora de França). Só números, nunca quem é a pessoa.
create or replace function public.jogo_top() returns table (n integer, pontos integer, eu boolean)
language sql stable security definer set search_path = public as $$
  select j.n, max(p.pontos)::integer, j.user_id is not distinct from auth.uid()
  from public.jogo_partidas p join public.jogo_jogadores j using (user_id)
  where p.pontos is not null and p.inicio >= date_trunc('week', now() at time zone 'Europe/Paris') at time zone 'Europe/Paris'
  group by j.n, j.user_id order by 2 desc, min(p.fim) limit 10;
$$;
revoke all on function public.jogo_comecar() from public, anon;
revoke all on function public.jogo_acabar(uuid, integer, integer) from public, anon;
revoke all on function public.jogo_top() from public;
grant execute on function public.jogo_comecar() to authenticated;
grant execute on function public.jogo_acabar(uuid, integer, integer) to authenticated;
grant execute on function public.jogo_top() to anon, authenticated;
select 'ok' as jogo;
