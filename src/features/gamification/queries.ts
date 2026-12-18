import "server-only";
import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import { finishedLate } from "@/features/insights/model";
import type { MemberStats } from "./model";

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

/** Números de cada integrante para as conquistas. */
export const listMemberStats = cache(async (): Promise<Map<string, MemberStats>> => {
  const supabase = await createClient();
  const [rewards, purchases, missions] = await Promise.all([
    supabase.from("rewards").select("profile_id, reason"),
    listPurchases(),
    supabase.from("missions").select("owner_id, due_date, completed_at").eq("status", "concluida"),
  ]);
  if (rewards.error) fail("ganhos", rewards.error);
  if (missions.error) fail("missões", missions.error);

  const stats = new Map<string, MemberStats>();
  const get = (id: string) => {
    let s = stats.get(id);
    if (!s) stats.set(id, (s = { completed: 0, helped: 0, comments: 0, ideas: 0, onTime: 0, purchases: 0 }));
    return s;
  };
  for (const r of rewards.data ?? []) {
    if (r.reason === "missao_concluida") get(r.profile_id).completed++;
    else if (r.reason === "missao_ajuda") get(r.profile_id).helped++;
    else if (r.reason === "comentario") get(r.profile_id).comments++;
    else if (r.reason === "ideia_aprovada") get(r.profile_id).ideas++;
  }
  for (const p of purchases) get(p.profile_id).purchases++;
  for (const m of missions.data ?? []) {
    if (m.owner_id && m.due_date && m.completed_at && !finishedLate({ due_date: m.due_date, completed_at: m.completed_at })) get(m.owner_id).onTime++;
  }
  return stats;
});
