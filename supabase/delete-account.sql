-- TipsPro: cada pessoa pode apagar a sua própria conta (exigido pela Google Play e pelo RGPD).
-- Corre uma vez no SQL Editor. Pode ser corrido de novo.
-- Perfil, moedas, movimentos e desbloqueios desaparecem em cascata. Em stripe_events fica só o registo do pagamento, sem utilizador.
create or replace function public.delete_my_account() returns void
language plpgsql security definer set search_path = public as $$
declare p public.profiles;
begin
  if auth.uid() is null then raise exception 'not_logged_in'; end if;
  select * into p from public.profiles where id = auth.uid();
  if p.is_admin then raise exception 'is_admin'; end if;
  -- Com VIP ativo é preciso cancelar primeiro, senão o Stripe continuava a cobrar.
  if p.vip_until > now() then raise exception 'vip_active'; end if;
  delete from auth.users where id = auth.uid();
end $$;
revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
