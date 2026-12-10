import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { PROFILE_COLUMNS, type Profile } from "@/lib/types";
import { normalizeAppearance } from "@/components/avatar/appearance";

export function toProfile(row: Record<string, unknown>): Profile {
  return { ...(row as unknown as Profile), avatar: normalizeAppearance(row.avatar) };
}

/** Perfil do usuário logado (uma consulta por requisição). */
export const getCurrentProfile = cache(async (): Promise<Profile | null> => {
  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  const userId = claims?.claims?.sub;
  if (!userId) return null;

  const { data } = await supabase
    .from("profiles")
    .select(PROFILE_COLUMNS)
    .eq("id", userId)
    .maybeSingle();

  if (!data || !data.is_active) return null;
  return toProfile(data);
});

/** Exige integrante ativo. Também força a troca da senha provisória. */
export async function requireMember(options: { allowPendingPassword?: boolean } = {}) {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login");
  if (profile.must_change_password && !options.allowPendingPassword) redirect("/trocar-senha");
  return profile;
}

/** Para Server Actions: retorna o perfil ou null, sem redirecionar. */
export async function getActionMember() {
  const profile = await getCurrentProfile();
  if (!profile || profile.must_change_password) return null;
  return profile;
}
