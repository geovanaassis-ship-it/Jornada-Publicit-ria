import "server-only";
import { createClient } from "@/lib/supabase/server";
import type { CompletedMission } from "./model";

/** Missões concluídas desde a data (inclui as arquivadas depois de prontas). */
export async function listCompletedSince(sinceIso: string): Promise<CompletedMission[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("missions")
    .select("id, owner_id, due_date, completed_at, mission_collaborators(profile_id)")
    .eq("status", "concluida")
    .gte("completed_at", sinceIso)
    .order("completed_at");
  if (error) {
    console.error("[insights] missões:", error.code, error.message);
    throw new Error("Não foi possível carregar os indicadores.");
  }
  return (data ?? []).map((m) => ({
    id: m.id,
    owner_id: m.owner_id,
    due_date: m.due_date,
    completed_at: m.completed_at as string,
    collaborator_ids: (m.mission_collaborators ?? []).map((c: { profile_id: string }) => c.profile_id),
  }));
}

export async function listCommentsSince(sinceIso: string): Promise<{ author_id: string | null; created_at: string }[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("mission_comments").select("author_id, created_at").gte("created_at", sinceIso);
  if (error) {
    console.error("[insights] comentários:", error.code, error.message);
    throw new Error("Não foi possível carregar os indicadores.");
  }
  return data ?? [];
}
