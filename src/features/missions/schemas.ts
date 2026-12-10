import { z } from "zod";
import { EFFORTS, MISSION_STATUSES } from "./model";

const optionalUuid = z
  .string()
  .trim()
  .transform((v) => (v === "" ? null : v))
  .pipe(z.string().uuid("Escolha um integrante da lista.").nullable());

const optionalDate = z
  .string()
  .trim()
  .transform((v) => (v === "" ? null : v))
  .pipe(z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Informe uma data válida.").nullable());

export const missionSchema = z.object({
  title: z.string().trim().min(3, "Dê um título com pelo menos 3 caracteres.").max(140, "Use no máximo 140 caracteres."),
  description: z.string().trim().max(5000, "Use no máximo 5000 caracteres.").default(""),
  effort: z.coerce
    .number()
    .refine((n) => (EFFORTS as readonly number[]).includes(n), "Escolha o esforço na escala."),
  owner_id: optionalUuid,
  deliverable_id: optionalUuid,
  due_date: optionalDate,
  status: z.enum(MISSION_STATUSES).default("a_fazer"),
  collaborator_ids: z.array(z.string().uuid()).max(20).default([]),
});

export type MissionInput = z.infer<typeof missionSchema>;

/** Lê o formulário de missão (colaboradores vêm como vários campos). */
export function parseMissionForm(formData: FormData) {
  return missionSchema.safeParse({
    title: formData.get("title") ?? "",
    description: formData.get("description") ?? "",
    effort: formData.get("effort") ?? "",
    owner_id: formData.get("owner_id") ?? "",
    deliverable_id: formData.get("deliverable_id") ?? "",
    due_date: formData.get("due_date") ?? "",
    status: formData.get("status") || undefined,
    collaborator_ids: formData.getAll("collaborator_ids").map(String),
  });
}

export const commentSchema = z.object({
  body: z.string().trim().min(1, "Escreva o comentário.").max(2000, "Use no máximo 2000 caracteres."),
});

export const moveSchema = z.object({
  id: z.string().uuid(),
  status: z.enum(MISSION_STATUSES),
  position: z.number().finite(),
});
