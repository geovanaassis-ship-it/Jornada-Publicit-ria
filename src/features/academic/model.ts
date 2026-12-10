// Regras do módulo acadêmico, sem dependência de servidor (testáveis).

export const SUBJECT_COLORS = [
  { hex: "#2E6F8E", label: "Oceano" },
  { hex: "#5E8F5B", label: "Ilha" },
  { hex: "#D9A12B", label: "Areia" },
  { hex: "#C8553D", label: "Coral" },
  { hex: "#7A5BA6", label: "Lavanda" },
  { hex: "#3F8C8C", label: "Lagoa" },
] as const;

export const LINK_CATEGORIES = ["pesquisa", "referencia", "documento", "apresentacao", "midia", "outro"] as const;
export type LinkCategory = (typeof LINK_CATEGORIES)[number];
export const LINK_CATEGORY_LABELS: Record<LinkCategory, string> = {
  pesquisa: "Pesquisa",
  referencia: "Referência",
  documento: "Documento",
  apresentacao: "Apresentação",
  midia: "Mídia",
  outro: "Outro",
};

export type Subject = {
  id: string;
  name: string;
  professor_name: string;
  color: number;
  archived_at: string | null;
  created_at: string;
};

export type DeliverableStatus = "pendente" | "entregue";

export type Deliverable = {
  id: string;
  subject_id: string | null;
  title: string;
  description: string;
  weight: number;
  due_date: string | null;
  status: DeliverableStatus;
  delivered_at: string | null;
  grade: number | null;
  region: number | null;
  archived_at: string | null;
  created_at: string;
};

export type GuidanceSession = {
  id: string;
  subject_id: string | null;
  professor_name: string;
  meeting_at: string;
  location: string;
  notes: string;
  archived_at: string | null;
  created_by: string | null;
  created_at: string;
};

export type GuidanceItem = { id: string; session_id: string; body: string; mission_id: string | null; created_at: string };

export type LibraryLink = {
  id: string;
  title: string;
  url: string;
  category: LinkCategory;
  subject_id: string | null;
  deliverable_id: string | null;
  created_by: string | null;
  created_at: string;
};

/** Soma dos pesos e média ponderada das notas já lançadas de uma disciplina. */
export function weightSummary(items: Pick<Deliverable, "weight" | "status" | "grade">[]) {
  const total = items.reduce((s, d) => s + Number(d.weight), 0);
  const delivered = items.filter((d) => d.status === "entregue").reduce((s, d) => s + Number(d.weight), 0);
  const graded = items.filter((d) => d.grade !== null && Number(d.weight) > 0);
  const gradedWeight = graded.reduce((s, d) => s + Number(d.weight), 0);
  const average = gradedWeight > 0 ? graded.reduce((s, d) => s + Number(d.grade) * Number(d.weight), 0) / gradedWeight : null;
  return {
    total: round(total),
    delivered: round(delivered),
    average: average === null ? null : round(average),
    overWeight: total > 100.001,
  };
}

function round(n: number) {
  return Math.round(n * 100) / 100;
}

// Calendário ------------------------------------------------------------------

export type CalendarEvent = {
  date: string; // AAAA-MM-DD (horário de Brasília)
  kind: "missao" | "entregavel" | "orientacao";
  title: string;
  href: string;
  time?: string; // HH:MM, só orientações
  done: boolean;
};

const TZ = "America/Sao_Paulo";
const dateFmt = new Intl.DateTimeFormat("en-CA", { timeZone: TZ });
const timeFmt = new Intl.DateTimeFormat("pt-BR", { timeZone: TZ, hour: "2-digit", minute: "2-digit", hourCycle: "h23" });

export function buildCalendarEvents(input: {
  missions: { id: string; title: string; due_date: string | null; status: string }[];
  deliverables: Pick<Deliverable, "id" | "title" | "due_date" | "status">[];
  sessions: Pick<GuidanceSession, "id" | "professor_name" | "meeting_at">[];
}): CalendarEvent[] {
  const events: CalendarEvent[] = [];
  for (const m of input.missions) {
    if (m.due_date) events.push({ date: m.due_date, kind: "missao", title: m.title, href: `/missoes/${m.id}`, done: m.status === "concluida" });
  }
  for (const d of input.deliverables) {
    if (d.due_date) events.push({ date: d.due_date, kind: "entregavel", title: d.title, href: `/entregaveis/${d.id}`, done: d.status === "entregue" });
  }
  for (const s of input.sessions) {
    const at = new Date(s.meeting_at);
    events.push({
      date: dateFmt.format(at),
      kind: "orientacao",
      title: `Orientação com ${s.professor_name}`,
      href: `/orientacoes/${s.id}`,
      time: timeFmt.format(at),
      done: false,
    });
  }
  const order = { orientacao: 0, entregavel: 1, missao: 2 } as const;
  return events.sort((a, b) => a.date.localeCompare(b.date) || order[a.kind] - order[b.kind] || (a.time ?? "").localeCompare(b.time ?? ""));
}

/** Semanas (domingo a sábado) que cobrem o mês; dias fora do mês vêm marcados. */
export function monthGrid(year: number, month: number): { date: string; inMonth: boolean }[][] {
  const first = new Date(Date.UTC(year, month - 1, 1));
  const start = new Date(first);
  start.setUTCDate(1 - first.getUTCDay());
  const weeks: { date: string; inMonth: boolean }[][] = [];
  const cursor = new Date(start);
  do {
    const week = [];
    for (let i = 0; i < 7; i++) {
      week.push({ date: cursor.toISOString().slice(0, 10), inMonth: cursor.getUTCMonth() === month - 1 });
      cursor.setUTCDate(cursor.getUTCDate() + 1);
    }
    weeks.push(week);
  } while (cursor.getUTCMonth() === month - 1);
  return weeks;
}

/** Lê "AAAA-MM" da URL; valor inválido vira o mês atual. */
export function parseMonth(value: string | string[] | undefined, today: string): { year: number; month: number } {
  const v = Array.isArray(value) ? value[0] : value;
  const m = v && /^(\d{4})-(\d{2})$/.exec(v);
  if (m && Number(m[2]) >= 1 && Number(m[2]) <= 12) return { year: Number(m[1]), month: Number(m[2]) };
  return { year: Number(today.slice(0, 4)), month: Number(today.slice(5, 7)) };
}

export function shiftMonth(year: number, month: number, delta: number): string {
  const d = new Date(Date.UTC(year, month - 1 + delta, 1));
  return d.toISOString().slice(0, 7);
}
