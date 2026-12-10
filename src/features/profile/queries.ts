import "server-only";
import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import { toProfile } from "@/lib/auth";
import { PROFILE_COLUMNS, type Profile } from "@/lib/types";

/** Integrantes visíveis ao usuário logado (RLS: só integrantes ativos veem). */
export const listMembers = cache(async (options: { includeInactive?: boolean } = {}): Promise<Profile[]> => {
  const supabase = await createClient();
  let query = supabase.from("profiles").select(PROFILE_COLUMNS).order("full_name");
  if (!options.includeInactive) query = query.eq("is_active", true);
  const { data, error } = await query;
  if (error) throw new Error("Não foi possível carregar a equipe.");
  return (data ?? []).map(toProfile);
});

export async function getMemberByNickname(nickname: string): Promise<Profile | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("profiles")
    .select(PROFILE_COLUMNS)
    .eq("nickname", nickname.toLowerCase())
    .maybeSingle();
  return data ? toProfile(data) : null;
}
