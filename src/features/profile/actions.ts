"use server";

import { ITEM_SLOTS } from "@/components/avatar/items";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { getActionMember } from "@/lib/auth";
import { friendlyDbError } from "@/lib/errors";
import type { ActionState } from "@/lib/types";
import { fieldErrorsOf, fullNameSchema, weeklyCapacitySchema } from "@/features/accounts/schemas";
import {
  HAIR_COLORS,
  HAIR_STYLES,
  OUTFIT_COLORS,
  SKIN_TONES,
} from "@/components/avatar/appearance";

const profileSchema = z.object({
  fullName: fullNameSchema,
  weeklyCapacity: weeklyCapacitySchema,
});

const appearanceSchema = z.object({
  skin: z.coerce.number().int().min(0).max(SKIN_TONES.length - 1),
  hairStyle: z.enum(HAIR_STYLES),
  hairColor: z.coerce.number().int().min(0).max(HAIR_COLORS.length - 1),
  outfit: z.coerce.number().int().min(0).max(OUTFIT_COLORS.length - 1),
});

const SESSION_EXPIRED: ActionState = { ok: false, message: "Sua sessão expirou. Entre de novo." };

export async function updateProfile(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const me = await getActionMember();
  if (!me) return SESSION_EXPIRED;

  const parsed = profileSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { ok: false, fieldErrors: fieldErrorsOf(parsed.error) };

  const supabase = await createClient();
  const { error } = await supabase
    .from("profiles")
    .update({ full_name: parsed.data.fullName, weekly_capacity: parsed.data.weeklyCapacity })
    .eq("id", me.id);
  if (error) return { ok: false, message: friendlyDbError(error) };

  revalidatePath("/", "layout");
  return { ok: true, message: "Perfil salvo." };
}

export async function updateAvatar(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const me = await getActionMember();
  if (!me) return SESSION_EXPIRED;

  const parsed = appearanceSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { ok: false, message: "Escolha uma opção válida para cada item." };

  const supabase = await createClient();
  // Mantém os itens da loja que a pessoa já está usando.
  const avatar = { ...parsed.data, ...Object.fromEntries(ITEM_SLOTS.map((slot) => [slot, me.avatar[slot]])) };
  const { error } = await supabase.from("profiles").update({ avatar }).eq("id", me.id);
  if (error) return { ok: false, message: friendlyDbError(error) };

  revalidatePath("/", "layout");
  return { ok: true, message: "Avatar salvo." };
}
