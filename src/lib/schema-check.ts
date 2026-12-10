import "server-only";
import { cache } from "react";
import { createClient } from "@/lib/supabase/server";

// Códigos do PostgREST/Postgres para "tabela ou view não existe".
const MISSING = new Set(["PGRST205", "42P01", "PGRST202", "42703"]);

/**
 * Confere se as tabelas de cada fase existem no banco. Assim, se uma migration
 * nova ainda não foi rodada no Supabase, o site explica o que falta em vez de
 * mostrar um erro genérico.
 */
export const missingMigrations = cache(async (): Promise<string[]> => {
  const supabase = await createClient();
  const checks: [string, string][] = [
    ["missions", "20261210000002_missions.sql"],
    ["subjects", "20261210000003_academic.sql"],
    ["notifications", "20261210000004_notifications.sql"],
    ["rewards", "20261210000006_gamification.sql"],
  ];
  const missing: string[] = [];
  for (const [table, file] of checks) {
    // Sem "head": numa requisição HEAD o erro de tabela inexistente não vem.
    const { error } = await supabase.from(table).select("id").limit(0);
    if (error && MISSING.has(error.code ?? "")) missing.push(file);
    else if (error) console.error(`[schema-check] ${table}:`, error.code, error.message);
  }
  return missing;
});
