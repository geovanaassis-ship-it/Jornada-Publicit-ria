-- Testes da recompensa por ideia aprovada.
\set ON_ERROR_STOP on
\o /dev/null
reset role;

create or replace function pg_temp.login(uid text) returns void language sql as $$
  select set_config('request.jwt.claims', json_build_object('sub', uid, 'role', 'authenticated')::text, false);
$$;

set role authenticated;

-- Bruno joga uma ideia e tenta aprovar a própria: não ganha.
select pg_temp.login('00000000-0000-0000-0000-000000000002');
insert into public.ideas (title, tag) values ('Ideia premiada do Bruno', 'teste');
update public.ideas set status = 'aprovada' where title = 'Ideia premiada do Bruno';
reset role;
do $$ begin
  if exists (select 1 from public.rewards r join public.ideas i on i.id = r.source_id
              where i.title = 'Ideia premiada do Bruno') then
    raise exception 'FALHA: ganhou aprovando a própria ideia';
  end if;
end $$;

-- Ana reabre e aprova: Bruno ganha 3 moedas e 10 XP, uma vez só.
set role authenticated;
select pg_temp.login('00000000-0000-0000-0000-000000000001');
update public.ideas set status = 'aberta' where title = 'Ideia premiada do Bruno';
update public.ideas set status = 'aprovada' where title = 'Ideia premiada do Bruno';
update public.ideas set status = 'descartada' where title = 'Ideia premiada do Bruno';
update public.ideas set status = 'aprovada' where title = 'Ideia premiada do Bruno';
reset role;
do $$ begin
  if (select count(*) from public.rewards r join public.ideas i on i.id = r.source_id
       where i.title = 'Ideia premiada do Bruno' and r.reason = 'ideia_aprovada'
         and r.profile_id = '00000000-0000-0000-0000-000000000002' and r.coins = 3 and r.xp = 10) <> 1 then
    raise exception 'FALHA: Bruno deveria ganhar 3 moedas uma única vez';
  end if;
  if exists (select 1 from public.rewards r join public.ideas i on i.id = r.source_id
              where i.title = 'Ideia premiada do Bruno' and r.profile_id <> '00000000-0000-0000-0000-000000000002') then
    raise exception 'FALHA: outra pessoa ganhou pela ideia do Bruno';
  end if;
end $$;

-- Ninguém cria ganhos na mão.
set role authenticated;
select pg_temp.login('00000000-0000-0000-0000-000000000002');
do $$ begin
  begin
    insert into public.rewards (profile_id, reason, xp, coins, source_id)
      values ('00000000-0000-0000-0000-000000000002', 'ideia_aprovada', 10, 300, gen_random_uuid());
    raise exception 'FALHA: criou moedas na mão';
  exception when insufficient_privilege then null; end;
end $$;
reset role;

\o
\echo 'OK: todos os testes da recompensa por ideia passaram'
