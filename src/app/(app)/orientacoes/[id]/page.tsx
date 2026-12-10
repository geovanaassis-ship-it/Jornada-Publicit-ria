import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { requireMember } from "@/lib/auth";
import { getGuidanceSession, listSubjects } from "@/features/academic/queries";
import { updateGuidance } from "@/features/academic/actions";
import { GuidanceForm } from "@/features/academic/components/forms";
import { GuidanceItems } from "@/features/academic/components/guidance-items";
import { ArchiveToggle } from "@/features/academic/components/buttons";

const UUID = /^[0-9a-f-]{36}$/i;
const when = new Intl.DateTimeFormat("pt-BR", { dateStyle: "full", timeStyle: "short", timeZone: "America/Sao_Paulo" });

export const metadata: Metadata = { title: "Orientação" };

export default async function GuidanceSessionPage({ params }: PageProps<"/orientacoes/[id]">) {
  await requireMember();
  const { id } = await params;
  if (!UUID.test(id)) notFound();
  const [found, subjects] = await Promise.all([getGuidanceSession(id), listSubjects()]);
  if (!found) notFound();
  const { session, items } = found;
  const opts = subjects.map((s) => ({ id: s.id, name: s.name, professor_name: s.professor_name }));

  return (
    <>
      <Link href="/orientacoes" className="mb-4 inline-flex items-center gap-1 text-sm font-bold text-ink-soft hover:text-ink">
        <ArrowLeft className="size-4" aria-hidden /> Orientações
      </Link>
      <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-3xl font-extrabold sm:text-4xl">Orientação com {session.professor_name}</h1>
          <p className="mt-1 text-ink-soft first-letter:uppercase">
            {when.format(new Date(session.meeting_at))}
            {session.location ? ` · ${session.location}` : ""}
          </p>
        </div>
        <ArchiveToggle table="guidance_sessions" id={session.id} archived={!!session.archived_at} what="esta orientação" />
      </div>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <section aria-labelledby="encaminhamentos" className="rounded-panel border border-line bg-surface p-5">
          <h2 id="encaminhamentos" className="mb-3 text-xl font-bold">Encaminhamentos</h2>
          <GuidanceItems sessionId={session.id} items={items} />
        </section>
        <section aria-labelledby="dados" className="rounded-panel border border-line bg-surface p-5">
          <h2 id="dados" className="mb-4 text-xl font-bold">Dados e anotações</h2>
          <GuidanceForm action={updateGuidance.bind(null, session.id)} session={session} subjects={opts} label="Salvar" />
        </section>
      </div>
    </>
  );
}
