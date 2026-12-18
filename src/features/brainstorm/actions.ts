"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { getActionMember } from "@/lib/auth";
import { friendlyDbError } from "@/lib/errors";
import type { ActionState } from "@/lib/types";
import { fieldErrorsOf } from "@/features/accounts/schemas";
import { IDEA_STATUSES } from "./model";

const NOT_LOGGED: ActionState = { ok: false, message: "Sua sessão expirou. Entre de novo." };
const MISSING = "O brainstorm ainda não está no banco. Rode o arquivo 20261218000009_brainstorm.sql no Supabase.";
const id = z.string().uuid();

const ideaSchema = z.object({
  title: z.string().trim().min(3, "Escreva a ideia (mínimo 3 letras).").max(120, "Use até 120 caracteres."),
  details: z.string().trim().max(1000, "Use até 1000 caracteres.").default(""),
  tag: z.string().trim().max(30, "Use até 30 caracteres.").default(""),
});

function done(message: string): ActionState {
  revalidatePath("/brainstorm");
  return { ok: true, message };
}

export async function createIdea(_p: ActionState, fd: FormData): Promise<ActionState> {
  if (!(await getActionMember())) return NOT_LOGGED;
  const parsed = ideaSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { ok: false, fieldErrors: fieldErrorsOf(parsed.error) };
  const supabase = await createClient();
  const { error } = await supabase.from("ideas").insert(parsed.data);
  if (error) return { ok: false, message: error.code === "PGRST205" ? MISSING : friendlyDbError(error) };
  return done("Ideia na nuvem!");
}

/** Nota de viabilidade (1 a 5). Zero tira o voto. */
export async function voteIdea(ideaId: string, score: number): Promise<ActionState> {
  const me = await getActionMember();
  if (!me) return NOT_LOGGED;
  if (!id.safeParse(ideaId).success || !Number.isInteger(score) || score < 0 || score > 5) return { ok: false, message: "Nota inválida." };
  const supabase = await createClient();
  if (score === 0) {
    const { error } = await supabase.from("idea_votes").delete().eq("idea_id", ideaId).eq("profile_id", me.id);
    if (error) return { ok: false, message: friendlyDbError(error) };
    return done("Voto retirado.");
  }
  // Sem "upsert": o banco só deixa mudar a nota (não a ideia nem o dono do voto).
  const { data: updated, error: updateError } = await supabase
    .from("idea_votes")
    .update({ score, updated_at: new Date().toISOString() })
    .eq("idea_id", ideaId)
    .eq("profile_id", me.id)
    .select("idea_id");
  if (updateError) return { ok: false, message: friendlyDbError(updateError) };
  if (!updated?.length) {
    const { error } = await supabase.from("idea_votes").insert({ idea_id: ideaId, score });
    if (error) return { ok: false, message: friendlyDbError(error) };
  }
  return done("Nota salva.");
}

export async function setIdeaStatus(ideaId: string, status: string): Promise<ActionState> {
  if (!(await getActionMember())) return NOT_LOGGED;
  const parsed = z.enum(IDEA_STATUSES).safeParse(status);
  if (!id.safeParse(ideaId).success || !parsed.success) return { ok: false, message: "Escolha válida." };
  const supabase = await createClient();
  const { error } = await supabase.from("ideas").update({ status: parsed.data }).eq("id", ideaId);
  if (error) return { ok: false, message: friendlyDbError(error) };
  return done(parsed.data === "aprovada" ? "Ideia aprovada." : parsed.data === "descartada" ? "Ideia descartada." : "Ideia reaberta.");
}

export async function archiveIdea(ideaId: string): Promise<ActionState> {
  if (!(await getActionMember())) return NOT_LOGGED;
  if (!id.safeParse(ideaId).success) return { ok: false, message: "Ideia inválida." };
  const supabase = await createClient();
  const { error } = await supabase.from("ideas").update({ archived_at: new Date().toISOString() }).eq("id", ideaId);
  if (error) return { ok: false, message: friendlyDbError(error) };
  return done("Ideia retirada da nuvem. Ela continua no histórico.");
}

/** Transforma a ideia numa missão sem responsável (ninguém recebe tarefa sozinho). */
export async function ideaToMission(ideaId: string): Promise<ActionState<{ id: string }>> {
  if (!(await getActionMember())) return { ok: false, message: NOT_LOGGED.message };
  if (!id.safeParse(ideaId).success) return { ok: false, message: "Ideia inválida." };
  const supabase = await createClient();
  const { data: idea } = await supabase.from("ideas").select("title, details, mission_id").eq("id", ideaId).maybeSingle();
  if (!idea) return { ok: false, message: "Ideia não encontrada." };
  if (idea.mission_id) return { ok: true, message: "Essa ideia já virou missão.", data: { id: idea.mission_id } };
  const title = idea.title.length >= 3 ? idea.title : `Ideia: ${idea.title}`;
  const { data: mission, error } = await supabase
    .from("missions")
    .insert({ title, description: [idea.details, "Veio do brainstorm."].filter(Boolean).join("\n\n") })
    .select("id")
    .single();
  if (error || !mission) return { ok: false, message: friendlyDbError(error) };
  await supabase.from("ideas").update({ mission_id: mission.id, status: "aprovada" }).eq("id", ideaId);
  revalidatePath("/missoes");
  revalidatePath("/brainstorm");
  return { ok: true, message: "Virou missão! Ela está sem responsável no quadro.", data: { id: mission.id } };
}
