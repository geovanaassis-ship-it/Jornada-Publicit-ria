"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { getActionMember } from "@/lib/auth";
import { friendlyDbError } from "@/lib/errors";
import type { ActionState } from "@/lib/types";
import { fieldErrorsOf } from "@/features/accounts/schemas";
import { EXPENSE_CATEGORIES } from "./model";

const NOT_LOGGED: ActionState = { ok: false, message: "Sua sessão expirou. Entre de novo." };
const MISSING = "O financeiro ainda não está no banco. Rode o arquivo 20261214000008_finance.sql no Supabase.";
const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Informe a data.");
const amount = z.coerce
  .number({ message: "Informe o valor." })
  .positive("O valor precisa ser maior que zero.")
  .max(100000, "Valor alto demais.")
  .transform((n) => Math.round(n * 100) / 100);
const note = z.string().trim().max(500, "Use até 500 caracteres.").default("");

const depositSchema = z.object({
  profile_id: z.string().uuid("Escolha quem depositou."),
  month: z.string().regex(/^\d{4}-\d{2}-01$/, "Escolha o mês."),
  amount,
  paid_on: date,
  note,
});

const expenseSchema = z.object({
  spent_on: date,
  description: z.string().trim().min(3, "Descreva o gasto (mínimo 3 letras).").max(200, "Use até 200 caracteres."),
  category: z.enum(EXPENSE_CATEGORIES, { message: "Escolha a categoria." }),
  amount,
  paid_by: z.union([z.literal("").transform(() => null), z.string().uuid()]),
  note,
});

function parseForm(fd: FormData) {
  // Aceita vírgula decimal ("12,50").
  const raw = Object.fromEntries(fd);
  if (typeof raw.amount === "string") raw.amount = raw.amount.replace(/\./g, "").replace(",", ".");
  return raw;
}

async function insert(table: "finance_deposits" | "finance_expenses", values: Record<string, unknown>, ok: string): Promise<ActionState> {
  const supabase = await createClient();
  const { error } = await supabase.from(table).insert(values);
  if (error) {
    if (error.code === "PGRST205" || error.code === "42P01") return { ok: false, message: MISSING };
    return { ok: false, message: friendlyDbError(error) };
  }
  revalidatePath("/financeiro");
  return { ok: true, message: ok };
}

export async function createDeposit(_p: ActionState, fd: FormData): Promise<ActionState> {
  if (!(await getActionMember())) return NOT_LOGGED;
  const parsed = depositSchema.safeParse(parseForm(fd));
  if (!parsed.success) return { ok: false, fieldErrors: fieldErrorsOf(parsed.error) };
  return insert("finance_deposits", parsed.data, "Depósito registrado.");
}

export async function createExpense(_p: ActionState, fd: FormData): Promise<ActionState> {
  if (!(await getActionMember())) return NOT_LOGGED;
  const parsed = expenseSchema.safeParse(parseForm(fd));
  if (!parsed.success) return { ok: false, fieldErrors: fieldErrorsOf(parsed.error) };
  return insert("finance_expenses", parsed.data, "Gasto registrado.");
}

/** Lançamento errado não é apagado: sai das contas e fica no histórico. */
export async function archiveEntry(kind: "deposit" | "expense", id: string): Promise<ActionState> {
  if (!(await getActionMember())) return NOT_LOGGED;
  if (!z.string().uuid().safeParse(id).success) return { ok: false, message: "Registro inválido." };
  const supabase = await createClient();
  const { error } = await supabase
    .from(kind === "deposit" ? "finance_deposits" : "finance_expenses")
    .update({ archived_at: new Date().toISOString() })
    .eq("id", id);
  if (error) return { ok: false, message: friendlyDbError(error) };
  revalidatePath("/financeiro");
  return { ok: true, message: "Lançamento retirado das contas. Ele continua no histórico." };
}

export async function updateGoal(_p: ActionState, fd: FormData): Promise<ActionState> {
  const me = await getActionMember();
  if (!me) return NOT_LOGGED;
  if (!me.can_manage_accounts) return { ok: false, message: "Só gestores mudam a meta." };
  const parsed = z.object({ amount }).safeParse(parseForm(fd));
  if (!parsed.success) return { ok: false, fieldErrors: { amount: parsed.error.issues[0]?.message ?? "Valor inválido." } };
  const supabase = await createClient();
  const { error } = await supabase.from("finance_settings").update({ goal: parsed.data.amount }).eq("id", true);
  if (error) return { ok: false, message: friendlyDbError(error) };
  revalidatePath("/financeiro");
  return { ok: true, message: "Meta atualizada." };
}
