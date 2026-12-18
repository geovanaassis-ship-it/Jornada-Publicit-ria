-- Testes do brainstorm.
\set ON_ERROR_STOP on
\o /dev/null
reset role;
create or replace function pg_temp.login(uid text) returns void language sql as $$
  select set_config('request.jwt.claims', json_build_object('sub', uid, 'role', 'authenticated')::text, false);
$$;
set role authenticated;

-- 1. Bruno joga uma ideia e vota; o autor é ele.
select pg_temp.login('00000000-0000-0000-0000-000000000002');
insert into public.ideas (title) values ('Lata gigante na Paulista');
insert into public.idea_votes (idea_id, score) values ((select id from public.ideas limit 1), 4);
do $$ begin
  if (select created_by from public.ideas) <> '00000000-0000-0000-0000-000000000002' then raise exception 'FALHA: autor da ideia'; end if;
end $$;

-- 2. Ana vota também; não consegue mexer no voto do Bruno.
select pg_temp.login('00000000-0000-0000-0000-000000000001');
insert into public.idea_votes (idea_id, score) values ((select id from public.ideas limit 1), 2);
update public.idea_votes set score = 1 where profile_id = '00000000-0000-0000-0000-000000000002';
delete from public.idea_votes where profile_id = '00000000-0000-0000-0000-000000000002';
do $$ begin
  if (select score from public.idea_votes where profile_id = '00000000-0000-0000-0000-000000000002') <> 4 then
    raise exception 'FALHA: mexeu no voto de outra pessoa';
  end if;
  begin
    insert into public.idea_votes (idea_id, profile_id, score) values ((select id from public.ideas limit 1), '00000000-0000-0000-0000-000000000011', 5);
    raise exception 'FALHA: votou em nome de outra pessoa';
  exception when insufficient_privilege then null; end;
end $$;

-- 3. Status muda e vai pro histórico; ninguém apaga ideia.
update public.ideas set status = 'aprovada';
do $$ begin
  if not exists (select 1 from public.activity_log where entity_type = 'ideas' and action = 'update') then raise exception 'FALHA: histórico'; end if;
  begin
    delete from public.ideas;
    raise exception 'FALHA: apagou ideia';
  exception when insufficient_privilege then null; end;
end $$;

-- 4. Inativo (Otto) não vê.
select pg_temp.login('00000000-0000-0000-0000-000000000013');
do $$ begin
  if exists (select 1 from public.ideas) then raise exception 'FALHA: inativo viu ideias'; end if;
end $$;

reset role;
\o
select 'OK: todos os testes do brainstorm passaram';
