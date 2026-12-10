import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { requireMember } from "@/lib/auth";
import { getSubject, listDeliverables, listSubjects } from "@/features/academic/queries";
import { updateSubject } from "@/features/academic/actions";
import { weightSummary } from "@/features/academic/model";
import { SubjectForm } from "@/features/academic/components/forms";
import { NewDeliverableDialog } from "@/features/academic/components/dialogs";
import { ArchiveToggle } from "@/features/academic/components/buttons";
import { DeliverableRow, SubjectDot } from "@/features/academic/components/ui";

const UUID = /^[0-9a-f-]{36}$/i;

export async function generateMetadata({ params }: PageProps<"/disciplinas/[id]">): Promise<Metadata> {
  const { id } = await params;
  const s = UUID.test(id) ? await getSubject(id) : null;
  return { title: s?.name ?? "Disciplina" };
}

export default async function SubjectPage({ params }: PageProps<"/disciplinas/[id]">) {
  await requireMember();
  const { id } = await params;
  if (!UUID.test(id)) notFound();
  const [subject, subjects, deliverables] = await Promise.all([getSubject(id), listSubjects(), listDeliverables()]);
  if (!subject) notFound();
  const items = deliverables.filter((d) => d.subject_id === id);
  const sum = weightSummary(items);
  const opts = subjects.map((s) => ({ id: s.id, name: s.name, professor_name: s.professor_name }));

  return (
    <>
      <Link href="/disciplinas" className="mb-4 inline-flex items-center gap-1 text-sm font-bold text-ink-soft hover:text-ink">
        <ArrowLeft className="size-4" aria-hidden /> Disciplinas
      </Link>
      <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-3 text-3xl font-extrabold sm:text-4xl">
            <SubjectDot color={subject.color} className="size-4" />
            {subject.name}
          </h1>
          {subject.professor_name ? <p className="mt-1 text-ink-soft">{subject.professor_name}</p> : null}
          {subject.archived_at ? <p className="mt-1 font-bold text-signal">Disciplina arquivada</p> : null}
        </div>
        <ArchiveToggle table="subjects" id={subject.id} archived={!!subject.archived_at} what="esta disciplina" />
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <section aria-labelledby="entregaveis" className="rounded-panel border border-line bg-surface p-5">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-3">
            <h2 id="entregaveis" className="text-xl font-bold">Entregáveis</h2>
            <NewDeliverableDialog subjects={opts} defaultSubjectId={subject.id} variant="secondary" />
          </div>
          <p className="text-sm text-ink-soft">
            Pesos somam {sum.total}% · {sum.delivered}% entregue
            {sum.average !== null ? ` · média ponderada ${sum.average.toLocaleString("pt-BR")}` : ""}
          </p>
          {sum.overWeight ? (
            <p role="status" className="mt-2 rounded-chip bg-buoy-tint px-3 py-2 text-sm">
              Os pesos passam de 100%. Confira os valores com o plano de ensino.
            </p>
          ) : null}
          {items.length === 0 ? (
            <p className="mt-4 text-sm text-ink-soft">Nenhum entregável cadastrado.</p>
          ) : (
            <ul className="mt-2 divide-y divide-line">
              {items.map((d) => (
                <DeliverableRow key={d.id} d={d} />
              ))}
            </ul>
          )}
        </section>
        <section aria-labelledby="editar" className="rounded-panel border border-line bg-surface p-5">
          <h2 id="editar" className="mb-4 text-xl font-bold">Dados da disciplina</h2>
          <SubjectForm action={updateSubject.bind(null, subject.id)} subject={subject} label="Salvar" />
        </section>
      </div>
    </>
  );
}
