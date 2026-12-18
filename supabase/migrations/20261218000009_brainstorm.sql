-- =============================================================================
-- Brainstorm: nuvem de ideias. Qualquer integrante joga uma ideia e dá uma nota
-- de viabilidade (1 a 5) para cada uma; a nota é só sua e pode ser trocada.
-- Ideias não são apagadas: são arquivadas, e tudo fica no histórico.
-- =============================================================================

create table public.ideas (
  id          uuid primary key default gen_random_uuid(),
  title       text not null check (char_length(btrim(title)) between 3 and 120),
  details     text not null default '' check (char_length(details) <= 1000),
  tag         text not null default '' check (char_length(tag) <= 30),
  status      text not null default 'aberta' check (status in ('aberta', 'aprovada', 'descartada')),
  mission_id  uuid references public.missions (id) on delete set null,
  created_by  uuid references public.profiles (id) on delete set null default auth.uid(),
  archived_at timestamptz,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index ideas_open_idx on public.ideas (created_at) where archived_at is null;

create table public.idea_votes (
  idea_id    uuid not null references public.ideas (id) on delete cascade,
  profile_id uuid not null references public.profiles (id) on delete cascade default auth.uid(),
  score      smallint not null check (score between 1 and 5),
  updated_at timestamptz not null default now(),
  primary key (idea_id, profile_id)
);

create trigger ideas_set_updated_at before update on public.ideas
  for each row execute function public.set_updated_at();
create trigger ideas_author before insert on public.ideas
  for each row execute function public.finance_set_author();
create trigger ideas_log after insert or update on public.ideas
  for each row execute function public.log_activity();

alter table public.ideas enable row level security;
alter table public.idea_votes enable row level security;

revoke all on public.ideas, public.idea_votes from anon, authenticated;
grant select on public.ideas, public.idea_votes to authenticated;
grant insert (title, details, tag) on public.ideas to authenticated;
grant update (title, details, tag, status, mission_id, archived_at) on public.ideas to authenticated;
grant insert (idea_id, score) on public.idea_votes to authenticated;
grant update (score, updated_at) on public.idea_votes to authenticated;
grant delete on public.idea_votes to authenticated;

create policy ideas_select on public.ideas for select to authenticated using ((select public.is_active_member()));
create policy ideas_insert on public.ideas for insert to authenticated with check ((select public.is_active_member()));
create policy ideas_update on public.ideas for update to authenticated
  using ((select public.is_active_member())) with check ((select public.is_active_member()));

-- Cada um mexe só no próprio voto.
create policy idea_votes_select on public.idea_votes for select to authenticated using ((select public.is_active_member()));
create policy idea_votes_insert on public.idea_votes for insert to authenticated
  with check ((select public.is_active_member()) and profile_id = (select auth.uid()));
create policy idea_votes_update on public.idea_votes for update to authenticated
  using (profile_id = (select auth.uid())) with check (profile_id = (select auth.uid()) and (select public.is_active_member()));
create policy idea_votes_delete on public.idea_votes for delete to authenticated using (profile_id = (select auth.uid()));
