-- =============================================================================
-- Fase 2 — Missões (tarefas), colaboradores, comentários e carga de trabalho
-- =============================================================================
-- Regras:
--  * Todo integrante ativo vê, cria e edita missões (mesmas permissões).
--  * Missões não são apagadas: são arquivadas. O histórico fica preservado.
--  * Comentários não podem ser alterados nem apagados.
--  * Nada é reatribuído automaticamente: o responsável só muda quando alguém
--    da equipe muda, e isso fica no histórico com o autor.
--  * Esforço em pontos (1, 2, 3, 5, 8). A carga de cada integrante é a soma do
--    esforço das missões abertas em que é responsável, comparada com a
--    capacidade semanal do perfil.
-- =============================================================================

create type public.mission_status as enum ('a_fazer', 'em_andamento', 'em_revisao', 'concluida');

create table public.missions (
  id            uuid primary key default gen_random_uuid(),
  title         text not null check (char_length(btrim(title)) between 3 and 140),
  description   text not null default '' check (char_length(description) <= 5000),
  status        public.mission_status not null default 'a_fazer',
  effort        smallint not null default 2 check (effort in (1, 2, 3, 5, 8)),
  owner_id      uuid references public.profiles (id) on delete set null,
  due_date      date,
  position      double precision not null default extract(epoch from now()),
  created_by    uuid references public.profiles (id) on delete set null default auth.uid(),
  completed_at  timestamptz,
  archived_at   timestamptz,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

comment on table public.missions is 'Missões (tarefas) da equipe. Arquivadas em vez de apagadas.';

create index missions_board_idx on public.missions (status, position) where archived_at is null;
create index missions_owner_idx on public.missions (owner_id) where archived_at is null;
create index missions_due_idx on public.missions (due_date) where archived_at is null;

create trigger missions_set_updated_at
  before update on public.missions
  for each row execute function public.set_updated_at();

-- Data de conclusão acompanha o status; autor da criação não pode ser forjado.
create or replace function public.missions_bookkeeping()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    new.created_by := (select auth.uid());
  else
    new.created_by := old.created_by;
  end if;

  if new.status = 'concluida' and (tg_op = 'INSERT' or old.status <> 'concluida') then
    new.completed_at := now();
  elsif new.status <> 'concluida' then
    new.completed_at := null;
  end if;
  return new;
end;
$$;

create trigger missions_bookkeeping
  before insert or update on public.missions
  for each row execute function public.missions_bookkeeping();

create trigger missions_log_activity
  after insert or update on public.missions
  for each row execute function public.log_activity();

-- Colaboradores ---------------------------------------------------------------
create table public.mission_collaborators (
  mission_id  uuid not null references public.missions (id) on delete cascade,
  profile_id  uuid not null references public.profiles (id) on delete cascade,
  added_at    timestamptz not null default now(),
  primary key (mission_id, profile_id)
);

create index mission_collaborators_profile_idx on public.mission_collaborators (profile_id);

-- O histórico de colaboradores fica no registro da missão.
create or replace function public.log_collaborator()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_row   public.mission_collaborators := coalesce(new, old);
  v_actor uuid := (select auth.uid());
begin
  if v_actor is not null and not exists (select 1 from public.profiles where id = v_actor) then
    v_actor := null;
  end if;
  insert into public.activity_log (entity_type, entity_id, action, actor_id, changes)
  values ('missions', v_row.mission_id::text,
          case when tg_op = 'INSERT' then 'collaborator_added' else 'collaborator_removed' end,
          v_actor, jsonb_build_object('profile_id', v_row.profile_id));
  return v_row;
end;
$$;

create trigger mission_collaborators_log
  after insert or delete on public.mission_collaborators
  for each row execute function public.log_collaborator();

-- Comentários -----------------------------------------------------------------
create table public.mission_comments (
  id          uuid primary key default gen_random_uuid(),
  mission_id  uuid not null references public.missions (id) on delete cascade,
  author_id   uuid references public.profiles (id) on delete set null default auth.uid(),
  body        text not null check (char_length(btrim(body)) between 1 and 2000),
  created_at  timestamptz not null default now()
);

create index mission_comments_mission_idx on public.mission_comments (mission_id, created_at);

create or replace function public.mission_comments_author()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.author_id := (select auth.uid());
  new.created_at := now();
  return new;
end;
$$;

create trigger mission_comments_author
  before insert on public.mission_comments
  for each row execute function public.mission_comments_author();

-- Carga de trabalho -----------------------------------------------------------
-- Visão calculada na hora (sem cópias que possam ficar desatualizadas).
create view public.member_workload
with (security_invoker = true)
as
select
  p.id as profile_id,
  p.weekly_capacity,
  coalesce(sum(m.effort) filter (where m.id is not null), 0)::int as open_effort,
  count(m.id)::int as open_missions,
  count(m.id) filter (where m.due_date < (now() at time zone 'America/Sao_Paulo')::date)::int as overdue_missions
from public.profiles p
left join public.missions m
  on m.owner_id = p.id
 and m.archived_at is null
 and m.status <> 'concluida'
where p.is_active
group by p.id, p.weekly_capacity;

comment on view public.member_workload is 'Soma do esforço das missões abertas de cada integrante ativo.';

-- -----------------------------------------------------------------------------
-- Permissões e RLS
-- -----------------------------------------------------------------------------
alter table public.missions enable row level security;
alter table public.mission_collaborators enable row level security;
alter table public.mission_comments enable row level security;

revoke all on public.missions, public.mission_collaborators, public.mission_comments, public.member_workload
  from anon, authenticated;

grant select, insert on public.missions to authenticated;
grant update (title, description, status, effort, owner_id, due_date, position, archived_at)
  on public.missions to authenticated;
grant select, insert, delete on public.mission_collaborators to authenticated;
grant select, insert on public.mission_comments to authenticated;
grant select on public.member_workload to authenticated;

create policy missions_select_members on public.missions
  for select to authenticated using ((select public.is_active_member()));
create policy missions_insert_members on public.missions
  for insert to authenticated with check ((select public.is_active_member()));
create policy missions_update_members on public.missions
  for update to authenticated
  using ((select public.is_active_member()))
  with check ((select public.is_active_member()));

create policy collaborators_select_members on public.mission_collaborators
  for select to authenticated using ((select public.is_active_member()));
create policy collaborators_insert_members on public.mission_collaborators
  for insert to authenticated with check ((select public.is_active_member()));
create policy collaborators_delete_members on public.mission_collaborators
  for delete to authenticated using ((select public.is_active_member()));

create policy comments_select_members on public.mission_comments
  for select to authenticated using ((select public.is_active_member()));
create policy comments_insert_members on public.mission_comments
  for insert to authenticated with check ((select public.is_active_member()));

revoke execute on function
  public.missions_bookkeeping(),
  public.log_collaborator(),
  public.mission_comments_author()
from public, anon, authenticated;
