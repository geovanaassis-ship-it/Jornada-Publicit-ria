import { describe, expect, it } from "vitest";
import { financeSummary, monthLabel, monthRange, type Deposit, type Expense } from "@/features/finance/model";

const settings = { goal: 2000, first_month: "2026-12-01", last_month: "2027-06-01" };
const dep = (profile_id: string, month: string, amount: number): Deposit => ({ id: `${profile_id}${month}`, profile_id, month, amount, paid_on: month, note: "", created_at: "" });
const exp = (spent_on: string, amount: number): Expense => ({ id: spent_on, spent_on, description: "x", category: "outros", amount, paid_by: null, note: "", created_at: "" });

describe("financeiro", () => {
  it("lista os meses da planilha", () => {
    const m = monthRange("2026-12-01", "2027-06-01");
    expect(m).toHaveLength(7);
    expect(m.map(monthLabel)).toEqual(["Dez/2026", "Jan/2027", "Fev/2027", "Mar/2027", "Abr/2027", "Mai/2027", "Jun/2027"]);
  });

  it("bate com a planilha: R$ 30 em dezembro, 5 a registrar, 1,5% da meta", () => {
    const s = financeSummary({ settings, deposits: [dep("a", "2026-12-01", 30)], expenses: [], memberIds: ["a", "b", "c", "d", "e", "f"], today: "2026-12-14" });
    expect(s.rows[0]).toMatchObject({ collected: 30, cumulative: 30, contributors: 1, pending: 5, spent: 0 });
    expect(s.rows[1].pending).toBeNull();
    expect(s.rows[6].cumulative).toBe(30);
    expect([s.collected, s.spent, s.balance, s.goalProgress]).toEqual([30, 0, 30, 0.015]);
    expect(s.byMember.get("a")?.total).toBe(30);
  });

  it("desconta os gastos do saldo e soma centavos sem erro", () => {
    const s = financeSummary({ settings, deposits: [dep("a", "2026-12-01", 0.1), dep("b", "2026-12-01", 0.2)], expenses: [exp("2026-12-20", 0.15)], memberIds: ["a", "b"], today: "2027-01-02" });
    expect(s.collected).toBe(0.3);
    expect(s.balance).toBe(0.15);
    expect(s.rows[0].spent).toBe(0.15);
    expect(s.rows[1].pending).toBe(2);
  });
});
