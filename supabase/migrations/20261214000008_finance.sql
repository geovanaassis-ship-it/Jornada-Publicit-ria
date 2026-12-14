-- =============================================================================
-- Financeiro do grupo: arrecadação (depósitos de cada integrante) e gastos.
-- Todos da equipe veem e registram. Nada é apagado: um lançamento errado é
-- arquivado e tudo fica no histórico com o autor. A meta só os gestores mudam.
-- =============================================================================

create table public.finance_settings (
  id           boolean primary key default true check (id),
  goal         numeric(10, 2) not null default 2000 check (goal >= 0),
  first_month  date not null default '2026-12-01' check (extract(day from first_month) = 1),
  last_month   date not null default '2027-06-01' check (extract(day from last_month) = 1),
  check (last_month >= first_month)
);
insert into public.finance_settings default values on conflict do nothing;

create table public.finance_deposits (
  id          uuid primary key default gen_random_uuid(),
  profile_id  uuid not null references public.profiles (id) on delete restrict,
  month       date not null check (extract(day from month) = 1),
  amount      numeric(10, 2) not null check (amount > 0 and amount <= 100000),
  paid_on     date not null,
  note        text not null default '' check (char_length(note) <= 500),
  created_by  uuid references public.profiles (id) on delete set null default auth.uid(),
  archived_at timestamptz,
  created_at  timestamptz not null default now()
);
create index finance_deposits_month_idx on public.finance_deposits (month) where archived_at is null;

create table public.finance_expenses (
  id          uuid primary key default gen_random_uuid(),
  spent_on    date not null,
  description text not null check (char_length(btrim(description)) between 3 and 200),
  category    text not null check (category in ('impressao', 'materiais', 'brindes', 'blind_test', 'transporte', 'alimentacao', 'design', 'outros')),
  amount      numeric(10, 2) not null check (amount > 0 and amount <= 100000),
  paid_by     uuid references public.profiles (id) on delete restrict, -- vazio = caixa do grupo
  note        text not null default '' check (char_length(note) <= 500),
  created_by  uuid references public.profiles (id) on delete set null default auth.uid(),
  archived_at timestamptz,
  created_at  timestamptz not null default now()
);
create index finance_expenses_date_idx on public.finance_expenses (spent_on) where archived_at is null;

-- Autor do lançamento não pode ser forjado.
create or replace function public.finance_set_author()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.created_by := (select auth.uid());
  return new;
end;
$$;
create trigger finance_deposits_author before insert on public.finance_deposits
  for each row execute function public.finance_set_author();
create trigger finance_expenses_author before insert on public.finance_expenses
  for each row execute function public.finance_set_author();

create trigger finance_deposits_log after insert or update on public.finance_deposits
  for each row execute function public.log_activity();
create trigger finance_expenses_log after insert or update on public.finance_expenses
  for each row execute function public.log_activity();
create trigger finance_settings_log after update on public.finance_settings
  for each row execute function public.log_activity();

alter table public.finance_settings enable row level security;
alter table public.finance_deposits enable row level security;
alter table public.finance_expenses enable row level security;

revoke all on public.finance_settings, public.finance_deposits, public.finance_expenses from anon, authenticated;
grant select on public.finance_settings, public.finance_deposits, public.finance_expenses to authenticated;
grant insert (profile_id, month, amount, paid_on, note) on public.finance_deposits to authenticated;
grant insert (spent_on, description, category, amount, paid_by, note) on public.finance_expenses to authenticated;
grant update (archived_at) on public.finance_deposits, public.finance_expenses to authenticated;
grant update (goal, first_month, last_month) on public.finance_settings to authenticated;

create policy finance_settings_select on public.finance_settings for select to authenticated using ((select public.is_active_member()));
create policy finance_settings_update on public.finance_settings for update to authenticated
  using ((select public.is_account_manager())) with check ((select public.is_account_manager()));

do $$
declare t text;
begin
  foreach t in array array['finance_deposits', 'finance_expenses'] loop
    execute format('create policy %I on public.%I for select to authenticated using ((select public.is_active_member()))', t || '_select', t);
    execute format('create policy %I on public.%I for insert to authenticated with check ((select public.is_active_member()))', t || '_insert', t);
    execute format('create policy %I on public.%I for update to authenticated using ((select public.is_active_member())) with check ((select public.is_active_member()))', t || '_update', t);
  end loop;
end $$;
