-- =============================================================================
-- Lembrete extra do depósito em 30/12/2026, além dos dias 1 e 10 de cada mês.
-- Mesma regra: só para quem ainda não registrou o depósito de dezembro.
-- =============================================================================

create or replace function public.create_deposit_reminders(p_today date default (now() at time zone 'America/Sao_Paulo')::date)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  v_before integer;
  v_month  date := date_trunc('month', p_today)::date;
  v_day    integer := extract(day from p_today);
  v_label  text;
  s        record;
  v_member uuid;
begin
  -- Dias 1 e 10 de todo mês; 30/12/2026 é um aviso extra pedido pela equipe.
  if v_day not in (1, 10) and p_today <> date '2026-12-30' then
    return 0;
  end if;
  select first_month, last_month into s from public.finance_settings limit 1;
  if s is null or v_month < s.first_month or v_month > s.last_month then
    return 0;
  end if;

  select count(*) into v_before from public.notifications;
  v_label := (array['janeiro','fevereiro','março','abril','maio','junho','julho','agosto',
                    'setembro','outubro','novembro','dezembro'])[extract(month from v_month)::int];

  for v_member in
    select p.id from public.profiles p
     where p.is_active
       and not exists (select 1 from public.finance_deposits d
                        where d.profile_id = p.id and d.month = v_month and d.archived_at is null)
  loop
    perform public.notify(v_member, 'deposito_mes',
      case when v_day = 1 then 'Começou ' || v_label || ': hora do depósito do mês'
           when v_day = 10 then 'Lembrete: depósito de ' || v_label
           else 'Último lembrete: depósito de ' || v_label end,
      case when v_day = 1
           then 'O caixa do TCC conta com a sua parte deste mês. Depois de depositar, registre no Financeiro para a equipe acompanhar.'
           when v_day = 10
           then 'Ainda não aparece um depósito seu em ' || v_label || '. Se já depositou, é só registrar no Financeiro.'
           else v_label || ' está acabando e ainda não aparece um depósito seu. Se já depositou, é só registrar no Financeiro.' end,
      '/financeiro', 'deposito_mes:' || v_month || ':' || v_day || ':' || v_member, false);
  end loop;

  return (select count(*) from public.notifications) - v_before;
end;
$$;

revoke execute on function public.create_deposit_reminders(date) from public, anon, authenticated;
grant execute on function public.create_deposit_reminders(date) to service_role;
