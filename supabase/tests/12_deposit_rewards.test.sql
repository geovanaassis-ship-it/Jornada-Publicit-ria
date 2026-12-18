-- Testes das moedas e vales-roupa por depósito.
\set ON_ERROR_STOP on
\o /dev/null
reset role;

create or replace function pg_temp.login(uid text) returns void language sql as $$
  select set_config('request.jwt.claims', json_build_object('sub', uid, 'role', 'authenticated')::text, false);
$$;

-- Ana (…01) começa sem depósitos.
update public.finance_deposits set archived_at = now() where profile_id = '00000000-0000-0000-0000-000000000001';

set role authenticated;
select pg_temp.login('00000000-0000-0000-0000-000000000001');
do $$
declare c0 integer; v integer;
begin
  select coins into c0 from public.member_balance where profile_id = '00000000-0000-0000-0000-000000000001';
  insert into public.finance_deposits (profile_id, month, amount, paid_on) values ('00000000-0000-0000-0000-000000000001', '2026-12-01', 60, '2026-12-01');
  if (select coins from public.member_balance where profile_id = '00000000-0000-0000-0000-000000000001') <> c0 + 6 then
    raise exception 'FALHA: R$ 60 deveriam render 6 moedas';
  end if;
  if (select vouchers_left from public.member_balance where profile_id = '00000000-0000-0000-0000-000000000001') <> 0 then
    raise exception 'FALHA: vale antes de R$ 100';
  end if;
  -- Passa de R$ 100: 1 vale e 1 aviso.
  insert into public.finance_deposits (profile_id, month, amount, paid_on) values ('00000000-0000-0000-0000-000000000001', '2027-01-01', 50, '2027-01-02');
  select vouchers_left into v from public.member_balance where profile_id = '00000000-0000-0000-0000-000000000001';
  if v <> 1 then raise exception 'FALHA: deveria ter 1 vale (tem %)', v; end if;
end $$;

reset role;
do $$ begin
  if (select count(*) from public.notifications where kind = 'vale_roupa'
       and recipient_id = '00000000-0000-0000-0000-000000000001' and href = '/loja') <> 1 then
    raise exception 'FALHA: aviso de parabéns dos R$ 100';
  end if;
  if not exists (select 1 from public.notifications where kind = 'vale_roupa' and title like 'Ana, você completou R$ 100 na caixinha!') then
    raise exception 'FALHA: texto do aviso';
  end if;
end $$;

set role authenticated;
select pg_temp.login('00000000-0000-0000-0000-000000000001');
do $$ begin
  -- Penteado e costas não entram no vale.
  begin
    perform public.redeem_voucher('liso_franja');
    raise exception 'FALHA: usou vale num penteado';
  exception when sqlstate 'P0001' then null; end;
  perform public.redeem_voucher('jeans_largo');
  if (select vouchers_left from public.member_balance where profile_id = '00000000-0000-0000-0000-000000000001') <> 0 then
    raise exception 'FALHA: vale não foi gasto';
  end if;
  if (select price from public.purchases where profile_id = '00000000-0000-0000-0000-000000000001' and item_id = 'jeans_largo') <> 0 then
    raise exception 'FALHA: vale cobrou moedas';
  end if;
  begin
    perform public.redeem_voucher('saia_xadrez');
    raise exception 'FALHA: usou vale que não tinha';
  exception when sqlstate 'P0001' then null; end;
  update public.profiles set avatar = avatar || '{"bottom": "jeans_largo"}' where id = '00000000-0000-0000-0000-000000000001';
  -- Ninguém marca compra como vale na mão.
  begin
    insert into public.purchases (profile_id, item_id, price, via_voucher) values ('00000000-0000-0000-0000-000000000001', 'boina', 0, true);
    raise exception 'FALHA: criou compra na mão';
  exception when insufficient_privilege then null; end;
end $$;

reset role;
\o
\echo 'OK: todos os testes de moedas e vales por depósito passaram'
