import "server-only";
import { createClient } from "@/lib/supabase/server";
import type { Deposit, Expense, ExpenseCategory, FinanceSettings } from "./model";

function fail(where: string, error: { code?: string; message?: string }): never {
  console.error(`[financeiro] ${where}:`, error.code, error.message);
  throw new Error("Não foi possível carregar o financeiro.");
}

const MISSING = new Set(["PGRST205", "42P01"]);

/** Diz se a migration do financeiro já foi rodada (sem travar o resto do site). */
export async function financeReady(): Promise<boolean> {
  const supabase = await createClient();
  const { error } = await supabase.from("finance_deposits").select("id").limit(0);
  if (error && MISSING.has(error.code ?? "")) return false;
  return true;
}

export async function getFinance(): Promise<{ settings: FinanceSettings; deposits: Deposit[]; expenses: Expense[] }> {
  const supabase = await createClient();
  const [s, d, e] = await Promise.all([
    supabase.from("finance_settings").select("goal, first_month, last_month").maybeSingle(),
    supabase.from("finance_deposits").select("id, profile_id, month, amount, paid_on, note, created_at").is("archived_at", null).order("paid_on", { ascending: false }),
    supabase.from("finance_expenses").select("id, spent_on, description, category, amount, paid_by, note, created_at").is("archived_at", null).order("spent_on", { ascending: false }),
  ]);
  if (s.error) fail("meta", s.error);
  if (d.error) fail("depósitos", d.error);
  if (e.error) fail("gastos", e.error);
  return {
    settings: s.data
      ? { goal: Number(s.data.goal), first_month: s.data.first_month, last_month: s.data.last_month }
      : { goal: 2000, first_month: "2026-12-01", last_month: "2027-06-01" },
    deposits: (d.data ?? []).map((r) => ({ ...r, amount: Number(r.amount) })),
    expenses: (e.data ?? []).map((r) => ({ ...r, amount: Number(r.amount), category: r.category as ExpenseCategory })),
  };
}
