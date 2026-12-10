"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { createMission } from "@/features/missions/actions";
import type { Workload } from "@/features/missions/model";
import type { MemberLite } from "@/features/missions/member-lite";
import { MissionForm } from "./mission-form";

export function NewMissionDialog({
  members,
  workload,
  defaultOwnerId,
  deliverables,
  defaultDeliverableId,
  label = "Nova missão",
}: {
  members: MemberLite[];
  workload: Workload[];
  defaultOwnerId?: string;
  deliverables?: { id: string; title: string }[];
  defaultDeliverableId?: string;
  label?: string;
}) {
  const [open, setOpen] = useState(false);
  const [formKey, setFormKey] = useState(0);
  const router = useRouter();
  const done = useCallback(() => {
    setOpen(false);
    setFormKey((k) => k + 1);
    router.refresh();
  }, [router]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus aria-hidden /> {label}
        </Button>
      </DialogTrigger>
      <DialogContent title="Nova missão" className="sm:max-w-xl">
        <MissionForm
          key={formKey}
          action={createMission}
          members={members}
          workload={workload}
          defaultOwnerId={defaultOwnerId}
          deliverables={deliverables}
          defaultDeliverableId={defaultDeliverableId}
          submitLabel="Criar missão"
          onDone={done}
        />
      </DialogContent>
    </Dialog>
  );
}
