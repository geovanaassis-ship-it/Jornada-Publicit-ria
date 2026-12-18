import { describe, expect, it } from "vitest";
import { journeyProgress } from "@/features/journey/progress";
import { EMPTY_STATS, achievementsFor, earnedBadges, countByReason, levelFor, xpForLevel } from "@/features/gamification/model";

const d = (region: number | null, status: "pendente" | "entregue", archived_at: string | null = null) => ({ region, status, archived_at });

describe("journeyProgress", () => {
  it("começa no Ponto de Partida sem entregáveis", () => {
    const j = journeyProgress([]);
    expect(j.current).toBe(1);
    expect(j.finished).toBe(false);
    expect(j.regions[0].state).toBe("atual");
    expect(j.regions.slice(1).every((r) => r.state === "a-caminho")).toBe(true);
  });

  it("fica na primeira região com entregável pendente; regiões vazias não travam", () => {
    const j = journeyProgress([d(2, "entregue"), d(4, "pendente"), d(4, "entregue"), d(6, "pendente")]);
    expect(j.current).toBe(4);
    expect(j.regions.map((r) => r.state)).toEqual(["conquistada", "conquistada", "conquistada", "atual", "a-caminho", "a-caminho", "a-caminho"]);
    expect(j.regions[3]).toMatchObject({ total: 2, delivered: 1 });
  });

  it("anda só por entregas: XP não entra na conta", () => {
    expect(journeyProgress([d(2, "pendente")]).current).toBe(2);
    expect(journeyProgress([d(2, "entregue"), d(3, "pendente")]).current).toBe(3);
  });

  it("sem pendências, fica na última região com entregas", () => {
    const j = journeyProgress([d(2, "entregue"), d(3, "entregue")]);
    expect(j.current).toBe(3);
    expect(j.finished).toBe(false);
    expect(j.regions[2].state).toBe("conquistada");
    expect(j.regions[3].state).toBe("a-caminho");
  });

  it("chega à Formatura quando os entregáveis de lá são entregues", () => {
    const j = journeyProgress([d(5, "entregue"), d(7, "entregue")]);
    expect(j.finished).toBe(true);
    expect(j.current).toBe(7);
    expect(j.regions.every((r) => r.state === "conquistada")).toBe(true);
  });

  it("ignora arquivados e entregáveis sem região", () => {
    const j = journeyProgress([d(2, "pendente", "2026-12-01T00:00:00Z"), d(null, "pendente"), d(3, "entregue")]);
    expect(j.current).toBe(3);
    expect(j.regions[1].total).toBe(0);
  });
});

describe("níveis", () => {
  it("segue 0, 100, 300, 600, 1000", () => {
    expect([1, 2, 3, 4, 5].map(xpForLevel)).toEqual([0, 100, 300, 600, 1000]);
    expect(levelFor(0)).toMatchObject({ level: 1, next: 100, progress: 0 });
    expect(levelFor(99).level).toBe(1);
    expect(levelFor(100).level).toBe(2);
    expect(levelFor(450)).toMatchObject({ level: 3, current: 300, next: 600, progress: 0.5 });
  });
});

describe("conquistas", () => {
  it("marca o que foi alcançado e limita o progresso à meta", () => {
    const list = achievementsFor({ ...EMPTY_STATS, completed: 12, helped: 2, ideas: 3, onTime: 5, purchases: 3, deposited: 160.5, pioneer: 1, ideasSent: 1 }, { regionsConquered: 0, finished: false });
    const done = Object.fromEntries(list.map((a) => [a.id, a.done]));
    expect(done).toMatchObject({ "primeiros-passos": true, embalo: true, "mao-na-massa": true, "lenda-da-tripulacao": false, "mao-amiga": false, "boa-ideia": true, pontual: true, colecionador: true, "primeira-ilha": false, formatura: false, "primeira-pegada": true, faisca: true, "chuva-de-ideias": false, cofrinho: true, "caixinha-cheia": true, mecenas: false });
    expect(list.find((a) => a.id === "mecenas")?.value).toBe(160);
    expect(list.find((a) => a.id === "mao-na-massa")?.value).toBe(10);
  });

  it("conta ganhos por motivo", () => {
    const m = countByReason([
      { profile_id: "a", reason: "comentario" },
      { profile_id: "a", reason: "comentario" },
      { profile_id: "b", reason: "entrega" },
    ]);
    expect(m.get("a")?.comentario).toBe(2);
    expect(m.get("b")?.entrega).toBe(1);
  });
});

describe("earnedBadges", () => {
  it("lista só as conquistadas, das mais raras para as mais comuns", () => {
    const list = earnedBadges({ ...EMPTY_STATS, completed: 5, pioneer: 1, comments: 1 }, { regionsConquered: 0, finished: false });
    expect(list.map((b) => b.id)).toEqual(["primeira-pegada", "embalo", "primeiros-passos", "primeira-palavra"]);
  });
});
