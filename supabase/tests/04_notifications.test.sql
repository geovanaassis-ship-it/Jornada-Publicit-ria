-- Testes da Fase 4 (notificações). Rodam depois dos testes acadêmicos.
\set ON_ERROR_STOP on
\o /dev/null
reset role;

create or replace function pg_temp.login(uid text) returns void language sql as $$
  select set_config('request.jwt.claims', json_build_object('sub', uid, 'role', 'authenticated')::text, false);
$$;

-- Mel (…11) e Nina (…12) ativas; Otto (…13) inativo.
set role authenticated;
select pg_temp.login('00000000-0000-0000-0000-000000000011');

-- 1. Passar missão para Nina avisa a Nina; quem fez (Mel) não recebe nada.
insert into public.missions (id, title, effort, owner_id, due_date)
values ('10000000-0000-0000-0000-000000000041', 'Roteiro do vídeo', 3, '00000000-0000-0000-0000-000000000012', current_date + 1);
reset role;
do $$ begin
  if not exists (select 1 from public.notifications
                  where recipient_id = '00000000-0000-0000-0000-000000000012' and kind = 'missao_atribuida'
                    and href = '/missoes/10000000-0000-0000-0000-000000000041'
                    and actor_id = '00000000-0000-0000-0000-000000000011') then
    raise exception 'FALHA: Nina deveria ser avisada da missão';
  end if;
  if exists (select 1 from public.notifications where recipient_id = '00000000-0000-0000-0000-000000000011'
              and href = '/missoes/10000000-0000-0000-0000-000000000041') then
    raise exception 'FALHA: quem fez a ação não deveria ser avisado';
  end if;
end $$;

-- 2. Comentário avisa responsável e colaboradores, menos quem comentou; inativo não recebe.
set role authenticated;
select pg_temp.login('00000000-0000-0000-0000-000000000012');
insert into public.mission_collaborators (mission_id, profile_id) values
  ('10000000-0000-0000-0000-000000000041', '00000000-0000-0000-0000-000000000011'),
  ('10000000-0000-0000-0000-000000000041', '00000000-0000-0000-0000-000000000013');
insert into public.mission_comments (mission_id, body) values ('10000000-0000-0000-0000-000000000041', 'Primeira versão pronta');
reset role;
do $$ begin
  if (select count(*) from public.notifications where kind = 'comentario'
       and href = '/missoes/10000000-0000-0000-0000-000000000041'
       and recipient_id = '00000000-0000-0000-0000-000000000011') <> 1 then
    raise exception 'FALHA: Mel (colaboradora) deveria receber 1 aviso de comentário';
  end if;
  if exists (select 1 from public.notifications where recipient_id = '00000000-0000-0000-0000-000000000012' and kind = 'comentario') then
    raise exception 'FALHA: quem comentou não deveria ser avisado';
  end if;
  if exists (select 1 from public.notifications where recipient_id = '00000000-0000-0000-0000-000000000013') then
    raise exception 'FALHA: integrante inativo não deveria receber avisos';
  end if;
  if not exists (select 1 from public.notifications where recipient_id = '00000000-0000-0000-0000-000000000011' and kind = 'colaborador_adicionado') then
    raise exception 'FALHA: colaboradora deveria ser avisada';
  end if;
end $$;

-- 3. Cada um vê só os próprios avisos, só marca como lido e não cria nem apaga.
set role authenticated;
select pg_temp.login('00000000-0000-0000-0000-000000000011');
do $$ begin
  if exists (select 1 from public.notifications where recipient_id <> '00000000-0000-0000-0000-000000000011') then
    raise exception 'FALHA: vê avisos de outra pessoa';
  end if;
  update public.notifications set read_at = now();
  begin
    update public.notifications set title = 'alterado';
    raise exception 'FALHA: alterou o texto do aviso';
  exception when insufficient_privilege then null; end;
  begin
    insert into public.notifications (recipient_id, kind, title) values ('00000000-0000-0000-0000-000000000012', 'comentario', 'falso');
    raise exception 'FALHA: criou aviso para outra pessoa';
  exception when insufficient_privilege then null; end;
  begin
    delete from public.notifications;
    raise exception 'FALHA: apagou aviso';
  exception when insufficient_privilege then null; end;
  begin
    perform public.create_due_reminders(current_date);
    raise exception 'FALHA: integrante chamou a função de lembretes';
  exception when insufficient_privilege then null; end;
end $$;
-- Marcar como lido pela Mel não afeta os avisos da Nina.
reset role;
do $$ begin
  if exists (select 1 from public.notifications where recipient_id = '00000000-0000-0000-0000-000000000012' and read_at is not null) then
    raise exception 'FALHA: marcou como lido aviso de outra pessoa';
  end if;
end $$;

-- 4. Lembretes: missão que vence amanhã avisa responsável e colaboradores, sem repetir.
do $$
declare n1 int; n2 int;
begin
  n1 := public.create_due_reminders(current_date);
  n2 := public.create_due_reminders(current_date);
  if n2 <> 0 then
    raise exception 'FALHA: lembrete repetido na segunda execução (%)', n2;
  end if;
  if not exists (select 1 from public.notifications where kind = 'prazo_missao'
                  and recipient_id = '00000000-0000-0000-0000-000000000012'
                  and href = '/missoes/10000000-0000-0000-0000-000000000041') then
    raise exception 'FALHA: responsável deveria receber lembrete de prazo';
  end if;
  if not exists (select 1 from public.notifications where kind = 'prazo_missao'
                  and recipient_id = '00000000-0000-0000-0000-000000000011'
                  and href = '/missoes/10000000-0000-0000-0000-000000000041') then
    raise exception 'FALHA: colaboradora deveria receber lembrete de prazo';
  end if;
  -- A missão da Fase 2 que venceu ontem gera aviso de atraso para a responsável.
  if not exists (select 1 from public.notifications where kind = 'missao_atrasada'
                  and href = '/missoes/10000000-0000-0000-0000-000000000002') then
    raise exception 'FALHA: missão atrasada deveria gerar aviso';
  end if;
end $$;

-- 5. Orientação marcada avisa a equipe, menos quem marcou.
set role authenticated;
select pg_temp.login('00000000-0000-0000-0000-000000000011');
insert into public.guidance_sessions (id, professor_name, meeting_at, location)
values ('50000000-0000-0000-0000-000000000041', 'Prof. Lima', now() + interval '1 day', 'Sala 12');
reset role;
do $$ begin
  if not exists (select 1 from public.notifications where kind = 'orientacao_marcada'
                  and recipient_id = '00000000-0000-0000-0000-000000000012') then
    raise exception 'FALHA: equipe deveria ser avisada da orientação';
  end if;
  if exists (select 1 from public.notifications where kind = 'orientacao_marcada'
              and recipient_id = '00000000-0000-0000-0000-000000000011') then
    raise exception 'FALHA: quem marcou a orientação não deveria ser avisada';
  end if;
end $$;

\o
select 'OK: todos os testes de notificações passaram';
