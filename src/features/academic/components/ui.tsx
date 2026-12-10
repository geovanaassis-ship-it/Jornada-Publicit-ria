import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { SUBJECT_COLORS, type Deliverable, type Subject } from "@/features/academic/model";
import { DueChip } from "@/features/missions/components/mission-chips";

export function SubjectDot({ color, className = "size-3" }: { color: number; className?: string }) {
  return <span className={`inline-block shrink-0 rounded-full ${className}`} style={{ backgroundColor: SUBJECT_COLORS[color]?.hex }} aria-hidden />;
}

export function DeliverableRow({ d, subject }: { d: Deliverable; subject?: Subject }) {
  return (
    <li className="flex flex-wrap items-center gap-x-3 gap-y-1.5 py-3">
      {d.status === "entregue" ? (
        <CheckCircle2 className="size-5 shrink-0 text-island" aria-label="Entregue" />
      ) : (
        <span className="size-5 shrink-0 rounded-full border-2 border-line" aria-label="Pendente" />
      )}
      <Link href={`/entregaveis/${d.id}`} className="min-w-0 flex-1 basis-48 font-bold hover:underline">
        {d.title}
      </Link>
      {subject ? (
        <span className="inline-flex items-center gap-1.5 text-sm text-ink-soft">
          <SubjectDot color={subject.color} className="size-2.5" />
          {subject.name}
        </span>
      ) : null}
      <span className="text-sm text-ink-soft tabular-nums">{d.weight}%</span>
      {d.grade !== null ? <span className="text-sm font-bold tabular-nums">nota {d.grade.toLocaleString("pt-BR")}</span> : null}
      {d.status === "pendente" ? <DueChip dueDate={d.due_date} status="a_fazer" /> : null}
    </li>
  );
}
