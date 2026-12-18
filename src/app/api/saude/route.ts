import { createAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/env";

// Verificação pública do banco: diz só se cada tabela existe (sim/não).
// Não devolve nenhum dado, nome ou contagem.
const TABLES = [
  "profiles", "activity_log", "missions", "mission_collaborators", "mission_comments", "member_workload",
  "subjects", "deliverables", "guidance_sessions", "guidance_items", "library_links",
  "notifications", "rewards", "shop_items", "purchases", "member_balance",
  "finance_settings", "finance_deposits", "finance_expenses", "ideas", "idea_votes",
];

export async function GET() {
  if (!isSupabaseConfigured()) {
    return Response.json({ ok: false, supabase: false }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
  const admin = createAdminClient();
  const tables: Record<string, boolean> = {};
  await Promise.all(
    TABLES.map(async (t) => {
      // Sem "head": numa requisição HEAD o erro de tabela inexistente não vem.
      const { error } = await admin.from(t).select("*").limit(0);
      tables[t] = !error;
    }),
  );
  const ok = Object.values(tables).every(Boolean);
  return Response.json({ ok, supabase: true, tables }, { status: ok ? 200 : 503, headers: { "Cache-Control": "no-store" } });
}
