-- Testes da Fase 2 (missões). Rodam depois de 01_foundation.test.sql.
\set ON_ERROR_STOP on
\o /dev/null
reset role;

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-000000000011', 'm1@uscs.edu.br'),
  ('00000000-0000-0000-0000-000000000012', 'm2@uscs.edu.br'),
  ('00000000-0000-0000-0000-000000000013', 'm3@uscs.edu.br');
insert into public.profiles (id, nickname, full_name, email, must_change_password, weekly_capacity) values
  ('00000000-0000-0000-0000-000000000011', 'mel', 'Mel', 'm1@uscs.edu.br', false, 10),
  ('00000000-0000-0000-0000-000000000012', 'nina', 'Nina', 'm2@uscs.edu.br', false, 13);
insert into public.profiles (id, nickname, full_name, email, must_change_password, is_active) values
  ('00000000-0000-0000-0000-000000000013', 'otto', 'Otto', 'm3@uscs.edu.br', false, false);

create or replace function pg_temp.login(uid text) returns void language sql as $$
  select set_config('request.jwt.claims', json_build_object('sub', uid, 'role', 'authenticated')::text, false);
$$;

set role authenticated;

-- 1. Integrante cria missão; autor é sempre quem está logado e entra no histórico.
select pg_temp.login('00000000-0000-0000-0000-000000000011');
insert into public.missions (id, title, effort, owner_id, created_by)
values ('10000000-0000-0000-0000-000000000001', 'Pesquisa de mercado', 5,
        '00000000-0000-0000-0000-000000000011', '00000000-0000-0000-0000-000000000012');
insert into public.missions (id, title, effort, owner_id, due_date)
values ('10000000-0000-0000-0000-000000000002', 'Briefing da Baly', 8,
        '00000000-0000-0000-0000-000000000011', current_date - 1);
do $$ begin
  if (select created_by from public.missions where id = '10000000-0000-0000-0000-000000000001')
     <> '00000000-0000-0000-0000-000000000011' then
    raise exception 'FALHA: created_by deveria ser quem criou, não o valor enviado';
  end if;
  if not exists (select 1 from public.activity_log where entity_type = 'missions'
                 and entity_id = '10000000-0000-0000-0000-000000000001' and action = 'insert') then
    raise exception 'FALHA: criação da missão deveria ir para o histórico';
  end if;
end $$;

-- 2. Esforço fora da escala é recusado.
do $$ begin
  begin
    insert into public.missions (title, effort) values ('Esforço inválido', 4);
    raise exception 'FALHA: esforço 4 foi aceito';
  exception when check_violation then null; end;
end $$;

-- 3. Carga: soma das missões abertas do responsável, com atrasadas.
do $$
declare w record;
begin
  select * into w from public.member_workload where profile_id = '00000000-0000-0000-0000-000000000011';
  if w.open_effort <> 13 or w.open_missions <> 2 or w.overdue_missions <> 1 then
    raise exception 'FALHA: carga esperada 13/2/1, veio %/%/%', w.open_effort, w.open_missions, w.overdue_missions;
  end if;
end $$;

-- 4. Outro integrante edita; concluir registra a data e sai da carga.
select pg_temp.login('00000000-0000-0000-0000-000000000012');
update public.missions set status = 'concluida' where id = '10000000-0000-0000-0000-000000000002';
do $$ begin
  if (select completed_at from public.missions where id = '10000000-0000-0000-0000-000000000002') is null then
    raise exception 'FALHA: concluir deveria preencher completed_at';
  end if;
  if (select open_effort from public.member_workload where profile_id = '00000000-0000-0000-0000-000000000011') <> 5 then
    raise exception 'FALHA: missão concluída não deveria contar na carga';
  end if;
  if not exists (select 1 from public.activity_log where entity_id = '10000000-0000-0000-0000-000000000002'
                 and action = 'update' and actor_id = '00000000-0000-0000-0000-000000000012'
                 and changes ? 'status') then
    raise exception 'FALHA: mudança de status deveria estar no histórico com o autor';
  end if;
end $$;
update public.missions set status = 'em_andamento' where id = '10000000-0000-0000-0000-000000000002';
do $$ begin
  if (select completed_at from public.missions where id = '10000000-0000-0000-0000-000000000002') is not null then
    raise exception 'FALHA: reabrir deveria limpar completed_at';
  end if;
end $$;

-- 5. Missões não podem ser apagadas; created_by não pode ser alterado.
do $$ begin
  begin
    delete from public.missions where id = '10000000-0000-0000-0000-000000000001';
    raise exception 'FALHA: missão foi apagada';
  exception when insufficient_privilege then null; end;
  begin
    update public.missions set created_by = '00000000-0000-0000-0000-000000000012'
     where id = '10000000-0000-0000-0000-000000000001';
    raise exception 'FALHA: created_by foi alterado';
  exception when insufficient_privilege then null; end;
end $$;

-- 6. Colaboradores entram e saem com registro no histórico da missão.
insert into public.mission_collaborators (mission_id, profile_id)
values ('10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000012');
delete from public.mission_collaborators
 where mission_id = '10000000-0000-0000-0000-000000000001' and profile_id = '00000000-0000-0000-0000-000000000012';
do $$ begin
  if (select count(*) from public.activity_log where entity_id = '10000000-0000-0000-0000-000000000001'
      and action in ('collaborator_added', 'collaborator_removed')) <> 2 then
    raise exception 'FALHA: entrada e saída de colaborador deveriam estar no histórico';
  end if;
end $$;

-- 7. Comentários: autor é quem está logado; não podem ser alterados nem apagados.
insert into public.mission_comments (mission_id, body, author_id)
values ('10000000-0000-0000-0000-000000000001', 'Comecei a pesquisa.', '00000000-0000-0000-0000-000000000011');
do $$ begin
  if (select author_id from public.mission_comments limit 1) <> '00000000-0000-0000-0000-000000000012' then
    raise exception 'FALHA: autor do comentário deveria ser quem está logado';
  end if;
  begin
    update public.mission_comments set body = 'editado';
    raise exception 'FALHA: comentário foi editado';
  exception when insufficient_privilege then null; end;
  begin
    delete from public.mission_comments;
    raise exception 'FALHA: comentário foi apagado';
  exception when insufficient_privilege then null; end;
end $$;

-- 8. Integrante desativado não vê nem cria missões.
select pg_temp.login('00000000-0000-0000-0000-000000000013');
do $$ begin
  if (select count(*) from public.missions) <> 0 then
    raise exception 'FALHA: integrante desativado viu missões';
  end if;
  begin
    insert into public.missions (title) values ('Não deveria entrar');
    raise exception 'FALHA: integrante desativado criou missão';
  exception when insufficient_privilege then null; end;
end $$;

-- 9. Visitante sem login não acessa nada.
reset role;
set role anon;
do $$ begin
  begin
    perform 1 from public.missions;
    raise exception 'FALHA: anon leu missões';
  exception when insufficient_privilege then null; end;
end $$;

reset role;
\o
\echo 'OK: todos os testes de missões passaram'
