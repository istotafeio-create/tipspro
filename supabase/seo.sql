-- TipsPro: texto público de cada jogo para as páginas que o Google lê.
-- Guarda só as estatísticas das equipas; o palpite e a probabilidade continuam bloqueados.
-- Corre uma vez no SQL Editor. Pode ser corrido de novo.
alter table public.tips add column if not exists preview text;

create or replace function public.set_tip_preview() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if position('O modelo estima' in new.why) > 1 then
    update public.tips set preview = trim(split_part(new.why, 'O modelo estima', 1)) where id = new.tip_id;
  end if;
  return new;
end $$;
revoke all on function public.set_tip_preview() from public, anon, authenticated;

drop trigger if exists tip_preview on public.tip_secrets;
create trigger tip_preview after insert or update of why on public.tip_secrets
  for each row execute function public.set_tip_preview();

update public.tips t set preview = trim(split_part(s.why, 'O modelo estima', 1))
  from public.tip_secrets s where s.tip_id = t.id and position('O modelo estima' in s.why) > 1;
