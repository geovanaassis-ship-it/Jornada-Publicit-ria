"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Archive, ArchiveRestore, ListPlus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { itemToMission, removeGuidanceItem, removeLink, setArchived } from "@/features/academic/actions";
import type { ActionState } from "@/lib/types";

function useRun() {
  const [pending, start] = useTransition();
  const run = (fn: () => Promise<ActionState<unknown>>, after?: (r: ActionState<unknown>) => void) =>
    start(async () => {
      try {
        const r = await fn();
        if (r.ok) {
          if (r.message) toast.success(r.message);
          after?.(r);
        } else toast.error(r.message ?? "Não deu certo. Tente de novo.");
      } catch {
        toast.error("Não deu certo. Recarregue a página e tente de novo.");
      }
    });
  return { pending, run };
}

export function ArchiveToggle({
  table,
  id,
  archived,
  what,
}: {
  table: "subjects" | "deliverables" | "guidance_sessions";
  id: string;
  archived: boolean;
  what: string;
}) {
  const { pending, run } = useRun();
  return (
    <Button
      variant="secondary"
      disabled={pending}
      onClick={() => {
        if (!archived && !window.confirm(`Arquivar ${what}? Sai das listas, mas o histórico fica guardado.`)) return;
        run(() => setArchived(table, id, !archived));
      }}
    >
      {archived ? <ArchiveRestore aria-hidden /> : <Archive aria-hidden />}
      {archived ? "Restaurar" : "Arquivar"}
    </Button>
  );
}

export function RemoveLinkButton({ id, title }: { id: string; title: string }) {
  const { pending, run } = useRun();
  return (
    <Button
      variant="ghost"
      size="icon"
      disabled={pending}
      aria-label={`Remover ${title}`}
      onClick={() => {
        if (window.confirm(`Remover o link "${title}"?`)) run(() => removeLink(id));
      }}
    >
      <Trash2 aria-hidden />
    </Button>
  );
}

export function ItemToMissionButton({ id }: { id: string }) {
  const { pending, run } = useRun();
  const router = useRouter();
  return (
    <Button
      variant="secondary"
      size="sm"
      disabled={pending}
      onClick={() =>
        run(
          () => itemToMission(id),
          (r) => {
            const missionId = (r.data as { missionId?: string } | undefined)?.missionId;
            if (missionId) router.push(`/missoes/${missionId}`);
          },
        )
      }
    >
      <ListPlus aria-hidden /> Virar missão
    </Button>
  );
}

export function RemoveItemButton({ id }: { id: string }) {
  const { pending, run } = useRun();
  return (
    <Button
      variant="ghost"
      size="icon"
      disabled={pending}
      aria-label="Remover encaminhamento"
      onClick={() => {
        if (window.confirm("Remover este encaminhamento?")) run(() => removeGuidanceItem(id));
      }}
    >
      <Trash2 aria-hidden />
    </Button>
  );
}
