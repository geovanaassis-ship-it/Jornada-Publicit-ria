-- Testes do guarda-roupa (penteados, roupas, calçados e acessórios).
\set ON_ERROR_STOP on
\o /dev/null
reset role;

-- Moedas de teste para a Mel.
insert into public.rewards (profile_id, reason, xp, coins, source_id)
  values ('00000000-0000-0000-0000-000000000011', 'entrega', 0, 200, gen_random_uuid());

set role authenticated;
select set_config('request.jwt.claims', json_build_object('sub', '00000000-0000-0000-0000-000000000011', 'role', 'authenticated')::text, false);

do $$ begin
  perform public.buy_item('cardiga_lacos');
  perform public.buy_item('rabo_ondulado');
end $$;

-- Usa o que comprou, cada um no seu lugar.
update public.profiles set avatar = avatar || '{"top": "cardiga_lacos", "hair": "rabo_ondulado"}'
 where id = '00000000-0000-0000-0000-000000000011';

do $$ begin
  -- Não usa o que não comprou.
  begin
    update public.profiles set avatar = avatar || '{"bottom": "jeans_largo"}' where id = '00000000-0000-0000-0000-000000000011';
    raise exception 'FALHA: usou calça sem comprar';
  exception when insufficient_privilege then null; end;
  -- Não usa um item comprado no lugar errado.
  begin
    update public.profiles set avatar = avatar || '{"shoes": "cardiga_lacos"}' where id = '00000000-0000-0000-0000-000000000011';
    raise exception 'FALHA: usou cardigã como calçado';
  exception when insufficient_privilege then null; end;
end $$;

reset role;
do $$ begin
  if (select avatar ->> 'top' from public.profiles where id = '00000000-0000-0000-0000-000000000011') <> 'cardiga_lacos' then
    raise exception 'FALHA: cardigã não ficou no avatar';
  end if;
  if (select count(*) from public.shop_items where slot in ('hair', 'top', 'bottom', 'shoes', 'accessory')) < 25 then
    raise exception 'FALHA: itens novos não estão na loja';
  end if;
end $$;

\o
\echo 'OK: todos os testes do guarda-roupa passaram'
