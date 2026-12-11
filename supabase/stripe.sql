-- TipsPro: suporte para pagamentos com Stripe.
-- Corre uma vez no SQL Editor depois do schema.sql. Pode ser corrido de novo.

alter table public.profiles add column if not exists stripe_customer_id text;
create index if not exists profiles_stripe_customer_idx on public.profiles(stripe_customer_id);

-- Eventos do Stripe já tratados (para nunca dar moedas duas vezes pelo mesmo pagamento).
create table if not exists public.stripe_events (
  id text primary key,
  type text not null,
  user_id uuid references auth.users(id) on delete set null,
  amount integer,
  created_at timestamptz not null default now()
);
alter table public.stripe_events enable row level security;

-- Dá moedas e/ou dias de VIP a um utilizador depois de um pagamento confirmado.
-- Só a função do servidor (service_role) a pode chamar; os visitantes não.
create or replace function public.credit_purchase(
  p_event text, p_type text, p_user uuid, p_customer text,
  p_amount integer, p_coins integer, p_vip_days integer, p_reason text
) returns boolean
language plpgsql security definer set search_path = public as $$
begin
  insert into public.stripe_events (id, type, user_id, amount)
    values (p_event, p_type, p_user, p_amount)
    on conflict (id) do nothing;
  if not found then return false; end if;  -- já tratado antes
  if p_user is null then return false; end if;
  update public.profiles set
    coins = coins + coalesce(p_coins, 0),
    vip_until = case when coalesce(p_vip_days, 0) > 0
      then greatest(coalesce(vip_until, now()), now()) + make_interval(days => p_vip_days)
      else vip_until end,
    stripe_customer_id = coalesce(p_customer, stripe_customer_id)
  where id = p_user;
  insert into public.coin_ledger (user_id, delta, reason)
    values (p_user, coalesce(p_coins, 0), p_reason);
  return true;
end $$;

revoke all on function public.credit_purchase(text, text, uuid, text, integer, integer, integer, text) from public, anon, authenticated;
grant execute on function public.credit_purchase(text, text, uuid, text, integer, integer, integer, text) to service_role;
