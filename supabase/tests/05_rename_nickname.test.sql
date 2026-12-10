-- Testes da troca de nickname. Rodam depois dos testes de notificações.
\set ON_ERROR_STOP on
\o /dev/null
reset role;

create or replace function pg_temp.login(uid text) returns void language sql as $$
  select set_config('request.jwt.claims', json_build_object('sub', uid, 'role', 'authenticated')::text, false);
$$;

set role authenticated;

-- 1. Gestora (Ana, …01) corrige o nickname; vai minúsculo e entra no histórico.
select pg_temp.login('00000000-0000-0000-0000-000000000001');
select public.admin_set_nickname('00000000-0000-0000-0000-000000000003', '  Carlinha ');
do $$ begin
  if (select nickname from public.profiles where id = '00000000-0000-0000-0000-000000000003') <> 'carlinha' then
    raise exception 'FALHA: nickname deveria virar carlinha';
  end if;
  if not exists (select 1 from public.activity_log where entity_id = '00000000-0000-0000-0000-000000000003'
                  and action = 'update' and actor_id = '00000000-0000-0000-0000-000000000001') then
    raise exception 'FALHA: troca de nickname deveria ir para o histórico';
  end if;
end $$;

-- 2. Nickname repetido ou inválido é recusado.
do $$ begin
  begin
    perform public.admin_set_nickname('00000000-0000-0000-0000-000000000003', 'ana');
    raise exception 'FALHA: aceitou nickname repetido';
  exception when unique_violation then null; end;
  begin
    perform public.admin_set_nickname('00000000-0000-0000-0000-000000000003', 'ju gama');
    raise exception 'FALHA: aceitou nickname com espaço';
  exception when check_violation then null; end;
end $$;

-- 3. Quem não é gestor não troca nickname, nem o próprio.
select pg_temp.login('00000000-0000-0000-0000-000000000012');
do $$ begin
  begin
    perform public.admin_set_nickname('00000000-0000-0000-0000-000000000012', 'ninaa');
    raise exception 'FALHA: integrante comum trocou nickname';
  exception when insufficient_privilege then null; end;
  begin
    update public.profiles set nickname = 'ninaa' where id = '00000000-0000-0000-0000-000000000012';
    raise exception 'FALHA: alterou o nickname direto na tabela';
  exception when insufficient_privilege then null; end;
end $$;

\o
select 'OK: todos os testes de troca de nickname passaram';
