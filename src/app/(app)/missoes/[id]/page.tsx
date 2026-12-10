import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { requireMember } from "@/lib/auth";
import { listMembers } from "@/features/profile/queries";
import { getMission, listComments, listMissionHistory, listWorkload } from "@/features/missions/queries";
import { updateMission } from "@/features/missions/actions";
import { STATUS_LABELS } from "@/features/missions/model";
import { toMemberLite } from "@/features/missions/member-lite";
import { listDeliverables } from "@/features/academic/queries";
import { MissionForm } from "@/features/missions/components/mission-form";
import { DueChip, EffortChip } from "@/features/missions/components/mission-chips";
import { CommentsSection } from "@/features/missions/components/comments-section";
import { MissionHistory } from "@/features/missions/components/mission-history";
import { ArchiveButton } from "@/features/missions/components/archive-button";

export async function generateMetadata({ params }: PageProps<"/missoes/[id]">): Promise<Metadata> {
  const { id } = await params;
  const mission = /^[0-9a-f-]{36}$/i.test(id) ? await getMission(id) : null;
  return { title: mission?.title ?? "Missão" };
}

export default async function MissionPage({ params }: PageProps<"/missoes/[id]">) {
  await requireMember();
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const [mission, members, workload, comments, history, deliverables] = await Promise.all([
    getMission(id),
    listMembers({ includeInactive: true }),
    listWorkload(),
    listComments(id),
    listMissionHistory(id),
    listDeliverables(),
  ]);
  if (!mission) notFound();

  const lite = members.map(toMemberLite);
  const active = members.filter((m) => m.is_active).map(toMemberLite);
  const names = Object.fromEntries(lite.map((m) => [m.id, m.full_name]));

  return (
    <>
      <Link href="/missoes" className="mb-4 inline-flex items-center gap-1 text-sm font-bold text-ink-soft hover:text-ink">
        <ArrowLeft className="size-4" aria-hidden /> Voltar ao quadro
      </Link>
      <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
        <div className="max-w-2xl">
          <h1 className="text-3xl font-extrabold sm:text-4xl">{mission.title}</h1>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="inline-flex h-6 items-center rounded-full bg-ink px-2.5 text-xs font-bold text-white">
              {mission.archived_at ? "Arquivada" : STATUS_LABELS[mission.status]}
            </span>
            <EffortChip effort={mission.effort} />
            <DueChip dueDate={mission.due_date} status={mission.status} />
          </div>
        </div>
        <ArchiveButton id={mission.id} archived={!!mission.archived_at} />
      </div>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <section aria-labelledby="editar" className="rounded-panel border border-line bg-surface p-5">
          <h2 id="editar" className="mb-4 text-xl font-bold">Detalhes</h2>
          <MissionForm
            action={updateMission.bind(null, mission.id)}
            members={active}
            workload={workload}
            mission={mission}
            deliverables={deliverables
              .filter((d) => (!d.archived_at && d.status === "pendente") || d.id === mission.deliverable_id)
              .map((d) => ({ id: d.id, title: d.title }))}
            submitLabel="Salvar alterações"
          />
        </section>
        <div className="grid content-start gap-8">
          <CommentsSection missionId={mission.id} comments={comments} names={names} members={lite} />
          <MissionHistory entries={history} names={names} />
        </div>
      </div>
    </>
  );
}
