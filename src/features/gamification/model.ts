// Níveis e conquistas. XP e moedas vêm do banco (tabela rewards); aqui ficam
// só as regras de leitura, sem dependência de servidor (testáveis).

/** XP necessário para chegar ao nível: 0, 100, 300, 600, 1000... */
export function xpForLevel(level: number): number {
  return (100 * (level - 1) * level) / 2;
}

export function levelFor(xp: number): { level: number; current: number; next: number; progress: number } {
  let level = 1;
  while (xp >= xpForLevel(level + 1)) level++;
  const current = xpForLevel(level);
  const next = xpForLevel(level + 1);
  return { level, current, next, progress: Math.min(1, Math.max(0, (xp - current) / (next - current))) };
}

export type RewardReason = "missao_concluida" | "missao_ajuda" | "entrega" | "comentario" | "ideia_aprovada";

export type MemberStats = {
  completed: number;
  helped: number;
  comments: number;
  ideas: number;
  onTime: number;
  purchases: number;
};

export type TeamStats = { regionsConquered: number; finished: boolean };

export type Achievement = {
  id: string;
  name: string;
  description: string;
  goal: number;
  value: (m: MemberStats, t: TeamStats) => number;
};

export const ACHIEVEMENTS: Achievement[] = [
  { id: "primeiros-passos", name: "Primeiros passos", description: "Concluir a primeira missão", goal: 1, value: (m) => m.completed },
  { id: "mao-na-massa", name: "Mão na massa", description: "Concluir 10 missões", goal: 10, value: (m) => m.completed },
  { id: "mao-amiga", name: "Mão amiga", description: "Ajudar em 5 missões de colegas", goal: 5, value: (m) => m.helped },
  { id: "boa-conversa", name: "Boa conversa", description: "Escrever 20 comentários nas missões", goal: 20, value: (m) => m.comments },
  { id: "boa-ideia", name: "Boa ideia", description: "Ter 3 ideias aprovadas no Brainstorm", goal: 3, value: (m) => m.ideas },
  { id: "pontual", name: "Pontual", description: "Concluir 5 missões dentro do prazo", goal: 5, value: (m) => m.onTime },
  { id: "colecionador", name: "Colecionador", description: "Ter 3 itens da loja", goal: 3, value: (m) => m.purchases },
  { id: "primeira-ilha", name: "Terra à vista", description: "A equipe conquistar a primeira ilha", goal: 1, value: (_m, t) => t.regionsConquered },
  { id: "formatura", name: "Formatura!", description: "A equipe chegar ao destino final", goal: 1, value: (_m, t) => (t.finished ? 1 : 0) },
];

export function achievementsFor(m: MemberStats, t: TeamStats) {
  return ACHIEVEMENTS.map((a) => {
    const value = Math.min(a.goal, a.value(m, t));
    return { id: a.id, name: a.name, description: a.description, goal: a.goal, value, done: value >= a.goal };
  });
}

/** Junta os ganhos (rewards) de cada integrante por motivo. */
export function countByReason(rows: { profile_id: string; reason: string }[]) {
  const out = new Map<string, Record<RewardReason, number>>();
  for (const r of rows) {
    const entry = out.get(r.profile_id) ?? { missao_concluida: 0, missao_ajuda: 0, entrega: 0, comentario: 0, ideia_aprovada: 0 };
    if (r.reason in entry) entry[r.reason as RewardReason]++;
    out.set(r.profile_id, entry);
  }
  return out;
}
