import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/env";
import { SetupForm } from "./setup-form";

export const metadata: Metadata = { title: "Configuração inicial" };

export default async function SetupPage() {
  await connection();
  if (!isSupabaseConfigured()) redirect("/login");

  let hasAccounts = true;
  try {
    const { count, error } = await createAdminClient()
      .from("profiles")
      .select("id", { count: "exact", head: true });
    if (error) {
      return (
        <div className="grid gap-3">
          <h1 className="text-3xl font-bold">Faltam as tabelas do banco</h1>
          <p className="text-ink-soft">
            O Supabase está conectado, mas a tabela de perfis não foi encontrada. Rode o arquivo
            supabase/migrations/20261210000001_foundation.sql no SQL Editor do Supabase (passo 2
            do README) e recarregue esta página.
          </p>
        </div>
      );
    }
    hasAccounts = (count ?? 0) > 0;
  } catch {
    return (
      <div className="grid gap-3">
        <h1 className="text-3xl font-bold">Falta a chave secreta do Supabase</h1>
        <p className="text-ink-soft">
          Defina SUPABASE_SERVICE_ROLE_KEY nas variáveis de ambiente da Vercel para criar a
          primeira conta.
        </p>
      </div>
    );
  }
  if (hasAccounts) redirect("/login");

  return (
    <div className="grid gap-6">
      <div>
        <h1 className="text-3xl font-bold">Ponto de partida</h1>
        <p className="mt-1 text-ink-soft">
          Crie a primeira conta. Ela será gestora de contas e poderá cadastrar o resto da equipe.
        </p>
      </div>
      <SetupForm />
    </div>
  );
}
