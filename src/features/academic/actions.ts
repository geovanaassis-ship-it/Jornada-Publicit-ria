"use server";

import { scheduleEmailDelivery } from "@/features/notifications/delivery";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { getActionMember } from "@/lib/auth";
import { friendlyDbError } from "@/lib/errors";
import type { ActionState } from "@/lib/types";
import { fieldErrorsOf } from "@/features/accounts/schemas";
import { deliverableSchema, guidanceItemSchema, guidanceSchema, linkSchema, subjectSchema } from "./schemas";

const NOT_LOGGED = { ok: false, message: "Sua sessão expirou. Entre de novo." } as const;
const idSchema = z.string().uuid();
const form = (fd: FormData) => Object.fromEntries(fd);

function refreshAll() {
  for (const p of ["/disciplinas", "/entregaveis", "/orientacoes", "/calendario", "/biblioteca", "/inicio"]) revalidatePath(p, "layout");
}

async function guard<T = undefined>(id?: string): Promise<ActionState<T> | null> {
  if (!(await getActionMember())) return { ...NOT_LOGGED };
  if (id !== undefined && !idSchema.safeParse(id).success) return { ok: false, message: "Registro inválido." };
  return null;
}

type Table = "subjects" | "deliverables" | "guidance_sessions";

async function insertRow(table: Table, values: Record<string, unknown>, okMessage: string): Promise<ActionState<{ id: string }>> {
  const supabase = await createClient();
  const { data, error } = await supabase.from(table).insert(values).select("id").single();
  if (error || !data) return { ok: false, message: friendlyDbError(error) };
  refreshAll();
  scheduleEmailDelivery();
  return { ok: true, message: okMessage, data: { id: data.id } };
}

async function updateRow(table: Table, id: string, values: Record<string, unknown>, okMessage: string): Promise<ActionState> {
  const supabase = await createClient();
  const { error } = await supabase.from(table).update(values).eq("id", id);
  if (error) return { ok: false, message: friendlyDbError(error) };
  refreshAll();
  return { ok: true, message: okMessage };
}

// Disciplinas -----------------------------------------------------------------
export async function createSubject(_p: ActionState<{ id: string }>, fd: FormData): Promise<ActionState<{ id: string }>> {
  const denied = await guard<{ id: string }>();
  if (denied) return denied;
  const parsed = subjectSchema.safeParse(form(fd));
  if (!parsed.success) return { ok: false, fieldErrors: fieldErrorsOf(parsed.error) };
  return insertRow("subjects", parsed.data, "Disciplina criada.");
}

export async function updateSubject(id: string, _p: ActionState, fd: FormData): Promise<ActionState> {
  const denied = await guard(id);
  if (denied) return denied;
  const parsed = subjectSchema.safeParse(form(fd));
  if (!parsed.success) return { ok: false, fieldErrors: fieldErrorsOf(parsed.error) };
  return updateRow("subjects", id, parsed.data, "Disciplina salva.");
}

// Entregáveis -----------------------------------------------------------------
export async function createDeliverable(_p: ActionState<{ id: string }>, fd: FormData): Promise<ActionState<{ id: string }>> {
  const denied = await guard<{ id: string }>();
  if (denied) return denied;
  const parsed = deliverableSchema.safeParse(form(fd));
  if (!parsed.success) return { ok: false, fieldErrors: fieldErrorsOf(parsed.error) };
  return insertRow("deliverables", parsed.data, "Entregável criado.");
}

export async function updateDeliverable(id: string, _p: ActionState, fd: FormData): Promise<ActionState> {
  const denied = await guard(id);
  if (denied) return denied;
  const parsed = deliverableSchema.safeParse(form(fd));
  if (!parsed.success) return { ok: false, fieldErrors: fieldErrorsOf(parsed.error) };
  return updateRow("deliverables", id, parsed.data, "Entregável salvo.");
}

// Orientações -----------------------------------------------------------------
export async function createGuidance(_p: ActionState<{ id: string }>, fd: FormData): Promise<ActionState<{ id: string }>> {
  const denied = await guard<{ id: string }>();
  if (denied) return denied;
  const parsed = guidanceSchema.safeParse(form(fd));
  if (!parsed.success) return { ok: false, fieldErrors: fieldErrorsOf(parsed.error) };
  return insertRow("guidance_sessions", parsed.data, "Orientação registrada.");
}

export async function updateGuidance(id: string, _p: ActionState, fd: FormData): Promise<ActionState> {
  const denied = await guard(id);
  if (denied) return denied;
  const parsed = guidanceSchema.safeParse(form(fd));
  if (!parsed.success) return { ok: false, fieldErrors: fieldErrorsOf(parsed.error) };
  return updateRow("guidance_sessions", id, parsed.data, "Orientação salva.");
}

export async function addGuidanceItem(sessionId: string, _p: ActionState, fd: FormData): Promise<ActionState> {
  const denied = await guard(sessionId);
  if (denied) return denied;
  const parsed = guidanceItemSchema.safeParse(form(fd));
  if (!parsed.success) return { ok: false, fieldErrors: fieldErrorsOf(parsed.error) };
  const supabase = await createClient();
  const { error } = await supabase.from("guidance_items").insert({ session_id: sessionId, body: parsed.data.body });
  if (error) return { ok: false, message: friendlyDbError(error) };
  revalidatePath(`/orientacoes/${sessionId}`);
  return { ok: true, message: "Encaminhamento anotado." };
}

export async function removeGuidanceItem(itemId: string): Promise<ActionState> {
  const denied = await guard(itemId);
  if (denied) return denied;
  const supabase = await createClient();
  const { data, error } = await supabase.from("guidance_items").delete().eq("id", itemId).select("session_id").maybeSingle();
  if (error) return { ok: false, message: friendlyDbError(error) };
  if (data) revalidatePath(`/orientacoes/${data.session_id}`);
  return { ok: true, message: "Encaminhamento removido." };
}

/** Transforma um encaminhamento da orientação em missão (sem responsável definido). */
export async function itemToMission(itemId: string): Promise<ActionState<{ missionId: string }>> {
  const denied = await guard<{ missionId: string }>(itemId);
  if (denied) return denied;
  const supabase = await createClient();
  const { data: item } = await supabase
    .from("guidance_items")
    .select("id, session_id, body, mission_id, guidance_sessions(professor_name)")
    .eq("id", itemId)
    .maybeSingle();
  if (!item) return { ok: false, message: "Encaminhamento não encontrado." };
  if (item.mission_id) return { ok: true, data: { missionId: item.mission_id }, message: "Esse encaminhamento já é uma missão." };

  const professor = (item.guidance_sessions as unknown as { professor_name: string } | null)?.professor_name;
  const title = item.body.length > 140 ? `${item.body.slice(0, 137)}...` : item.body;
  const { data: mission, error } = await supabase
    .from("missions")
    .insert({
      title: title.length >= 3 ? title : `Orientação: ${title}`,
      description: `Encaminhamento da orientação${professor ? ` com ${professor}` : ""}:\n${item.body}`,
      position: Date.now() / 1000,
    })
    .select("id")
    .single();
  if (error || !mission) return { ok: false, message: friendlyDbError(error, "Não foi possível criar a missão.") };
  await supabase.from("guidance_items").update({ mission_id: mission.id }).eq("id", itemId);
  revalidatePath(`/orientacoes/${item.session_id}`);
  revalidatePath("/missoes");
  revalidatePath("/inicio");
  scheduleEmailDelivery();
  return { ok: true, data: { missionId: mission.id }, message: "Missão criada a partir da orientação." };
}

// Arquivar --------------------------------------------------------------------
export async function setArchived(table: Table, id: string, archived: boolean): Promise<ActionState> {
  if (!["subjects", "deliverables", "guidance_sessions"].includes(table)) return { ok: false, message: "Registro inválido." };
  const denied = await guard(id);
  if (denied) return denied;
  return updateRow(table, id, { archived_at: archived ? new Date().toISOString() : null }, archived ? "Arquivado." : "Restaurado.");
}

// Biblioteca ------------------------------------------------------------------
export async function createLink(_p: ActionState, fd: FormData): Promise<ActionState> {
  const denied = await guard();
  if (denied) return denied;
  const parsed = linkSchema.safeParse(form(fd));
  if (!parsed.success) return { ok: false, fieldErrors: fieldErrorsOf(parsed.error) };
  const supabase = await createClient();
  const { error } = await supabase.from("library_links").insert(parsed.data);
  if (error) return { ok: false, message: friendlyDbError(error) };
  refreshAll();
  return { ok: true, message: "Link adicionado." };
}

export async function removeLink(id: string): Promise<ActionState> {
  const denied = await guard(id);
  if (denied) return denied;
  const supabase = await createClient();
  const { error } = await supabase.from("library_links").delete().eq("id", id);
  if (error) return { ok: false, message: friendlyDbError(error) };
  refreshAll();
  return { ok: true, message: "Link removido." };
}
