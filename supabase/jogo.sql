-- TipsPro: 30 minijogos de desporto. Cada partida a contar custa 1 moeda; não dá moedas nem prémios.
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
alter table public.jogo_partidas add column if not exists jogo text not null default 'penaltis';
create index if not exists jogo_partidas_inicio_idx on public.jogo_partidas(inicio desc);
-- Regras: nome nos movimentos, pontos máximos por jogada e segundos mínimos por jogada.
create table if not exists public.jogo_regras (jogo text primary key, nome text not null, pontos_max integer not null, seg_min numeric not null);
insert into public.jogo_regras (jogo, nome, pontos_max, seg_min) values
  ('penaltis', 'Jogo dos penáltis', 3, 1.3),
  ('toques', 'Jogo dos toques', 2, 0.4),
  ('fintas', 'Jogo das fintas', 3, 0.6),
  ('camisolas', 'Jogo das camisolas', 0, 0),
  ('basquete', 'Basquetebol', 3, 1.5),
  ('tenis', 'Ténis', 1, 0.45),
  ('golfe', 'Golfe', 2, 0.9),
  ('bowling', 'Bowling', 3, 1.8),
  ('volei', 'Voleibol', 2, 0.5),
  ('raguebi', 'Râguebi', 3, 1.2),
  ('bolas', 'Bola diferente', 2, 0.5),
  ('hoquei', 'Hóquei no gelo', 2, 0.6),
  ('barreiras', 'Corrida de barreiras', 1, 0.4),
  ('natacao', 'Natação', 2, 0.25),
  ('arco', 'Tiro com arco', 3, 0.8),
  ('boxe', 'Boxe', 1, 0.2),
  ('semaforo', 'Partida rápida', 3, 3),
  ('esqui', 'Esqui', 1, 0.3),
  ('halteres', 'Halterofilia', 1, 0.9),
  ('surf', 'Surf', 1, 0.5),
  ('carreira', 'Carreira de craque', 5, 0.9),
  ('ringue', 'Campeão do ringue', 3, 0.4),
  ('treinador', 'Treinador', 4, 2.5),
  ('duelo', 'Duelo de cartas', 2, 1.5),
  ('paciencia', 'Paciência das bolas', 2, 0.12),
  ('damas', 'Damas', 3, 0.35),
  ('quatro', 'Quatro em linha', 1, 0.4),
  ('tresbolas', 'Três bolas', 30, 0.5),
  ('bilhar', 'Bilhar', 4, 0.2),
  ('botoes', 'Futebol de botões', 3, 0.35),
  ('livres', 'Livres diretos 3D', 3, 1.2),
  ('guarda', 'Guarda-redes 3D', 2, 1.0),
  ('basket', 'Basquetebol 3D', 3, 0.7),
  ('corrida', 'Corrida no estádio 3D', 1, 0.08),
  ('carros', 'Corrida de carros 3D', 2, 0.15),
  ('torre', 'Torre 3D', 2, 0.1),
  ('fusao', 'Junta as bolas', 10, 0.12),
  ('blocos', 'Blocos', 48, 0.25),
  ('doismil', '2048', 30, 0.05),
  ('cobra', 'Cobra', 3, 0.12),
  ('percurso', 'Percurso maluco', 2, 0.3),
  ('lava', 'A lava sobe', 2, 0.3),
  ('cores', 'Chão de cores', 2, 3),
  ('zombies', 'Foge dos zombies', 2, 0.15),
  ('obra', 'Constrói o teu estádio', 12, 1)
on conflict (jogo) do update set nome = excluded.nome, pontos_max = excluded.pontos_max, seg_min = excluded.seg_min;
alter table public.jogo_regras enable row level security;
revoke all on public.jogo_regras from anon, authenticated;
-- Sem políticas: ninguém lê nem escreve diretamente, só através das funções aqui em baixo.
alter table public.jogo_jogadores enable row level security;
alter table public.jogo_partidas enable row level security;
revoke all on public.jogo_jogadores, public.jogo_partidas from anon, authenticated;

drop function if exists public.jogo_comecar();
drop function if exists public.jogo_top();

create or replace function public.jogo_comecar(p_jogo text default 'penaltis') returns json
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); c integer; g uuid; nome text;
begin
  if uid is null then raise exception 'login_required'; end if;
  select r.nome into nome from public.jogo_regras r where r.jogo = p_jogo;
  if nome is null then raise exception 'invalid_game'; end if;
  update public.profiles set coins = coins - 1 where id = uid and coins >= 1 returning coins into c;
  if c is null then raise exception 'not_enough_coins'; end if;
  insert into public.coin_ledger (user_id, delta, reason) values (uid, -1, nome);
  while not exists (select 1 from public.jogo_jogadores where user_id = uid) loop
    insert into public.jogo_jogadores (user_id, n) values (uid, 100 + floor(random() * 9900)::integer) on conflict do nothing;
  end loop;
  insert into public.jogo_partidas (user_id, jogo) values (uid, p_jogo) returning id into g;
  return json_build_object('id', g, 'coins', c);
end $$;

-- Guarda os pontos uma só vez e recusa resultados impossíveis. p_remates = remates, toques, linhas de defesas ou rondas certas;
-- nos outros é o número de jogadas (certas e falhadas) e os limites vêm de jogo_regras.
create or replace function public.jogo_acabar(p_id uuid, p_pontos integer, p_remates integer) returns void
language plpgsql security definer set search_path = public as $$
begin
  update public.jogo_partidas set fim = now(), pontos = p_pontos
  where id = p_id and user_id = auth.uid() and fim is null and inicio > now() - interval '2 hours'
    and p_remates between 0 and 5000 and p_pontos >= 0
    and case jogo
      when 'penaltis' then p_remates >= 3 and p_pontos <= (p_remates - 3) * 3 and extract(epoch from now() - inicio) >= p_remates * 1.3
      when 'toques' then p_pontos between p_remates and p_remates * 2 and extract(epoch from now() - inicio) >= p_remates * 0.4
      when 'fintas' then p_remates >= 3 and p_pontos <= (p_remates - 3) * 3 + 6 and extract(epoch from now() - inicio) >= p_remates * 0.6
      when 'camisolas' then p_pontos = p_remates * (p_remates + 3) / 2 and extract(epoch from now() - inicio) >= p_pontos * 0.45
      else exists (select 1 from public.jogo_regras r where r.jogo = jogo_partidas.jogo and p_pontos <= p_remates * r.pontos_max and extract(epoch from now() - inicio) >= p_remates * r.seg_min) end;
  if not found then raise exception 'invalid_game'; end if;
end $$;

-- Os 10 melhores da semana em cada jogo (de segunda a domingo, hora de França). Só números, nunca quem é a pessoa.
create or replace function public.jogo_top(p_jogo text default 'penaltis') returns table (n integer, pontos integer, eu boolean)
language sql stable security definer set search_path = public as $$
  select j.n, max(p.pontos)::integer, j.user_id is not distinct from auth.uid()
  from public.jogo_partidas p join public.jogo_jogadores j using (user_id)
  where p.jogo = p_jogo and p.pontos is not null and p.inicio >= date_trunc('week', now() at time zone 'Europe/Paris') at time zone 'Europe/Paris'
  group by j.n, j.user_id order by 2 desc, min(p.fim) limit 10;
$$;
revoke all on function public.jogo_comecar(text) from public, anon;
revoke all on function public.jogo_acabar(uuid, integer, integer) from public, anon;
revoke all on function public.jogo_top(text) from public;
grant execute on function public.jogo_comecar(text) to authenticated;
grant execute on function public.jogo_acabar(uuid, integer, integer) to authenticated;
grant execute on function public.jogo_top(text) to anon, authenticated;
notify pgrst, 'reload schema';
select 'ok' as jogo;
