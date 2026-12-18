-- =============================================================================
-- Guarda-roupa: penteados, roupas de cima e de baixo, calçados e acessórios
-- na loja, além de novos itens de cabeça e óculos.
-- Cada lugar do avatar aceita só um item comprado daquele lugar.
-- =============================================================================

alter table public.shop_items drop constraint if exists shop_items_slot_check;
alter table public.shop_items add constraint shop_items_slot_check
  check (slot in ('hair', 'hat', 'glasses', 'top', 'bottom', 'shoes', 'accessory', 'back'));

insert into public.shop_items (id, name, slot, price) values
  ('rabo_ondulado',    'Rabo alto ondulado',           'hair',      45),
  ('repicado_franja',  'Repicado com franja',          'hair',      45),
  ('liso_franja',      'Liso com franja reta',         'hair',      40),
  ('chiquinhas',       'Coquinhos duplos',             'hair',      50),
  ('gorro_croche',     'Gorro de crochê com estrelas', 'hat',       45),
  ('chapeu_patinho',   'Chapéu de patinho',            'hat',       35),
  ('boina',            'Boina caramelo',               'hat',       30),
  ('faixa_cabelo',     'Faixa de cabelo',              'hat',       20),
  ('flor_cabelo',      'Flor no cabelo',               'hat',       25),
  ('oculos_gatinho',   'Óculos gatinho tartaruga',     'glasses',   35),
  ('oculos_futurista',       'Óculos futurista',             'glasses',   40),
  ('polo_marinho',     'Polo marinho de gola branca',  'top',       45),
  ('camiseta_gatinho', 'Camiseta do gatinho anjo',     'top',       40),
  ('cardiga_lacos',    'Cardigã vinho com laços',      'top',       60),
  ('cropped_rosa',     'Cropped rosa de lacinhos',     'top',       40),
  ('moletom_patinho',  'Moletom de patinho',           'top',       55),
  ('jaqueta_zip',      'Jaqueta de zíper',             'top',       50),
  ('blusa_oncinha',    'Blusa de oncinha',             'top',       45),
  ('sueter_listrado',  'Suéter listrado',              'top',       45),
  ('jeans_largo',      'Jeans largo',                  'bottom',    45),
  ('jeans_estrelas',   'Jeans de estrelinhas',         'bottom',    50),
  ('cargo_lacos',      'Cargo com laços',              'bottom',    55),
  ('saia_babados',     'Saia de babados rosa',         'bottom',    40),
  ('saia_xadrez',      'Saia xadrez',                  'bottom',    35),
  ('calca_oncinha',    'Calça de oncinha',             'bottom',    45),
  ('tenis_listras',    'Tênis de listras',             'shoes',     40),
  ('tenis_estrela',    'Tênis de estrela',             'shoes',     45),
  ('tenis_plataforma', 'Tênis plataforma',             'shoes',     35),
  ('cano_alto',        'Tênis de cano alto',           'shoes',     35),
  ('colar_estrela',    'Colar de estrela',             'accessory', 25),
  ('gravata_listrada', 'Gravata listrada vinho',       'accessory', 30),
  ('gravata_estrela',  'Gravata de estrela',           'accessory', 30),
  ('bolsa_ombro',      'Bolsinha de ombro',            'accessory', 40),
  ('corrente_cintura', 'Corrente de estrelas',         'accessory', 25)
on conflict (id) do nothing;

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
  foreach v_slot in array array['hair', 'hat', 'glasses', 'top', 'bottom', 'shoes', 'accessory', 'back'] loop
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
