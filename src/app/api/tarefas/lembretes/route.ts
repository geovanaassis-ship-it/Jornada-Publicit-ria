import { timingSafeEqual } from "node:crypto";
import { createAdminClient } from "@/lib/supabase/admin";
import { deliverPendingEmails } from "@/features/notifications/delivery";

// Rodado uma vez por dia pelo agendamento da Vercel (vercel.json → schedules).
// Só aceita chamadas com a chave CRON_SECRET, que a Vercel envia sozinha.
export const dynamic = "force-dynamic";

function authorized(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || secret.length < 16) return false;
  const got = Buffer.from(request.headers.get("authorization") ?? "");
  const want = Buffer.from(`Bearer ${secret}`);
  return got.length === want.length && timingSafeEqual(got, want);
}

export async function GET(request: Request) {
  if (!authorized(request)) return new Response("Não autorizado", { status: 401 });

  const admin = createAdminClient();
  const { data: created, error } = await admin.rpc("create_due_reminders");
  if (error) {
    console.error("[lembretes]", error.code, error.message);
    return Response.json({ ok: false }, { status: 500 });
  }
  // Lembrete do depósito do mês (dias 1 e 10). Se o SQL 010 ainda não foi
  // rodado, a função não existe: os outros lembretes seguem normalmente.
  const { data: deposits, error: depositError } = await admin.rpc("create_deposit_reminders");
  if (depositError && depositError.code !== "PGRST202") {
    console.error("[lembretes] depósito:", depositError.code, depositError.message);
  }
  const emails = await deliverPendingEmails();
  console.log("[lembretes] avisos criados:", created, "depósito:", deposits ?? 0, "e-mails:", emails);
  return Response.json({ ok: true, created, deposits: deposits ?? 0, emails }, { headers: { "Cache-Control": "no-store" } });
}
