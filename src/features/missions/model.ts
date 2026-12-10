// Regras de negócio das missões, sem dependência de servidor (testáveis).

export const MISSION_STATUSES = ["a_fazer", "em_andamento", "em_revisao", "concluida"] as const;
export type MissionStatus = (typeof MISSION_STATUSES)[number];

export const STATUS_LABELS: Record<MissionStatus, string> = {
  a_fazer: "A fazer",
  em_andamento: "Em andamento",
  em_revisao: "Em revisão",
  concluida: "Concluída",
};

/** Escala de esforço (pontos). */
export const EFFORTS = [1, 2, 3, 5, 8] as const;
export type Effort = (typeof EFFORTS)[number];

export const EFFORT_LABELS: Record<Effort, string> = {
  1: "1 · rapidinha",
  2: "2 · pequena",
  3: "3 · média",
  5: "5 · grande",
  8: "8 · muito grande",
};

export type Mission = {
  id: string;
  title: string;
  description: string;
  status: MissionStatus;
  effort: Effort;
  owner_id: string | null;
  deliverable_id: string | null;
  due_date: string | null; // AAAA-MM-DD
  position: number;
  created_by: string | null;
  completed_at: string | null;
  archived_at: string | null;
  created_at: string;
  updated_at: string;
  collaborator_ids: string[];
};

export type WorkloadLevel = "livre" | "equilibrada" | "perto_do_limite" | "acima_da_capacidade";

export type Workload = {
  profile_id: string;
  weekly_capacity: number;
  open_effort: number;
  open_missions: number;
  overdue_missions: number;
};

/**
 * Nível de carga em relação à capacidade semanal.
 * Só informa: nunca muda responsáveis nem penaliza ninguém.
 */
export function workloadLevel(openEffort: number, capacity: number): WorkloadLevel {
  if (capacity <= 0) return openEffort > 0 ? "acima_da_capacidade" : "livre";
  const ratio = openEffort / capacity;
  if (ratio > 1) return "acima_da_capacidade";
  if (ratio >= 0.8) return "perto_do_limite";
  if (ratio >= 0.3) return "equilibrada";
  return "livre";
}

export const WORKLOAD_LABELS: Record<WorkloadLevel, string> = {
  livre: "Com espaço",
  equilibrada: "Equilibrada",
  perto_do_limite: "Perto do limite",
  acima_da_capacidade: "Acima da capacidade",
};

/** Data de hoje (AAAA-MM-DD) no horário de Brasília. */
export function todayInBrazil(now = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(now);
}

export type DueState = "sem_prazo" | "atrasada" | "hoje" | "em_breve" | "no_prazo";

/** Situação do prazo de uma missão aberta ("em breve" = até 3 dias). */
export function dueState(dueDate: string | null, status: MissionStatus, today = todayInBrazil()): DueState {
  if (!dueDate || status === "concluida") return "sem_prazo";
  if (dueDate < today) return "atrasada";
  if (dueDate === today) return "hoje";
  const days = (Date.parse(dueDate) - Date.parse(today)) / 86_400_000;
  return days <= 3 ? "em_breve" : "no_prazo";
}

/** "12 de dez." a partir de AAAA-MM-DD, sem erro de fuso. */
export function formatDue(dueDate: string): string {
  const [y, m, d] = dueDate.split("-").map(Number);
  return new Intl.DateTimeFormat("pt-BR", { day: "numeric", month: "short", timeZone: "UTC" })
    .format(new Date(Date.UTC(y, m - 1, d)));
}

/** Posição para colocar um cartão no fim de uma coluna. */
export function positionAtEnd(positions: number[]): number {
  return positions.length ? Math.max(...positions) + 1 : Date.now() / 1000;
}

/** Missões concluídas nos últimos `days` dias. */
export function completedWithin<T extends { completed_at: string | null }>(missions: T[], days: number, now = new Date()): T[] {
  const since = now.getTime() - days * 86_400_000;
  return missions.filter((m) => m.completed_at && Date.parse(m.completed_at) >= since);
}
