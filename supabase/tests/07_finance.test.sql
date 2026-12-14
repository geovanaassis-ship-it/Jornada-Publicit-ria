-- Testes do financeiro.
\set ON_ERROR_STOP on
\o /dev/null
reset role;

create or replace function pg_temp.login(uid text) returns void language sql as $$
  select set_config('request.jwt.claims', json_build_object('sub', uid, 'role', 'authenticated')::text, false);
$$;

set role authenticated;

-- 1. Integrante comum (Bruno) registra depósito e gasto; o autor é ele, mesmo se tentar forjar.
select pg_temp.login('00000000-0000-0000-0000-000000000002');
insert into public.finance_deposits (profile_id, month, amount, paid_on)
  values ('00000000-0000-0000-0000-000000000002', '2026-12-01', 30, '2026-12-01');
insert into public.finance_expenses (spent_on, description, category, amount)
  values ('2026-12-05', 'Impressão do book', 'impressao', 12.5);
do $$ begin
  if (select created_by from public.finance_deposits limit 1) <> '00000000-0000-0000-0000-000000000002' then
    raise exception 'FALHA: autor do depósito';
  end if;
  if not exists (select 1 from public.activity_log where entity_type = 'finance_expenses' and action = 'insert') then
    raise exception 'FALHA: gasto deveria ir para o histórico';
  end if;
end $$;

-- 2. Ninguém apaga; arquivar pode.
do $$ begin
  begin
    delete from public.finance_deposits;
    raise exception 'FALHA: apagou depósito';
  exception when insufficient_privilege then null; end;
end $$;
update public.finance_expenses set archived_at = now();
do $$ begin
  if exists (select 1 from public.finance_expenses where archived_at is null) then raise exception 'FALHA: não arquivou'; end if;
end $$;

-- 3. Valor não pode ser alterado depois (só arquivar e lançar de novo).
do $$ begin
  begin
    update public.finance_deposits set amount = 999;
    raise exception 'FALHA: alterou valor';
  exception when insufficient_privilege then null; end;
end $$;

-- 4. Meta: integrante comum não muda; gestora muda.
update public.finance_settings set goal = 5;
do $$ begin
  if (select goal from public.finance_settings) <> 2000 then raise exception 'FALHA: integrante mudou a meta'; end if;
end $$;
select pg_temp.login('00000000-0000-0000-0000-000000000001');
update public.finance_settings set goal = 2500;
do $$ begin
  if (select goal from public.finance_settings) <> 2500 then raise exception 'FALHA: gestora não mudou a meta'; end if;
end $$;

-- 5. Conta inativa (Otto) não vê nada.
select pg_temp.login('00000000-0000-0000-0000-000000000013');
do $$ begin
  if exists (select 1 from public.finance_deposits) then raise exception 'FALHA: inativo viu depósitos'; end if;
end $$;

reset role;
\o
select 'OK: todos os testes do financeiro passaram';
