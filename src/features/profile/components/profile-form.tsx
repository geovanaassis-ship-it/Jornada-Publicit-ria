"use client";

import { useActionState, useEffect } from "react";
import { toast } from "sonner";
import { updateProfile } from "@/features/profile/actions";
import { Input } from "@/components/ui/input";
import { Field, FormMessage } from "@/components/ui/field";
import { SubmitButton } from "@/components/forms/submit-button";

export function ProfileForm({ fullName, weeklyCapacity }: { fullName: string; weeklyCapacity: number }) {
  const [state, action] = useActionState(updateProfile, { ok: false });
  const e = state.fieldErrors ?? {};

  useEffect(() => {
    if (state.ok) toast.success(state.message);
  }, [state]);

  return (
    <form action={action} className="grid gap-4">
      <Field label="Nome completo" htmlFor="fullName" error={e.fullName}>
        <Input name="fullName" defaultValue={fullName} autoComplete="name" required />
      </Field>
      <Field
        label="Capacidade semanal (pontos)"
        htmlFor="weeklyCapacity"
        error={e.weeklyCapacity}
        hint="Quanto esforço você consegue assumir por semana. Uma tarefa vale 1, 2, 3, 5 ou 8 pontos."
      >
        <Input name="weeklyCapacity" type="number" inputMode="numeric" min={1} max={60} defaultValue={weeklyCapacity} required className="max-w-32" />
      </Field>
      {!state.ok && <FormMessage message={state.message} />}
      <SubmitButton pendingText="Salvando..." className="w-full sm:w-auto">Salvar perfil</SubmitButton>
    </form>
  );
}
