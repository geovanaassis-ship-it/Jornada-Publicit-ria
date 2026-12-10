import "server-only";
import { after } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { isEmailConfigured, sendEmail, siteUrl } from "./email";
import { renderNotificationEmail } from "./model";

const MAX_ATTEMPTS = 3;
const BATCH = 40;

type Row = {
  id: string;
  title: string;
  body: string | null;
  href: string | null;
  email_attempts: number;
  recipient: { email: string; is_active: boolean; email_notifications: boolean } | null;
};

/**
 * Envia por e-mail os avisos pendentes (e tenta de novo os que falharam).
 * Registra o resultado real de cada um. Seguro para rodar em paralelo:
 * cada aviso é "reservado" antes do envio.
 */
export async function deliverPendingEmails(): Promise<{ sent: number; failed: number; skipped: number }> {
  const admin = createAdminClient();
  const result = { sent: 0, failed: 0, skipped: 0 };
  const since = new Date(Date.now() - 3 * 24 * 3600 * 1000).toISOString();

  // Envio interrompido no meio volta para a fila.
  await admin
    .from("notifications")
    .update({ email_status: "falhou", email_error: "Envio interrompido." })
    .eq("email_status", "enviando")
    .lt("created_at", new Date(Date.now() - 15 * 60 * 1000).toISOString());

  const { data: queued, error } = await admin
    .from("notifications")
    .select("id")
    .in("email_status", ["pendente", "falhou"])
    .lt("email_attempts", MAX_ATTEMPTS)
    .gte("created_at", since)
    .order("created_at")
    .limit(BATCH);
  if (error) {
    console.error("[email] fila:", error.code, error.message);
    return result;
  }
  if (!queued?.length) return result;

  if (!isEmailConfigured()) {
    // Não finge envio: marca que faltou configurar.
    await admin
      .from("notifications")
      .update({ email_status: "sem_configuracao" })
      .in("id", queued.map((q) => q.id));
    result.skipped = queued.length;
    return result;
  }

  const { data: claimed } = await admin
    .from("notifications")
    .update({ email_status: "enviando" })
    .in("id", queued.map((q) => q.id))
    .in("email_status", ["pendente", "falhou"])
    .select("id, title, body, href, email_attempts, recipient:profiles!notifications_recipient_id_fkey(email, is_active, email_notifications)")
    .returns<Row[]>();

  const url = siteUrl();
  for (const n of claimed ?? []) {
    if (!n.recipient || !n.recipient.is_active || !n.recipient.email_notifications) {
      await admin.from("notifications").update({ email_status: "desligado" }).eq("id", n.id);
      result.skipped++;
      continue;
    }
    const { text, html } = renderNotificationEmail(n, url);
    const sent = await sendEmail({ to: n.recipient.email, subject: n.title, text, html });
    if (sent.ok) {
      await admin
        .from("notifications")
        .update({ email_status: "enviado", emailed_at: new Date().toISOString(), email_error: null, email_attempts: n.email_attempts + 1 })
        .eq("id", n.id);
      result.sent++;
    } else {
      await admin
        .from("notifications")
        .update({ email_status: "falhou", email_error: sent.error, email_attempts: n.email_attempts + 1 })
        .eq("id", n.id);
      result.failed++;
    }
  }
  return result;
}

/** Depois de uma ação que gera avisos, envia os e-mails sem atrasar a resposta. */
export function scheduleEmailDelivery() {
  after(async () => {
    try {
      await deliverPendingEmails();
    } catch (err) {
      console.error("[email] entrega:", err instanceof Error ? err.message : err);
    }
  });
}
