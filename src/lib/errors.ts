// Traduz erros do Postgres/Supabase em mensagens claras para a interface.
type PgError = { code?: string; message?: string; details?: string } | null | undefined;

export function friendlyDbError(error: PgError, fallback = "Não foi possível salvar. Tente de novo."): string {
  if (!error) return fallback;
  if (error.code === "23505") {
    const text = `${error.message ?? ""} ${error.details ?? ""}`;
    if (text.includes("nickname")) return "Esse nickname já está em uso.";
    if (text.includes("email")) return "Esse e-mail já está cadastrado.";
    return "Esse registro já existe.";
  }
  if (error.code === "42501") return error.message ?? "Você não tem permissão para fazer isso.";
  if (error.code === "P0001" || error.code === "P0002") return error.message ?? fallback;
  return fallback;
}
