-- =============================================================================
-- Lembrete mensal do depósito do Financeiro.
-- Nos dias 1 e 10 de cada mês da arrecadação (finance_settings), quem ainda não
-- tem depósito registrado naquele mês recebe um aviso no site e por e-mail.
-- Quem já registrou não recebe nada. Roda junto com os lembretes diários.
-- =============================================================================

alter type public.notification_kind add value if not exists 'deposito_mes';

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
  if v_day not in (1, 10) then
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
           else 'Lembrete: depósito de ' || v_label end,
      case when v_day = 1
           then 'O caixa do TCC conta com a sua parte deste mês. Depois de depositar, registre no Financeiro para a equipe acompanhar.'
           else 'Ainda não aparece um depósito seu em ' || v_label || '. Se já depositou, é só registrar no Financeiro.' end,
      '/financeiro', 'deposito_mes:' || v_month || ':' || v_day || ':' || v_member, false);
  end loop;

  return (select count(*) from public.notifications) - v_before;
end;
$$;

revoke execute on function public.create_deposit_reminders(date) from public, anon, authenticated;
grant execute on function public.create_deposit_reminders(date) to service_role;
