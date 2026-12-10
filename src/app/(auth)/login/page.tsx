import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { isSupabaseConfigured } from "@/lib/env";
import { getCurrentProfile } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Entrar" };

async function hasAnyAccount(): Promise<boolean> {
  try {
    const { count } = await createAdminClient()
      .from("profiles")
      .select("id", { count: "exact", head: true });
    return (count ?? 0) > 0;
  } catch {
    return true; // sem chave secreta: mostra o login normalmente
  }
}

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  await connection();
  if (!isSupabaseConfigured()) {
    return (
      <div className="grid gap-3">
        <h1 className="text-3xl font-bold">Falta conectar o banco de dados</h1>
        <p className="text-ink-soft">
          As variáveis do Supabase ainda não foram configuradas neste ambiente. Siga o passo
          &ldquo;Configurar o Supabase&rdquo; do README e publique de novo.
        </p>
      </div>
    );
  }

  if (await getCurrentProfile()) redirect("/inicio");
  if (!(await hasAnyAccount())) redirect("/configuracao-inicial");

  const { voltar } = await searchParams;

  return (
    <div className="grid gap-6">
      <div>
        <h1 className="text-3xl font-bold">Bem-vindo de volta</h1>
        <p className="mt-1 text-ink-soft">Entre com seu nickname para seguir a jornada.</p>
      </div>
      <LoginForm redirectTo={typeof voltar === "string" ? voltar : undefined} />
      <p className="text-sm text-ink-soft">
        Esqueceu a senha? Peça a um gestor de contas da equipe para redefinir.
      </p>
    </div>
  );
}
