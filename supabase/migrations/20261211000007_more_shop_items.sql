-- Mais itens na loja do avatar.
insert into public.shop_items (id, name, slot, price) values
  ('gorro',          'Gorro de lã',        'hat',     25),
  ('tiara',          'Tiara de estrelas',  'hat',     35),
  ('fones',          'Fones de ouvido',    'hat',     50),
  ('oculos_coracao', 'Óculos de coração',  'glasses', 30),
  ('prancha',        'Prancha de surfe',   'back',    55),
  ('asas',           'Asas de borboleta',  'back',    80)
on conflict (id) do nothing;
