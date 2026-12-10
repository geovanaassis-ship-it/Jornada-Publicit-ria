-- Testes da Fase 1. Cada bloco falha (raise) se a regra não for respeitada.
\set ON_ERROR_STOP on
\o /dev/null

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-000000000001', 'a@uscs.edu.br'),
  ('00000000-0000-0000-0000-000000000002', 'b@uscs.edu.br'),
  ('00000000-0000-0000-0000-000000000003', 'c@uscs.edu.br'),
  ('00000000-0000-0000-0000-000000000004', 'd@uscs.edu.br');

-- Primeiro gestor (criado pelo servidor na configuração inicial).
insert into public.profiles (id, nickname, full_name, email, can_manage_accounts, must_change_password)
values ('00000000-0000-0000-0000-000000000001', 'ana', 'Ana Gestora', 'a@uscs.edu.br', true, false);

create or replace function pg_temp.login(uid text) returns void language sql as $$
  select set_config('request.jwt.claims', json_build_object('sub', uid, 'role', 'authenticated')::text, false);
$$;

-- 1. Gestor cria integrantes pela função (histórico registra o autor).
set role authenticated;
select pg_temp.login('00000000-0000-0000-0000-000000000001');
select public.admin_create_profile('00000000-0000-0000-0000-000000000002', 'Bruno', 'Bruno', 'B@uscs.edu.br');
select public.admin_create_profile('00000000-0000-0000-0000-000000000003', 'carla', 'Carla', 'c@uscs.edu.br');
do $$ begin
  if (select nickname from public.profiles where id = '00000000-0000-0000-0000-000000000002') <> 'bruno' then
    raise exception 'FALHA: nickname deveria ser normalizado para minúsculas';
  end if;
  if not exists (select 1 from public.activity_log where entity_id = '00000000-0000-0000-0000-000000000002'
                 and action = 'insert' and actor_id = '00000000-0000-0000-0000-000000000001') then
    raise exception 'FALHA: criação deveria estar no histórico com o autor';
  end if;
end $$;

-- 2. Integrante comum não cria contas nem redefine senhas.
select pg_temp.login('00000000-0000-0000-0000-000000000002');
do $$ begin
  begin
    perform public.admin_create_profile('00000000-0000-0000-0000-000000000004', 'davi', 'Davi', 'd@uscs.edu.br');
    raise exception 'FALHA: integrante comum criou conta';
  exception when insufficient_privilege then null; end;
  begin
    perform public.admin_mark_password_reset('00000000-0000-0000-0000-000000000003');
    raise exception 'FALHA: integrante comum redefiniu senha';
  exception when insufficient_privilege then null; end;
end $$;

-- 3. Integrante comum não consegue se promover a gestor nem mexer em outro perfil.
do $$ begin
  begin
    update public.profiles set can_manage_accounts = true where id = '00000000-0000-0000-0000-000000000002';
    raise exception 'FALHA: integrante alterou can_manage_accounts';
  exception when insufficient_privilege then null; end;
  update public.profiles set full_name = 'Hackeado' where id = '00000000-0000-0000-0000-000000000003';
  if (select full_name from public.profiles where id = '00000000-0000-0000-0000-000000000003') = 'Hackeado' then
    raise exception 'FALHA: integrante alterou o perfil de outra pessoa';
  end if;
end $$;

-- 4. O próprio integrante altera nome, capacidade e avatar.
update public.profiles set full_name = 'Bruno Silva', weekly_capacity = 10 where id = '00000000-0000-0000-0000-000000000002';
do $$ begin
  if (select weekly_capacity from public.profiles where id = '00000000-0000-0000-0000-000000000002') <> 10 then
    raise exception 'FALHA: integrante não conseguiu alterar a própria capacidade';
  end if;
end $$;

-- 5. Histórico não pode ser alterado nem apagado.
do $$ begin
  begin
    delete from public.activity_log;
    raise exception 'FALHA: histórico apagado';
  exception when insufficient_privilege then null; end;
  begin
    update public.activity_log set action = 'x';
    raise exception 'FALHA: histórico alterado';
  exception when insufficient_privilege then null; end;
  begin
    insert into public.activity_log (entity_type, entity_id, action) values ('x', 'x', 'x');
    raise exception 'FALHA: histórico forjado';
  exception when insufficient_privilege then null; end;
end $$;

-- 6. No máximo 2 gestores.
select pg_temp.login('00000000-0000-0000-0000-000000000001');
select public.admin_set_manager('00000000-0000-0000-0000-000000000002', true);
do $$ begin
  begin
    perform public.admin_set_manager('00000000-0000-0000-0000-000000000003', true);
    raise exception 'FALHA: terceiro gestor permitido';
  exception when raise_exception then
    if sqlerrm like 'FALHA%' then raise; end if;
  end;
end $$;

-- 7. Nunca fica sem gestor; gestor não se desativa.
select public.admin_set_manager('00000000-0000-0000-0000-000000000002', false);
do $$ begin
  begin
    perform public.admin_set_manager('00000000-0000-0000-0000-000000000001', false);
    raise exception 'FALHA: equipe ficou sem gestor';
  exception when raise_exception then
    if sqlerrm like 'FALHA%' then raise; end if;
  end;
  begin
    perform public.admin_set_active('00000000-0000-0000-0000-000000000001', false);
    raise exception 'FALHA: gestor desativou a si mesmo';
  exception when raise_exception then
    if sqlerrm like 'FALHA%' then raise; end if;
  end;
end $$;

-- 8. Redefinição de senha fica no histórico e obriga troca.
select public.admin_mark_password_reset('00000000-0000-0000-0000-000000000003');
do $$ begin
  if not (select must_change_password from public.profiles where id = '00000000-0000-0000-0000-000000000003') then
    raise exception 'FALHA: redefinição não obrigou troca de senha';
  end if;
  if not exists (select 1 from public.activity_log where action = 'password_reset'
                 and entity_id = '00000000-0000-0000-0000-000000000003') then
    raise exception 'FALHA: redefinição não registrada';
  end if;
end $$;

-- 9. Integrante desativado não vê mais nada.
select public.admin_set_active('00000000-0000-0000-0000-000000000003', false);
select pg_temp.login('00000000-0000-0000-0000-000000000003');
do $$ begin
  if exists (select 1 from public.profiles) or exists (select 1 from public.activity_log) then
    raise exception 'FALHA: integrante desativado ainda vê dados';
  end if;
end $$;

-- 10. Visitante sem login não vê nada.
reset role;
set role anon;
do $$ begin
  begin
    perform 1 from public.profiles;
    raise exception 'FALHA: anon leu perfis';
  exception when insufficient_privilege then null; end;
end $$;
reset role;

\o
select 'OK: todos os testes da fundação passaram' as resultado;
