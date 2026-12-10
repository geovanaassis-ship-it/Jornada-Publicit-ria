import { describe, expect, it } from "vitest";
import { dueState, formatDue, positionAtEnd, workloadLevel } from "@/features/missions/model";
import { parseMissionForm } from "@/features/missions/schemas";

describe("nível de carga", () => {
  it("compara o esforço aberto com a capacidade semanal", () => {
    expect(workloadLevel(0, 13)).toBe("livre");
    expect(workloadLevel(5, 13)).toBe("equilibrada");
    expect(workloadLevel(11, 13)).toBe("perto_do_limite");
    expect(workloadLevel(13, 13)).toBe("perto_do_limite");
    expect(workloadLevel(14, 13)).toBe("acima_da_capacidade");
  });
});

describe("prazo", () => {
  const today = "2026-12-10";
  it("classifica a situação do prazo", () => {
    expect(dueState(null, "a_fazer", today)).toBe("sem_prazo");
    expect(dueState("2026-12-09", "a_fazer", today)).toBe("atrasada");
    expect(dueState("2026-12-09", "concluida", today)).toBe("sem_prazo");
    expect(dueState("2026-12-10", "em_andamento", today)).toBe("hoje");
    expect(dueState("2026-12-13", "a_fazer", today)).toBe("em_breve");
    expect(dueState("2026-12-20", "a_fazer", today)).toBe("no_prazo");
  });
  it("formata sem deslocar o dia por causa do fuso", () => {
    expect(formatDue("2026-12-01")).toMatch(/^1 de dez/);
  });
});

describe("formulário de missão", () => {
  function form(entries: [string, string][]) {
    const fd = new FormData();
    for (const [k, v] of entries) fd.append(k, v);
    return fd;
  }
  it("aceita campos opcionais vazios", () => {
    const r = parseMissionForm(form([["title", "Roteiro do vídeo"], ["effort", "3"], ["owner_id", ""], ["due_date", ""]]));
    expect(r.success).toBe(true);
    if (r.success) expect(r.data).toMatchObject({ owner_id: null, due_date: null, effort: 3, collaborator_ids: [] });
  });
  it("recusa esforço fora da escala", () => {
    expect(parseMissionForm(form([["title", "Roteiro"], ["effort", "4"]])).success).toBe(false);
  });
});

describe("posição no quadro", () => {
  it("coloca no fim da coluna", () => {
    expect(positionAtEnd([1, 5, 3])).toBe(6);
  });
});

import { describeMissionEntry } from "@/features/missions/history";
describe("histórico legível", () => {
  const names = { a: "Ana", b: "Bia" };
  it("descreve mudanças de status, responsável e arquivamento", () => {
    expect(describeMissionEntry({ action: "update", changes: { status: { from: "a_fazer", to: "concluida" }, position: { from: 1, to: 2 } } }, names))
      .toEqual(["mudou o status de A fazer para Concluída"]);
    expect(describeMissionEntry({ action: "update", changes: { owner_id: { from: "a", to: "b" } } }, names))
      .toEqual(["mudou o responsável de Ana para Bia"]);
    expect(describeMissionEntry({ action: "update", changes: { archived_at: { from: null, to: "2026-12-10" } } }, names))
      .toEqual(["arquivou a missão"]);
    expect(describeMissionEntry({ action: "collaborator_added", changes: { profile_id: "b" } }, names))
      .toEqual(["adicionou Bia como colaborador(a)"]);
  });
});
