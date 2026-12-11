-- TipsPro: base de dados no Supabase.
-- Corre este ficheiro uma vez no Supabase: SQL Editor > New query > colar > Run.
-- Pode ser corrido de novo sem estragar nada.

-- ---------- Tabelas ----------

-- Perfil de cada utilizador: moedas, VIP, bónus diário e se é administrador.
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  coins integer not null default 0 check (coins >= 0),
  vip_until timestamptz,
  bonus_day date,
  is_admin boolean not null default false,
  created_at timestamptz not null default now()
);

-- Prognósticos: a parte pública (jogo, liga, tipo, confiança, resultado).
create table if not exists public.tips (
  id uuid primary key default gen_random_uuid(),
  sport text not null check (sport in ('futebol','basquetebol','hoquei','tenis')),
  league text not null,
  home text not null,
  away text not null,
  starts_at timestamptz not null,
  type text not null default 'simples' check (type in ('simples','combinada','dia')),
  conf integer not null default 3 check (conf between 1 and 5),
  status text not null default 'pendente' check (status in ('pendente','ganhou','perdeu')),
  created_at timestamptz not null default now()
);

-- A parte paga: o palpite e a análise. Só se vê depois de desbloquear.
create table if not exists public.tip_secrets (
  tip_id uuid primary key references public.tips(id) on delete cascade,
  pick text not null,
  why text not null default ''
);

-- Que utilizador desbloqueou que prognóstico.
create table if not exists public.unlocks (
  user_id uuid not null references auth.users(id) on delete cascade,
  tip_id uuid not null references public.tips(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, tip_id)
);

-- Movimentos de moedas (entradas e saídas).
create table if not exists public.coin_ledger (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  delta integer not null,
  reason text not null,
  created_at timestamptz not null default now()
);
create index if not exists coin_ledger_user_idx on public.coin_ledger(user_id, created_at desc);

-- ---------- Funções de apoio ----------

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select is_admin from public.profiles where id = auth.uid()), false);
$$;

create or replace function public.tip_cost(t text) returns integer
language sql immutable as $$
  select case t when 'combinada' then 2 when 'dia' then 3 else 1 end;
$$;

-- Novo utilizador: cria o perfil com 5 moedas de boas-vindas.
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, coins) values (new.id, 5) on conflict (id) do nothing;
  insert into public.coin_ledger (user_id, delta, reason) values (new.id, 5, 'Bónus de boas-vindas');
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Desbloquear um prognóstico: tira as moedas e devolve o palpite.
-- Tudo acontece no servidor, por isso ninguém consegue dar moedas a si próprio.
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
  if not found then raise exception 'tip_not_found'; end if;
  select * into p from public.profiles where id = uid for update;
  if not found then
    insert into public.profiles (id, coins) values (uid, 0) returning * into p;
  end if;
  if t.status = 'pendente'
     and not exists (select 1 from public.unlocks where user_id = uid and tip_id = p_tip)
     and not (p.vip_until is not null and p.vip_until > now()) then
    cost := public.tip_cost(t.type);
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

-- Bónus diário: +2 moedas, uma vez por dia (dia de Portugal).
create or replace function public.claim_daily_bonus() returns integer
language plpgsql security definer set search_path = public as $$
declare
  uid uuid := auth.uid();
  today date := (now() at time zone 'Europe/Lisbon')::date;
  n integer;
begin
  if uid is null then raise exception 'login_required'; end if;
  update public.profiles set coins = coins + 2, bonus_day = today
    where id = uid and (bonus_day is null or bonus_day < today)
    returning coins into n;
  if n is null then raise exception 'already_claimed'; end if;
  insert into public.coin_ledger (user_id, delta, reason) values (uid, 2, 'Bónus diário');
  return n;
end $$;

-- ---------- Segurança (Row Level Security) ----------

alter table public.profiles   enable row level security;
alter table public.tips        enable row level security;
alter table public.tip_secrets enable row level security;
alter table public.unlocks     enable row level security;
alter table public.coin_ledger enable row level security;

-- Perfis: cada um vê só o seu. Ninguém altera moedas diretamente.
drop policy if exists "ver o meu perfil" on public.profiles;
create policy "ver o meu perfil" on public.profiles for select using (id = auth.uid() or public.is_admin());

-- Prognósticos: toda a gente vê a parte pública; só o admin cria, altera e apaga.
drop policy if exists "todos veem prognosticos" on public.tips;
create policy "todos veem prognosticos" on public.tips for select using (true);
drop policy if exists "admin gere prognosticos" on public.tips;
create policy "admin gere prognosticos" on public.tips for all using (public.is_admin()) with check (public.is_admin());

-- Palpites: visíveis se o jogo já terminou, se o utilizador desbloqueou, se é VIP ou admin.
drop policy if exists "ver palpites permitidos" on public.tip_secrets;
create policy "ver palpites permitidos" on public.tip_secrets for select using (
  public.is_admin()
  or exists (select 1 from public.tips t where t.id = tip_id and t.status <> 'pendente')
  or exists (select 1 from public.unlocks u where u.tip_id = tip_secrets.tip_id and u.user_id = auth.uid())
  or exists (select 1 from public.profiles p where p.id = auth.uid() and p.vip_until > now())
);
drop policy if exists "admin gere palpites" on public.tip_secrets;
create policy "admin gere palpites" on public.tip_secrets for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "ver os meus desbloqueios" on public.unlocks;
create policy "ver os meus desbloqueios" on public.unlocks for select using (user_id = auth.uid());

drop policy if exists "ver os meus movimentos" on public.coin_ledger;
create policy "ver os meus movimentos" on public.coin_ledger for select using (user_id = auth.uid());

-- Permissões das funções.
revoke all on function public.unlock_tip(uuid) from public, anon;
grant execute on function public.unlock_tip(uuid) to authenticated;
revoke all on function public.claim_daily_bonus() from public, anon;
grant execute on function public.claim_daily_bonus() to authenticated;
revoke all on function public.handle_new_user() from public, anon, authenticated;
