import { z } from "zod";

export const nicknameSchema = z
  .string()
  .trim()
  .toLowerCase()
  .regex(/^[a-z0-9_.]{3,24}$/, "Use de 3 a 24 caracteres: letras sem acento, números, ponto ou _.");

export const fullNameSchema = z
  .string()
  .trim()
  .min(2, "Informe o nome.")
  .max(80, "Use no máximo 80 caracteres.");

export const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .email("Informe um e-mail válido.");

export const passwordSchema = z
  .string()
  .min(8, "A senha precisa ter pelo menos 8 caracteres.")
  .max(72, "Use no máximo 72 caracteres.");

export const weeklyCapacitySchema = z.coerce
  .number({ message: "Informe um número." })
  .int("Use um número inteiro.")
  .min(1, "Mínimo de 1 ponto.")
  .max(60, "Máximo de 60 pontos.");

export const loginSchema = z.object({
  nickname: nicknameSchema,
  password: z.string().min(1, "Informe a senha."),
});

export const newMemberSchema = z.object({
  nickname: nicknameSchema,
  fullName: fullNameSchema,
  email: emailSchema,
});

export const setupSchema = newMemberSchema.extend({
  setupCode: z.string().min(1, "Informe o código de configuração."),
  password: passwordSchema,
  confirm: z.string(),
}).refine((v) => v.password === v.confirm, {
  path: ["confirm"],
  message: "As senhas não conferem.",
});

export const changePasswordSchema = z.object({
  current: z.string().min(1, "Informe a senha atual."),
  password: passwordSchema,
  confirm: z.string(),
}).refine((v) => v.password === v.confirm, {
  path: ["confirm"],
  message: "As senhas não conferem.",
}).refine((v) => v.password !== v.current, {
  path: ["password"],
  message: "A nova senha precisa ser diferente da atual.",
});

/** Converte erros do Zod em { campo: mensagem }. */
export function fieldErrorsOf(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    out[key] ??= issue.message;
  }
  return out;
}
