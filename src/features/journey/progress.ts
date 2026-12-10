// Progresso da jornada: o mapa anda pelas entregas reais (entregáveis com
// região marcada), nunca por XP. Sem dependência de servidor (testável).
import { REGIONS } from "./regions";

export type RegionState = "conquistada" | "atual" | "a-caminho";

export type RegionProgress = {
  position: number;
  name: string;
  total: number;
  delivered: number;
  state: RegionState;
};

export type JourneyProgress = {
  regions: RegionProgress[];
  /** Região onde a equipe está agora (1 a 7). */
  current: number;
  /** A Formatura tem entregáveis e todos foram entregues. */
  finished: boolean;
};

type DeliverableLike = { region: number | null; status: string; archived_at?: string | null };

/**
 * A equipe está na primeira região que ainda tem entregável pendente. As
 * anteriores contam como conquistadas (uma região sem entregáveis não trava o
 * caminho). Sem nada pendente, ela fica na última região com entregas; chega à
 * Formatura quando os entregáveis de lá são entregues.
 */
export function journeyProgress(deliverables: DeliverableLike[]): JourneyProgress {
  const counts = REGIONS.map((r) => {
    const items = deliverables.filter((d) => d.region === r.position && !d.archived_at);
    return { position: r.position, name: r.name, total: items.length, delivered: items.filter((d) => d.status === "entregue").length };
  });

  const firstPending = counts.find((c) => c.delivered < c.total);
  const lastWithItems = [...counts].reverse().find((c) => c.total > 0);
  const finished = !firstPending && counts[6].total > 0;
  const current = firstPending?.position ?? lastWithItems?.position ?? 1;

  const regions = counts.map((c): RegionProgress => {
    let state: RegionState;
    if (c.position < current) state = "conquistada";
    else if (c.position === current) state = firstPending || c.total === 0 ? "atual" : "conquistada";
    else state = "a-caminho";
    if (finished && c.position === 7) state = "conquistada";
    return { ...c, state };
  });

  return { regions, current, finished };
}
