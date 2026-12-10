"use server";

import { timingSafeEqual } from "node:crypto";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getCurrentProfile } from "@/lib/auth";
import type { ActionState } from "@/lib/types";
import {
  changePasswordSchema,
  fieldErrorsOf,
  loginSchema,
  setupSchema,
} from "@/features/accounts/schemas";
import { friendlyDbError } from "@/lib/errors";

const INVALID_LOGIN = "Nickname ou senha incorretos.";

/** Só aceita caminhos internos para evitar redirecionamento para outros sites. */
function safePath(value: FormDataEntryValue | null): string {
  const path = typeof value === "string" ? value : "";
  return path.startsWith("/") && !path.startsWith("//") ? path : "/inicio";
}

export async function signIn(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = loginSchema.safeParse({
    nickname: formData.get("nickname"),
    password: formData.get("password"),
  });
  if (!parsed.success) return { ok: false, message: INVALID_LOGIN };

  // O e-mail da conta nunca vai para o navegador: é buscado aqui no servidor.
  const admin = createAdminClient();
  const { data: profile } = await admin
    .from("profiles")
    .select("email, is_active")
    .eq("nickname", parsed.data.nickname)
    .maybeSingle();

  if (!profile?.is_active) return { ok: false, message: INVALID_LOGIN };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: profile.email,
    password: parsed.data.password,
  });
  if (error) {
    if (error.status === 429) {
      return { ok: false, message: "Muitas tentativas seguidas. Espere alguns minutos e tente de novo." };
    }
    return { ok: false, message: INVALID_LOGIN };
  }

  redirect(safePath(formData.get("voltar")));
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}

function codesMatch(given: string, expected: string): boolean {
  const a = Buffer.from(given);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

/** Configuração inicial: cria a primeira conta (gestora). Só funciona com o banco vazio. */
export async function setupFirstAccount(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const expected = process.env.SETUP_CODE;
  if (!expected) {
    return { ok: false, message: "A variável SETUP_CODE não está definida no servidor." };
  }

  const parsed = setupSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { ok: false, fieldErrors: fieldErrorsOf(parsed.error) };
  const input = parsed.data;

  if (!codesMatch(input.setupCode, expected)) {
    return { ok: false, fieldErrors: { setupCode: "Código de configuração incorreto." } };
  }

  const admin = createAdminClient();
  const { count, error: countError } = await admin
    .from("profiles")
    .select("id", { count: "exact", head: true });
  if (countError) return { ok: false, message: "Não foi possível acessar o banco de dados." };
  if ((count ?? 0) > 0) {
    return { ok: false, message: "A configuração inicial já foi feita. Entre com seu nickname." };
  }

  const { data: created, error: authError } = await admin.auth.admin.createUser({
    email: input.email,
    password: input.password,
    email_confirm: true,
  });
  if (authError || !created.user) {
    return { ok: false, message: authError?.message.includes("already")
      ? "Esse e-mail já tem uma conta."
      : "Não foi possível criar a conta." };
  }

  const { error: profileError } = await admin.from("profiles").insert({
    id: created.user.id,
    nickname: input.nickname,
    full_name: input.fullName,
    email: input.email,
    can_manage_accounts: true,
    must_change_password: false,
  });
  if (profileError) {
    await admin.auth.admin.deleteUser(created.user.id);
    return { ok: false, message: friendlyDbError(profileError) };
  }

  const supabase = await createClient();
  await supabase.auth.signInWithPassword({ email: input.email, password: input.password });
  redirect("/inicio");
}

/** Troca da própria senha (obrigatória depois de uma senha provisória). */
export async function changePassword(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login");

  const parsed = changePasswordSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { ok: false, fieldErrors: fieldErrorsOf(parsed.error) };

  const supabase = await createClient();
  const { error: checkError } = await supabase.auth.signInWithPassword({
    email: profile.email,
    password: parsed.data.current,
  });
  if (checkError) return { ok: false, fieldErrors: { current: "Senha atual incorreta." } };

  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (error) {
    return { ok: false, message: error.code === "weak_password"
      ? "Essa senha é fraca demais. Escolha outra."
      : "Não foi possível trocar a senha." };
  }

  await supabase.rpc("complete_password_change");

  if (profile.must_change_password) redirect("/inicio");
  return { ok: true, message: "Senha alterada." };
}
