import type { Metadata } from "next";
import Link from "next/link";
import { requireMember } from "@/lib/auth";
import { cn } from "@/lib/utils";
import { PageHeader } from "@/components/layout/page-header";
import { listMembers } from "@/features/profile/queries";
import { listBoardMissions, listWorkload } from "@/features/missions/queries";
import { toMemberLite } from "@/features/missions/member-lite";
import { KanbanBoard } from "@/features/missions/components/kanban-board";
import { listDeliverables } from "@/features/academic/queries";
import { NewMissionDialog } from "@/features/missions/components/new-mission-dialog";

export const metadata: Metadata = { title: "Missões" };

export default async function MissionsPage({ searchParams }: PageProps<"/missoes">) {
  const me = await requireMember();
  const { de } = await searchParams;
  const onlyMine = de === "minhas";
  const [missions, members, workload, deliverables] = await Promise.all([listBoardMissions(), listMembers(), listWorkload(), listDeliverables()]);
  const delivOpts = deliverables.filter((d) => !d.archived_at && d.status === "pendente").map((d) => ({ id: d.id, title: d.title }));
  const visible = onlyMine
    ? missions.filter((m) => m.owner_id === me.id || m.collaborator_ids.includes(me.id))
    : missions;
  const lite = members.map(toMemberLite);

  return (
    <>
      <PageHeader
        title="Missões"
        description="Arraste os cartões entre as colunas para atualizar o andamento. Concluídas ficam aqui por 30 dias."
      >
        <NewMissionDialog members={lite} workload={workload} defaultOwnerId={me.id} deliverables={delivOpts} />
      </PageHeader>

      <nav aria-label="Filtro" className="mb-5 flex gap-2">
        {[
          { href: "/missoes", label: "Todas", active: !onlyMine },
          { href: "/missoes?de=minhas", label: "Minhas", active: onlyMine },
        ].map((f) => (
          <Link
            key={f.href}
            href={f.href}
            aria-current={f.active ? "page" : undefined}
            className={cn(
              "inline-flex h-9 items-center rounded-full border px-4 text-sm font-bold",
              f.active ? "border-ink bg-ink text-white" : "border-line bg-surface hover:bg-paper-deep",
            )}
          >
            {f.label}
          </Link>
        ))}
      </nav>

      {missions.length === 0 ? (
        <div className="rounded-panel border-2 border-dashed border-line p-8 text-center">
          <h2 className="text-xl font-bold">Nenhuma missão ainda</h2>
          <p className="mt-1 text-ink-soft">Crie a primeira missão da equipe pelo botão “Nova missão”.</p>
        </div>
      ) : (
        <KanbanBoard missions={visible} members={lite} />
      )}
    </>
  );
}
