"use server";

import { scheduleEmailDelivery } from "@/features/notifications/delivery";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { getActionMember } from "@/lib/auth";
import { friendlyDbError } from "@/lib/errors";
import type { ActionState } from "@/lib/types";
import { fieldErrorsOf } from "@/features/accounts/schemas";
import { commentSchema, moveSchema, parseMissionForm } from "./schemas";

const NOT_LOGGED = { ok: false, message: "Sua sessão expirou. Entre de novo." } as const;
const idSchema = z.string().uuid();

function refresh(id?: string) {
  revalidatePath("/missoes");
  revalidatePath("/inicio");
  revalidatePath("/equipe", "layout");
  if (id) revalidatePath(`/missoes/${id}`);
}

/** Troca a lista de colaboradores (o responsável não entra como colaborador). */
async function syncCollaborators(
  supabase: Awaited<ReturnType<typeof createClient>>,
  missionId: string,
  wanted: string[],
  ownerId: string | null,
) {
  const target = new Set(wanted.filter((id) => id !== ownerId));
  const { data: current } = await supabase
    .from("mission_collaborators")
    .select("profile_id")
    .eq("mission_id", missionId);
  const have = new Set((current ?? []).map((c) => c.profile_id));
  const toAdd = [...target].filter((id) => !have.has(id));
  const toRemove = [...have].filter((id) => !target.has(id));
  if (toAdd.length) {
    const { error } = await supabase
      .from("mission_collaborators")
      .insert(toAdd.map((profile_id) => ({ mission_id: missionId, profile_id })));
    if (error) return error;
  }
  if (toRemove.length) {
    const { error } = await supabase
      .from("mission_collaborators")
      .delete()
      .eq("mission_id", missionId)
      .in("profile_id", toRemove);
    if (error) return error;
  }
  return null;
}

export async function createMission(_prev: ActionState<{ id: string }>, formData: FormData): Promise<ActionState<{ id: string }>> {
  if (!(await getActionMember())) return NOT_LOGGED;
  const parsed = parseMissionForm(formData);
  if (!parsed.success) return { ok: false, fieldErrors: fieldErrorsOf(parsed.error) };
  const { collaborator_ids, ...input } = parsed.data;

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("missions")
    .insert({ ...input, position: Date.now() / 1000 })
    .select("id")
    .single();
  if (error || !data) return { ok: false, message: friendlyDbError(error, "Não foi possível criar a missão.") };

  const collabError = await syncCollaborators(supabase, data.id, collaborator_ids, input.owner_id);
  refresh(data.id);
  scheduleEmailDelivery();
  if (collabError) return { ok: true, data: { id: data.id }, message: "Missão criada, mas os colaboradores não foram salvos." };
  return { ok: true, data: { id: data.id }, message: "Missão criada." };
}

export async function updateMission(id: string, _prev: ActionState, formData: FormData): Promise<ActionState> {
  if (!(await getActionMember())) return NOT_LOGGED;
  if (!idSchema.safeParse(id).success) return { ok: false, message: "Missão inválida." };
  const parsed = parseMissionForm(formData);
  if (!parsed.success) return { ok: false, fieldErrors: fieldErrorsOf(parsed.error) };
  const { collaborator_ids, ...input } = parsed.data;

  const supabase = await createClient();
  const { error } = await supabase.from("missions").update(input).eq("id", id);
  if (error) return { ok: false, message: friendlyDbError(error) };
  const collabError = await syncCollaborators(supabase, id, collaborator_ids, input.owner_id);
  refresh(id);
  if (collabError) return { ok: false, message: "A missão foi salva, mas os colaboradores não." };
  scheduleEmailDelivery();
  return { ok: true, message: "Missão salva." };
}

/** Arrastar no quadro: muda o status e a posição. */
export async function moveMission(input: { id: string; status: string; position: number }): Promise<ActionState> {
  if (!(await getActionMember())) return NOT_LOGGED;
  const parsed = moveSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: "Movimento inválido." };
  const supabase = await createClient();
  const { error } = await supabase
    .from("missions")
    .update({ status: parsed.data.status, position: parsed.data.position })
    .eq("id", parsed.data.id);
  if (error) return { ok: false, message: friendlyDbError(error, "Não foi possível mover a missão.") };
  refresh(parsed.data.id);
  return { ok: true };
}

export async function setMissionArchived(id: string, archived: boolean): Promise<ActionState> {
  if (!(await getActionMember())) return NOT_LOGGED;
  if (!idSchema.safeParse(id).success) return { ok: false, message: "Missão inválida." };
  const supabase = await createClient();
  const { error } = await supabase
    .from("missions")
    .update({ archived_at: archived ? new Date().toISOString() : null })
    .eq("id", id);
  if (error) return { ok: false, message: friendlyDbError(error) };
  refresh(id);
  return { ok: true, message: archived ? "Missão arquivada." : "Missão restaurada." };
}

export async function addComment(missionId: string, _prev: ActionState, formData: FormData): Promise<ActionState> {
  if (!(await getActionMember())) return NOT_LOGGED;
  if (!idSchema.safeParse(missionId).success) return { ok: false, message: "Missão inválida." };
  const parsed = commentSchema.safeParse({ body: formData.get("body") ?? "" });
  if (!parsed.success) return { ok: false, fieldErrors: fieldErrorsOf(parsed.error) };
  const supabase = await createClient();
  const { error } = await supabase.from("mission_comments").insert({ mission_id: missionId, body: parsed.data.body });
  if (error) return { ok: false, message: friendlyDbError(error, "Não foi possível comentar.") };
  revalidatePath(`/missoes/${missionId}`);
  scheduleEmailDelivery();
  return { ok: true, message: "Comentário publicado." };
}
