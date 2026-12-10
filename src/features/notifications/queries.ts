import "server-only";
import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import type { AppNotification } from "./model";

export async function listMyNotifications(limit = 60): Promise<AppNotification[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("notifications")
    .select("id, kind, title, body, href, read_at, email_status, created_at")
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) {
    console.error("[notifications] list:", error.code, error.message);
    throw new Error("Não foi possível carregar os avisos.");
  }
  return (data as AppNotification[]) ?? [];
}

/** Quantos avisos não lidos. Nunca derruba a página: em caso de erro, 0. */
export const countUnread = cache(async (): Promise<number> => {
  const supabase = await createClient();
  const { count, error } = await supabase
    .from("notifications")
    .select("id", { count: "exact", head: true })
    .is("read_at", null);
  return error ? 0 : (count ?? 0);
});

/** Preferência de e-mail do próprio integrante (true se ainda não existir a coluna). */
export async function getEmailPreference(profileId: string): Promise<boolean> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("profiles").select("email_notifications").eq("id", profileId).maybeSingle();
  if (error || !data) return true;
  return data.email_notifications !== false;
}
