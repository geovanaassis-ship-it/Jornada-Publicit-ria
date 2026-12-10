"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { getActionMember } from "@/lib/auth";
import { friendlyDbError } from "@/lib/errors";
import type { ActionState } from "@/lib/types";
import { isEmailConfigured, sendEmail, siteUrl } from "./email";
import { renderNotificationEmail, safeHref } from "./model";

const NOT_LOGGED = { ok: false, message: "Sua sessão expirou. Entre de novo." } as const;

/** Abre um aviso: marca como lido e leva para a página dele. */
export async function openNotification(id: string) {
  const me = await getActionMember();
  if (!me) redirect("/login");
  if (!z.string().uuid().safeParse(id).success) redirect("/notificacoes");
  const supabase = await createClient();
  const { data } = await supabase
    .from("notifications")
    .update({ read_at: new Date().toISOString() })
    .eq("id", id)
    .is("read_at", null)
    .select("href")
    .maybeSingle();
  let href = data?.href ?? null;
  if (!data) {
    const { data: existing } = await supabase.from("notifications").select("href").eq("id", id).maybeSingle();
    href = existing?.href ?? null;
  }
  revalidatePath("/", "layout");
  redirect(safeHref(href));
}

export async function markAllRead(): Promise<ActionState> {
  if (!(await getActionMember())) return { ...NOT_LOGGED };
  const supabase = await createClient();
  const { error } = await supabase.from("notifications").update({ read_at: new Date().toISOString() }).is("read_at", null);
  if (error) return { ok: false, message: friendlyDbError(error) };
  revalidatePath("/", "layout");
  return { ok: true, message: "Tudo marcado como lido." };
}

export async function setEmailPreference(enabled: boolean): Promise<ActionState> {
  const me = await getActionMember();
  if (!me) return { ...NOT_LOGGED };
  const supabase = await createClient();
  const { error } = await supabase.from("profiles").update({ email_notifications: enabled }).eq("id", me.id);
  if (error) return { ok: false, message: friendlyDbError(error) };
  revalidatePath("/configuracoes");
  return { ok: true, message: enabled ? "Você vai receber os avisos por e-mail." : "Avisos por e-mail desligados." };
}

/** Gestores: manda um e-mail de teste para si mesmo e diz o resultado real. */
export async function sendTestEmail(): Promise<ActionState> {
  const me = await getActionMember();
  if (!me) return { ...NOT_LOGGED };
  if (!me.can_manage_accounts) return { ok: false, message: "Só gestores de contas podem enviar o teste." };
  if (!isEmailConfigured()) {
    return { ok: false, message: "O e-mail ainda não está configurado. Crie GMAIL_USER e GMAIL_APP_PASSWORD na Vercel." };
  }
  const { text, html } = renderNotificationEmail(
    { title: "Teste de e-mail da Jornada", body: "Se você recebeu esta mensagem, os avisos por e-mail estão funcionando.", href: "/notificacoes" },
    siteUrl(),
  );
  const result = await sendEmail({ to: me.email, subject: "Teste de e-mail da Jornada", text, html });
  return result.ok
    ? { ok: true, message: `E-mail de teste enviado para ${me.email}. Confira a caixa de entrada e o spam.` }
    : { ok: false, message: result.error };
}
