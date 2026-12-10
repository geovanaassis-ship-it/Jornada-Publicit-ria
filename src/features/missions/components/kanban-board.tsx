"use client";

import { useMemo, useOptimistic, useState, useTransition } from "react";
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  TouchSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { moveMission } from "@/features/missions/actions";
import { MISSION_STATUSES, STATUS_LABELS, positionAtEnd, type Mission, type MissionStatus } from "@/features/missions/model";
import type { MemberLite } from "@/features/missions/member-lite";
import { MissionCard } from "./mission-card";

const COLUMN_TONE: Record<MissionStatus, string> = {
  a_fazer: "bg-paper-deep",
  em_andamento: "bg-ocean",
  em_revisao: "bg-buoy",
  concluida: "bg-island",
};

function DraggableCard({ mission, members }: { mission: Mission; members: Map<string, MemberLite> }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({ id: mission.id });
  return (
    <li
      ref={setNodeRef}
      style={transform ? { transform: `translate3d(${transform.x}px, ${transform.y}px, 0)` } : undefined}
      className={cn("touch-manipulation", isDragging && "relative z-20 rotate-1 opacity-90 shadow-lg")}
      {...attributes}
      {...listeners}
      aria-roledescription="missão arrastável"
      aria-describedby="instrucoes-quadro"
    >
      <MissionCard mission={mission} members={members} />
    </li>
  );
}

function Column({
  status,
  missions,
  members,
}: {
  status: MissionStatus;
  missions: Mission[];
  members: Map<string, MemberLite>;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: status });
  const effort = missions.reduce((sum, m) => sum + m.effort, 0);
  return (
    <section
      ref={setNodeRef}
      aria-label={STATUS_LABELS[status]}
      className={cn(
        "flex w-[82vw] max-w-80 shrink-0 snap-start flex-col rounded-panel border border-line bg-paper/70 p-3 sm:w-72 lg:w-auto lg:max-w-none",
        isOver && "border-ocean bg-ocean-tint/60",
      )}
    >
      <header className="mb-3 flex items-center gap-2">
        <span className={cn("size-2.5 rounded-full", COLUMN_TONE[status])} aria-hidden />
        <h2 className="text-base font-bold">{STATUS_LABELS[status]}</h2>
        <span className="ml-auto text-sm text-ink-soft tabular-nums">
          {missions.length} · {effort} pts
        </span>
      </header>
      <ul className="grid min-h-24 content-start gap-2.5">
        {missions.map((m) => (
          <DraggableCard key={m.id} mission={m} members={members} />
        ))}
        {missions.length === 0 ? (
          <li className="rounded-chip border-2 border-dashed border-line p-4 text-center text-sm text-ink-faint">
            Arraste uma missão para cá
          </li>
        ) : null}
      </ul>
    </section>
  );
}

export function KanbanBoard({ missions, members }: { missions: Mission[]; members: MemberLite[] }) {
  const memberMap = useMemo(() => new Map(members.map((m) => [m.id, m])), [members]);
  const [optimistic, applyMove] = useOptimistic(
    missions,
    (state, move: { id: string; status: MissionStatus; position: number }) =>
      state.map((m) => (m.id === move.id ? { ...m, status: move.status, position: move.position } : m)),
  );
  const [, startTransition] = useTransition();
  const [announcement, setAnnouncement] = useState("");

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 220, tolerance: 8 } }),
    useSensor(KeyboardSensor),
  );

  const byStatus = useMemo(() => {
    const groups = Object.fromEntries(MISSION_STATUSES.map((s) => [s, [] as Mission[]])) as Record<MissionStatus, Mission[]>;
    for (const m of [...optimistic].sort((a, b) => a.position - b.position)) groups[m.status].push(m);
    return groups;
  }, [optimistic]);

  function onDragEnd(event: DragEndEvent) {
    const status = event.over?.id as MissionStatus | undefined;
    const mission = optimistic.find((m) => m.id === event.active.id);
    if (!status || !mission || mission.status === status) return;
    const position = positionAtEnd(byStatus[status].map((m) => m.position));
    startTransition(async () => {
      applyMove({ id: mission.id, status, position });
      try {
        const result = await moveMission({ id: mission.id, status, position });
        if (!result.ok) toast.error(result.message ?? "Não foi possível mover a missão.");
        else setAnnouncement(`"${mission.title}" movida para ${STATUS_LABELS[status]}.`);
      } catch {
        toast.error("Não foi possível mover a missão. Recarregue a página e tente de novo.");
      }
    });
  }

  return (
    <DndContext
      sensors={sensors}
      onDragEnd={onDragEnd}
      accessibility={{
        screenReaderInstructions: {
          draggable:
            "Para mover, pressione espaço, use as setas para escolher a coluna e espaço de novo para soltar. Esc cancela.",
        },
      }}
    >
      <p id="instrucoes-quadro" className="sr-only">
        Arraste o cartão para outra coluna para mudar o status da missão.
      </p>
      <p aria-live="polite" className="sr-only">
        {announcement}
      </p>
      <div className="-mx-5 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-4 sm:-mx-8 sm:px-8 lg:mx-0 lg:grid lg:grid-cols-4 lg:overflow-visible lg:px-0">
        {MISSION_STATUSES.map((status) => (
          <Column key={status} status={status} missions={byStatus[status]} members={memberMap} />
        ))}
      </div>
    </DndContext>
  );
}
