-- =============================================================================
-- Coleção circo, cosmos e heroínas: 21 itens novos na loja.
-- =============================================================================

insert into public.shop_items (id, name, slot, price) values
  ('touca_saquinho', 'Touquinha de saquinho rosa', 'hat', 30),
  ('antenas_alien', 'Antenas de alienígena', 'hat', 35),
  ('chapeu_palhaco', 'Chapéu de palhacinho', 'hat', 35),
  ('capuz_gato', 'Capuz de gatinho estelar', 'hat', 45),
  ('capuz_heroina', 'Capuz de heroína', 'hat', 45),
  ('mascara_heroi', 'Máscara de herói', 'glasses', 30),
  ('corpete_circo', 'Corpete de circo', 'top', 65),
  ('sueter_palhaco', 'Suéter de palhacinho', 'top', 50),
  ('traje_heroina', 'Traje de heroína', 'top', 60),
  ('uniforme_estelar', 'Uniforme estelar', 'top', 60),
  ('saia_arlequim', 'Saia de arlequim', 'bottom', 60),
  ('calca_coracao', 'Calça de coraçõezinhos', 'bottom', 45),
  ('legging_heroina', 'Legging de heroína', 'bottom', 45),
  ('calca_tatica', 'Calça tática estelar', 'bottom', 50),
  ('cano_alto_rosa', 'Cano alto de cadarço rosa', 'shoes', 40),
  ('botas_estelares', 'Botas estelares', 'shoes', 50),
  ('xale_lua', 'Xale de crochê lunar', 'accessory', 55),
  ('copo_refri', 'Copo de refri gelado', 'accessory', 20),
  ('balao_estrela', 'Balão de estrelas', 'accessory', 30),
  ('pulseiras_spike', 'Pulseiras de spikes', 'accessory', 30),
  ('capa_estrelada', 'Capa de céu estrelado', 'back', 70)
on conflict (id) do nothing;
