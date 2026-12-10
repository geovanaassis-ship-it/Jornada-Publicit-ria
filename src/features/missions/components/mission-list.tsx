import Link from "next/link";
import { STATUS_LABELS, type Mission } from "@/features/missions/model";
import { DueChip, EffortChip } from "./mission-chips";

/** Lista compacta de missões, com prazo e esforço. */
export function MissionList({ missions, empty }: { missions: Mission[]; empty: string }) {
  if (missions.length === 0) return <p className="text-sm text-ink-soft">{empty}</p>;
  return (
    <ul className="divide-y divide-line">
      {missions.map((m) => (
        <li key={m.id} className="flex flex-wrap items-center gap-x-3 gap-y-1.5 py-3">
          <Link href={`/missoes/${m.id}`} className="min-w-0 flex-1 basis-48 font-bold hover:underline">
            {m.title}
          </Link>
          <span className="text-sm text-ink-soft">{STATUS_LABELS[m.status]}</span>
          <EffortChip effort={m.effort} />
          <DueChip dueDate={m.due_date} status={m.status} />
        </li>
      ))}
    </ul>
  );
}

/** Ordena por prazo (sem prazo por último), depois pela ordem no quadro. */
export function byDueDate(a: Mission, b: Mission): number {
  if (a.due_date && b.due_date) return a.due_date.localeCompare(b.due_date);
  if (a.due_date) return -1;
  if (b.due_date) return 1;
  return a.position - b.position;
}
