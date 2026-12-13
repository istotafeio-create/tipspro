-- TipsPro: gastar moedas nos minijogos. Evoluções e cores com preço fixo (sem sorte, sem prémios) e vida extra.
-- Corre uma vez no SQL Editor, depois de jogo.sql. Pode ser corrido de novo.
create table if not exists public.jogo_itens (
  user_id uuid not null references auth.users(id) on delete cascade,
  item text not null,
  nivel integer not null default 1 check (nivel between 1 and 5),
  primary key (user_id, item)
);
alter table public.jogo_itens enable row level security;
revoke all on public.jogo_itens from public, anon, authenticated;
alter table public.jogo_partidas add column if not exists vidas integer not null default 0;

-- Preço da próxima compra: evoluções 2, 4, 8, 12 e 18 moedas; cores uma vez só. Nulo = não existe ou já está no máximo.
-- Preços iguais em craque.js.
create or replace function public.jogo_preco(p_item text, p_nivel integer) returns integer
language sql immutable set search_path = public as $$
  select case
    when p_item in ('botas','luvas','bola','tenis','carro','mao','talento','forca','molas') then (array[2,4,8,12,18])[p_nivel + 1]
    when p_nivel > 0 then null
    when p_item in ('cor_azul','cor_vermelho','cor_amarelo','cor_roxo','cor_branco','cor_preto') then 5
    when p_item = 'cor_ouro' then 15 end;
$$;

create or replace function public.jogo_itens_meus() returns json
language sql stable security definer set search_path = public as $$
  select coalesce(json_object_agg(item, nivel), '{}'::json) from public.jogo_itens where user_id = auth.uid();
$$;

-- p_nivel é o nível que a pessoa vê no ecrã: se já mudou (dois toques seguidos), não cobra outra vez.
create or replace function public.jogo_evoluir(p_item text, p_nivel integer) returns json
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); c integer; n integer; custo integer;
begin
  if uid is null then raise exception 'login_required'; end if;
  perform 1 from public.profiles where id = uid for update;
  select nivel into n from public.jogo_itens where user_id = uid and item = p_item;
  n := coalesce(n, 0);
  if p_nivel is distinct from n then raise exception 'changed'; end if;
  custo := public.jogo_preco(p_item, n);
  if custo is null then raise exception 'invalid_item'; end if;
  update public.profiles set coins = coins - custo where id = uid and coins >= custo returning coins into c;
  if c is null then raise exception 'not_enough_coins'; end if;
  insert into public.jogo_itens (user_id, item, nivel) values (uid, p_item, 1)
    on conflict (user_id, item) do update set nivel = public.jogo_itens.nivel + 1;
  insert into public.coin_ledger (user_id, delta, reason) values (uid, -custo, 'Evolução nos minijogos');
  return json_build_object('coins', c, 'nivel', n + 1);
end $$;

-- Vida extra: 1 moeda, no máximo 3 por partida e só numa partida a contar que ainda não acabou.
create or replace function public.jogo_vida(p_id uuid, p_vidas integer) returns json
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); c integer; v integer;
begin
  if uid is null then raise exception 'login_required'; end if;
  select vidas into v from public.jogo_partidas where id = p_id and user_id = uid and fim is null and inicio > now() - interval '2 hours' for update;
  if v is null or v >= 3 or p_vidas is distinct from v then raise exception 'invalid_game'; end if;
  update public.profiles set coins = coins - 1 where id = uid and coins >= 1 returning coins into c;
  if c is null then raise exception 'not_enough_coins'; end if;
  update public.jogo_partidas set vidas = vidas + 1 where id = p_id;
  insert into public.coin_ledger (user_id, delta, reason) values (uid, -1, 'Vida extra');
  return json_build_object('coins', c, 'vidas', v + 1);
end $$;
revoke all on function public.jogo_preco(text, integer) from public, anon, authenticated;
revoke all on function public.jogo_itens_meus() from public, anon;
revoke all on function public.jogo_evoluir(text, integer) from public, anon;
revoke all on function public.jogo_vida(uuid, integer) from public, anon;
grant execute on function public.jogo_itens_meus() to authenticated;
grant execute on function public.jogo_evoluir(text, integer) to authenticated;
grant execute on function public.jogo_vida(uuid, integer) to authenticated;
notify pgrst, 'reload schema';
select 'ok' as evoluir;
