-- TipsPro: prognósticos automáticos (rascunhos que o admin publica).
alter table public.tips add column if not exists published boolean not null default true;
alter table public.tips add column if not exists source_id text;
create unique index if not exists tips_source_id_key on public.tips (source_id);

-- Os rascunhos só são visíveis para o admin.
drop policy if exists "todos veem prognosticos" on public.tips;
create policy "todos veem prognosticos" on public.tips for select using (published or public.is_admin());

drop policy if exists "ver palpites permitidos" on public.tip_secrets;
create policy "ver palpites permitidos" on public.tip_secrets for select using (
  public.is_admin()
  or exists (select 1 from public.tips t where t.id = tip_id and t.published and (
       t.status <> 'pendente'
       or exists (select 1 from public.unlocks u where u.tip_id = t.id and u.user_id = auth.uid())
       or exists (select 1 from public.profiles p where p.id = auth.uid() and p.vip_until > now())))
);

-- Não se pode desbloquear um rascunho.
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

-- Todos os dias às 07:00 UTC (8h em França) escolhe e publica os prognósticos de hoje e amanhã.
select cron.unschedule(jobid) from cron.job where jobname = 'tipspro-auto-tips';
select cron.schedule(
  'tipspro-auto-tips',
  '0 7 * * *',
  $$ select net.http_post(
       url := 'https://ueulmxornbtwnyhtaafk.supabase.co/functions/v1/auto-tips',
       headers := '{"Content-Type":"application/json","Authorization":"Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVldWxteG9ybmJ0d255aHRhYWZrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTcwMDcxODIsImV4cCI6MjExMjU4MzE4Mn0.1cCLrwFGcw_ycR1PqE16l_gFhCjXXC2J1Kjz_v5iGJE"}'::jsonb,
       body := '{}'::jsonb,
       timeout_milliseconds := 120000
     ) $$
);
select jobname, schedule, active from cron.job;
