-- Testes da coleção de Natal (grátis por tempo limitado).
\set ON_ERROR_STOP on
\o /dev/null
reset role;

-- Para testar o fim do prazo, o chapéu de duende "venceu".
update public.shop_items set free_until = date '2020-01-05' where id = 'chapeu_duende';

set role authenticated;
select set_config('request.jwt.claims', json_build_object('sub', '00000000-0000-0000-0000-000000000002', 'role', 'authenticated')::text, false);

-- Veste sem comprar dentro do prazo.
update public.profiles set avatar = avatar || '{"hat": "gorro_natal", "top": "casaco_noel"}' where id = '00000000-0000-0000-0000-000000000002';

do $$ begin
  begin
    update public.profiles set avatar = avatar || '{"hat": "chapeu_duende"}' where id = '00000000-0000-0000-0000-000000000002';
    raise exception 'FALHA: vestiu peça de Natal fora do prazo';
  exception when insufficient_privilege then null; end;
  begin
    update public.profiles set avatar = avatar || '{"shoes": "casaco_noel"}' where id = '00000000-0000-0000-0000-000000000002';
    raise exception 'FALHA: vestiu casaco como calçado';
  exception when insufficient_privilege then null; end;
  begin
    perform public.buy_item('gorro_natal');
    raise exception 'FALHA: comprou peça grátis';
  exception when sqlstate 'P0001' then null; end;
  begin
    perform public.redeem_voucher('casaco_noel');
    raise exception 'FALHA: usou vale em peça grátis';
  exception when sqlstate 'P0001' then null; end;
end $$;

reset role;
update public.shop_items set free_until = date '2027-01-05' where id = 'chapeu_duende';
\ir ../migrations/20261218000017_christmas_notice.sql
\ir ../migrations/20261218000017_christmas_notice.sql
do $$ begin
  if (select avatar ->> 'top' from public.profiles where id = '00000000-0000-0000-0000-000000000002') <> 'casaco_noel' then
    raise exception 'FALHA: casaco não ficou no avatar';
  end if;
  if (select count(*) from public.notifications where kind = 'novidade') <> (select count(*) from public.profiles where is_active) then
    raise exception 'FALHA: aviso de Natal para cada integrante ativo';
  end if;
end $$;

\o
\echo 'OK: todos os testes da coleção de Natal passaram'
