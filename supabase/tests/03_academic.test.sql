-- Testes da Fase 3 (acadêmico). Rodam depois dos testes de missões.
\set ON_ERROR_STOP on
\o /dev/null
reset role;

create or replace function pg_temp.login(uid text) returns void language sql as $$
  select set_config('request.jwt.claims', json_build_object('sub', uid, 'role', 'authenticated')::text, false);
$$;

set role authenticated;
select pg_temp.login('00000000-0000-0000-0000-000000000011'); -- Mel (ativa)

-- 1. Disciplina e entregável com peso; entregar registra a data.
insert into public.subjects (id, name, professor_name) values
  ('20000000-0000-0000-0000-000000000001', 'Projeto Experimental', 'Prof. Silva');
insert into public.deliverables (id, subject_id, title, weight, due_date, region) values
  ('30000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000001', 'Pesquisa de mercado', 30, current_date + 7, 2);
update public.deliverables set status = 'entregue', grade = 9.5 where id = '30000000-0000-0000-0000-000000000001';
do $$ begin
  if (select delivered_at from public.deliverables where id = '30000000-0000-0000-0000-000000000001') is null then
    raise exception 'FALHA: entregar deveria preencher delivered_at';
  end if;
  if not exists (select 1 from public.activity_log where entity_type = 'deliverables' and action = 'update') then
    raise exception 'FALHA: entrega deveria ir para o histórico';
  end if;
end $$;

-- 2. Peso e nota fora da faixa são recusados; região só de 1 a 7.
do $$ begin
  begin
    insert into public.deliverables (title, weight) values ('Peso inválido', 120);
    raise exception 'FALHA: peso 120 aceito';
  exception when check_violation then null; end;
  begin
    update public.deliverables set grade = 11 where id = '30000000-0000-0000-0000-000000000001';
    raise exception 'FALHA: nota 11 aceita';
  exception when check_violation then null; end;
  begin
    insert into public.deliverables (title, region) values ('Região inválida', 8);
    raise exception 'FALHA: região 8 aceita';
  exception when check_violation then null; end;
end $$;

-- 3. Disciplinas e entregáveis não podem ser apagados.
do $$ begin
  begin
    delete from public.subjects;
    raise exception 'FALHA: disciplina apagada';
  exception when insufficient_privilege then null; end;
  begin
    delete from public.deliverables;
    raise exception 'FALHA: entregável apagado';
  exception when insufficient_privilege then null; end;
end $$;

-- 4. Missão ligada a um entregável.
update public.missions set deliverable_id = '30000000-0000-0000-0000-000000000001'
 where id = '10000000-0000-0000-0000-000000000001';

-- 5. Orientação: autor forçado; item vira missão e o vínculo fica guardado.
insert into public.guidance_sessions (id, professor_name, meeting_at, created_by) values
  ('40000000-0000-0000-0000-000000000001', 'Prof. Silva', now() + interval '2 days', '00000000-0000-0000-0000-000000000012');
insert into public.guidance_items (id, session_id, body) values
  ('50000000-0000-0000-0000-000000000001', '40000000-0000-0000-0000-000000000001', 'Refazer a justificativa');
update public.guidance_items set mission_id = '10000000-0000-0000-0000-000000000002'
 where id = '50000000-0000-0000-0000-000000000001';
do $$ begin
  if (select created_by from public.guidance_sessions where id = '40000000-0000-0000-0000-000000000001')
     <> '00000000-0000-0000-0000-000000000011' then
    raise exception 'FALHA: created_by da orientação deveria ser quem criou';
  end if;
end $$;

-- 6. Biblioteca: só http(s); remover fica no histórico.
do $$ begin
  begin
    insert into public.library_links (title, url) values ('Link ruim', 'javascript:alert(1)');
    raise exception 'FALHA: link javascript aceito';
  exception when check_violation then null; end;
end $$;
insert into public.library_links (id, title, url, category) values
  ('60000000-0000-0000-0000-000000000001', 'Pasta do Drive', 'https://drive.google.com/x', 'documento');
delete from public.library_links where id = '60000000-0000-0000-0000-000000000001';
do $$ begin
  if not exists (select 1 from public.activity_log where entity_type = 'library_links' and action = 'delete'
                 and entity_id = '60000000-0000-0000-0000-000000000001') then
    raise exception 'FALHA: remoção de link deveria ficar no histórico';
  end if;
end $$;

-- 7. Integrante desativado e visitante não veem nada.
select pg_temp.login('00000000-0000-0000-0000-000000000013');
do $$ begin
  if (select count(*) from public.subjects) + (select count(*) from public.deliverables)
     + (select count(*) from public.guidance_sessions) <> 0 then
    raise exception 'FALHA: integrante desativado viu dados acadêmicos';
  end if;
end $$;
reset role;
set role anon;
do $$ begin
  begin
    perform 1 from public.deliverables;
    raise exception 'FALHA: anon leu entregáveis';
  exception when insufficient_privilege then null; end;
end $$;

reset role;
\o
\echo 'OK: todos os testes da fase acadêmica passaram'
