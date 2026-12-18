-- =============================================================================
-- Depositar na caixinha também rende na loja:
--   * cada R$ 10 depositados = 1 moeda;
--   * a cada R$ 100 depositados (somando todos os meses) = 1 vale-roupa, para
--     pegar de graça uma roupa, um calçado ou um acessório na loja;
--   * ao completar cada R$ 100, a pessoa recebe um aviso de parabéns.
-- Tudo é calculado a partir dos depósitos não arquivados: se um lançamento
-- errado for arquivado, as moedas e os vales dele saem junto.
-- =============================================================================

alter type public.notification_kind add value if not exists 'vale_roupa';

alter table public.purchases add column if not exists via_voucher boolean not null default false;

create or replace view public.member_balance
with (security_invoker = true) as
select p.id as profile_id,
       coalesce(r.xp, 0)::integer as xp,
       (coalesce(r.coins, 0) + floor(coalesce(d.total, 0) / 10))::integer as coins_earned,
       coalesce(b.spent, 0)::integer as coins_spent,
       (coalesce(r.coins, 0) + floor(coalesce(d.total, 0) / 10) - coalesce(b.spent, 0))::integer as coins,
       floor(coalesce(d.total, 0) / 10)::integer as deposit_coins,
       floor(coalesce(d.total, 0) / 100)::integer as vouchers,
       coalesce(b.vouchers_used, 0)::integer as vouchers_used,
       (floor(coalesce(d.total, 0) / 100) - coalesce(b.vouchers_used, 0))::integer as vouchers_left
  from public.profiles p
  left join (select profile_id, sum(xp) as xp, sum(coins) as coins from public.rewards group by profile_id) r
    on r.profile_id = p.id
  left join (select profile_id, sum(price) as spent, count(*) filter (where via_voucher) as vouchers_used
               from public.purchases group by profile_id) b
    on b.profile_id = p.id
  left join (select profile_id, sum(amount) as total from public.finance_deposits
              where archived_at is null group by profile_id) d
    on d.profile_id = p.id;

revoke all on public.member_balance from anon, authenticated;
grant select on public.member_balance to authenticated;

-- Usar um vale-roupa: pega o item de graça (só roupas, calçados e acessórios).
create or replace function public.redeem_voucher(p_item text)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  v_me uuid := auth.uid();
  v_slot text;
  v_left integer;
begin
  if not public.is_active_member() then
    raise exception 'Entre com uma conta ativa para usar o vale.' using errcode = '42501';
  end if;
  select slot into v_slot from public.shop_items where id = p_item;
  if v_slot is null then
    raise exception 'Item não encontrado.' using errcode = 'P0002';
  end if;
  if v_slot not in ('top', 'bottom', 'shoes', 'accessory', 'hat', 'glasses') then
    raise exception 'O vale-roupa vale para roupas, calçados e acessórios.' using errcode = 'P0001';
  end if;
  perform pg_advisory_xact_lock(hashtext('buy:' || v_me::text));
  if exists (select 1 from public.purchases where profile_id = v_me and item_id = p_item) then
    raise exception 'Você já tem este item.' using errcode = 'P0001';
  end if;
  select vouchers_left into v_left from public.member_balance where profile_id = v_me;
  if coalesce(v_left, 0) < 1 then
    raise exception 'Você não tem vale-roupa disponível.' using errcode = 'P0001';
  end if;
  insert into public.purchases (profile_id, item_id, price, via_voucher) values (v_me, p_item, 0, true);
  return v_left - 1;
end;
$$;

revoke execute on function public.redeem_voucher(text) from public, anon;
grant execute on function public.redeem_voucher(text) to authenticated;

-- Aviso de parabéns a cada R$ 100 completados na caixinha.
create or replace function public.notify_deposit_milestone()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_total numeric;
  v_name  text;
  k       integer;
begin
  if new.archived_at is not null then
    return null;
  end if;
  select coalesce(sum(amount), 0) into v_total
    from public.finance_deposits where profile_id = new.profile_id and archived_at is null;
  select split_part(full_name, ' ', 1) into v_name from public.profiles where id = new.profile_id;
  for k in (floor((v_total - new.amount) / 100)::integer + 1) .. floor(v_total / 100)::integer loop
    perform public.notify(new.profile_id, 'vale_roupa',
      v_name || ', você completou R$ ' || (k * 100) || ' na caixinha!',
      'Obrigada por fortalecer o caixa do TCC. Como agradecimento, você ganhou um vale-roupa: escolha de graça uma roupa, um calçado ou um acessório na Loja e deixe seu avatar no estilo.',
      '/loja', 'vale_roupa:' || new.profile_id || ':' || k, false);
  end loop;
  return null;
end;
$$;

drop trigger if exists finance_deposits_milestone on public.finance_deposits;
create trigger finance_deposits_milestone
  after insert on public.finance_deposits
  for each row execute function public.notify_deposit_milestone();

revoke execute on function public.notify_deposit_milestone() from public, anon, authenticated;
