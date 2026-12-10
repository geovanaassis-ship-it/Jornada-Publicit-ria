"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getActionMember } from "@/lib/auth";
import { friendlyDbError } from "@/lib/errors";
import type { ActionState } from "@/lib/types";
import { ITEM_SLOTS, itemById, type ItemSlot } from "@/components/avatar/items";

const SESSION_EXPIRED: ActionState = { ok: false, message: "Sua sessão expirou. Entre de novo." };
const MISSING_MIGRATION = "A loja ainda não está no banco. Rode o arquivo 20261210000006_gamification.sql no Supabase.";

export async function buyItem(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const me = await getActionMember();
  if (!me) return SESSION_EXPIRED;
  const item = itemById(String(formData.get("item") ?? ""));
  if (!item) return { ok: false, message: "Item não encontrado." };

  const supabase = await createClient();
  const { error } = await supabase.rpc("buy_item", { p_item: item.id });
  if (error) {
    if (error.code === "PGRST202") return { ok: false, message: MISSING_MIGRATION };
    return { ok: false, message: friendlyDbError(error, "Não foi possível comprar. Tente de novo.") };
  }
  revalidatePath("/", "layout");
  return { ok: true, message: `${item.name} comprado! Já dá para usar no avatar.` };
}

/** Coloca ou tira um item do avatar. O banco confere se a pessoa comprou. */
export async function equipItem(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const me = await getActionMember();
  if (!me) return SESSION_EXPIRED;
  const slot = String(formData.get("slot") ?? "") as ItemSlot;
  if (!ITEM_SLOTS.includes(slot)) return { ok: false, message: "Escolha um item válido." };
  const raw = String(formData.get("item") ?? "");
  const item = raw ? itemById(raw) : null;
  if (raw && (!item || item.slot !== slot)) return { ok: false, message: "Escolha um item válido." };

  const supabase = await createClient();
  const avatar = { ...me.avatar, [slot]: item?.id ?? null };
  const { error } = await supabase.from("profiles").update({ avatar }).eq("id", me.id);
  if (error) return { ok: false, message: friendlyDbError(error) };

  revalidatePath("/", "layout");
  return { ok: true, message: item ? `Agora seu avatar está com ${item.name.toLowerCase()}.` : "Item guardado." };
}
