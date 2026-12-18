// Itens da loja para o avatar. O preço que vale é o do banco (shop_items);
// aqui ficam os nomes e o lugar de cada item, para desenhar e mostrar.

export const ITEM_SLOTS = ["hair", "hat", "glasses", "top", "bottom", "shoes", "accessory", "back"] as const;
export type ItemSlot = (typeof ITEM_SLOTS)[number];

/** Lugares que o vale-roupa cobre (roupas, calçados e acessórios). */
export const VOUCHER_SLOTS: readonly ItemSlot[] = ["top", "bottom", "shoes", "accessory", "hat", "glasses"];

export const SLOT_LABELS: Record<ItemSlot, string> = {
  hair: "Penteados",
  hat: "Cabeça",
  glasses: "Óculos",
  top: "Roupas de cima",
  bottom: "Roupas de baixo",
  shoes: "Calçados",
  accessory: "Acessórios",
  back: "Costas",
};

export const SHOP_ITEMS = [
  { id: "bone", name: "Boné", slot: "hat", price: 20 },
  { id: "coroa_flores", name: "Coroa de flores", slot: "hat", price: 30 },
  { id: "chapeu_explorador", name: "Chapéu de explorador", slot: "hat", price: 40 },
  { id: "capelo", name: "Capelo de formatura", slot: "hat", price: 100 },
  { id: "gorro", name: "Gorro de lã", slot: "hat", price: 25 },
  { id: "tiara", name: "Tiara de estrelas", slot: "hat", price: 35 },
  { id: "fones", name: "Fones de ouvido", slot: "hat", price: 50 },
  { id: "oculos_redondos", name: "Óculos redondos", slot: "glasses", price: 25 },
  { id: "oculos_sol", name: "Óculos de sol", slot: "glasses", price: 35 },
  { id: "oculos_coracao", name: "Óculos de coração", slot: "glasses", price: 30 },
  { id: "mochila", name: "Mochila de viagem", slot: "back", price: 45 },
  { id: "capa", name: "Capa de aventureiro", slot: "back", price: 60 },
  { id: "prancha", name: "Prancha de surfe", slot: "back", price: 55 },
  { id: "asas", name: "Asas de borboleta", slot: "back", price: 80 },
  // Coleção inspirada nos looks da equipe (dezembro de 2026).
  { id: "rabo_ondulado", name: "Rabo alto ondulado", slot: "hair", price: 45 },
  { id: "repicado_franja", name: "Repicado com franja", slot: "hair", price: 45 },
  { id: "liso_franja", name: "Liso com franja reta", slot: "hair", price: 40 },
  { id: "chiquinhas", name: "Coquinhos duplos", slot: "hair", price: 50 },
  { id: "gorro_croche", name: "Gorro de crochê com estrelas", slot: "hat", price: 45 },
  { id: "chapeu_patinho", name: "Chapéu de patinho", slot: "hat", price: 35 },
  { id: "boina", name: "Boina caramelo", slot: "hat", price: 30 },
  { id: "faixa_cabelo", name: "Faixa de cabelo", slot: "hat", price: 20 },
  { id: "flor_cabelo", name: "Flor no cabelo", slot: "hat", price: 25 },
  { id: "oculos_gatinho", name: "Óculos gatinho tartaruga", slot: "glasses", price: 35 },
  { id: "oculos_futurista", name: "Óculos futurista", slot: "glasses", price: 40 },
  { id: "polo_marinho", name: "Polo marinho de gola branca", slot: "top", price: 45 },
  { id: "camiseta_gatinho", name: "Camiseta do gatinho anjo", slot: "top", price: 40 },
  { id: "cardiga_lacos", name: "Cardigã vinho com laços", slot: "top", price: 60 },
  { id: "cropped_rosa", name: "Cropped rosa de lacinhos", slot: "top", price: 40 },
  { id: "moletom_patinho", name: "Moletom de patinho", slot: "top", price: 55 },
  { id: "jaqueta_zip", name: "Jaqueta de zíper", slot: "top", price: 50 },
  { id: "blusa_oncinha", name: "Blusa de oncinha", slot: "top", price: 45 },
  { id: "sueter_listrado", name: "Suéter listrado", slot: "top", price: 45 },
  { id: "jeans_largo", name: "Jeans largo", slot: "bottom", price: 45 },
  { id: "jeans_estrelas", name: "Jeans de estrelinhas", slot: "bottom", price: 50 },
  { id: "cargo_lacos", name: "Cargo com laços", slot: "bottom", price: 55 },
  { id: "saia_babados", name: "Saia de babados rosa", slot: "bottom", price: 40 },
  { id: "saia_xadrez", name: "Saia xadrez", slot: "bottom", price: 35 },
  { id: "calca_oncinha", name: "Calça de oncinha", slot: "bottom", price: 45 },
  { id: "tenis_listras", name: "Tênis de listras", slot: "shoes", price: 40 },
  { id: "tenis_estrela", name: "Tênis de estrela", slot: "shoes", price: 45 },
  { id: "tenis_plataforma", name: "Tênis plataforma", slot: "shoes", price: 35 },
  { id: "cano_alto", name: "Tênis de cano alto", slot: "shoes", price: 35 },
  { id: "colar_estrela", name: "Colar de estrela", slot: "accessory", price: 25 },
  { id: "gravata_listrada", name: "Gravata listrada vinho", slot: "accessory", price: 30 },
  { id: "gravata_estrela", name: "Gravata de estrela", slot: "accessory", price: 30 },
  { id: "bolsa_ombro", name: "Bolsinha de ombro", slot: "accessory", price: 40 },
  { id: "corrente_cintura", name: "Corrente de estrelas", slot: "accessory", price: 25 },
  // Coleção circo, cosmos e heroínas (dezembro de 2026).
  { id: "touca_saquinho", name: "Touquinha de saquinho rosa", slot: "hat", price: 30 },
  { id: "antenas_alien", name: "Antenas de alienígena", slot: "hat", price: 35 },
  { id: "chapeu_palhaco", name: "Chapéu de palhacinho", slot: "hat", price: 35 },
  { id: "capuz_gato", name: "Capuz de gatinho estelar", slot: "hat", price: 45 },
  { id: "capuz_heroina", name: "Capuz de heroína", slot: "hat", price: 45 },
  { id: "mascara_heroi", name: "Máscara de herói", slot: "glasses", price: 30 },
  { id: "corpete_circo", name: "Corpete de circo", slot: "top", price: 65 },
  { id: "sueter_palhaco", name: "Suéter de palhacinho", slot: "top", price: 50 },
  { id: "traje_heroina", name: "Traje de heroína", slot: "top", price: 60 },
  { id: "uniforme_estelar", name: "Uniforme estelar", slot: "top", price: 60 },
  { id: "saia_arlequim", name: "Saia de arlequim", slot: "bottom", price: 60 },
  { id: "calca_coracao", name: "Calça de coraçõezinhos", slot: "bottom", price: 45 },
  { id: "legging_heroina", name: "Legging de heroína", slot: "bottom", price: 45 },
  { id: "calca_tatica", name: "Calça tática estelar", slot: "bottom", price: 50 },
  { id: "cano_alto_rosa", name: "Cano alto de cadarço rosa", slot: "shoes", price: 40 },
  { id: "botas_estelares", name: "Botas estelares", slot: "shoes", price: 50 },
  { id: "xale_lua", name: "Xale de crochê lunar", slot: "accessory", price: 55 },
  { id: "copo_refri", name: "Copo de refri gelado", slot: "accessory", price: 20 },
  { id: "balao_estrela", name: "Balão de estrelas", slot: "accessory", price: 30 },
  { id: "pulseiras_spike", name: "Pulseiras de spikes", slot: "accessory", price: 30 },
  { id: "capa_estrelada", name: "Capa de céu estrelado", slot: "back", price: 70 },
] as const satisfies readonly { id: string; name: string; slot: ItemSlot; price: number }[];

export type ShopItemId = (typeof SHOP_ITEMS)[number]["id"];

export function itemById(id: string | null | undefined) {
  return SHOP_ITEMS.find((i) => i.id === id) ?? null;
}

/** Aceita só um item que exista e seja daquele lugar. */
export function validItemFor(slot: ItemSlot, value: unknown): ShopItemId | null {
  const item = typeof value === "string" ? itemById(value) : null;
  return item && item.slot === slot ? item.id : null;
}
