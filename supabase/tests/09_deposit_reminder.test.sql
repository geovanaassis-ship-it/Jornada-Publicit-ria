-- Testes do lembrete mensal do depósito.
\set ON_ERROR_STOP on
\o /dev/null
reset role;

do $$
declare n1 int; n2 int;
begin
  -- Garante um depósito do Bruno em dezembro (independe da ordem dos testes).
  if not exists (select 1 from public.finance_deposits
                  where profile_id = '00000000-0000-0000-0000-000000000002' and month = '2026-12-01' and archived_at is null) then
    insert into public.finance_deposits (profile_id, month, amount, paid_on)
      values ('00000000-0000-0000-0000-000000000002', '2026-12-01', 30, '2026-12-01');
  end if;

  -- Fora dos dias 1 e 10, ou fora dos meses da arrecadação: nada.
  if public.create_deposit_reminders('2026-12-05') <> 0 then raise exception 'FALHA: avisou no dia 5'; end if;
  if public.create_deposit_reminders('2027-08-01') <> 0 then raise exception 'FALHA: avisou fora dos meses'; end if;

  n1 := public.create_deposit_reminders('2026-12-01');
  n2 := public.create_deposit_reminders('2026-12-01');
  if n1 = 0 then raise exception 'FALHA: deveria avisar quem não depositou'; end if;
  if n2 <> 0 then raise exception 'FALHA: aviso repetido (%)', n2; end if;

  if not exists (select 1 from public.notifications where kind = 'deposito_mes'
                  and recipient_id = '00000000-0000-0000-0000-000000000001' and href = '/financeiro') then
    raise exception 'FALHA: Ana (sem depósito) deveria ser avisada';
  end if;
  if exists (select 1 from public.notifications where kind = 'deposito_mes'
              and recipient_id = '00000000-0000-0000-0000-000000000002') then
    raise exception 'FALHA: Bruno já depositou e foi avisado';
  end if;
  if exists (select 1 from public.notifications n join public.profiles p on p.id = n.recipient_id
              where n.kind = 'deposito_mes' and not p.is_active) then
    raise exception 'FALHA: integrante inativo avisado';
  end if;
  if (select count(*) from public.notifications where kind = 'deposito_mes')
     <> (select count(*) from public.profiles where is_active) - 1 then
    raise exception 'FALHA: número de avisos do dia 1';
  end if;

  -- Dia 10: novo aviso, só para quem ainda não registrou.
  if public.create_deposit_reminders('2026-12-10') <> n1 then raise exception 'FALHA: segundo aviso do dia 10'; end if;
  if not exists (select 1 from public.notifications where kind = 'deposito_mes' and title like 'Lembrete: depósito de dezembro') then
    raise exception 'FALHA: texto do dia 10';
  end if;

  -- Aviso extra de 30/12/2026; outros dias 30 não avisam.
  if public.create_deposit_reminders('2026-12-30') <> n1 then raise exception 'FALHA: aviso de 30/12'; end if;
  if not exists (select 1 from public.notifications where kind = 'deposito_mes' and title = 'Último lembrete: depósito de dezembro') then
    raise exception 'FALHA: texto de 30/12';
  end if;
  if public.create_deposit_reminders('2027-01-30') <> 0 then raise exception 'FALHA: avisou em 30/01'; end if;
end $$;

-- Integrante não chama a função.
set role authenticated;
select set_config('request.jwt.claims', json_build_object('sub', '00000000-0000-0000-0000-000000000011', 'role', 'authenticated')::text, false);
do $$ begin
  begin
    perform public.create_deposit_reminders('2026-12-01');
    raise exception 'FALHA: integrante chamou o lembrete de depósito';
  exception when insufficient_privilege then null; end;
end $$;
reset role;

\o
\echo 'OK: todos os testes do lembrete de depósito passaram'
