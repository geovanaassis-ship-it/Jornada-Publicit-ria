// Regras da nuvem de ideias. Sem servidor: testável.

export const IDEA_STATUSES = ["aberta", "aprovada", "descartada"] as const;
export type IdeaStatus = (typeof IDEA_STATUSES)[number];
export const STATUS_LABELS: Record<IdeaStatus, string> = { aberta: "Em aberto", aprovada: "Aprovadas", descartada: "Descartadas" };

export const SCORE_LABELS = ["", "Inviável", "Difícil", "Talvez", "Viável", "Muito viável"] as const;

export type Idea = {
  id: string;
  title: string;
  details: string;
  tag: string;
  status: IdeaStatus;
  mission_id: string | null;
  created_by: string | null;
  created_at: string;
};
export type Vote = { idea_id: string; profile_id: string; score: number };

export type IdeaView = Idea & { average: number | null; votes: number; mine: number | null };

export function withVotes(ideas: Idea[], votes: Vote[], me: string): IdeaView[] {
  return ideas.map((idea) => {
    const vs = votes.filter((v) => v.idea_id === idea.id);
    const average = vs.length ? Math.round((vs.reduce((s, v) => s + v.score, 0) / vs.length) * 10) / 10 : null;
    return { ...idea, average, votes: vs.length, mine: vs.find((v) => v.profile_id === me)?.score ?? null };
  });
}

/** Tamanho da bolha (1 a 4): cresce com a nota média e com quantos votaram. */
export function bubbleSize(v: Pick<IdeaView, "average" | "votes">): 1 | 2 | 3 | 4 {
  if (v.average === null) return 2;
  const weight = v.average + Math.min(v.votes, 5) * 0.2;
  if (weight >= 5) return 4;
  if (weight >= 3.8) return 3;
  if (weight >= 2.4) return 2;
  return 1;
}

/** Cor pela viabilidade: sem nota, baixa, média, alta. */
export function bubbleTone(average: number | null): "nova" | "baixa" | "media" | "alta" {
  if (average === null) return "nova";
  if (average < 2.5) return "baixa";
  if (average < 3.5) return "media";
  return "alta";
}

/** Embaralha a ordem de forma estável (a nuvem não pula a cada visita). */
export function cloudOrder<T extends { id: string }>(items: T[]): T[] {
  const hash = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
  return [...items].sort((a, b) => hash(a.id) - hash(b.id));
}
