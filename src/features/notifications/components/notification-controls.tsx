"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import type { ActionState } from "@/lib/types";
import { markAllRead, sendTestEmail, setEmailPreference } from "../actions";

function useRun() {
  const [pending, start] = useTransition();
  const run = (fn: () => Promise<ActionState>, onOk?: () => void) =>
    start(async () => {
      try {
        const r = await fn();
        if (r.ok) {
          if (r.message) toast.success(r.message);
          onOk?.();
        } else toast.error(r.message ?? "Não foi possível concluir.");
      } catch {
        toast.error("Não foi possível concluir. Recarregue a página e tente de novo.");
      }
    });
  return { pending, run };
}

export function MarkAllReadButton() {
  const { pending, run } = useRun();
  return (
    <Button variant="secondary" disabled={pending} onClick={() => run(markAllRead)}>
      Marcar tudo como lido
    </Button>
  );
}

export function EmailPreferenceToggle({ initial }: { initial: boolean }) {
  const [enabled, setEnabled] = useState(initial);
  const { pending, run } = useRun();
  return (
    <label className="flex cursor-pointer items-start gap-3">
      <input
        type="checkbox"
        className="mt-1 size-5 accent-ocean"
        checked={enabled}
        disabled={pending}
        onChange={(e) => {
          const next = e.target.checked;
          run(() => setEmailPreference(next), () => setEnabled(next));
        }}
      />
      <span>
        <span className="block font-bold">Receber os avisos também por e-mail</span>
        <span className="block text-sm text-ink-soft">No e-mail da faculdade. Os avisos continuam aparecendo no site de qualquer jeito.</span>
      </span>
    </label>
  );
}

export function TestEmailButton() {
  const { pending, run } = useRun();
  return (
    <Button variant="secondary" disabled={pending} onClick={() => run(sendTestEmail)}>
      {pending ? "Enviando..." : "Enviar e-mail de teste para mim"}
    </Button>
  );
}
