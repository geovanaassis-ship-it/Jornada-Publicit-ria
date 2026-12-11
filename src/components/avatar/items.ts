// Itens da loja para o avatar. O preço que vale é o do banco (shop_items);
// aqui ficam os nomes e o lugar de cada item, para desenhar e mostrar.

export const ITEM_SLOTS = ["hat", "glasses", "back"] as const;
export type ItemSlot = (typeof ITEM_SLOTS)[number];

export const SLOT_LABELS: Record<ItemSlot, string> = {
  hat: "Cabeça",
  glasses: "Óculos",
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
