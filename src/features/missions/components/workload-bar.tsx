import { cn } from "@/lib/utils";
import { WORKLOAD_LABELS, workloadLevel } from "@/features/missions/model";

const TONE = {
  livre: { bar: "bg-ocean", text: "text-ocean-deep" },
  equilibrada: { bar: "bg-island", text: "text-island" },
  perto_do_limite: { bar: "bg-buoy", text: "text-[#8a5a00]" },
  acima_da_capacidade: { bar: "bg-signal", text: "text-signal" },
} as const;

/** Barra de carga: esforço aberto em relação à capacidade semanal. */
export function WorkloadBar({ openEffort, capacity, compact = false }: { openEffort: number; capacity: number; compact?: boolean }) {
  const level = workloadLevel(openEffort, capacity);
  const pct = capacity > 0 ? Math.min(100, Math.round((openEffort / capacity) * 100)) : 100;
  const tone = TONE[level];
  return (
    <div className="grid gap-1">
      <div className="flex items-baseline justify-between gap-2 text-sm">
        <span className={cn("font-bold", tone.text)}>{WORKLOAD_LABELS[level]}</span>
        <span className="text-ink-soft tabular-nums">
          {openEffort} de {capacity} pontos
        </span>
      </div>
      <div
        className={cn("overflow-hidden rounded-full bg-paper-deep", compact ? "h-1.5" : "h-2.5")}
        role="meter"
        aria-valuemin={0}
        aria-valuemax={capacity}
        aria-valuenow={openEffort}
        aria-label={`Carga: ${openEffort} de ${capacity} pontos`}
      >
        <div className={cn("h-full rounded-full", tone.bar)} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
