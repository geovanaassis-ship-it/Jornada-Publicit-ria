import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { requireMember } from "@/lib/auth";
import { PageHeader } from "@/components/layout/page-header";
import { listDeliverables, listLinks, listSubjects } from "@/features/academic/queries";
import { LINK_CATEGORIES, LINK_CATEGORY_LABELS, type LinkCategory } from "@/features/academic/model";
import { NewLinkDialog } from "@/features/academic/components/dialogs";
import { RemoveLinkButton } from "@/features/academic/components/buttons";
import { SubjectDot } from "@/features/academic/components/ui";

export const metadata: Metadata = { title: "Biblioteca" };

function host(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

export default async function LibraryPage({ searchParams }: PageProps<"/biblioteca">) {
  await requireMember();
  const { tipo } = await searchParams;
  const active = LINK_CATEGORIES.includes(tipo as LinkCategory) ? (tipo as LinkCategory) : null;
  const [links, subjects, deliverables] = await Promise.all([listLinks(), listSubjects(), listDeliverables()]);
  const subjectById = new Map(subjects.map((s) => [s.id, s]));
  const delivById = new Map(deliverables.map((d) => [d.id, d]));
  const shown = active ? links.filter((l) => l.category === active) : links;
  const opts = subjects.map((s) => ({ id: s.id, name: s.name, professor_name: s.professor_name }));
  const delivOpts = deliverables.filter((d) => !d.archived_at).map((d) => ({ id: d.id, title: d.title }));
  const count = (c: LinkCategory) => links.filter((l) => l.category === c).length;

  return (
    <>
      <PageHeader title="Biblioteca" description="Links de pesquisas, referências e arquivos da equipe (Drive, Canva, Figma, artigos).">
        <NewLinkDialog subjects={opts} deliverables={delivOpts} />
      </PageHeader>

      <nav aria-label="Filtrar por tipo" className="mb-4 flex flex-wrap gap-2">
        <Link href="/biblioteca" aria-current={!active ? "page" : undefined} className={`rounded-full border px-3 py-1.5 text-sm font-bold ${!active ? "border-ink bg-ink text-white" : "border-line bg-surface hover:bg-paper"}`}>
          Todos <span className="tabular-nums opacity-70">{links.length}</span>
        </Link>
        {LINK_CATEGORIES.map((c) => (
          <Link key={c} href={`/biblioteca?tipo=${c}`} aria-current={active === c ? "page" : undefined} className={`rounded-full border px-3 py-1.5 text-sm font-bold ${active === c ? "border-ink bg-ink text-white" : "border-line bg-surface hover:bg-paper"}`}>
            {LINK_CATEGORY_LABELS[c]} <span className="tabular-nums opacity-70">{count(c)}</span>
          </Link>
        ))}
      </nav>

      {shown.length === 0 ? (
        <div className="rounded-panel border-2 border-dashed border-line p-8 text-center">
          <h2 className="text-xl font-bold">{links.length === 0 ? "A biblioteca está vazia" : "Nada nesta categoria"}</h2>
          <p className="mt-1 text-ink-soft">Guarde aqui o link de cada pesquisa, referência ou arquivo para todo mundo achar depois.</p>
        </div>
      ) : (
        <ul className="divide-y divide-line rounded-panel border border-line bg-surface px-5">
          {shown.map((l) => {
            const subject = l.subject_id ? subjectById.get(l.subject_id) : undefined;
            const deliv = l.deliverable_id ? delivById.get(l.deliverable_id) : undefined;
            return (
              <li key={l.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 py-3">
                <div className="min-w-0 flex-1 basis-56">
                  <a href={l.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 font-bold hover:underline">
                    {l.title}
                    <ExternalLink className="size-3.5 shrink-0 text-ink-soft" aria-hidden />
                    <span className="sr-only">(abre em outra aba)</span>
                  </a>
                  <p className="truncate text-sm text-ink-soft">{host(l.url)}</p>
                </div>
                <span className="rounded-full bg-paper px-2 py-0.5 text-xs font-bold text-ink-soft">{LINK_CATEGORY_LABELS[l.category]}</span>
                {subject ? (
                  <span className="inline-flex items-center gap-1.5 text-sm text-ink-soft"><SubjectDot color={subject.color} className="size-2.5" />{subject.name}</span>
                ) : null}
                {deliv ? <Link href={`/entregaveis/${deliv.id}`} className="text-sm text-ink-soft underline">{deliv.title}</Link> : null}
                <RemoveLinkButton id={l.id} title={l.title} />
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
