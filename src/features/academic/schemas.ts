import { z } from "zod";
import { LINK_CATEGORIES } from "./model";

const emptyToNull = (v: unknown) => (v === undefined || (typeof v === "string" && v.trim() === "") ? null : v);
const optionalUuid = z.preprocess(emptyToNull, z.string().uuid("Escolha uma opção da lista.").nullable());
const optionalDate = z.preprocess(emptyToNull, z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Informe uma data válida.").nullable());

export const subjectSchema = z.object({
  name: z.string().trim().min(2, "Dê um nome à disciplina.").max(100, "Use no máximo 100 caracteres."),
  professor_name: z.string().trim().max(100, "Use no máximo 100 caracteres.").default(""),
  color: z.coerce.number().int().min(0).max(5).default(0),
});

export const deliverableSchema = z.object({
  subject_id: optionalUuid,
  title: z.string().trim().min(3, "Dê um título com pelo menos 3 caracteres.").max(140, "Use no máximo 140 caracteres."),
  description: z.string().trim().max(5000, "Use no máximo 5000 caracteres.").default(""),
  weight: z.preprocess(
    (v) => (typeof v === "string" ? v.replace(",", ".").trim() || "0" : v),
    z.coerce.number({ error: "Informe o peso em %." }).min(0, "O peso vai de 0 a 100%.").max(100, "O peso vai de 0 a 100%."),
  ),
  due_date: optionalDate,
  status: z.enum(["pendente", "entregue"]).default("pendente"),
  grade: z.preprocess(
    (v) => (typeof v === "string" ? (v.trim() === "" ? null : v.replace(",", ".")) : v),
    z.coerce.number({ error: "A nota vai de 0 a 10." }).min(0, "A nota vai de 0 a 10.").max(10, "A nota vai de 0 a 10.").nullable(),
  ),
  region: z.preprocess(emptyToNull, z.coerce.number().int().min(1).max(7).nullable()),
});

export const guidanceSchema = z.object({
  subject_id: optionalUuid,
  professor_name: z.string().trim().min(2, "Informe o nome do professor.").max(100, "Use no máximo 100 caracteres."),
  // datetime-local vem sem fuso: é horário de Brasília (UTC-3, sem horário de verão).
  meeting_at: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/, "Informe data e horário.")
    .transform((v) => new Date(`${v}:00-03:00`).toISOString()),
  location: z.string().trim().max(200, "Use no máximo 200 caracteres.").default(""),
  notes: z.string().trim().max(10000, "Use no máximo 10000 caracteres.").default(""),
});

export const guidanceItemSchema = z.object({
  body: z.string().trim().min(2, "Escreva o encaminhamento.").max(500, "Use no máximo 500 caracteres."),
});

export const linkSchema = z.object({
  title: z.string().trim().min(2, "Dê um nome ao link.").max(140, "Use no máximo 140 caracteres."),
  url: z
    .string()
    .trim()
    .max(2000, "Link muito longo.")
    .refine((v) => {
      try {
        const u = new URL(v);
        return u.protocol === "https:" || u.protocol === "http:";
      } catch {
        return false;
      }
    }, "Cole um link completo, começando com https://"),
  category: z.enum(LINK_CATEGORIES).default("outro"),
  subject_id: optionalUuid,
  deliverable_id: optionalUuid,
});

/** Converte um instante para o valor de <input type="datetime-local"> em Brasília. */
export function toLocalInput(iso: string): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Sao_Paulo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date(iso));
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  return `${get("year")}-${get("month")}-${get("day")}T${get("hour")}:${get("minute")}`;
}
