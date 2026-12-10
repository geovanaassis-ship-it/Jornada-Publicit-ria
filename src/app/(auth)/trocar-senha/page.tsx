import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { requireMember } from "@/lib/auth";
import { ChangePasswordForm } from "@/components/forms/change-password-form";
import { signOut } from "@/features/auth/actions";

export const metadata: Metadata = { title: "Trocar senha" };

export default async function ChangePasswordPage() {
  const me = await requireMember({ allowPendingPassword: true });
  if (!me.must_change_password) redirect("/configuracoes");

  return (
    <div className="grid gap-6">
      <div>
        <h1 className="text-3xl font-bold">Escolha sua senha</h1>
        <p className="mt-1 text-ink-soft">
          Olá, {me.full_name.split(" ")[0]}. Você entrou com uma senha provisória. Troque por uma
          senha só sua para continuar.
        </p>
      </div>
      <ChangePasswordForm currentLabel="Senha provisória" />
      <form action={signOut}>
        <button type="submit" className="text-sm text-ink-soft underline underline-offset-4">
          Sair
        </button>
      </form>
    </div>
  );
}
