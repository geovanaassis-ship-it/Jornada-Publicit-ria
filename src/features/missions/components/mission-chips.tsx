import { CalendarClock } from "lucide-react";
import { cn } from "@/lib/utils";
import { dueState, formatDue, type MissionStatus } from "@/features/missions/model";

export function EffortChip({ effort }: { effort: number }) {
  return (
    <span className="inline-flex h-6 items-center rounded-full bg-ocean-tint px-2 text-xs font-bold text-ocean-deep tabular-nums" title="Esforço em pontos">
      {effort} pt{effort > 1 ? "s" : ""}
    </span>
  );
}

const DUE_TONE = {
  atrasada: "bg-signal-tint text-signal",
  hoje: "bg-buoy-tint text-[#8a5a00]",
  em_breve: "bg-buoy-tint text-[#8a5a00]",
  no_prazo: "bg-paper-deep text-ink-soft",
  sem_prazo: "bg-paper-deep text-ink-soft",
} as const;

export function DueChip({ dueDate, status }: { dueDate: string | null; status: MissionStatus }) {
  if (!dueDate) return null;
  const state = dueState(dueDate, status);
  const label = state === "atrasada" ? `Atrasada · ${formatDue(dueDate)}` : state === "hoje" ? "Vence hoje" : formatDue(dueDate);
  return (
    <span className={cn("inline-flex h-6 items-center gap-1 rounded-full px-2 text-xs font-bold", DUE_TONE[state])}>
      <CalendarClock className="size-3.5" aria-hidden />
      {label}
    </span>
  );
}
