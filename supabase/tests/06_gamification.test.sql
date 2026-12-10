-- Testes da Fase 6 (XP, moedas, loja). Rodam depois dos outros.
\set ON_ERROR_STOP on
\o /dev/null
reset role;

create or replace function pg_temp.login(uid text) returns void language sql as $$
  select set_config('request.jwt.claims', json_build_object('sub', uid, 'role', 'authenticated')::text, false);
$$;

-- Mel (…11) e Nina (…12) ativas.
set role authenticated;
select pg_temp.login('00000000-0000-0000-0000-000000000011');

-- 1. Concluir missão dá XP e moedas ao responsável e à colaboradora, uma vez só.
insert into public.missions (id, title, effort, owner_id)
values ('10000000-0000-0000-0000-000000000061', 'Moodboard', 5, '00000000-0000-0000-0000-000000000011');
insert into public.mission_collaborators (mission_id, profile_id)
values ('10000000-0000-0000-0000-000000000061', '00000000-0000-0000-0000-000000000012');
update public.missions set status = 'concluida' where id = '10000000-0000-0000-0000-000000000061';
update public.missions set status = 'em_andamento' where id = '10000000-0000-0000-0000-000000000061';
update public.missions set status = 'concluida' where id = '10000000-0000-0000-0000-000000000061';
do $$ begin
  if (select count(*) from public.rewards where source_id = '10000000-0000-0000-0000-000000000061') <> 2 then
    raise exception 'FALHA: deveria haver 2 recompensas (responsável e colaboradora), sem repetir';
  end if;
  if (select xp from public.rewards where source_id = '10000000-0000-0000-0000-000000000061'
       and profile_id = '00000000-0000-0000-0000-000000000011') <> 50 then
    raise exception 'FALHA: responsável deveria ganhar 50 XP (esforço 5 × 10)';
  end if;
  if (select coins from public.rewards where source_id = '10000000-0000-0000-0000-000000000061'
       and profile_id = '00000000-0000-0000-0000-000000000012') <> 5 then
    raise exception 'FALHA: colaboradora deveria ganhar 5 moedas';
  end if;
end $$;

-- 2. Reabrir missão não tira pontos.
update public.missions set status = 'a_fazer' where id = '10000000-0000-0000-0000-000000000061';
do $$ begin
  if (select count(*) from public.rewards where source_id = '10000000-0000-0000-0000-000000000061') <> 2 then
    raise exception 'FALHA: reabrir a missão não pode tirar recompensas';
  end if;
end $$;

-- 3. Entregável entregue recompensa a equipe toda; comentário dá 2 XP com limite diário.
insert into public.deliverables (id, title, weight, region) values ('30000000-0000-0000-0000-000000000061', 'Relatório final', 20, 6);
update public.deliverables set status = 'entregue' where id = '30000000-0000-0000-0000-000000000061';
insert into public.mission_comments (mission_id, body)
select '10000000-0000-0000-0000-000000000061', 'comentário ' || g from generate_series(1, 12) g;
do $$ begin
  if (select count(*) from public.rewards where source_id = '30000000-0000-0000-0000-000000000061') < 2 then
    raise exception 'FALHA: entrega deveria recompensar todas as integrantes ativas';
  end if;
  if (select count(*) from public.rewards where reason = 'comentario'
       and profile_id = '00000000-0000-0000-0000-000000000011'
       and (created_at at time zone 'America/Sao_Paulo')::date = (now() at time zone 'America/Sao_Paulo')::date) <> 10 then
    raise exception 'FALHA: no máximo 10 comentários por dia valem XP';
  end if;
end $$;

-- 4. Ninguém cria ou altera recompensas na mão.
do $$ begin
  begin
    insert into public.rewards (profile_id, reason, xp, coins, source_id)
    values ('00000000-0000-0000-0000-000000000011', 'entrega', 9999, 9999, gen_random_uuid());
    raise exception 'FALHA: criou recompensa na mão';
  exception when insufficient_privilege then null; end;
  begin
    update public.rewards set coins = 9999;
    raise exception 'FALHA: alterou recompensa';
  exception when insufficient_privilege then null; end;
end $$;

-- 5. Compra: desconta do saldo, não repete, recusa sem moedas.
do $$
declare v_left integer; v_before integer;
begin
  select coins into v_before from public.member_balance where profile_id = '00000000-0000-0000-0000-000000000011';
  v_left := public.buy_item('bone');
  if v_left <> v_before - 20 then
    raise exception 'FALHA: saldo depois da compra deveria ser % (veio %)', v_before - 20, v_left;
  end if;
  begin
    perform public.buy_item('bone');
    raise exception 'FALHA: comprou o mesmo item duas vezes';
  exception when raise_exception then
    if sqlerrm not like '%já tem%' then raise; end if;
  end;
  begin
    perform public.buy_item('capelo');
    perform public.buy_item('capa');
    perform public.buy_item('mochila');
    perform public.buy_item('chapeu_explorador');
    raise exception 'FALHA: comprou sem moedas suficientes';
  exception when raise_exception then
    if sqlerrm not like '%insuficientes%' then raise; end if;
  end;
  begin
    insert into public.purchases (profile_id, item_id, price) values ('00000000-0000-0000-0000-000000000011', 'capelo', 0);
    raise exception 'FALHA: registrou compra sem pagar';
  exception when insufficient_privilege then null; end;
end $$;

-- 6. Só usa no avatar o que comprou, no lugar certo.
update public.profiles set avatar = avatar || '{"hat": "bone"}' where id = '00000000-0000-0000-0000-000000000011';
do $$ begin
  begin
    update public.profiles set avatar = avatar || '{"glasses": "oculos_sol"}' where id = '00000000-0000-0000-0000-000000000011';
    raise exception 'FALHA: usou item não comprado';
  exception when insufficient_privilege then null; end;
  begin
    update public.profiles set avatar = avatar || '{"glasses": "bone"}' where id = '00000000-0000-0000-0000-000000000011';
    raise exception 'FALHA: usou boné no lugar dos óculos';
  exception when insufficient_privilege then null; end;
end $$;
update public.profiles set avatar = avatar - 'hat' where id = '00000000-0000-0000-0000-000000000011';

\o
select 'OK: todos os testes de XP, moedas e loja passaram';
