"use client";

import { useActionState, useEffect, useRef } from "react";
import { toast } from "sonner";
import { changePassword } from "@/features/auth/actions";
import { Input } from "@/components/ui/input";
import { Field, FormMessage } from "@/components/ui/field";
import { SubmitButton } from "@/components/forms/submit-button";

export function ChangePasswordForm({ currentLabel = "Senha atual" }: { currentLabel?: string }) {
  const [state, action] = useActionState(changePassword, { ok: false });
  const formRef = useRef<HTMLFormElement>(null);
  const e = state.fieldErrors ?? {};

  useEffect(() => {
    if (state.ok) {
      toast.success(state.message ?? "Senha alterada.");
      formRef.current?.reset();
    }
  }, [state]);

  return (
    <form ref={formRef} action={action} className="grid gap-4">
      <Field label={currentLabel} htmlFor="current" error={e.current}>
        <Input name="current" type="password" autoComplete="current-password" required />
      </Field>
      <Field label="Nova senha" htmlFor="password" error={e.password} hint="Pelo menos 6 caracteres.">
        <Input name="password" type="password" autoComplete="new-password" required />
      </Field>
      <Field label="Repita a nova senha" htmlFor="confirm" error={e.confirm}>
        <Input name="confirm" type="password" autoComplete="new-password" required />
      </Field>
      {!state.ok && <FormMessage message={state.message} />}
      <SubmitButton pendingText="Salvando..." className="w-full sm:w-auto">
        Trocar senha
      </SubmitButton>
    </form>
  );
}
