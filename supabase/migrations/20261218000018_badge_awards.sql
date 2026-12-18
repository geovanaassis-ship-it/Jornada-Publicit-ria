-- =============================================================================
-- Insígnias: aviso quando alguém conquista uma.
--
--  * O site calcula as insígnias e manda a lista para award_badges, que só o
--    servidor (chave secreta) pode chamar.
--  * badge_awards guarda quem já ganhou o quê, para avisar uma vez só.
--  * Na primeira vez, as insígnias que a equipe já tinha entram em silêncio,
--    sem encher a caixa de e-mail de ninguém.
--  * Quem ganhou recebe o aviso (site e e-mail). Insígnias de ouro e lendárias
--    também são anunciadas para o resto da equipe, como incentivo.
-- =============================================================================

alter type public.notification_kind add value if not exists 'insignia';

create table if not exists public.badge_awards (
  profile_id uuid not null references public.profiles (id) on delete cascade,
  badge_id   text not null check (badge_id ~ '^[a-z-]{2,40}$'),
  awarded_at timestamptz not null default now(),
  primary key (profile_id, badge_id)
);

comment on table public.badge_awards is 'Quando cada integrante conquistou cada insígnia. Escrito só pelo servidor.';

alter table public.badge_awards enable row level security;

drop policy if exists badge_awards_select on public.badge_awards;
create policy badge_awards_select
  on public.badge_awards for select to authenticated
  using ((select public.is_active_member()));

revoke all on public.badge_awards from anon, authenticated;
grant select on public.badge_awards to authenticated;

-- p_awards: [{"profile_id", "badge_id", "name", "tier", "tier_label", "description", "team"}]
create or replace function public.award_badges(p_awards jsonb)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  v_first_run boolean := not exists (select 1 from public.badge_awards);
  v_new record;
  v_other record;
  v_count integer := 0;
begin
  for v_new in
    with incoming as (
      select (a->>'profile_id')::uuid as profile_id,
             a->>'badge_id' as badge_id,
             coalesce(a->>'name', a->>'badge_id') as name,
             coalesce(a->>'tier', '') as tier,
             coalesce(a->>'tier_label', '') as tier_label,
             coalesce(a->>'description', '') as description,
             coalesce((a->>'team')::boolean, false) as team
      from jsonb_array_elements(coalesce(p_awards, '[]'::jsonb)) a
    ),
    inserted as (
      insert into public.badge_awards (profile_id, badge_id)
      select i.profile_id, i.badge_id
      from incoming i
      join public.profiles p on p.id = i.profile_id
      on conflict do nothing
      returning profile_id, badge_id
    )
    select i.*, split_part(p.full_name, ' ', 1) as first
    from inserted n
    join incoming i on i.profile_id = n.profile_id and i.badge_id = n.badge_id
    join public.profiles p on p.id = n.profile_id
  loop
    v_count := v_count + 1;
    continue when v_first_run;

    perform public.notify(
      v_new.profile_id, 'insignia',
      v_new.first || ', você ganhou a insígnia ' || v_new.name || ' (' || v_new.tier_label || ')!',
      'Conquista: ' || v_new.description || '. A medalha já aparece ao lado do seu avatar para toda a equipe ver. '
      || 'Na Jornada você vê quais faltam e quanto falta para cada uma.',
      '/jornada', 'insignia:' || v_new.badge_id || ':' || v_new.profile_id, false);

    -- Ouro e lendária são anunciadas para a equipe (as da equipe toda, não: todo mundo ganha junto).
    if v_new.tier in ('ouro', 'lendaria') and not v_new.team then
      for v_other in select id from public.profiles where is_active and id <> v_new.profile_id loop
        perform public.notify(
          v_other.id, 'insignia',
          v_new.first || ' ganhou a insígnia ' || v_new.name || ' (' || v_new.tier_label || ')!',
          'Conquista: ' || v_new.description || '. Veja na Jornada quanto falta para você conquistar a sua.',
          '/jornada', 'insignia:' || v_new.badge_id || ':' || v_new.profile_id || ':' || v_other.id, false);
      end loop;
    end if;
  end loop;
  return v_count;
end;
$$;

revoke execute on function public.award_badges(jsonb) from public, anon, authenticated;
grant execute on function public.award_badges(jsonb) to service_role;
