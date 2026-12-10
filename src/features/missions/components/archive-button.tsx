"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { Archive, ArchiveRestore } from "lucide-react";
import { Button } from "@/components/ui/button";
import { setMissionArchived } from "@/features/missions/actions";

export function ArchiveButton({ id, archived }: { id: string; archived: boolean }) {
  const [pending, start] = useTransition();
  return (
    <Button
      variant="secondary"
      disabled={pending}
      onClick={() => {
        if (!archived && !window.confirm("Arquivar esta missão? Ela sai do quadro, mas o histórico fica guardado.")) return;
        start(async () => {
          const r = await setMissionArchived(id, !archived);
          if (r.ok) toast.success(r.message);
          else toast.error(r.message);
        });
      }}
    >
      {archived ? <ArchiveRestore aria-hidden /> : <Archive aria-hidden />}
      {archived ? "Restaurar" : "Arquivar"}
    </Button>
  );
}
