// Aparência base do avatar explorador. Guardada em profiles.avatar (jsonb).
// Itens da loja ficam um por lugar (hair, hat, glasses, top, bottom, shoes, accessory, back).

import { ITEM_SLOTS, validItemFor, type ItemSlot, type ShopItemId } from "./items";

export const SKIN_TONES = ["#F6D7C3", "#EBBE9B", "#CC9470", "#9C6644", "#6B4430"] as const;
export const HAIR_COLORS = ["#2B1D16", "#5A3825", "#A0522D", "#D9A441", "#C9C2BA", "#2E6F8E", "#1F1612"] as const;
/** Cores com luzes: base escura com mechas (índice → cor das mechas). */
export const HAIR_HIGHLIGHTS: Partial<Record<number, string>> = { 6: "#E6BE72" };
export const HAIR_COLOR_LABELS = ["Preto", "Castanho", "Ruivo", "Loiro", "Grisalho", "Azul", "Morena iluminada"] as const;
export const OUTFIT_COLORS = ["#2E6F8E", "#5E8F5B", "#F2B33D", "#C8553D", "#17324D", "#B88A5B"] as const;
export const HAIR_STYLES = ["curto", "cacheado", "longo", "coque", "raspado", "franja"] as const;

export type HairStyle = (typeof HAIR_STYLES)[number];

export const HAIR_STYLE_LABELS: Record<HairStyle, string> = {
  curto: "Curto",
  cacheado: "Cacheado",
  longo: "Longo",
  coque: "Coque",
  raspado: "Raspado",
  franja: "Franja",
};

export type AvatarAppearance = {
  skin: number;
  hairStyle: HairStyle;
  hairColor: number;
  outfit: number;
  hair: ShopItemId | null;
  hat: ShopItemId | null;
  glasses: ShopItemId | null;
  top: ShopItemId | null;
  bottom: ShopItemId | null;
  shoes: ShopItemId | null;
  accessory: ShopItemId | null;
  back: ShopItemId | null;
};

/** Avatar sem nenhum item da loja. */
export const NO_ITEMS = Object.fromEntries(ITEM_SLOTS.map((slot) => [slot, null])) as Record<ItemSlot, null>;

export const DEFAULT_APPEARANCE: AvatarAppearance = {
  skin: 1,
  hairStyle: "curto",
  hairColor: 1,
  outfit: 0,
  ...NO_ITEMS,
};

function index(value: unknown, length: number, fallback: number): number {
  return typeof value === "number" && Number.isInteger(value) && value >= 0 && value < length
    ? value
    : fallback;
}

/** Converte o JSON do banco numa aparência válida (valores inválidos viram o padrão). */
export function normalizeAppearance(raw: unknown): AvatarAppearance {
  const obj = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  return {
    skin: index(obj.skin, SKIN_TONES.length, DEFAULT_APPEARANCE.skin),
    hairStyle: HAIR_STYLES.includes(obj.hairStyle as HairStyle)
      ? (obj.hairStyle as HairStyle)
      : DEFAULT_APPEARANCE.hairStyle,
    hairColor: index(obj.hairColor, HAIR_COLORS.length, DEFAULT_APPEARANCE.hairColor),
    outfit: index(obj.outfit, OUTFIT_COLORS.length, DEFAULT_APPEARANCE.outfit),
    ...(Object.fromEntries(ITEM_SLOTS.map((slot) => [slot, validItemFor(slot, obj[slot])])) as Record<ItemSlot, ShopItemId | null>),
  };
}
