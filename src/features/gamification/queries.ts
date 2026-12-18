import "server-only";
import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import { finishedLate } from "@/features/insights/model";
import { listDeliverables } from "@/features/academic/queries";
import { journeyProgress } from "@/features/journey/progress";
import { EMPTY_STATS, earnedBadges, type Badge, type MemberStats } from "./model";

export type Balance = { profile_id: string; xp: number; coins: number; coins_earned: number; coins_spent: number; vouchers_left: number };

function fail(where: string, error: { code?: string; message?: string }): never {
  console.error(`[gamification] ${where}:`, error.code, error.message);
  throw new Error("Não foi possível carregar a jornada.");
}

export const listBalances = cache(async (): Promise<Balance[]> => {
  const supabase = await createClient();
  // "*" para funcionar antes e depois do SQL 014 (que traz os vales-roupa).
  const { data, error } = await supabase.from("member_balance").select("*");
  if (error) fail("saldos", error);
  return (data ?? []).map((b) => ({ ...b, vouchers_left: b.vouchers_left ?? 0 }));
});

export const listPurchases = cache(async (): Promise<{ profile_id: string; item_id: string }[]> => {
  const supabase = await createClient();
  const { data, error } = await supabase.from("purchases").select("profile_id, item_id");
  if (error) fail("compras", error);
  return data ?? [];
});

/** Números de cada integrante para as insígnias. */
export const listMemberStats = cache(async (): Promise<Map<string, MemberStats>> => {
  const supabase = await createClient();
  const [rewards, purchases, missions, ideas, votes, deposits] = await Promise.all([
    supabase.from("rewards").select("profile_id, reason"),
    listPurchases(),
    supabase.from("missions").select("owner_id, due_date, completed_at").eq("status", "concluida"),
    supabase.from("ideas").select("id, created_by"),
    supabase.from("idea_votes").select("profile_id, idea_id"),
    supabase.from("finance_deposits").select("profile_id, amount").is("archived_at", null),
  ]);
  if (rewards.error) fail("ganhos", rewards.error);
  if (missions.error) fail("missões", missions.error);
  // Brainstorm e Financeiro são opcionais: sem as tabelas, as insígnias deles ficam em zero.

  const stats = new Map<string, MemberStats>();
  const get = (id: string) => {
    let s = stats.get(id);
    if (!s) stats.set(id, (s = { ...EMPTY_STATS }));
    return s;
  };
  for (const r of rewards.data ?? []) {
    if (r.reason === "missao_concluida") get(r.profile_id).completed++;
    else if (r.reason === "missao_ajuda") get(r.profile_id).helped++;
    else if (r.reason === "comentario") get(r.profile_id).comments++;
    else if (r.reason === "ideia_aprovada") get(r.profile_id).ideas++;
  }
  for (const p of purchases) get(p.profile_id).purchases++;
  let first: { owner: string; at: string } | null = null;
  for (const m of missions.data ?? []) {
    if (m.owner_id && m.due_date && m.completed_at && !finishedLate({ due_date: m.due_date, completed_at: m.completed_at })) get(m.owner_id).onTime++;
    if (m.owner_id && m.completed_at && (!first || m.completed_at < first.at)) first = { owner: m.owner_id, at: m.completed_at };
  }
  if (first) get(first.owner).pioneer = 1;
  const author = new Map<string, string | null>();
  for (const i of ideas.data ?? []) {
    author.set(i.id, i.created_by);
    if (i.created_by) get(i.created_by).ideasSent++;
  }
  // Só contam notas em ideias de colegas.
  for (const v of votes.data ?? []) if (author.get(v.idea_id) !== v.profile_id) get(v.profile_id).votes++;
  for (const d of deposits.data ?? []) get(d.profile_id).deposited += Number(d.amount);
  return stats;
});

/** Insígnias conquistadas por integrante, das mais raras às mais comuns. Todo mundo vê as de todo mundo. */
export const listBadgesByMember = cache(async (): Promise<(profileId: string) => Badge[]> => {
  const [stats, deliverables] = await Promise.all([listMemberStats(), listDeliverables()]);
  const journey = journeyProgress(deliverables);
  const team = {
    regionsConquered: journey.regions.filter((r) => r.state === "conquistada" && r.total > 0).length,
    finished: journey.finished,
  };
  const of = (m: MemberStats) => earnedBadges(m, team).map(({ id, name, description, tier, icon }) => ({ id, name, description, tier, icon }));
  const byMember = new Map([...stats].map(([id, m]) => [id, of(m)]));
  const teamOnly = of(EMPTY_STATS);
  return (profileId) => byMember.get(profileId) ?? teamOnly;
});
