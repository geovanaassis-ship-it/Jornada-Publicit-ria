// Indicadores calculados só com dados reais. Funções puras, testadas em tests/insights.test.ts.

const TZ = "America/Sao_Paulo";
const dateFmt = new Intl.DateTimeFormat("en-CA", { timeZone: TZ });

/** Data (AAAA-MM-DD) no horário de Brasília. */
export function brDate(iso: string): string {
  return dateFmt.format(new Date(iso));
}

function addDays(date: string, days: number): string {
  const d = new Date(`${date}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/** Segunda-feira da semana de uma data. */
export function weekStart(date: string): string {
  const day = new Date(`${date}T12:00:00Z`).getUTCDay(); // 0 = domingo
  return addDays(date, day === 0 ? -6 : 1 - day);
}

/** As últimas `count` semanas (segunda-feira de cada), da mais antiga para a atual. */
export function lastWeeks(today: string, count: number): string[] {
  const current = weekStart(today);
  return Array.from({ length: count }, (_, i) => addDays(current, -7 * (count - 1 - i)));
}

export type CompletedMission = {
  id: string;
  owner_id: string | null;
  due_date: string | null;
  completed_at: string;
  collaborator_ids: string[];
};

/** Concluída depois do prazo? Sem prazo conta como "sem atraso". */
export function finishedLate(m: Pick<CompletedMission, "due_date" | "completed_at">): boolean {
  return m.due_date !== null && brDate(m.completed_at) > m.due_date;
}

export type WeekBucket = { week: string; label: string; onTime: number; late: number };

const shortDate = new Intl.DateTimeFormat("pt-BR", { day: "numeric", month: "short", timeZone: "UTC" });

export function completionsByWeek(missions: CompletedMission[], weeks: string[]): WeekBucket[] {
  const buckets = new Map(weeks.map((w) => [w, { week: w, label: shortDate.format(new Date(`${w}T12:00:00Z`)).replace(".", ""), onTime: 0, late: 0 }]));
  for (const m of missions) {
    const b = buckets.get(weekStart(brDate(m.completed_at)));
    if (!b) continue;
    if (finishedLate(m)) b.late++;
    else b.onTime++;
  }
  return weeks.map((w) => buckets.get(w)!);
}

/** % das concluídas com prazo que saíram até o prazo. null se nenhuma tinha prazo. */
export function onTimeRate(missions: CompletedMission[]): number | null {
  const withDue = missions.filter((m) => m.due_date !== null);
  if (!withDue.length) return null;
  return Math.round((100 * withDue.filter((m) => !finishedLate(m)).length) / withDue.length);
}

export type Contribution = { profileId: string; completed: number; helped: number; comments: number };

/** Quanto cada integrante fez no período. Ordem alfabética, sem ranking. */
export function contributions(
  members: { id: string }[],
  missions: CompletedMission[],
  comments: { author_id: string | null; created_at: string }[],
  since: string,
): Contribution[] {
  const inPeriod = missions.filter((m) => brDate(m.completed_at) >= since);
  return members.map((p) => ({
    profileId: p.id,
    completed: inPeriod.filter((m) => m.owner_id === p.id).length,
    helped: inPeriod.filter((m) => m.owner_id !== p.id && m.collaborator_ids.includes(p.id)).length,
    comments: comments.filter((c) => c.author_id === p.id && brDate(c.created_at) >= since).length,
  }));
}

export { addDays };
