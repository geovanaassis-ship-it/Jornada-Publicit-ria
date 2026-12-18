-- =============================================================================
-- Coleção de Natal: 15 peças grátis para toda a equipe até 05/01/2027.
-- Não se compram: quem quiser só veste. Depois da data, o site tira as peças
-- dos avatares e da loja, e o banco não deixa mais vestir.
-- O aviso para a equipe fica no SQL 017 (rodar depois deste).
-- =============================================================================

alter type public.notification_kind add value if not exists 'novidade';

alter table public.shop_items add column if not exists free_until date;

insert into public.shop_items (id, name, slot, price, free_until) values
  ('gorro_natal', 'Gorro de Natal', 'hat', 1, date '2027-01-05'),
  ('gorro_barba_noel', 'Gorro e barba de Papai Noel', 'hat', 1, date '2027-01-05'),
  ('chifres_rena', 'Chifres e nariz de rena', 'hat', 1, date '2027-01-05'),
  ('chapeu_duende', 'Chapéu de duende', 'hat', 1, date '2027-01-05'),
  ('casaco_noel', 'Casaco de Papai Noel', 'top', 1, date '2027-01-05'),
  ('vestido_mamae_noel', 'Vestido de Mamãe Noel', 'top', 1, date '2027-01-05'),
  ('moletom_rena', 'Moletom de rena', 'top', 1, date '2027-01-05'),
  ('tunica_duende', 'Túnica de duende', 'top', 1, date '2027-01-05'),
  ('calca_noel', 'Calça de Papai Noel', 'bottom', 1, date '2027-01-05'),
  ('saia_mamae_noel', 'Saia de Mamãe Noel', 'bottom', 1, date '2027-01-05'),
  ('calca_duende', 'Calça listrada de duende', 'bottom', 1, date '2027-01-05'),
  ('botas_noel', 'Botas de Papai Noel', 'shoes', 1, date '2027-01-05'),
  ('sapatos_duende', 'Sapatinhos de duende', 'shoes', 1, date '2027-01-05'),
  ('cachecol_natal', 'Cachecol natalino', 'accessory', 1, date '2027-01-05'),
  ('saco_presentes', 'Saco de presentes', 'back', 1, date '2027-01-05')
on conflict (id) do update set free_until = excluded.free_until;

-- Pode vestir o que comprou, ou uma peça de temporada dentro do prazo.
create or replace function public.check_avatar_items()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_slot  text;
  v_item  text;
  v_today date := (now() at time zone 'America/Sao_Paulo')::date;
begin
  foreach v_slot in array array['hair', 'hat', 'glasses', 'top', 'bottom', 'shoes', 'accessory', 'back'] loop
    v_item := new.avatar ->> v_slot;
    if v_item is not null and v_item is distinct from (old.avatar ->> v_slot) then
      if not exists (
        select 1 from public.purchases pu join public.shop_items si on si.id = pu.item_id
         where pu.profile_id = new.id and pu.item_id = v_item and si.slot = v_slot
      ) and not exists (
        select 1 from public.shop_items si
         where si.id = v_item and si.slot = v_slot and si.free_until >= v_today
      ) then
        raise exception 'Esse item ainda não foi comprado.' using errcode = '42501';
      end if;
    end if;
  end loop;
  return new;
end;
$$;

-- Peças de temporada não se compram nem se trocam por vale.
create or replace function public.buy_item(p_item text)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  v_me uuid := auth.uid();
  v_price integer;
  v_free date;
  v_balance integer;
begin
  if not public.is_active_member() then
    raise exception 'Entre com uma conta ativa para comprar.' using errcode = '42501';
  end if;
  select price, free_until into v_price, v_free from public.shop_items where id = p_item;
  if v_price is null then
    raise exception 'Item não encontrado.' using errcode = 'P0002';
  end if;
  if v_free is not null then
    raise exception 'Este item é grátis por tempo limitado: é só vestir.' using errcode = 'P0001';
  end if;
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

create or replace function public.redeem_voucher(p_item text)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  v_me uuid := auth.uid();
  v_slot text;
  v_free date;
  v_left integer;
begin
  if not public.is_active_member() then
    raise exception 'Entre com uma conta ativa para usar o vale.' using errcode = '42501';
  end if;
  select slot, free_until into v_slot, v_free from public.shop_items where id = p_item;
  if v_slot is null then
    raise exception 'Item não encontrado.' using errcode = 'P0002';
  end if;
  if v_free is not null then
    raise exception 'Este item é grátis por tempo limitado: é só vestir.' using errcode = 'P0001';
  end if;
  if v_slot not in ('top', 'bottom', 'shoes', 'accessory', 'hat', 'glasses') then
    raise exception 'O vale-roupa vale para roupas, calçados e acessórios.' using errcode = 'P0001';
  end if;
  perform pg_advisory_xact_lock(hashtext('buy:' || v_me::text));
  if exists (select 1 from public.purchases where profile_id = v_me and item_id = p_item) then
    raise exception 'Você já tem este item.' using errcode = 'P0001';
  end if;
  select vouchers_left into v_left from public.member_balance where profile_id = v_me;
  if coalesce(v_left, 0) < 1 then
    raise exception 'Você não tem vale-roupa disponível.' using errcode = 'P0001';
  end if;
  insert into public.purchases (profile_id, item_id, price, via_voucher) values (v_me, p_item, 0, true);
  return v_left - 1;
end;
$$;
