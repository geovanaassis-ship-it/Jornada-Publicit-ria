import "server-only";
import { createClient } from "@/lib/supabase/server";
import type { Idea, Vote } from "./model";

const MISSING = new Set(["PGRST205", "42P01"]);

/** null = a migration do brainstorm ainda não foi rodada. */
export async function listIdeas(): Promise<{ ideas: Idea[]; votes: Vote[] } | null> {
  const supabase = await createClient();
  const [i, v] = await Promise.all([
    supabase.from("ideas").select("id, title, details, tag, status, mission_id, created_by, created_at").is("archived_at", null).order("created_at"),
    supabase.from("idea_votes").select("idea_id, profile_id, score"),
  ]);
  if (i.error && MISSING.has(i.error.code ?? "")) return null;
  if (i.error || v.error) {
    console.error("[brainstorm]", i.error?.message ?? v.error?.message);
    throw new Error("Não foi possível carregar o brainstorm.");
  }
  return { ideas: (i.data ?? []) as Idea[], votes: v.data ?? [] };
}
