import "server-only";
import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import type { Mission, Workload } from "./model";

const MISSION_COLUMNS =
  "id, title, description, status, effort, owner_id, deliverable_id, due_date, position, created_by, completed_at, archived_at, created_at, updated_at, mission_collaborators(profile_id)";

type Row = Omit<Mission, "collaborator_ids"> & { mission_collaborators: { profile_id: string }[] | null };

function toMission(row: Row): Mission {
  const { mission_collaborators, ...rest } = row;
  return { ...rest, collaborator_ids: (mission_collaborators ?? []).map((c) => c.profile_id) };
}

/** Missões do quadro: abertas e as concluídas nos últimos 30 dias. */
export const listBoardMissions = cache(async (): Promise<Mission[]> => {
  const supabase = await createClient();
  const since = new Date(Date.now() - 30 * 86_400_000).toISOString();
  const { data, error } = await supabase
    .from("missions")
    .select(MISSION_COLUMNS)
    .is("archived_at", null)
    .or(`status.neq.concluida,completed_at.gte."${since}"`)
    .order("position");
  if (error) {
    console.error("[missions] listBoardMissions:", error.code, error.message);
    throw new Error("Não foi possível carregar as missões.");
  }
  return (data as unknown as Row[]).map(toMission);
});

/** Missões abertas em que a pessoa é responsável ou colaboradora. */
export async function listMemberMissions(profileId: string): Promise<{ owned: Mission[]; helping: Mission[] }> {
  const all = await listBoardMissions();
  const open = all.filter((m) => m.status !== "concluida");
  return {
    owned: open.filter((m) => m.owner_id === profileId),
    helping: open.filter((m) => m.owner_id !== profileId && m.collaborator_ids.includes(profileId)),
  };
}

export async function getMission(id: string): Promise<Mission | null> {
  const supabase = await createClient();
  const { data } = await supabase.from("missions").select(MISSION_COLUMNS).eq("id", id).maybeSingle();
  return data ? toMission(data as unknown as Row) : null;
}

export type MissionComment = { id: string; author_id: string | null; body: string; created_at: string };

export async function listComments(missionId: string): Promise<MissionComment[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("mission_comments")
    .select("id, author_id, body, created_at")
    .eq("mission_id", missionId)
    .order("created_at");
  return data ?? [];
}

export type ActivityEntry = {
  id: number;
  entity_type: string;
  entity_id: string;
  action: string;
  actor_id: string | null;
  changes: Record<string, unknown>;
  created_at: string;
};

export async function listMissionHistory(missionId: string): Promise<ActivityEntry[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("activity_log")
    .select("id, entity_type, entity_id, action, actor_id, changes, created_at")
    .eq("entity_type", "missions")
    .eq("entity_id", missionId)
    .order("created_at", { ascending: false })
    .limit(50);
  return (data as ActivityEntry[]) ?? [];
}

/** Atividade recente das missões (painel inicial). */
export async function listRecentActivity(limit = 8): Promise<ActivityEntry[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("activity_log")
    .select("id, entity_type, entity_id, action, actor_id, changes, created_at")
    .eq("entity_type", "missions")
    .order("created_at", { ascending: false })
    .limit(limit);
  return (data as ActivityEntry[]) ?? [];
}

export const listWorkload = cache(async (): Promise<Workload[]> => {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("member_workload")
    .select("profile_id, weekly_capacity, open_effort, open_missions, overdue_missions");
  if (error) {
    console.error("[missions] listWorkload:", error.code, error.message);
    throw new Error("Não foi possível calcular a carga da equipe.");
  }
  return data ?? [];
});
