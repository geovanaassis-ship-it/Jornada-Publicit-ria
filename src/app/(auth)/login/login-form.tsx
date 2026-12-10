"use client";

import { useActionState } from "react";
import { signIn } from "@/features/auth/actions";
import { Input } from "@/components/ui/input";
import { Field, FormMessage } from "@/components/ui/field";
import { SubmitButton } from "@/components/forms/submit-button";

export function LoginForm({ redirectTo }: { redirectTo?: string }) {
  const [state, action] = useActionState(signIn, { ok: false });

  return (
    <form action={action} className="grid gap-4">
      <input type="hidden" name="voltar" value={redirectTo ?? ""} />
      <Field label="Nickname" htmlFor="nickname">
        <Input name="nickname" autoComplete="username" autoCapitalize="none" spellCheck={false} required />
      </Field>
      <Field label="Senha" htmlFor="password">
        <Input name="password" type="password" autoComplete="current-password" required />
      </Field>
      <FormMessage message={state.message} />
      <SubmitButton pendingText="Entrando..." className="mt-2 w-full">
        Entrar
      </SubmitButton>
    </form>
  );
}
