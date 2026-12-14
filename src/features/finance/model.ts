// Contas do financeiro (as mesmas da planilha do grupo). Sem servidor: testável.

export const EXPENSE_CATEGORIES = ["impressao", "materiais", "brindes", "blind_test", "transporte", "alimentacao", "design", "outros"] as const;
export type ExpenseCategory = (typeof EXPENSE_CATEGORIES)[number];
export const CATEGORY_LABELS: Record<ExpenseCategory, string> = {
  impressao: "Impressão / Gráfica",
  materiais: "Materiais",
  brindes: "Brindes e amostras",
  blind_test: "Blind test / Degustação",
  transporte: "Transporte",
  alimentacao: "Alimentação",
  design: "Design / Book",
  outros: "Outros",
};

export type FinanceSettings = { goal: number; first_month: string; last_month: string };
export type Deposit = { id: string; profile_id: string; month: string; amount: number; paid_on: string; note: string; created_at: string };
export type Expense = { id: string; spent_on: string; description: string; category: ExpenseCategory; amount: number; paid_by: string | null; note: string; created_at: string };

const MONTHS = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];

/** "2026-12-01" → "Dez/2026". */
export function monthLabel(month: string): string {
  return `${MONTHS[Number(month.slice(5, 7)) - 1]}/${month.slice(0, 4)}`;
}

/** Primeiros dias de cada mês, do primeiro ao último (inclusive). */
export function monthRange(first: string, last: string): string[] {
  const out: string[] = [];
  let y = Number(first.slice(0, 4));
  let m = Number(first.slice(5, 7));
  const end = last.slice(0, 7);
  for (let guard = 0; guard < 60; guard++) {
    const key = `${y}-${String(m).padStart(2, "0")}`;
    if (key > end) break;
    out.push(`${key}-01`);
    if (++m > 12) { m = 1; y++; }
  }
  return out;
}

export const money = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

export type MonthRow = { month: string; collected: number; cumulative: number; contributors: number; pending: number | null; spent: number };

/**
 * Resumo por mês. "A registrar" conta quem ainda não tem depósito no mês, só
 * para meses que já começaram (os futuros ficam em branco).
 */
export function financeSummary(input: { settings: FinanceSettings; deposits: Deposit[]; expenses: Expense[]; memberIds: string[]; today: string }) {
  const { settings, deposits, expenses, memberIds, today } = input;
  const months = monthRange(settings.first_month, settings.last_month);
  const currentMonth = `${today.slice(0, 7)}-01`;
  let cumulative = 0;
  const rows: MonthRow[] = months.map((month) => {
    const ds = deposits.filter((d) => d.month === month);
    const collected = round(ds.reduce((s, d) => s + d.amount, 0));
    cumulative = round(cumulative + collected);
    const payers = new Set(ds.map((d) => d.profile_id));
    const spent = round(expenses.filter((e) => e.spent_on.slice(0, 7) === month.slice(0, 7)).reduce((s, e) => s + e.amount, 0));
    return {
      month,
      collected,
      cumulative,
      contributors: payers.size,
      pending: month <= currentMonth ? memberIds.filter((id) => !payers.has(id)).length : null,
      spent,
    };
  });

  const collected = round(deposits.reduce((s, d) => s + d.amount, 0));
  const spent = round(expenses.reduce((s, e) => s + e.amount, 0));
  const byMember = new Map<string, { total: number; byMonth: Map<string, number> }>();
  for (const d of deposits) {
    const entry = byMember.get(d.profile_id) ?? { total: 0, byMonth: new Map() };
    entry.total = round(entry.total + d.amount);
    entry.byMonth.set(d.month, round((entry.byMonth.get(d.month) ?? 0) + d.amount));
    byMember.set(d.profile_id, entry);
  }
  return {
    months,
    rows,
    collected,
    spent,
    balance: round(collected - spent),
    goalProgress: settings.goal > 0 ? Math.min(1, collected / settings.goal) : 0,
    byMember,
  };
}

function round(n: number) {
  return Math.round(n * 100) / 100;
}

/** "2026-12-01" → "01/12/2026" (data sem hora: não passa por fuso). */
export function dayLabel(date: string): string {
  return `${date.slice(8, 10)}/${date.slice(5, 7)}/${date.slice(0, 4)}`;
}
