import type { Metadata } from "next";
import Link from "next/link";
import { requireMember } from "@/lib/auth";
import { greeting } from "@/lib/dates";
import { listMembers } from "@/features/profile/queries";
import { listBoardMissions, listRecentActivity, listWorkload } from "@/features/missions/queries";
import { completedWithin, dueState } from "@/features/missions/model";
import { describeMissionEntry } from "@/features/missions/history";
import { toMemberLite } from "@/features/missions/member-lite";
import { NewMissionDialog } from "@/features/missions/components/new-mission-dialog";
import { TeamWorkload } from "@/features/missions/components/team-workload";
import { WorkloadBar } from "@/features/missions/components/workload-bar";
import { listDeliverables, listGuidanceSessions, listSubjects } from "@/features/academic/queries";
import { splitByNow } from "@/features/academic/time";
import { DeliverableRow } from "@/features/academic/components/ui";
import { MissionList, byDueDate } from "@/features/missions/components/mission-list";

export const metadata: Metadata = { title: "Início" };

const when = new Intl.DateTimeFormat("pt-BR", {
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "America/Sao_Paulo",
});

function Panel({ title, id, children, action }: { title: string; id: string; children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <section aria-labelledby={id} className="rounded-panel border border-line bg-surface p-5">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 id={id} className="text-lg font-bold">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

function Stat({ label, value, note, tone = "ink" }: { label: string; value: number; note: string; tone?: "ink" | "signal" | "island" }) {
  const color = tone === "signal" ? "text-signal" : tone === "island" ? "text-island" : "text-ink";
  return (
    <div className="rounded-panel border border-line bg-surface p-4">
      <p className="text-sm text-ink-soft">{label}</p>
      <p className={`font-display text-3xl font-extrabold tabular-nums ${color}`}>{value}</p>
      <p className="text-xs text-ink-soft">{note}</p>
    </div>
  );
}

export default async function HomePage() {
  const me = await requireMember();
  const [crew, missions, workload, activity, deliverables, sessions, subjects] = await Promise.all([
    listMembers(),
    listBoardMissions(),
    listWorkload(),
    listRecentActivity(8),
    listDeliverables(),
    listGuidanceSessions(),
    listSubjects(),
  ]);
  const firstName = me.full_name.split(" ")[0];
  const open = missions.filter((m) => m.status !== "concluida");
  const overdue = open.filter((m) => dueState(m.due_date, m.status) === "atrasada");
  const doneThisWeek = completedWithin(missions, 7);
  const mine = open.filter((m) => m.owner_id === me.id || m.collaborator_ids.includes(me.id)).sort(byDueDate);
  const myLoad = workload.find((w) => w.profile_id === me.id);
  const names = Object.fromEntries(crew.map((m) => [m.id, m.full_name]));
  const titles = new Map(missions.map((m) => [m.id, m.title]));
  const subjectById = new Map(subjects.map((s) => [s.id, s]));
  const nextDeliverables = deliverables
    .filter((d) => d.status === "pendente" && !d.archived_at)
    .sort((a, b) => (a.due_date ?? "9999").localeCompare(b.due_date ?? "9999"))
    .slice(0, 5);
  const nextSessions = splitByNow(sessions.filter((s) => !s.archived_at)).upcoming.slice(0, 3);

  return (
    <>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold sm:text-4xl">
            {greeting()}, {firstName}.
          </h1>
          <p className="mt-2 max-w-2xl text-ink-soft">Seis trajetórias individuais. Uma jornada coletiva.</p>
        </div>
        <NewMissionDialog members={crew.map(toMemberLite)} workload={workload} defaultOwnerId={me.id} />
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Missões abertas" value={open.length} note="da equipe toda" />
        <Stat label="Atrasadas" value={overdue.length} note="prazo já passou" tone={overdue.length ? "signal" : "ink"} />
        <Stat label="Concluídas" value={doneThisWeek.length} note="nos últimos 7 dias" tone="island" />
        <div className="rounded-panel border border-line bg-surface p-4">
          <p className="mb-2 text-sm text-ink-soft">Minha carga</p>
          <WorkloadBar openEffort={myLoad?.open_effort ?? 0} capacity={myLoad?.weekly_capacity ?? me.weekly_capacity} />
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <div className="grid content-start gap-6">
          <Panel
            title="Minhas missões"
            id="minhas"
            action={<Link href="/missoes?de=minhas" className="text-sm font-bold text-ocean hover:underline">Ver no quadro</Link>}
          >
            <MissionList missions={mine.slice(0, 8)} empty="Você não tem missões abertas. Crie uma ou pegue uma do quadro." />
          </Panel>
          <Panel title="Atividade recente" id="atividade">
            {activity.length === 0 ? (
              <p className="text-sm text-ink-soft">Nada por aqui ainda.</p>
            ) : (
              <ol className="grid gap-3">
                {activity.map((e) => {
                  const phrases = describeMissionEntry(e, names);
                  if (!phrases.length) return null;
                  return (
                    <li key={e.id} className="text-sm">
                      <strong>{e.actor_id ? (names[e.actor_id] ?? "Ex-integrante").split(" ")[0] : "Sistema"}</strong>{" "}
                      {phrases.join("; ")} em{" "}
                      <Link href={`/missoes/${e.entity_id}`} className="font-bold text-ocean hover:underline">
                        {titles.get(e.entity_id) ?? "uma missão"}
                      </Link>
                      <span className="block text-xs text-ink-soft">{when.format(new Date(e.created_at))}</span>
                    </li>
                  );
                })}
              </ol>
            )}
          </Panel>
        </div>
        <div className="grid content-start gap-6">
          <Panel
            title="Próximas entregas"
            id="entregas"
            action={<Link href="/calendario" className="text-sm font-bold text-ocean hover:underline">Calendário</Link>}
          >
            {nextDeliverables.length === 0 && nextSessions.length === 0 ? (
              <p className="text-sm text-ink-soft">
                Nenhuma entrega pendente. Cadastre as entregas em <Link href="/disciplinas" className="font-bold text-ocean hover:underline">Disciplinas</Link>.
              </p>
            ) : (
              <>
                {nextSessions.length ? (
                  <ul className="mb-2 grid gap-2">
                    {nextSessions.map((s) => (
                      <li key={s.id} className="rounded-chip bg-ocean-tint px-3 py-2 text-sm">
                        <Link href={`/orientacoes/${s.id}`} className="font-bold text-ocean-deep hover:underline">
                          Orientação com {s.professor_name}
                        </Link>
                        <span className="block text-xs text-ink-soft">{when.format(new Date(s.meeting_at))}</span>
                      </li>
                    ))}
                  </ul>
                ) : null}
                <ul className="divide-y divide-line">
                  {nextDeliverables.map((d) => (
                    <DeliverableRow key={d.id} d={d} subject={d.subject_id ? subjectById.get(d.subject_id) : undefined} />
                  ))}
                </ul>
              </>
            )}
          </Panel>
          <Panel title="Carga da equipe" id="carga">
            <TeamWorkload members={crew} workload={workload} />
          </Panel>
        </div>
      </div>
    </>
  );
}
