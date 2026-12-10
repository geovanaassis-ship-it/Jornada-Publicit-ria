import type { Metadata } from "next";
import Link from "next/link";
import { requireMember } from "@/lib/auth";
import { PageHeader } from "@/components/layout/page-header";
import { listGuidanceSessions, listSubjects } from "@/features/academic/queries";
import { NewGuidanceDialog } from "@/features/academic/components/dialogs";
import { SubjectDot } from "@/features/academic/components/ui";
import type { GuidanceSession, Subject } from "@/features/academic/model";
import { splitByNow } from "@/features/academic/time";

export const metadata: Metadata = { title: "Orientações" };

const when = new Intl.DateTimeFormat("pt-BR", {
  weekday: "short",
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "America/Sao_Paulo",
});

function SessionItem({ s, subject }: { s: GuidanceSession; subject?: Subject }) {
  return (
    <li>
      <Link href={`/orientacoes/${s.id}`} className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-chip px-2 py-3 hover:bg-paper">
        <time dateTime={s.meeting_at} className="w-40 shrink-0 font-bold tabular-nums">{when.format(new Date(s.meeting_at))}</time>
        <span className="min-w-0 flex-1 basis-40">{s.professor_name}</span>
        {subject ? (
          <span className="inline-flex items-center gap-1.5 text-sm text-ink-soft">
            <SubjectDot color={subject.color} className="size-2.5" /> {subject.name}
          </span>
        ) : null}
      </Link>
    </li>
  );
}

export default async function GuidancePage() {
  await requireMember();
  const [sessions, subjects] = await Promise.all([listGuidanceSessions(), listSubjects()]);
  const byId = new Map(subjects.map((s) => [s.id, s]));
  const { upcoming, past } = splitByNow(sessions);
  const opts = subjects.map((s) => ({ id: s.id, name: s.name, professor_name: s.professor_name }));

  return (
    <>
      <PageHeader title="Orientações" description="Reuniões com professores, o que foi conversado e os encaminhamentos, que podem virar missões.">
        <NewGuidanceDialog subjects={opts} />
      </PageHeader>
      <div className="grid gap-6 lg:grid-cols-2">
        <section aria-labelledby="proximas" className="rounded-panel border border-line bg-surface p-5">
          <h2 id="proximas" className="mb-2 text-xl font-bold">Próximas</h2>
          {upcoming.length === 0 ? (
            <p className="text-sm text-ink-soft">Nenhuma orientação marcada.</p>
          ) : (
            <ul className="divide-y divide-line">
              {upcoming.map((s) => <SessionItem key={s.id} s={s} subject={s.subject_id ? byId.get(s.subject_id) : undefined} />)}
            </ul>
          )}
        </section>
        <section aria-labelledby="anteriores" className="rounded-panel border border-line bg-surface p-5">
          <h2 id="anteriores" className="mb-2 text-xl font-bold">Anteriores</h2>
          {past.length === 0 ? (
            <p className="text-sm text-ink-soft">Nada registrado ainda.</p>
          ) : (
            <ul className="divide-y divide-line">
              {past.map((s) => <SessionItem key={s.id} s={s} subject={s.subject_id ? byId.get(s.subject_id) : undefined} />)}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}
