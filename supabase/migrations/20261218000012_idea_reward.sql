-- =============================================================================
-- Ideia aprovada no Brainstorm rende 3 moedas e 10 XP para quem teve a ideia.
-- Uma vez por ideia (reaprovar não paga de novo). Quem aprova a própria ideia
-- não ganha: a aprovação precisa vir de outra pessoa da equipe.
-- =============================================================================

alter table public.rewards drop constraint if exists rewards_reason_check;
alter table public.rewards add constraint rewards_reason_check
  check (reason in ('missao_concluida', 'missao_ajuda', 'entrega', 'comentario', 'ideia_aprovada'));

create or replace function public.reward_idea()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.status = 'aprovada' and old.status is distinct from 'aprovada'
     and new.created_by is not null and new.created_by is distinct from auth.uid() then
    insert into public.rewards (profile_id, reason, xp, coins, source_id)
    select p.id, 'ideia_aprovada', 10, 3, new.id
      from public.profiles p where p.id = new.created_by and p.is_active
    on conflict do nothing;
  end if;
  return null;
end;
$$;

drop trigger if exists ideas_reward on public.ideas;
create trigger ideas_reward
  after update of status on public.ideas
  for each row execute function public.reward_idea();

revoke execute on function public.reward_idea() from public, anon, authenticated;

-- Ideias que já estavam aprovadas antes desta mudança também contam.
insert into public.rewards (profile_id, reason, xp, coins, source_id, created_at)
select i.created_by, 'ideia_aprovada', 10, 3, i.id, coalesce(i.updated_at, i.created_at)
  from public.ideas i join public.profiles p on p.id = i.created_by and p.is_active
 where i.status = 'aprovada'
on conflict do nothing;
