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
  /** ideias aprovadas */
  ideas: number;
  /** ideias jogadas na nuvem */
  ideasSent: number;
  votes: number;
  /** reais depositados na caixinha (sem os arquivados) */
  deposited: number;
  /** 1 se foi a primeira pessoa da equipe a concluir uma missão */
  pioneer: number;
  onTime: number;
  purchases: number;
};

export const EMPTY_STATS: MemberStats = {
  completed: 0, helped: 0, comments: 0, ideas: 0, ideasSent: 0, votes: 0, deposited: 0, pioneer: 0, onTime: 0, purchases: 0,
};

export type TeamStats = { regionsConquered: number; finished: boolean };

export type BadgeTier = "bronze" | "prata" | "ouro" | "lendaria";
export type BadgeIcon =
  | "flag" | "rocket" | "clock" | "hand" | "message" | "bulb" | "sparkles" | "vote" | "piggy" | "shirt" | "map" | "cap";

export type Achievement = {
  id: string;
  name: string;
  description: string;
  goal: number;
  tier: BadgeTier;
  icon: BadgeIcon;
  /** "reais" mostra o progresso em R$ */
  unit?: "reais";
  value: (m: MemberStats, t: TeamStats) => number;
};

export const ACHIEVEMENTS: Achievement[] = [
  { id: "primeiros-passos", name: "Primeiros passos", description: "Concluir a primeira missão", goal: 1, tier: "bronze", icon: "flag", value: (m) => m.completed },
  { id: "embalo", name: "No embalo", description: "Concluir 5 missões", goal: 5, tier: "prata", icon: "flag", value: (m) => m.completed },
  { id: "mao-na-massa", name: "Mão na massa", description: "Concluir 10 missões", goal: 10, tier: "ouro", icon: "flag", value: (m) => m.completed },
  { id: "lenda-da-tripulacao", name: "Lenda da tripulação", description: "Concluir 25 missões", goal: 25, tier: "lendaria", icon: "flag", value: (m) => m.completed },
  { id: "primeira-pegada", name: "Primeira pegada", description: "Ser a primeira pessoa da equipe a concluir uma missão", goal: 1, tier: "lendaria", icon: "rocket", value: (m) => m.pioneer },
  { id: "pontual", name: "Pontual", description: "Concluir 5 missões dentro do prazo", goal: 5, tier: "prata", icon: "clock", value: (m) => m.onTime },
  { id: "relogio-suico", name: "Relógio suíço", description: "Concluir 15 missões dentro do prazo", goal: 15, tier: "ouro", icon: "clock", value: (m) => m.onTime },
  { id: "mao-amiga", name: "Mão amiga", description: "Ajudar em 5 missões de colegas", goal: 5, tier: "prata", icon: "hand", value: (m) => m.helped },
  { id: "braco-direito", name: "Braço direito", description: "Ajudar em 15 missões de colegas", goal: 15, tier: "ouro", icon: "hand", value: (m) => m.helped },
  { id: "primeira-palavra", name: "Primeira palavra", description: "Comentar numa missão", goal: 1, tier: "bronze", icon: "message", value: (m) => m.comments },
  { id: "boa-conversa", name: "Boa conversa", description: "Escrever 20 comentários nas missões", goal: 20, tier: "prata", icon: "message", value: (m) => m.comments },
  { id: "voz-da-equipe", name: "Voz da equipe", description: "Escrever 50 comentários nas missões", goal: 50, tier: "ouro", icon: "message", value: (m) => m.comments },
  { id: "faisca", name: "Faísca", description: "Jogar a primeira ideia no Brainstorm", goal: 1, tier: "bronze", icon: "bulb", value: (m) => m.ideasSent },
  { id: "chuva-de-ideias", name: "Chuva de ideias", description: "Jogar 5 ideias no Brainstorm", goal: 5, tier: "prata", icon: "bulb", value: (m) => m.ideasSent },
  { id: "usina-de-ideias", name: "Usina de ideias", description: "Jogar 20 ideias no Brainstorm", goal: 20, tier: "ouro", icon: "bulb", value: (m) => m.ideasSent },
  { id: "boa-ideia", name: "Boa ideia", description: "Ter 3 ideias aprovadas no Brainstorm", goal: 3, tier: "prata", icon: "sparkles", value: (m) => m.ideas },
  { id: "visao-de-futuro", name: "Visão de futuro", description: "Ter 10 ideias aprovadas no Brainstorm", goal: 10, tier: "ouro", icon: "sparkles", value: (m) => m.ideas },
  { id: "jurado", name: "Jurado da nuvem", description: "Dar nota em 10 ideias de colegas", goal: 10, tier: "bronze", icon: "vote", value: (m) => m.votes },
  { id: "cofrinho", name: "Cofrinho", description: "Depositar R$ 50 na caixinha", goal: 50, tier: "bronze", icon: "piggy", unit: "reais", value: (m) => m.deposited },
  { id: "caixinha-cheia", name: "Caixinha cheia", description: "Depositar R$ 150 na caixinha", goal: 150, tier: "prata", icon: "piggy", unit: "reais", value: (m) => m.deposited },
  { id: "mecenas", name: "Mecenas do TCC", description: "Depositar R$ 300 na caixinha", goal: 300, tier: "ouro", icon: "piggy", unit: "reais", value: (m) => m.deposited },
  { id: "colecionador", name: "Colecionador", description: "Ter 3 itens da loja", goal: 3, tier: "bronze", icon: "shirt", value: (m) => m.purchases },
  { id: "fashionista", name: "Ícone de estilo", description: "Ter 10 itens da loja", goal: 10, tier: "prata", icon: "shirt", value: (m) => m.purchases },
  { id: "primeira-ilha", name: "Terra à vista", description: "A equipe conquistar a primeira ilha", goal: 1, tier: "ouro", icon: "map", value: (_m, t) => t.regionsConquered },
  { id: "formatura", name: "Formatura!", description: "A equipe chegar ao destino final", goal: 1, tier: "lendaria", icon: "cap", value: (_m, t) => (t.finished ? 1 : 0) },
];

export function achievementsFor(m: MemberStats, t: TeamStats) {
  return ACHIEVEMENTS.map((a) => {
    const value = Math.min(a.goal, Math.floor(a.value(m, t)));
    return { id: a.id, name: a.name, description: a.description, goal: a.goal, tier: a.tier, icon: a.icon, unit: a.unit, value, done: value >= a.goal };
  });
}

export type EarnedAchievement = ReturnType<typeof achievementsFor>[number];

const TIER_RANK: Record<BadgeTier, number> = { lendaria: 0, ouro: 1, prata: 2, bronze: 3 };

/** Só as insígnias conquistadas, das mais raras para as mais comuns (a ordem do catálogo desempata). */
export function earnedBadges(m: MemberStats, t: TeamStats) {
  return achievementsFor(m, t)
    .filter((a) => a.done)
    .sort((a, b) => TIER_RANK[a.tier] - TIER_RANK[b.tier]);
}

export type Badge = Pick<EarnedAchievement, "id" | "name" | "description" | "tier" | "icon">;

export const TIER_LABELS: Record<BadgeTier, string> = { bronze: "Bronze", prata: "Prata", ouro: "Ouro", lendaria: "Lendária" };

/** Insígnias que a equipe toda ganha junto (não são anunciadas como conquista de uma pessoa). */
export const TEAM_BADGES = new Set(["primeira-ilha", "formatura"]);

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
