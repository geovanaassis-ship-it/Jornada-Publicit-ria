import "server-only";
import { createClient } from "@supabase/supabase-js";
import { supabaseUrl } from "@/lib/env";

/**
 * Cliente com a chave secreta (ignora RLS). Usado SOMENTE no servidor para:
 *  - localizar o e-mail interno a partir do nickname no login;
 *  - criar contas e redefinir senhas (Admin API do Supabase Auth).
 * Toda chamada deve ser precedida de verificação de permissão.
 */
export function createAdminClient() {
  const url = supabaseUrl();
  const key = process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    throw new Error(
      "Chave secreta do Supabase ausente: defina SUPABASE_SERVICE_ROLE_KEY (ou SUPABASE_SECRET_KEY).",
    );
  }
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
