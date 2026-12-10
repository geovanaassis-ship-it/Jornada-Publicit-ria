import { EFFORTS, STATUS_LABELS, formatDue, type MissionStatus } from "./model";

type Entry = { action: string; changes: Record<string, unknown> };
type Names = Record<string, string>;

function who(id: unknown, names: Names): string {
  return typeof id === "string" ? (names[id] ?? "um ex-integrante") : "ninguém";
}

function value(field: string, v: unknown, names: Names): string {
  if (v === null || v === undefined || v === "") return "vazio";
  switch (field) {
    case "status":
      return STATUS_LABELS[v as MissionStatus] ?? String(v);
    case "owner_id":
      return who(v, names);
    case "due_date":
      return formatDue(String(v));
    case "effort":
      return (EFFORTS as readonly number[]).includes(Number(v)) ? `${v} pts` : String(v);
    default:
      return String(v);
  }
}

const FIELD_LABELS: Record<string, string> = {
  title: "o título",
  status: "o status",
  effort: "o esforço",
  owner_id: "o responsável",
  due_date: "o prazo",
};

/** Frases legíveis para uma entrada do histórico de uma missão. */
export function describeMissionEntry(entry: Entry, names: Names): string[] {
  const c = entry.changes ?? {};
  if (entry.action === "insert") return ["criou a missão"];
  if (entry.action === "collaborator_added") return [`adicionou ${who(c.profile_id, names)} como colaborador(a)`];
  if (entry.action === "collaborator_removed") return [`tirou ${who(c.profile_id, names)} dos colaboradores`];
  if (entry.action !== "update") return [entry.action];

  const out: string[] = [];
  for (const [field, raw] of Object.entries(c)) {
    const change = raw as { from?: unknown; to?: unknown };
    if (field === "archived_at") {
      out.push(change.to ? "arquivou a missão" : "restaurou a missão");
    } else if (field === "description") {
      out.push("editou a descrição");
    } else if (FIELD_LABELS[field]) {
      out.push(`mudou ${FIELD_LABELS[field]} de ${value(field, change.from, names)} para ${value(field, change.to, names)}`);
    }
    // position e completed_at são consequência de outras mudanças: não aparecem.
  }
  return out;
}
