import type { Metadata } from "next";
import Link from "next/link";
import { requireMember } from "@/lib/auth";
import { PageHeader } from "@/components/layout/page-header";
import { listDeliverables, listSubjects } from "@/features/academic/queries";
import { weightSummary } from "@/features/academic/model";
import { NewDeliverableDialog, NewSubjectDialog } from "@/features/academic/components/dialogs";
import { DeliverableRow, SubjectDot } from "@/features/academic/components/ui";

export const metadata: Metadata = { title: "Disciplinas" };

export default async function SubjectsPage() {
  await requireMember();
  const [subjects, deliverables] = await Promise.all([listSubjects(), listDeliverables()]);
  const general = deliverables.filter((d) => !d.subject_id || !subjects.some((s) => s.id === d.subject_id));
  const opts = subjects.map((s) => ({ id: s.id, name: s.name, professor_name: s.professor_name }));

  return (
    <>
      <PageHeader title="Disciplinas" description="Cada disciplina com seus entregáveis, pesos e notas.">
        <div className="flex flex-wrap gap-2">
          <NewDeliverableDialog subjects={opts} variant="secondary" />
          <NewSubjectDialog />
        </div>
      </PageHeader>

      {subjects.length === 0 && deliverables.length === 0 ? (
        <div className="rounded-panel border-2 border-dashed border-line p-8 text-center">
          <h2 className="text-xl font-bold">Nenhuma disciplina ainda</h2>
          <p className="mt-1 text-ink-soft">Cadastre as disciplinas do semestre e depois os entregáveis de cada uma.</p>
        </div>
      ) : null}

      <ul className="grid gap-4 sm:grid-cols-2">
        {subjects.map((s) => {
          const items = deliverables.filter((d) => d.subject_id === s.id);
          const sum = weightSummary(items);
          const pending = items.filter((d) => d.status === "pendente").length;
          return (
            <li key={s.id}>
              <Link href={`/disciplinas/${s.id}`} className="grid gap-3 rounded-panel border border-line bg-surface p-5 transition-colors hover:border-ink">
                <div className="flex items-center gap-2">
                  <SubjectDot color={s.color} />
                  <h2 className="truncate text-lg font-bold">{s.name}</h2>
                </div>
                {s.professor_name ? <p className="-mt-2 text-sm text-ink-soft">{s.professor_name}</p> : null}
                <div className="h-2 overflow-hidden rounded-full bg-paper-deep" role="meter" aria-valuemin={0} aria-valuemax={100} aria-valuenow={sum.delivered} aria-label={`${sum.delivered}% do peso entregue`}>
                  <div className="h-full rounded-full bg-island" style={{ width: `${Math.min(100, sum.delivered)}%` }} />
                </div>
                <p className="text-sm text-ink-soft">
                  {sum.delivered}% do peso entregue · {pending} pendente{pending === 1 ? "" : "s"}
                  {sum.average !== null ? ` · média ${sum.average.toLocaleString("pt-BR")}` : ""}
                </p>
              </Link>
            </li>
          );
        })}
      </ul>

      {general.length ? (
        <section aria-labelledby="gerais" className="mt-8 rounded-panel border border-line bg-surface p-5">
          <h2 id="gerais" className="text-lg font-bold">Entregáveis gerais</h2>
          <p className="text-sm text-ink-soft">Sem disciplina, como as etapas do TCC.</p>
          <ul className="divide-y divide-line">
            {general.map((d) => (
              <DeliverableRow key={d.id} d={d} />
            ))}
          </ul>
        </section>
      ) : null}
    </>
  );
}
