"use client";

import { useActionState, useEffect, useRef } from "react";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { addGuidanceItem } from "@/features/academic/actions";
import type { GuidanceItem } from "@/features/academic/model";
import { Input } from "@/components/ui/input";
import { FormMessage } from "@/components/ui/field";
import { SubmitButton } from "@/components/forms/submit-button";
import { ItemToMissionButton, RemoveItemButton } from "./buttons";

/** Encaminhamentos da orientação. Cada um pode virar uma missão. */
export function GuidanceItems({ sessionId, items }: { sessionId: string; items: GuidanceItem[] }) {
  const [state, action] = useActionState(addGuidanceItem.bind(null, sessionId), { ok: false });
  const formRef = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state.ok) formRef.current?.reset();
  }, [state]);

  return (
    <div className="grid gap-4">
      {items.length === 0 ? (
        <p className="text-sm text-ink-soft">Anote o que o professor pediu. Cada item pode virar uma missão no quadro.</p>
      ) : (
        <ul className="divide-y divide-line">
          {items.map((item) => (
            <li key={item.id} className="flex flex-wrap items-center gap-2 py-3">
              <span className="min-w-0 flex-1 basis-56">{item.body}</span>
              {item.mission_id ? (
                <Link href={`/missoes/${item.mission_id}`} className="inline-flex items-center gap-1 text-sm font-bold text-island hover:underline">
                  <CheckCircle2 className="size-4" aria-hidden /> Virou missão
                </Link>
              ) : (
                <>
                  <ItemToMissionButton id={item.id} />
                  <RemoveItemButton id={item.id} />
                </>
              )}
            </li>
          ))}
        </ul>
      )}
      <form ref={formRef} action={action} className="flex flex-wrap gap-2">
        <label htmlFor="novo-item" className="sr-only">Novo encaminhamento</label>
        <Input id="novo-item" name="body" required maxLength={500} placeholder="Ex.: Refazer a justificativa do problema" className="min-w-0 flex-1 basis-64" />
        <SubmitButton pendingText="Anotando..." variant="secondary">Anotar</SubmitButton>
      </form>
      {!state.ok && <FormMessage message={state.fieldErrors?.body ?? state.message} />}
    </div>
  );
}
