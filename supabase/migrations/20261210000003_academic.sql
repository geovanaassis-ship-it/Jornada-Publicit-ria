-- =============================================================================
-- Fase 3 — Disciplinas, entregáveis, orientações e biblioteca
-- =============================================================================
-- Regras:
--  * Professores aparecem só como nome (não têm conta).
--  * Entregáveis têm peso (% da nota da disciplina) e podem ser ligados a uma
--    região da jornada: é a entrega real que faz o mapa avançar (Fase 6).
--  * Missões podem pertencer a um entregável.
--  * Itens de uma orientação podem virar missões; o vínculo fica guardado.
--  * Disciplinas, entregáveis e orientações são arquivados, não apagados.
--    Links da biblioteca e itens de orientação podem ser removidos, mas a
--    remoção fica no histórico.
-- =============================================================================

-- Disciplinas -----------------------------------------------------------------
create table public.subjects (
  id              uuid primary key default gen_random_uuid(),
  name            text not null check (char_length(btrim(name)) between 2 and 100),
  professor_name  text not null default '' check (char_length(professor_name) <= 100),
  color           smallint not null default 0 check (color between 0 and 5),
  archived_at     timestamptz,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create trigger subjects_set_updated_at before update on public.subjects
  for each row execute function public.set_updated_at();
create trigger subjects_log_activity after insert or update on public.subjects
  for each row execute function public.log_activity();

-- Entregáveis -----------------------------------------------------------------
create type public.deliverable_status as enum ('pendente', 'entregue');

create table public.deliverables (
  id            uuid primary key default gen_random_uuid(),
  subject_id    uuid references public.subjects (id) on delete set null,
  title         text not null check (char_length(btrim(title)) between 3 and 140),
  description   text not null default '' check (char_length(description) <= 5000),
  weight        numeric(5, 2) not null default 0 check (weight >= 0 and weight <= 100),
  due_date      date,
  status        public.deliverable_status not null default 'pendente',
  delivered_at  timestamptz,
  grade         numeric(4, 2) check (grade is null or (grade >= 0 and grade <= 10)),
  region        smallint check (region is null or region between 1 and 7),
  archived_at   timestamptz,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create index deliverables_subject_idx on public.deliverables (subject_id) where archived_at is null;
create index deliverables_due_idx on public.deliverables (due_date) where archived_at is null;

create or replace function public.deliverables_bookkeeping()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.status = 'entregue' and (tg_op = 'INSERT' or old.status <> 'entregue') then
    new.delivered_at := now();
  elsif new.status <> 'entregue' then
    new.delivered_at := null;
  end if;
  return new;
end;
$$;

create trigger deliverables_bookkeeping before insert or update on public.deliverables
  for each row execute function public.deliverables_bookkeeping();
create trigger deliverables_set_updated_at before update on public.deliverables
  for each row execute function public.set_updated_at();
create trigger deliverables_log_activity after insert or update on public.deliverables
  for each row execute function public.log_activity();

-- Missões podem pertencer a um entregável.
alter table public.missions
  add column deliverable_id uuid references public.deliverables (id) on delete set null;
create index missions_deliverable_idx on public.missions (deliverable_id) where archived_at is null;
grant update (deliverable_id) on public.missions to authenticated;

-- Orientações (reuniões com professores) ---------------------------------------
create table public.guidance_sessions (
  id              uuid primary key default gen_random_uuid(),
  subject_id      uuid references public.subjects (id) on delete set null,
  professor_name  text not null check (char_length(btrim(professor_name)) between 2 and 100),
  meeting_at      timestamptz not null,
  location        text not null default '' check (char_length(location) <= 200),
  notes           text not null default '' check (char_length(notes) <= 10000),
  archived_at     timestamptz,
  created_by      uuid references public.profiles (id) on delete set null default auth.uid(),
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create index guidance_sessions_meeting_idx on public.guidance_sessions (meeting_at) where archived_at is null;

create table public.guidance_items (
  id          uuid primary key default gen_random_uuid(),
  session_id  uuid not null references public.guidance_sessions (id) on delete cascade,
  body        text not null check (char_length(btrim(body)) between 2 and 500),
  mission_id  uuid references public.missions (id) on delete set null,
  created_at  timestamptz not null default now()
);

create index guidance_items_session_idx on public.guidance_items (session_id, created_at);

-- Quem cria é sempre quem está logado.
create or replace function public.set_created_by()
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
  return new;
end;
$$;

create trigger guidance_sessions_created_by before insert or update on public.guidance_sessions
  for each row execute function public.set_created_by();
create trigger guidance_sessions_set_updated_at before update on public.guidance_sessions
  for each row execute function public.set_updated_at();
create trigger guidance_sessions_log_activity after insert or update on public.guidance_sessions
  for each row execute function public.log_activity();
create trigger guidance_items_log_activity after insert or update or delete on public.guidance_items
  for each row execute function public.log_activity();

-- Biblioteca de links -------------------------------------------------------------
create table public.library_links (
  id              uuid primary key default gen_random_uuid(),
  title           text not null check (char_length(btrim(title)) between 2 and 140),
  url             text not null check (url ~* '^https?://[^\s]+$' and char_length(url) <= 2000),
  category        text not null default 'outro'
                  check (category in ('pesquisa', 'referencia', 'documento', 'apresentacao', 'midia', 'outro')),
  subject_id      uuid references public.subjects (id) on delete set null,
  deliverable_id  uuid references public.deliverables (id) on delete set null,
  created_by      uuid references public.profiles (id) on delete set null default auth.uid(),
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create index library_links_created_idx on public.library_links (created_at desc);

create trigger library_links_created_by before insert or update on public.library_links
  for each row execute function public.set_created_by();
create trigger library_links_set_updated_at before update on public.library_links
  for each row execute function public.set_updated_at();
create trigger library_links_log_activity after insert or update or delete on public.library_links
  for each row execute function public.log_activity();

-- -----------------------------------------------------------------------------
-- Permissões e RLS: todo integrante ativo lê e edita; ninguém apaga o que é
-- arquivável. Links e itens de orientação podem ser removidos (com histórico).
-- -----------------------------------------------------------------------------
alter table public.subjects enable row level security;
alter table public.deliverables enable row level security;
alter table public.guidance_sessions enable row level security;
alter table public.guidance_items enable row level security;
alter table public.library_links enable row level security;

revoke all on public.subjects, public.deliverables, public.guidance_sessions,
  public.guidance_items, public.library_links from anon, authenticated;

grant select, insert on public.subjects, public.deliverables, public.guidance_sessions,
  public.guidance_items, public.library_links to authenticated;
grant update (name, professor_name, color, archived_at) on public.subjects to authenticated;
grant update (subject_id, title, description, weight, due_date, status, grade, region, archived_at)
  on public.deliverables to authenticated;
grant update (subject_id, professor_name, meeting_at, location, notes, archived_at)
  on public.guidance_sessions to authenticated;
grant update (body, mission_id) on public.guidance_items to authenticated;
grant update (title, url, category, subject_id, deliverable_id) on public.library_links to authenticated;
grant delete on public.guidance_items, public.library_links to authenticated;

do $$
declare t text;
begin
  foreach t in array array['subjects', 'deliverables', 'guidance_sessions', 'guidance_items', 'library_links'] loop
    execute format('create policy %I on public.%I for select to authenticated using ((select public.is_active_member()))', t || '_select', t);
    execute format('create policy %I on public.%I for insert to authenticated with check ((select public.is_active_member()))', t || '_insert', t);
    execute format('create policy %I on public.%I for update to authenticated using ((select public.is_active_member())) with check ((select public.is_active_member()))', t || '_update', t);
  end loop;
  foreach t in array array['guidance_items', 'library_links'] loop
    execute format('create policy %I on public.%I for delete to authenticated using ((select public.is_active_member()))', t || '_delete', t);
  end loop;
end $$;

revoke execute on function public.deliverables_bookkeeping(), public.set_created_by()
  from public, anon, authenticated;
