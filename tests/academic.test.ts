import { describe, expect, it } from "vitest";
import { buildCalendarEvents, monthGrid, parseMonth, shiftMonth, weightSummary } from "@/features/academic/model";

describe("pesos da disciplina", () => {
  it("soma pesos, entregues e média ponderada", () => {
    const s = weightSummary([
      { weight: 30, status: "entregue", grade: 9 },
      { weight: 20, status: "entregue", grade: 6 },
      { weight: 50, status: "pendente", grade: null },
    ]);
    expect(s).toEqual({ total: 100, delivered: 50, average: 7.8, overWeight: false });
  });
  it("avisa quando os pesos passam de 100%", () => {
    expect(weightSummary([{ weight: 70, status: "pendente", grade: null }, { weight: 40, status: "pendente", grade: null }]).overWeight).toBe(true);
  });
});

describe("calendário", () => {
  it("monta as semanas de dezembro de 2026 (começa numa terça)", () => {
    const weeks = monthGrid(2026, 12);
    expect(weeks[0][0]).toEqual({ date: "2026-11-29", inMonth: false });
    expect(weeks[0][2]).toEqual({ date: "2026-12-01", inMonth: true });
    expect(weeks.at(-1)!.at(-1)!.date).toBe("2027-01-02");
    expect(weeks).toHaveLength(5);
  });
  it("converte o horário da orientação para Brasília", () => {
    const ev = buildCalendarEvents({ missions: [], deliverables: [], sessions: [{ id: "s", professor_name: "Silva", meeting_at: "2026-12-11T01:30:00Z" }] });
    expect(ev[0]).toMatchObject({ date: "2026-12-10", time: "22:30" });
  });
  it("lê e navega entre meses", () => {
    expect(parseMonth("2026-02", "2026-12-10")).toEqual({ year: 2026, month: 2 });
    expect(parseMonth("2026-13", "2026-12-10")).toEqual({ year: 2026, month: 12 });
    expect(shiftMonth(2026, 12, 1)).toBe("2027-01");
    expect(shiftMonth(2026, 1, -1)).toBe("2025-12");
  });
});

import { deliverableSchema, guidanceSchema, linkSchema, toLocalInput } from "@/features/academic/schemas";
describe("formulários acadêmicos", () => {
  it("aceita peso e nota com vírgula", () => {
    const r = deliverableSchema.safeParse({ title: "Relatório", weight: "12,5", grade: "8,75", subject_id: "", due_date: "", region: "" });
    expect(r.success && r.data).toMatchObject({ weight: 12.5, grade: 8.75, subject_id: null, region: null });
  });
  it("trata o horário da orientação como horário de Brasília", () => {
    const r = guidanceSchema.parse({ professor_name: "Silva", meeting_at: "2026-12-10T19:00", subject_id: "" });
    expect(r.meeting_at).toBe("2026-12-10T22:00:00.000Z");
    expect(toLocalInput(r.meeting_at)).toBe("2026-12-10T19:00");
  });
  it("recusa links que não são http(s)", () => {
    expect(linkSchema.safeParse({ title: "x x", url: "javascript:alert(1)" }).success).toBe(false);
    expect(linkSchema.safeParse({ title: "Drive", url: "https://drive.google.com/a" }).success).toBe(true);
  });
});

describe("splitByNow", () => {
  it("separa futuras (mais próxima primeiro) de passadas (mais recente primeiro)", async () => {
    const { splitByNow } = await import("@/features/academic/time");
    const now = new Date("2026-12-10T15:00:00Z");
    const items = [
      { id: "a", meeting_at: "2026-12-01T13:00:00Z" },
      { id: "b", meeting_at: "2026-12-20T13:00:00Z" },
      { id: "c", meeting_at: "2026-12-12T13:00:00Z" },
      { id: "d", meeting_at: "2026-12-08T13:00:00Z" },
    ];
    const { upcoming, past } = splitByNow(items, now);
    expect(upcoming.map((s) => s.id)).toEqual(["c", "b"]);
    expect(past.map((s) => s.id)).toEqual(["d", "a"]);
  });
});
