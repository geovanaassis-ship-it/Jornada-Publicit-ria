import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { requireMember } from "@/lib/auth";
import { getDeliverable, listLinks, listSubjects } from "@/features/academic/queries";
import { updateDeliverable } from "@/features/academic/actions";
import { DeliverableForm } from "@/features/academic/components/forms";
import { ArchiveToggle } from "@/features/academic/components/buttons";
import { SubjectDot } from "@/features/academic/components/ui";
import { listMembers } from "@/features/profile/queries";
import { listBoardMissions, listWorkload } from "@/features/missions/queries";
import { toMemberLite } from "@/features/missions/member-lite";
import { MissionList, byDueDate } from "@/features/missions/components/mission-list";
import { NewMissionDialog } from "@/features/missions/components/new-mission-dialog";
import { REGIONS } from "@/features/journey/regions";

const UUID = /^[0-9a-f-]{36}$/i;

export async function generateMetadata({ params }: PageProps<"/entregaveis/[id]">): Promise<Metadata> {
  const { id } = await params;
  const d = UUID.test(id) ? await getDeliverable(id) : null;
  return { title: d?.title ?? "Entregável" };
}

export default async function DeliverablePage({ params }: PageProps<"/entregaveis/[id]">) {
  const me = await requireMember();
  const { id } = await params;
  if (!UUID.test(id)) notFound();
  const [d, subjects, missions, links, members, workload] = await Promise.all([
    getDeliverable(id),
    listSubjects({ includeArchived: true }),
    listBoardMissions(),
    listLinks(),
    listMembers(),
    listWorkload(),
  ]);
  if (!d) notFound();
  const subject = subjects.find((s) => s.id === d.subject_id);
  const related = missions.filter((m) => m.deliverable_id === d.id).sort(byDueDate);
  const relatedLinks = links.filter((l) => l.deliverable_id === d.id);
  const opts = subjects.filter((s) => !s.archived_at).map((s) => ({ id: s.id, name: s.name, professor_name: s.professor_name }));
  const region = d.region ? REGIONS[d.region - 1] : null;

  return (
    <>
      <Link href={subject ? `/disciplinas/${subject.id}` : "/disciplinas"} className="mb-4 inline-flex items-center gap-1 text-sm font-bold text-ink-soft hover:text-ink">
        <ArrowLeft className="size-4" aria-hidden /> {subject?.name ?? "Disciplinas"}
      </Link>
      <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
        <div className="max-w-2xl">
          <h1 className="text-3xl font-extrabold sm:text-4xl">{d.title}</h1>
          <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-ink-soft">
            {subject ? (
              <span className="inline-flex items-center gap-1.5">
                <SubjectDot color={subject.color} className="size-2.5" /> {subject.name}
              </span>
            ) : (
              <span>Entregável geral</span>
            )}
            <span>{d.weight}% da nota</span>
            <span className={d.status === "entregue" ? "font-bold text-island" : ""}>{d.status === "entregue" ? "Entregue" : "Pendente"}</span>
            {region ? <span>Região {region.position}: {region.name}</span> : null}
          </p>
        </div>
        <ArchiveToggle table="deliverables" id={d.id} archived={!!d.archived_at} what="este entregável" />
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <section aria-labelledby="editar" className="rounded-panel border border-line bg-surface p-5">
          <h2 id="editar" className="mb-4 text-xl font-bold">Detalhes</h2>
          <DeliverableForm action={updateDeliverable.bind(null, d.id)} deliverable={d} subjects={opts} label="Salvar alterações" />
        </section>
        <div className="grid content-start gap-6">
          <section aria-labelledby="missoes" className="rounded-panel border border-line bg-surface p-5">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <h2 id="missoes" className="text-xl font-bold">Missões</h2>
              <NewMissionDialog
                members={members.map(toMemberLite)}
                workload={workload}
                defaultOwnerId={me.id}
                deliverables={[{ id: d.id, title: d.title }]}
                defaultDeliverableId={d.id}
                label="Missão"
              />
            </div>
            <MissionList missions={related} empty="Nenhuma missão ligada a este entregável." />
          </section>
          <section aria-labelledby="links" className="rounded-panel border border-line bg-surface p-5">
            <h2 id="links" className="mb-2 text-xl font-bold">Links</h2>
            {relatedLinks.length === 0 ? (
              <p className="text-sm text-ink-soft">Adicione links na Biblioteca e ligue a este entregável.</p>
            ) : (
              <ul className="grid gap-2">
                {relatedLinks.map((l) => (
                  <li key={l.id}>
                    <a href={l.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 font-bold text-ocean hover:underline">
                      {l.title} <ExternalLink className="size-3.5" aria-hidden />
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </>
  );
}
