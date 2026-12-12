-- TipsPro: preço das combinadas pelas contas. Soma do preço de cada jogo (simples 1, Tip do dia 3)
-- com 20% de desconto, arredondado para cima. Igual a custo() em index.html.
create or replace function public.tip_price(t public.tips) returns integer
language sql stable security definer set search_path = public as $$
  select case when coalesce(array_length(t.legs, 1), 0) > 0
    then greatest(2, ceil(0.8 * (select sum(coalesce(public.tip_cost(l.type), 1)) from unnest(t.legs) i left join public.tips l on l.id = i)))::integer
    else public.tip_cost(t.type) end;
$$;
revoke all on function public.tip_price(public.tips) from public, anon, authenticated;

create or replace function public.unlock_tip(p_tip uuid) returns json
language plpgsql security definer set search_path = public as $$
declare
  uid uuid := auth.uid();
  t public.tips;
  p public.profiles;
  cost integer;
  s public.tip_secrets;
begin
  if uid is null then raise exception 'login_required'; end if;
  select * into t from public.tips where id = p_tip;
  if not found or not t.published then raise exception 'tip_not_found'; end if;
  select * into p from public.profiles where id = uid for update;
  if not found then
    insert into public.profiles (id, coins) values (uid, 0) returning * into p;
  end if;
  if t.status = 'pendente'
     and not exists (select 1 from public.unlocks where user_id = uid and tip_id = p_tip)
     and not (p.vip_until is not null and p.vip_until > now()) then
    cost := public.tip_price(t);
    if p.coins < cost then raise exception 'not_enough_coins'; end if;
    update public.profiles set coins = coins - cost where id = uid;
    insert into public.unlocks (user_id, tip_id) values (uid, p_tip);
    insert into public.coin_ledger (user_id, delta, reason)
      values (uid, -cost, 'Desbloqueio: ' || t.home || ' vs ' || t.away);
  end if;
  select * into s from public.tip_secrets where tip_id = p_tip;
  return json_build_object('pick', s.pick, 'why', s.why,
    'coins', (select coins from public.profiles where id = uid));
end $$;

select source_id, array_length(legs, 1) as jogos, public.tip_price(tips) as preco
from public.tips where legs is not null and status = 'pendente' order by starts_at;
