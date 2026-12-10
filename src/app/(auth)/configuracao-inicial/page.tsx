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

  let state: "ok" | "missing-tables" | "missing-key" | "has-accounts" = "ok";
  try {
    const { count, error } = await createAdminClient()
      .from("profiles")
      .select("id", { count: "exact", head: true });
    if (error) state = "missing-tables";
    else if ((count ?? 0) > 0) state = "has-accounts";
  } catch {
    state = "missing-key";
  }

  if (state === "missing-tables") {
    return (
      <div className="grid gap-3">
        <h1 className="text-3xl font-bold">Faltam as tabelas do banco</h1>
        <p className="text-ink-soft">
          O Supabase está conectado, mas a tabela de perfis não foi encontrada. Rode os arquivos de
          supabase/migrations no SQL Editor do Supabase (passo 2 do README) e recarregue esta página.
        </p>
      </div>
    );
  }
  if (state === "missing-key") {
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
  if (state === "has-accounts") redirect("/login");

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
