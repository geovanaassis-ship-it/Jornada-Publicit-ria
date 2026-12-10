-- =============================================================================
-- Fase 1 — Fundação
-- Perfis dos integrantes, gestores de contas, histórico imutável e RLS.
--
-- Decisões (ver docs/DECISOES.md):
--  * Só existem integrantes (sem professores ou convidados). Todos os
--    integrantes ativos têm as mesmas permissões sobre o conteúdo do projeto.
--  * No máximo 2 integrantes são "gestores de contas": só eles criam contas,
--    redefinem senhas, desativam integrantes e escolhem o outro gestor.
--  * O login é por nickname. O e-mail institucional fica no perfil para as
--    notificações e é usado internamente como e-mail da conta no Supabase Auth.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- Utilitários
-- -----------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- -----------------------------------------------------------------------------
-- Perfis
-- -----------------------------------------------------------------------------
create table public.profiles (
  id                   uuid primary key references auth.users (id) on delete cascade,
  nickname             text not null unique
                         check (nickname ~ '^[a-z0-9_.]{3,24}$'),
  full_name            text not null
                         check (char_length(btrim(full_name)) between 2 and 80),
  email                text not null unique
                         check (email = lower(email) and email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  can_manage_accounts  boolean not null default false,
  is_active            boolean not null default true,
  must_change_password boolean not null default true,
  -- Capacidade semanal em pontos de esforço (escala 1/2/3/5/8 por tarefa).
  weekly_capacity      smallint not null default 13
                         check (weekly_capacity between 1 and 60),
  -- Aparência base do avatar (pele, cabelo, cores). Itens da loja virão na Fase 6.
  avatar               jsonb not null default '{}'::jsonb
                         check (jsonb_typeof(avatar) = 'object'),
  created_at           timestamptz not null default now(),
  updated_at           timestamptz not null default now()
);

comment on table public.profiles is 'Integrantes da equipe. Um perfil por conta do Supabase Auth.';
comment on column public.profiles.can_manage_accounts is 'Gestor de contas (no máximo 2 ativos).';

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- Regras dos gestores: no máximo 2 ativos e nunca nenhum.
create or replace function public.enforce_account_managers()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  other_managers int;
begin
  select count(*) into other_managers
    from public.profiles
   where can_manage_accounts and is_active and id <> new.id;

  if new.can_manage_accounts and new.is_active and other_managers >= 2 then
    raise exception 'Já existem 2 gestores de contas ativos.'
      using errcode = 'P0001';
  end if;

  if tg_op = 'UPDATE'
     and old.can_manage_accounts and old.is_active
     and not (new.can_manage_accounts and new.is_active)
     and other_managers = 0 then
    raise exception 'A equipe precisa de pelo menos 1 gestor de contas ativo.'
      using errcode = 'P0001';
  end if;

  return new;
end;
$$;

create trigger profiles_enforce_account_managers
  before insert or update of can_manage_accounts, is_active on public.profiles
  for each row execute function public.enforce_account_managers();

-- -----------------------------------------------------------------------------
-- Funções de permissão (usadas nas políticas RLS e nas Server Actions)
-- -----------------------------------------------------------------------------
create or replace function public.is_active_member()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
     where id = (select auth.uid()) and is_active
  );
$$;

create or replace function public.is_account_manager()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
     where id = (select auth.uid()) and is_active and can_manage_accounts
  );
$$;

-- -----------------------------------------------------------------------------
-- Histórico (activity_log) — gravado só por triggers/funções, nunca apagável
-- -----------------------------------------------------------------------------
create table public.activity_log (
  id          bigint generated always as identity primary key,
  entity_type text not null,
  entity_id   text not null,
  action      text not null,
  actor_id    uuid references public.profiles (id) on delete set null,
  changes     jsonb not null default '{}'::jsonb,
  created_at  timestamptz not null default now()
);

create index activity_log_entity_idx on public.activity_log (entity_type, entity_id, created_at desc);
create index activity_log_created_idx on public.activity_log (created_at desc);
create index activity_log_actor_idx on public.activity_log (actor_id);

comment on table public.activity_log is 'Histórico imutável de alterações. Sem UPDATE/DELETE para usuários.';

-- Trigger genérico: registra inserções, alterações (só os campos que mudaram)
-- e exclusões de qualquer tabela em que for instalado.
create or replace function public.log_activity()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_changes jsonb;
  v_id      text;
  v_actor   uuid := (select auth.uid());
begin
  -- Só registra autor se ele tiver perfil (ações do sistema ficam sem autor).
  if v_actor is not null and not exists (select 1 from public.profiles where id = v_actor) then
    v_actor := null;
  end if;

  if tg_op = 'INSERT' then
    v_id := to_jsonb(new) ->> 'id';
    v_changes := jsonb_build_object('new', to_jsonb(new));
  elsif tg_op = 'UPDATE' then
    v_id := to_jsonb(new) ->> 'id';
    select jsonb_object_agg(n.key, jsonb_build_object('from', o.value, 'to', n.value))
      into v_changes
      from jsonb_each(to_jsonb(new)) n
      join jsonb_each(to_jsonb(old)) o using (key)
     where n.value is distinct from o.value
       and n.key not in ('updated_at');
    if v_changes is null then
      return new;
    end if;
  else
    v_id := to_jsonb(old) ->> 'id';
    v_changes := jsonb_build_object('old', to_jsonb(old));
  end if;

  insert into public.activity_log (entity_type, entity_id, action, actor_id, changes)
  values (tg_table_name, coalesce(v_id, ''), lower(tg_op), v_actor, v_changes);

  return coalesce(new, old);
end;
$$;

create trigger profiles_log_activity
  after insert or update or delete on public.profiles
  for each row execute function public.log_activity();

-- -----------------------------------------------------------------------------
-- Ações de gestão de contas (chamadas com a sessão do gestor, para o histórico
-- registrar quem fez). A criação/alteração de senha em si acontece no servidor
-- com a Admin API do Supabase Auth, que nunca é exposta ao navegador.
-- -----------------------------------------------------------------------------
create or replace function public.admin_create_profile(
  p_id uuid,
  p_nickname text,
  p_full_name text,
  p_email text
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_account_manager() then
    raise exception 'Apenas gestores de contas podem criar integrantes.' using errcode = '42501';
  end if;

  insert into public.profiles (id, nickname, full_name, email, must_change_password)
  values (p_id, lower(btrim(p_nickname)), btrim(p_full_name), lower(btrim(p_email)), true);
end;
$$;

create or replace function public.admin_set_active(p_id uuid, p_active boolean)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_account_manager() then
    raise exception 'Apenas gestores de contas podem ativar ou desativar integrantes.' using errcode = '42501';
  end if;
  if p_id = (select auth.uid()) and not p_active then
    raise exception 'Você não pode desativar a sua própria conta.' using errcode = 'P0001';
  end if;

  update public.profiles set is_active = p_active where id = p_id;
  if not found then
    raise exception 'Integrante não encontrado.' using errcode = 'P0002';
  end if;
end;
$$;

create or replace function public.admin_set_manager(p_id uuid, p_manager boolean)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_account_manager() then
    raise exception 'Apenas gestores de contas podem escolher gestores.' using errcode = '42501';
  end if;

  update public.profiles set can_manage_accounts = p_manager where id = p_id;
  if not found then
    raise exception 'Integrante não encontrado.' using errcode = 'P0002';
  end if;
end;
$$;

-- Registra a redefinição de senha feita por um gestor e obriga a troca no
-- próximo login.
create or replace function public.admin_mark_password_reset(p_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_account_manager() then
    raise exception 'Apenas gestores de contas podem redefinir senhas.' using errcode = '42501';
  end if;

  update public.profiles set must_change_password = true where id = p_id;
  if not found then
    raise exception 'Integrante não encontrado.' using errcode = 'P0002';
  end if;

  insert into public.activity_log (entity_type, entity_id, action, actor_id, changes)
  values ('profiles', p_id::text, 'password_reset', (select auth.uid()), '{}'::jsonb);
end;
$$;

-- O próprio integrante confirma que trocou a senha.
create or replace function public.complete_password_change()
returns void
language sql
security definer
set search_path = ''
as $$
  update public.profiles
     set must_change_password = false
   where id = (select auth.uid()) and is_active;
$$;

-- -----------------------------------------------------------------------------
-- Permissões (grants) e Row Level Security
-- -----------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.activity_log enable row level security;

revoke all on public.profiles, public.activity_log from anon, authenticated;

grant select on public.profiles to authenticated;
-- O próprio integrante só pode alterar estes campos do seu perfil.
grant update (full_name, weekly_capacity, avatar) on public.profiles to authenticated;
grant select on public.activity_log to authenticated;

create policy profiles_select_members
  on public.profiles for select to authenticated
  using ((select public.is_active_member()));

create policy profiles_update_self
  on public.profiles for update to authenticated
  using (id = (select auth.uid()) and (select public.is_active_member()))
  with check (id = (select auth.uid()));

create policy activity_log_select_members
  on public.activity_log for select to authenticated
  using ((select public.is_active_member()));

-- Funções: só usuários logados podem chamar; anon nunca.
revoke execute on function
  public.is_active_member(),
  public.is_account_manager(),
  public.admin_create_profile(uuid, text, text, text),
  public.admin_set_active(uuid, boolean),
  public.admin_set_manager(uuid, boolean),
  public.admin_mark_password_reset(uuid),
  public.complete_password_change()
from public, anon;

grant execute on function
  public.is_active_member(),
  public.is_account_manager(),
  public.admin_create_profile(uuid, text, text, text),
  public.admin_set_active(uuid, boolean),
  public.admin_set_manager(uuid, boolean),
  public.admin_mark_password_reset(uuid),
  public.complete_password_change()
to authenticated;

-- Funções de trigger não devem ser chamadas diretamente.
revoke execute on function
  public.log_activity(),
  public.enforce_account_managers(),
  public.set_updated_at()
from public, anon, authenticated;
