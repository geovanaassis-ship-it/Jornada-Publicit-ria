-- =============================================================================
-- Fase 6: XP, moedas, conquistas e loja de itens para o avatar.
--
-- Regras:
--  * XP e moedas vêm só de trabalho registrado no site, criados pelo banco:
--      missão concluída (responsável): esforço × 10 XP e esforço × 2 moedas
--      ajuda em missão concluída (colaborador): esforço × 5 XP e esforço moedas
--      entregável entregue: 50 XP e 15 moedas para cada integrante ativo
--      comentário: 2 XP (no máximo 10 comentários contam por dia)
--  * Nada é tirado de ninguém: reabrir uma missão não desconta pontos, e
--    carga alta não gera penalidade.
--  * Cada recompensa é registrada uma única vez (sem duplicar).
--  * O mapa da jornada avança pelos entregáveis, não por XP.
--  * Itens só podem ser usados no avatar depois de comprados.
-- =============================================================================

create table public.rewards (
  id          uuid primary key default gen_random_uuid(),
  profile_id  uuid not null references public.profiles (id) on delete cascade,
  reason      text not null check (reason in ('missao_concluida', 'missao_ajuda', 'entrega', 'comentario')),
  xp          integer not null check (xp >= 0),
  coins       integer not null check (coins >= 0),
  source_id   uuid not null,
  created_at  timestamptz not null default now(),
  unique (profile_id, reason, source_id)
);

create index rewards_profile_idx on public.rewards (profile_id, created_at desc);

comment on table public.rewards is 'XP e moedas ganhos por cada integrante. Criados só pelo banco.';

-- Missão concluída: responsável e colaboradores ganham.
create or replace function public.reward_mission()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.status = 'concluida' and old.status is distinct from 'concluida' then
    insert into public.rewards (profile_id, reason, xp, coins, source_id)
    select p.id, 'missao_concluida', new.effort * 10, new.effort * 2, new.id
      from public.profiles p where p.id = new.owner_id and p.is_active
    on conflict do nothing;

    insert into public.rewards (profile_id, reason, xp, coins, source_id)
    select p.id, 'missao_ajuda', new.effort * 5, new.effort, new.id
      from public.mission_collaborators c
      join public.profiles p on p.id = c.profile_id and p.is_active
     where c.mission_id = new.id and c.profile_id is distinct from new.owner_id
    on conflict do nothing;
  end if;
  return null;
end;
$$;

create trigger missions_reward
  after update of status on public.missions
  for each row execute function public.reward_mission();

-- Entregável entregue: conquista da equipe toda.
create or replace function public.reward_deliverable()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.status = 'entregue' and old.status is distinct from 'entregue' then
    insert into public.rewards (profile_id, reason, xp, coins, source_id)
    select p.id, 'entrega', 50, 15, new.id from public.profiles p where p.is_active
    on conflict do nothing;
  end if;
  return null;
end;
$$;

create trigger deliverables_reward
  after update of status on public.deliverables
  for each row execute function public.reward_deliverable();

-- Comentário: 2 XP, até 10 por dia por pessoa.
create or replace function public.reward_comment()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_today_count integer;
begin
  if new.author_id is null then
    return null;
  end if;
  select count(*) into v_today_count
    from public.rewards
   where profile_id = new.author_id and reason = 'comentario'
     and (created_at at time zone 'America/Sao_Paulo')::date = (now() at time zone 'America/Sao_Paulo')::date;
  if v_today_count < 10 then
    insert into public.rewards (profile_id, reason, xp, coins, source_id)
    select p.id, 'comentario', 2, 0, new.id from public.profiles p where p.id = new.author_id and p.is_active
    on conflict do nothing;
  end if;
  return null;
end;
$$;

create trigger mission_comments_reward
  after insert on public.mission_comments
  for each row execute function public.reward_comment();

-- Recompensas pelo que já foi feito antes desta fase.
insert into public.rewards (profile_id, reason, xp, coins, source_id, created_at)
select m.owner_id, 'missao_concluida', m.effort * 10, m.effort * 2, m.id, coalesce(m.completed_at, now())
  from public.missions m join public.profiles p on p.id = m.owner_id
 where m.status = 'concluida'
on conflict do nothing;

insert into public.rewards (profile_id, reason, xp, coins, source_id, created_at)
select c.profile_id, 'missao_ajuda', m.effort * 5, m.effort, m.id, coalesce(m.completed_at, now())
  from public.missions m join public.mission_collaborators c on c.mission_id = m.id
 where m.status = 'concluida' and c.profile_id is distinct from m.owner_id
on conflict do nothing;

insert into public.rewards (profile_id, reason, xp, coins, source_id, created_at)
select p.id, 'entrega', 50, 15, d.id, coalesce(d.delivered_at, now())
  from public.deliverables d cross join public.profiles p
 where d.status = 'entregue' and p.is_active
on conflict do nothing;

insert into public.rewards (profile_id, reason, xp, coins, source_id, created_at)
select author_id, 'comentario', 2, 0, id, created_at
  from (
    select c.*, row_number() over (
             partition by c.author_id, (c.created_at at time zone 'America/Sao_Paulo')::date
             order by c.created_at) as n
      from public.mission_comments c
     where c.author_id is not null
  ) ranked
 where n <= 10
on conflict do nothing;

-- -----------------------------------------------------------------------------
-- Loja
-- -----------------------------------------------------------------------------
create table public.shop_items (
  id     text primary key check (id ~ '^[a-z_]{2,40}$'),
  name   text not null,
  slot   text not null check (slot in ('hat', 'glasses', 'back')),
  price  integer not null check (price > 0)
);

insert into public.shop_items (id, name, slot, price) values
  ('bone',              'Boné',                 'hat',     20),
  ('coroa_flores',      'Coroa de flores',      'hat',     30),
  ('chapeu_explorador', 'Chapéu de explorador', 'hat',     40),
  ('capelo',            'Capelo de formatura',  'hat',    100),
  ('oculos_redondos',   'Óculos redondos',      'glasses', 25),
  ('oculos_sol',        'Óculos de sol',        'glasses', 35),
  ('mochila',           'Mochila de viagem',    'back',    45),
  ('capa',              'Capa de aventureiro',  'back',    60);

create table public.purchases (
  id          uuid primary key default gen_random_uuid(),
  profile_id  uuid not null references public.profiles (id) on delete cascade,
  item_id     text not null references public.shop_items (id),
  price       integer not null check (price >= 0),
  created_at  timestamptz not null default now(),
  unique (profile_id, item_id)
);

create trigger purchases_log_activity after insert on public.purchases
  for each row execute function public.log_activity();

-- Saldo de cada integrante.
create view public.member_balance
with (security_invoker = true) as
select p.id as profile_id,
       coalesce(r.xp, 0)::integer as xp,
       coalesce(r.coins, 0)::integer as coins_earned,
       coalesce(b.spent, 0)::integer as coins_spent,
       (coalesce(r.coins, 0) - coalesce(b.spent, 0))::integer as coins
  from public.profiles p
  left join (select profile_id, sum(xp) as xp, sum(coins) as coins from public.rewards group by profile_id) r
    on r.profile_id = p.id
  left join (select profile_id, sum(price) as spent from public.purchases group by profile_id) b
    on b.profile_id = p.id;

-- Compra: confere o saldo e registra, tudo numa operação.
create or replace function public.buy_item(p_item text)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  v_me uuid := auth.uid();
  v_price integer;
  v_balance integer;
begin
  if not public.is_active_member() then
    raise exception 'Entre com uma conta ativa para comprar.' using errcode = '42501';
  end if;
  select price into v_price from public.shop_items where id = p_item;
  if v_price is null then
    raise exception 'Item não encontrado.' using errcode = 'P0002';
  end if;
  -- Evita duas compras ao mesmo tempo gastarem o mesmo saldo.
  perform pg_advisory_xact_lock(hashtext('buy:' || v_me::text));
  if exists (select 1 from public.purchases where profile_id = v_me and item_id = p_item) then
    raise exception 'Você já tem este item.' using errcode = 'P0001';
  end if;
  select coins into v_balance from public.member_balance where profile_id = v_me;
  if coalesce(v_balance, 0) < v_price then
    raise exception 'Moedas insuficientes.' using errcode = 'P0001';
  end if;
  insert into public.purchases (profile_id, item_id, price) values (v_me, p_item, v_price);
  return coalesce(v_balance, 0) - v_price;
end;
$$;

-- Só dá para usar no avatar o que foi comprado, no lugar certo.
create or replace function public.check_avatar_items()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_slot text;
  v_item text;
begin
  foreach v_slot in array array['hat', 'glasses', 'back'] loop
    v_item := new.avatar ->> v_slot;
    if v_item is not null and v_item is distinct from (old.avatar ->> v_slot) then
      if not exists (
        select 1 from public.purchases pu join public.shop_items si on si.id = pu.item_id
         where pu.profile_id = new.id and pu.item_id = v_item and si.slot = v_slot
      ) then
        raise exception 'Esse item ainda não foi comprado.' using errcode = '42501';
      end if;
    end if;
  end loop;
  return new;
end;
$$;

create trigger profiles_check_avatar_items
  before update of avatar on public.profiles
  for each row execute function public.check_avatar_items();

-- -----------------------------------------------------------------------------
-- Permissões e RLS: todos da equipe veem XP, moedas e compras; ninguém altera.
-- -----------------------------------------------------------------------------
alter table public.rewards enable row level security;
alter table public.shop_items enable row level security;
alter table public.purchases enable row level security;

revoke all on public.rewards, public.shop_items, public.purchases, public.member_balance from anon, authenticated;
grant select on public.rewards, public.shop_items, public.purchases, public.member_balance to authenticated;

create policy rewards_select_members on public.rewards for select to authenticated
  using ((select public.is_active_member()));
create policy shop_items_select_members on public.shop_items for select to authenticated
  using ((select public.is_active_member()));
create policy purchases_select_members on public.purchases for select to authenticated
  using ((select public.is_active_member()));

revoke execute on function
  public.reward_mission(),
  public.reward_deliverable(),
  public.reward_comment(),
  public.check_avatar_items()
from public, anon, authenticated;

revoke execute on function public.buy_item(text) from public, anon;
grant execute on function public.buy_item(text) to authenticated;
