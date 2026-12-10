import { describe, expect, it } from "vitest";
import { brDate, completionsByWeek, contributions, finishedLate, lastWeeks, onTimeRate, weekStart } from "@/features/insights/model";

const m = (id: string, owner: string, due: string | null, completed: string, collab: string[] = []) => ({
  id,
  owner_id: owner,
  due_date: due,
  completed_at: completed,
  collaborator_ids: collab,
});

describe("indicadores", () => {
  it("usa o dia de Brasília", () => {
    expect(brDate("2026-12-10T02:00:00Z")).toBe("2026-12-09");
  });

  it("semanas começam na segunda", () => {
    expect(weekStart("2026-12-10")).toBe("2026-12-07"); // quinta
    expect(weekStart("2026-12-13")).toBe("2026-12-07"); // domingo
    expect(lastWeeks("2026-12-10", 3)).toEqual(["2026-11-23", "2026-11-30", "2026-12-07"]);
  });

  it("atraso compara a data de conclusão em Brasília com o prazo", () => {
    expect(finishedLate({ due_date: "2026-12-09", completed_at: "2026-12-10T02:00:00Z" })).toBe(false);
    expect(finishedLate({ due_date: "2026-12-09", completed_at: "2026-12-10T15:00:00Z" })).toBe(true);
    expect(finishedLate({ due_date: null, completed_at: "2026-12-10T15:00:00Z" })).toBe(false);
  });

  it("agrupa por semana e calcula % sem atraso", () => {
    const list = [
      m("a", "p1", "2026-12-08", "2026-12-08T15:00:00Z"),
      m("b", "p1", "2026-12-07", "2026-12-09T15:00:00Z"),
      m("c", "p2", null, "2026-12-01T15:00:00Z"),
      m("d", "p2", null, "2026-10-01T15:00:00Z"), // fora das semanas
    ];
    const weeks = lastWeeks("2026-12-10", 2);
    expect(completionsByWeek(list, weeks).map((b) => [b.week, b.onTime, b.late])).toEqual([
      ["2026-11-30", 1, 0],
      ["2026-12-07", 1, 1],
    ]);
    expect(onTimeRate(list)).toBe(50);
    expect(onTimeRate([m("x", "p1", null, "2026-12-01T15:00:00Z")])).toBeNull();
  });

  it("participação conta concluir, ajudar e comentar no período", () => {
    const list = [m("a", "p1", null, "2026-12-08T15:00:00Z", ["p2"]), m("b", "p2", null, "2026-10-01T15:00:00Z", ["p1"])];
    const comments = [
      { author_id: "p2", created_at: "2026-12-05T15:00:00Z" },
      { author_id: "p2", created_at: "2026-10-05T15:00:00Z" },
    ];
    expect(contributions([{ id: "p1" }, { id: "p2" }], list, comments, "2026-11-11")).toEqual([
      { profileId: "p1", completed: 1, helped: 0, comments: 0 },
      { profileId: "p2", completed: 0, helped: 1, comments: 1 },
    ]);
  });
});
