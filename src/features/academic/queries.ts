import "server-only";
import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import type { Deliverable, GuidanceItem, GuidanceSession, LibraryLink, Subject } from "./model";

function fail(where: string, error: { code?: string; message?: string }): never {
  console.error(`[academic] ${where}:`, error.code, error.message);
  throw new Error("Não foi possível carregar os dados.");
}

const toDeliverable = (d: Deliverable): Deliverable => ({
  ...d,
  weight: Number(d.weight),
  grade: d.grade === null ? null : Number(d.grade),
});

export const listSubjects = cache(async (options: { includeArchived?: boolean } = {}): Promise<Subject[]> => {
  const supabase = await createClient();
  let q = supabase.from("subjects").select("id, name, professor_name, color, archived_at, created_at").order("name");
  if (!options.includeArchived) q = q.is("archived_at", null);
  const { data, error } = await q;
  if (error) fail("listSubjects", error);
  return data ?? [];
});

export async function getSubject(id: string): Promise<Subject | null> {
  const supabase = await createClient();
  const { data } = await supabase.from("subjects").select("id, name, professor_name, color, archived_at, created_at").eq("id", id).maybeSingle();
  return data;
}

const DELIVERABLE_COLUMNS =
  "id, subject_id, title, description, weight, due_date, status, delivered_at, grade, region, archived_at, created_at";

export const listDeliverables = cache(async (): Promise<Deliverable[]> => {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("deliverables")
    .select(DELIVERABLE_COLUMNS)
    .is("archived_at", null)
    .order("due_date", { ascending: true, nullsFirst: false });
  if (error) fail("listDeliverables", error);
  return (data ?? []).map(toDeliverable);
});

export async function getDeliverable(id: string): Promise<Deliverable | null> {
  const supabase = await createClient();
  const { data } = await supabase.from("deliverables").select(DELIVERABLE_COLUMNS).eq("id", id).maybeSingle();
  return data ? toDeliverable(data) : null;
}

const SESSION_COLUMNS = "id, subject_id, professor_name, meeting_at, location, notes, archived_at, created_by, created_at";

export const listGuidanceSessions = cache(async (): Promise<GuidanceSession[]> => {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("guidance_sessions")
    .select(SESSION_COLUMNS)
    .is("archived_at", null)
    .order("meeting_at", { ascending: false });
  if (error) fail("listGuidanceSessions", error);
  return data ?? [];
});

export async function getGuidanceSession(id: string): Promise<{ session: GuidanceSession; items: GuidanceItem[] } | null> {
  const supabase = await createClient();
  const [{ data: session }, { data: items }] = await Promise.all([
    supabase.from("guidance_sessions").select(SESSION_COLUMNS).eq("id", id).maybeSingle(),
    supabase.from("guidance_items").select("id, session_id, body, mission_id, created_at").eq("session_id", id).order("created_at"),
  ]);
  return session ? { session, items: items ?? [] } : null;
}

export const listLinks = cache(async (): Promise<LibraryLink[]> => {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("library_links")
    .select("id, title, url, category, subject_id, deliverable_id, created_by, created_at")
    .order("created_at", { ascending: false });
  if (error) fail("listLinks", error);
  return (data as LibraryLink[]) ?? [];
});
