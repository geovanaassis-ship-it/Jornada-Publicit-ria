"use client";

import { useActionState } from "react";
import { setupFirstAccount } from "@/features/auth/actions";
import { Input } from "@/components/ui/input";
import { Field, FormMessage } from "@/components/ui/field";
import { SubmitButton } from "@/components/forms/submit-button";

export function SetupForm() {
  const [state, action] = useActionState(setupFirstAccount, { ok: false });
  const e = state.fieldErrors ?? {};

  return (
    <form action={action} className="grid gap-4">
      <Field label="Código de configuração" htmlFor="setupCode" error={e.setupCode} hint="O valor de SETUP_CODE definido na Vercel.">
        <Input name="setupCode" type="password" autoComplete="off" required />
      </Field>
      <Field label="Nome completo" htmlFor="fullName" error={e.fullName}>
        <Input name="fullName" autoComplete="name" required />
      </Field>
      <Field label="Nickname" htmlFor="nickname" error={e.nickname} hint="É com ele que você vai entrar. Letras sem acento, números, ponto ou _.">
        <Input name="nickname" autoComplete="username" autoCapitalize="none" spellCheck={false} required />
      </Field>
      <Field label="E-mail da faculdade" htmlFor="email" error={e.email} hint="Recebe os avisos de tarefas. Não é usado para entrar.">
        <Input name="email" type="email" autoComplete="email" required />
      </Field>
      <Field label="Senha" htmlFor="password" error={e.password} hint="Pelo menos 8 caracteres.">
        <Input name="password" type="password" autoComplete="new-password" required />
      </Field>
      <Field label="Repita a senha" htmlFor="confirm" error={e.confirm}>
        <Input name="confirm" type="password" autoComplete="new-password" required />
      </Field>
      <FormMessage message={state.message} />
      <SubmitButton pendingText="Criando conta..." className="mt-2 w-full">
        Criar minha conta
      </SubmitButton>
    </form>
  );
}
