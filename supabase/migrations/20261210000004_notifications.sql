-- =============================================================================
-- Fase 4: notificações no site e avisos por e-mail.
--
-- Regras:
--  * Notificações são criadas só pelo banco (triggers e a função de lembretes);
--    ninguém cria notificação para outra pessoa pelo site.
--  * Cada integrante só vê e marca como lidas as próprias notificações.
--  * O envio de e-mail é feito pelo servidor do site (chave secreta), que
--    registra o resultado real: enviado, falhou, sem configuração ou desligado.
--  * Quem fez a ação não é notificado sobre ela.
-- =============================================================================

create type public.notification_kind as enum (
  'missao_atribuida',     -- virou responsável por uma missão
  'colaborador_adicionado',
  'comentario',           -- comentário numa missão sua ou em que colabora
  'orientacao_marcada',   -- nova orientação com professor
  'prazo_missao',         -- missão vence amanhã
  'missao_atrasada',      -- missão venceu ontem e não foi concluída
  'prazo_entregavel',     -- entregável vence em 3 dias ou amanhã
  'orientacao_amanha'     -- orientação marcada para amanhã
);

create table public.notifications (
  id             uuid primary key default gen_random_uuid(),
  recipient_id   uuid not null references public.profiles (id) on delete cascade,
  kind           public.notification_kind not null,
  title          text not null check (char_length(title) between 1 and 300),
  body           text check (char_length(body) <= 2000),
  href           text check (href is null or href ~ '^/[a-z0-9/_-]*$'),
  actor_id       uuid references public.profiles (id) on delete set null,
  -- Lembretes usam uma chave para não repetir o mesmo aviso.
  dedupe_key     text unique,
  read_at        timestamptz,
  email_status   text not null default 'pendente'
                   check (email_status in ('pendente', 'enviando', 'enviado', 'falhou', 'sem_configuracao', 'desligado')),
  email_attempts smallint not null default 0,
  email_error    text,
  emailed_at     timestamptz,
  created_at     timestamptz not null default now()
);

create index notifications_recipient_idx on public.notifications (recipient_id, created_at desc);
create index notifications_email_queue_idx on public.notifications (created_at) where email_status in ('pendente', 'falhou');

comment on table public.notifications is 'Avisos para cada integrante. Criados só pelo banco.';

-- Preferência: receber os avisos também por e-mail.
alter table public.profiles add column email_notifications boolean not null default true;
grant update (email_notifications) on public.profiles to authenticated;

-- -----------------------------------------------------------------------------
-- Criação das notificações
-- -----------------------------------------------------------------------------

-- Cria uma notificação para um integrante ativo (ignora quem fez a ação).
create or replace function public.notify(
  p_recipient uuid,
  p_kind public.notification_kind,
  p_title text,
  p_body text,
  p_href text,
  p_dedupe text default null,
  p_from_actor boolean default true  -- false nos lembretes: não há "quem fez"
) returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if p_recipient is null or (p_from_actor and p_recipient is not distinct from auth.uid()) then
    return;
  end if;
  if not exists (select 1 from public.profiles where id = p_recipient and is_active) then
    return;
  end if;
  insert into public.notifications (recipient_id, kind, title, body, href, actor_id, dedupe_key)
  values (p_recipient, p_kind, left(p_title, 300), left(p_body, 2000), p_href,
          case when p_from_actor then auth.uid() end, p_dedupe)
  on conflict (dedupe_key) do nothing;
end;
$$;

-- Nome curto de quem fez a ação, para o texto do aviso.
create or replace function public.actor_first_name()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select coalesce((select split_part(full_name, ' ', 1) from public.profiles where id = auth.uid()), 'Alguém');
$$;

-- Missão: novo responsável.
create or replace function public.notify_mission_owner()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.owner_id is not null and new.archived_at is null
     and (tg_op = 'INSERT' or old.owner_id is distinct from new.owner_id) then
    perform public.notify(
      new.owner_id, 'missao_atribuida',
      public.actor_first_name() || ' passou uma missão para você: ' || new.title,
      case when new.due_date is not null then 'Prazo: ' || to_char(new.due_date, 'DD/MM/YYYY') || '.' end,
      '/missoes/' || new.id
    );
  end if;
  return null;
end;
$$;

create trigger missions_notify_owner
  after insert or update of owner_id on public.missions
  for each row execute function public.notify_mission_owner();

-- Missão: colaborador adicionado.
create or replace function public.notify_collaborator()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_title text;
begin
  select title into v_title from public.missions where id = new.mission_id;
  perform public.notify(
    new.profile_id, 'colaborador_adicionado',
    public.actor_first_name() || ' chamou você para ajudar em: ' || v_title,
    null,
    '/missoes/' || new.mission_id
  );
  return null;
end;
$$;

create trigger mission_collaborators_notify
  after insert on public.mission_collaborators
  for each row execute function public.notify_collaborator();

-- Missão: comentário (avisa responsável e colaboradores, menos quem comentou).
create or replace function public.notify_comment()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_mission record;
  v_recipient uuid;
begin
  select id, title, owner_id into v_mission from public.missions where id = new.mission_id;
  for v_recipient in
    select v_mission.owner_id
    union
    select profile_id from public.mission_collaborators where mission_id = new.mission_id
  loop
    perform public.notify(
      v_recipient, 'comentario',
      public.actor_first_name() || ' comentou em: ' || v_mission.title,
      left(new.body, 280),
      '/missoes/' || v_mission.id
    );
  end loop;
  return null;
end;
$$;

create trigger mission_comments_notify
  after insert on public.mission_comments
  for each row execute function public.notify_comment();

-- Orientação marcada: avisa a equipe toda.
create or replace function public.notify_guidance()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_recipient uuid;
begin
  for v_recipient in select id from public.profiles where is_active loop
    perform public.notify(
      v_recipient, 'orientacao_marcada',
      'Orientação marcada com ' || new.professor_name,
      to_char(new.meeting_at at time zone 'America/Sao_Paulo', 'DD/MM/YYYY "às" HH24:MI')
        || coalesce(' · ' || new.location, '') || '.',
      '/orientacoes/' || new.id
    );
  end loop;
  return null;
end;
$$;

create trigger guidance_sessions_notify
  after insert on public.guidance_sessions
  for each row execute function public.notify_guidance();

-- -----------------------------------------------------------------------------
-- Lembretes diários (chamados pelo agendamento do site, com a chave secreta)
-- -----------------------------------------------------------------------------
create or replace function public.create_due_reminders(p_today date default (now() at time zone 'America/Sao_Paulo')::date)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  v_before integer;
  r record;
  v_member uuid;
begin
  select count(*) into v_before from public.notifications;

  -- Missões que vencem amanhã: responsável e colaboradores.
  for r in
    select m.id, m.title, m.due_date, p.profile_id
      from public.missions m
      cross join lateral (
        select m.owner_id as profile_id
        union
        select c.profile_id from public.mission_collaborators c where c.mission_id = m.id
      ) p
     where m.status <> 'concluida' and m.archived_at is null and m.due_date = p_today + 1
  loop
    perform public.notify(r.profile_id, 'prazo_missao', 'Vence amanhã: ' || r.title, null,
      '/missoes/' || r.id, 'prazo_missao:' || r.id || ':' || r.due_date || ':' || r.profile_id, false);
  end loop;

  -- Missões que venceram ontem e seguem abertas: responsável.
  for r in
    select id, title, due_date, owner_id from public.missions
     where status <> 'concluida' and archived_at is null and due_date = p_today - 1
  loop
    perform public.notify(r.owner_id, 'missao_atrasada', 'Prazo passou: ' || r.title,
      'Se precisar de ajuda ou de um novo prazo, combine com a equipe.',
      '/missoes/' || r.id, 'missao_atrasada:' || r.id || ':' || r.due_date || ':' || r.owner_id, false);
  end loop;

  -- Entregáveis pendentes que vencem em 3 dias ou amanhã: equipe toda.
  for r in
    select id, title, due_date, (due_date - p_today) as days from public.deliverables
     where status = 'pendente' and archived_at is null and due_date in (p_today + 1, p_today + 3)
  loop
    for v_member in select id from public.profiles where is_active loop
      perform public.notify(v_member, 'prazo_entregavel',
        case when r.days = 1 then 'Entrega amanhã: ' else 'Entrega em 3 dias: ' end || r.title,
        'Prazo: ' || to_char(r.due_date, 'DD/MM/YYYY') || '.',
        '/entregaveis/' || r.id, 'prazo_entregavel:' || r.id || ':' || r.due_date || ':' || r.days || ':' || v_member, false);
    end loop;
  end loop;

  -- Orientações de amanhã: equipe toda.
  for r in
    select id, professor_name, meeting_at, location from public.guidance_sessions
     where archived_at is null and (meeting_at at time zone 'America/Sao_Paulo')::date = p_today + 1
  loop
    for v_member in select id from public.profiles where is_active loop
      perform public.notify(v_member, 'orientacao_amanha', 'Amanhã: orientação com ' || r.professor_name,
        to_char(r.meeting_at at time zone 'America/Sao_Paulo', '"Às" HH24:MI') || coalesce(' · ' || r.location, '') || '.',
        '/orientacoes/' || r.id, 'orientacao_amanha:' || r.id || ':' || (p_today + 1) || ':' || v_member, false);
    end loop;
  end loop;

  return (select count(*) from public.notifications) - v_before;
end;
$$;

-- -----------------------------------------------------------------------------
-- Permissões e RLS
-- -----------------------------------------------------------------------------
alter table public.notifications enable row level security;
revoke all on public.notifications from anon, authenticated;
grant select on public.notifications to authenticated;
grant update (read_at) on public.notifications to authenticated;

create policy notifications_select_own
  on public.notifications for select to authenticated
  using (recipient_id = (select auth.uid()) and (select public.is_active_member()));

create policy notifications_update_own
  on public.notifications for update to authenticated
  using (recipient_id = (select auth.uid()) and (select public.is_active_member()))
  with check (recipient_id = (select auth.uid()));

-- Ninguém chama estas funções diretamente pelo site.
revoke execute on function
  public.notify(uuid, public.notification_kind, text, text, text, text, boolean),
  public.actor_first_name(),
  public.notify_mission_owner(),
  public.notify_collaborator(),
  public.notify_comment(),
  public.notify_guidance(),
  public.create_due_reminders(date)
from public, anon, authenticated;

grant execute on function public.create_due_reminders(date) to service_role;
