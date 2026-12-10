"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getActionMember } from "@/lib/auth";
import { friendlyDbError } from "@/lib/errors";
import type { ActionState } from "@/lib/types";
import { fieldErrorsOf, newMemberSchema, nicknameSchema } from "./schemas";
import { generateTempPassword } from "./temp-password";

const idSchema = z.string().uuid();
function notAllowed<T = undefined>(): ActionState<T> {
  return { ok: false, message: "Apenas gestores de contas podem fazer isso." };
}

async function requireManager() {
  const me = await getActionMember();
  return me?.can_manage_accounts ? me : null;
}

function refresh() {
  revalidatePath("/configuracoes");
  revalidatePath("/equipe", "layout");
  revalidatePath("/", "layout");
}

export async function createMember(
  _prev: ActionState<{ nickname: string; tempPassword: string }>,
  formData: FormData,
): Promise<ActionState<{ nickname: string; tempPassword: string }>> {
  if (!(await requireManager())) return notAllowed();

  const parsed = newMemberSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { ok: false, fieldErrors: fieldErrorsOf(parsed.error) };
  const input = parsed.data;

  const admin = createAdminClient();
  const tempPassword = generateTempPassword();
  const { data: created, error: authError } = await admin.auth.admin.createUser({
    email: input.email,
    password: tempPassword,
    email_confirm: true,
  });
  if (authError || !created.user) {
    return {
      ok: false,
      fieldErrors: authError?.message.includes("already")
        ? { email: "Esse e-mail já tem uma conta." }
        : undefined,
      message: authError?.message.includes("already") ? undefined : "Não foi possível criar a conta.",
    };
  }

  // O perfil é criado com a sessão do gestor para o histórico registrar o autor.
  const supabase = await createClient();
  const { error } = await supabase.rpc("admin_create_profile", {
    p_id: created.user.id,
    p_nickname: input.nickname,
    p_full_name: input.fullName,
    p_email: input.email,
  });
  if (error) {
    await admin.auth.admin.deleteUser(created.user.id);
    const message = friendlyDbError(error);
    if (message.includes("nickname")) return { ok: false, fieldErrors: { nickname: message } };
    if (message.includes("e-mail")) return { ok: false, fieldErrors: { email: message } };
    return { ok: false, message };
  }

  refresh();
  return { ok: true, data: { nickname: input.nickname, tempPassword } };
}

export async function resetPassword(memberId: string): Promise<ActionState<{ tempPassword: string }>> {
  const me = await requireManager();
  if (!me) return notAllowed();
  if (!idSchema.safeParse(memberId).success) return { ok: false, message: "Integrante inválido." };
  if (memberId === me.id) {
    return { ok: false, message: "Para trocar a sua própria senha, use a seção Segurança." };
  }

  const supabase = await createClient();
  // Registra primeiro (e confirma a permissão no banco); depois troca a senha.
  const { error: markError } = await supabase.rpc("admin_mark_password_reset", { p_id: memberId });
  if (markError) return { ok: false, message: friendlyDbError(markError) };

  const tempPassword = generateTempPassword();
  const admin = createAdminClient();
  const { error } = await admin.auth.admin.updateUserById(memberId, { password: tempPassword });
  if (error) return { ok: false, message: "Não foi possível redefinir a senha." };

  refresh();
  return { ok: true, data: { tempPassword } };
}

export async function setMemberActive(memberId: string, active: boolean): Promise<ActionState> {
  if (!(await requireManager())) return notAllowed();
  if (!idSchema.safeParse(memberId).success) return { ok: false, message: "Integrante inválido." };

  const supabase = await createClient();
  const { error } = await supabase.rpc("admin_set_active", { p_id: memberId, p_active: active });
  if (error) return { ok: false, message: friendlyDbError(error) };

  // Bloqueia (ou libera) o login no Supabase Auth também.
  const admin = createAdminClient();
  await admin.auth.admin.updateUserById(memberId, { ban_duration: active ? "none" : "876000h" });

  refresh();
  return { ok: true, message: active ? "Integrante reativado." : "Integrante desativado." };
}

export async function setMemberManager(memberId: string, manager: boolean): Promise<ActionState> {
  if (!(await requireManager())) return notAllowed();
  if (!idSchema.safeParse(memberId).success) return { ok: false, message: "Integrante inválido." };

  const supabase = await createClient();
  const { error } = await supabase.rpc("admin_set_manager", { p_id: memberId, p_manager: manager });
  if (error) return { ok: false, message: friendlyDbError(error) };

  refresh();
  return { ok: true, message: manager ? "Agora é gestor de contas." : "Deixou de ser gestor de contas." };
}

export async function renameMember(memberId: string, _prev: ActionState, formData: FormData): Promise<ActionState> {
  if (!(await requireManager())) return notAllowed();
  if (!idSchema.safeParse(memberId).success) return { ok: false, message: "Integrante inválido." };
  const parsed = nicknameSchema.safeParse(formData.get("nickname") ?? "");
  if (!parsed.success) return { ok: false, fieldErrors: { nickname: parsed.error.issues[0]?.message ?? "Nickname inválido." } };

  const supabase = await createClient();
  const { error } = await supabase.rpc("admin_set_nickname", { p_id: memberId, p_nickname: parsed.data });
  if (error) {
    if (error.code === "PGRST202") return { ok: false, message: "Falta rodar no Supabase o arquivo 20261210000005_rename_nickname.sql." };
    return { ok: false, message: friendlyDbError(error) };
  }
  refresh();
  revalidatePath("/", "layout");
  return { ok: true, message: `Nickname alterado para @${parsed.data}. A senha continua a mesma.` };
}
