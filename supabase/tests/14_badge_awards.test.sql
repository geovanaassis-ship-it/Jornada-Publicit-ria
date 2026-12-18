-- Testes do aviso de insígnias.
\set ON_ERROR_STOP on
\o /dev/null
reset role;

do $$
declare
  ana uuid := '00000000-0000-0000-0000-000000000001';
  bruno uuid := '00000000-0000-0000-0000-000000000002';
  otto uuid := '00000000-0000-0000-0000-000000000013';
  n int;
  actives int := (select count(*) from public.profiles where is_active);
begin
  delete from public.badge_awards;

  -- Primeira vez: guarda o que já existia, sem avisar ninguém.
  n := public.award_badges(jsonb_build_array(
    jsonb_build_object('profile_id', bruno, 'badge_id', 'primeiros-passos', 'name', 'Primeiros passos', 'tier', 'bronze', 'tier_label', 'Bronze', 'description', 'Concluir a primeira missão')));
  if n <> 1 then raise exception 'FALHA: linha base (%)', n; end if;
  if exists (select 1 from public.notifications where kind = 'insignia') then raise exception 'FALHA: avisou na linha base'; end if;

  -- Repetir não conta de novo.
  n := public.award_badges(jsonb_build_array(
    jsonb_build_object('profile_id', bruno, 'badge_id', 'primeiros-passos', 'name', 'Primeiros passos', 'tier', 'bronze', 'tier_label', 'Bronze', 'description', 'x')));
  if n <> 0 then raise exception 'FALHA: contou de novo'; end if;

  -- Bronze nova: só quem ganhou é avisado.
  n := public.award_badges(jsonb_build_array(
    jsonb_build_object('profile_id', bruno, 'badge_id', 'primeira-palavra', 'name', 'Primeira palavra', 'tier', 'bronze', 'tier_label', 'Bronze', 'description', 'Comentar numa missão')));
  if n <> 1 then raise exception 'FALHA: bronze nova (%)', n; end if;
  if (select count(*) from public.notifications where kind = 'insignia') <> 1
     or not exists (select 1 from public.notifications where kind = 'insignia' and recipient_id = bruno
                     and title like 'Bruno, você ganhou a insígnia Primeira palavra (Bronze)!' and href = '/jornada') then
    raise exception 'FALHA: aviso da bronze';
  end if;

  -- Ouro: quem ganhou e o resto da equipe ativa.
  perform public.award_badges(jsonb_build_array(
    jsonb_build_object('profile_id', bruno, 'badge_id', 'mao-na-massa', 'name', 'Mão na massa', 'tier', 'ouro', 'tier_label', 'Ouro', 'description', 'Concluir 10 missões')));
  if (select count(*) from public.notifications where dedupe_key like 'insignia:mao-na-massa:%') <> actives then
    raise exception 'FALHA: ouro deveria avisar a equipe toda';
  end if;
  if not exists (select 1 from public.notifications where recipient_id = ana and title = 'Bruno ganhou a insígnia Mão na massa (Ouro)!') then
    raise exception 'FALHA: Ana não soube do ouro do Bruno';
  end if;
  if exists (select 1 from public.notifications where recipient_id = otto and kind = 'insignia') then
    raise exception 'FALHA: integrante inativo avisado';
  end if;

  -- Insígnia da equipe (ouro): cada um recebe só o próprio aviso.
  perform public.award_badges((
    select jsonb_agg(jsonb_build_object('profile_id', id, 'badge_id', 'primeira-ilha', 'name', 'Terra à vista', 'tier', 'ouro',
                                        'tier_label', 'Ouro', 'description', 'A equipe conquistar a primeira ilha', 'team', true))
    from public.profiles where is_active));
  if (select count(*) from public.notifications where dedupe_key like 'insignia:primeira-ilha:%') <> actives then
    raise exception 'FALHA: insígnia da equipe repetiu avisos';
  end if;
end $$;

-- Integrantes leem, mas não escrevem nem chamam a função.
set role authenticated;
select set_config('request.jwt.claims', json_build_object('sub', '00000000-0000-0000-0000-000000000002', 'role', 'authenticated')::text, false);
do $$ begin
  if not exists (select 1 from public.badge_awards) then raise exception 'FALHA: integrante não lê as insígnias'; end if;
  begin
    insert into public.badge_awards (profile_id, badge_id) values ('00000000-0000-0000-0000-000000000002', 'mecenas');
    raise exception 'FALHA: integrante gravou insígnia';
  exception when insufficient_privilege then null; end;
  begin
    perform public.award_badges('[]');
    raise exception 'FALHA: integrante chamou award_badges';
  exception when insufficient_privilege then null; end;
end $$;

reset role;
\o
\echo 'OK: todos os testes do aviso de insígnias passaram'
