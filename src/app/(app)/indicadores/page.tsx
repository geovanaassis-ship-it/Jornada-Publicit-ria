import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { requireMember } from "@/lib/auth";
import { PageHeader } from "@/components/layout/page-header";
import { ExplorerAvatar } from "@/components/avatar/explorer-avatar";
import { listMembers } from "@/features/profile/queries";
import { listBoardMissions, listWorkload } from "@/features/missions/queries";
import { dueState, todayInBrazil } from "@/features/missions/model";
import { TeamWorkload } from "@/features/missions/components/team-workload";
import { listDeliverables, listSubjects } from "@/features/academic/queries";
import { weightSummary } from "@/features/academic/model";
import { SubjectDot } from "@/features/academic/components/ui";
import { addDays, brDate, completionsByWeek, contributions, lastWeeks, onTimeRate } from "@/features/insights/model";
import { listCommentsSince, listCompletedSince } from "@/features/insights/queries";
import { WeeklyChart } from "@/features/insights/components/weekly-chart";

export const metadata: Metadata = { title: "Indicadores" };

const WEEKS = 12;

function Panel({ id, title, note, children }: { id: string; title: string; note?: string; children: React.ReactNode }) {
  return (
    <section aria-labelledby={id} className="rounded-panel border border-line bg-surface p-5">
      <h2 id={id} className="text-lg font-bold">{title}</h2>
      {note ? <p className="mt-0.5 text-sm text-ink-soft">{note}</p> : null}
      <div className="mt-4">{children}</div>
    </section>
  );
}

function Tile({ label, value, note }: { label: string; value: string; note: string }) {
  return (
    <div className="rounded-panel border border-line bg-surface p-4">
      <p className="text-sm text-ink-soft">{label}</p>
      <p className="font-display text-3xl font-extrabold tabular-nums">{value}</p>
      <p className="text-xs text-ink-soft">{note}</p>
    </div>
  );
}

export default async function InsightsPage() {
  await requireMember();
  await connection();
  const today = todayInBrazil();
  const weeks = lastWeeks(today, WEEKS);
  const sinceIso = `${weeks[0]}T00:00:00-03:00`;
  const last30 = addDays(today, -29);

  const [members, open, workload, completed, comments, subjects, deliverables] = await Promise.all([
    listMembers(),
    listBoardMissions(),
    listWorkload(),
    listCompletedSince(sinceIso),
    listCommentsSince(`${last30}T00:00:00-03:00`),
    listSubjects(),
    listDeliverables(),
  ]);

  const buckets = completionsByWeek(completed, weeks);
  const last4 = completed.filter((m) => brDate(m.completed_at) >= addDays(today, -27));
  const rate = onTimeRate(completed);
  const overdueNow = open.filter((m) => m.status !== "concluida" && dueState(m.due_date, m.status, today) === "atrasada").length;
  const deliveredCount = deliverables.filter((d) => d.status === "entregue").length;
  const contrib = contributions(members, completed, comments, last30);
  const byId = new Map(members.map((m) => [m.id, m]));
  const empty = completed.length === 0;

  return (
    <>
      <PageHeader title="Indicadores" description="Como a equipe está andando, com os dados registrados no site. Serve para acompanhar e conversar, não para comparar pessoas." />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Tile label="Missões concluídas" value={String(last4.length)} note="nas últimas 4 semanas" />
        <Tile label="Sem atraso" value={rate === null ? "—" : `${rate}%`} note={rate === null ? "nenhuma concluída com prazo ainda" : `das concluídas com prazo, em ${WEEKS} semanas`} />
        <Tile label="Atrasadas agora" value={String(overdueNow)} note="abertas com prazo vencido" />
        <Tile label="Entregas feitas" value={`${deliveredCount} de ${deliverables.length}`} note="entregáveis das disciplinas" />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <Panel id="ritmo" title="Missões concluídas por semana" note={`Últimas ${WEEKS} semanas, separadas pelo prazo.`}>
          {empty ? (
            <p className="text-sm text-ink-soft">Nenhuma missão concluída nas últimas {WEEKS} semanas. O gráfico aparece quando a primeira for para Concluída no quadro.</p>
          ) : (
            <WeeklyChart data={buckets} />
          )}
        </Panel>
        <Panel id="carga" title="Carga aberta agora" note="Esforço das missões abertas comparado com a capacidade da semana de cada um.">
          <TeamWorkload members={members} workload={workload} />
        </Panel>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Panel id="disciplinas" title="Andamento das disciplinas" note="Peso já entregue e média das notas lançadas.">
          {subjects.length === 0 ? (
            <p className="text-sm text-ink-soft">
              Nenhuma disciplina cadastrada. <Link href="/disciplinas" className="font-bold text-ocean hover:underline">Cadastrar</Link>
            </p>
          ) : (
            <ul className="grid gap-4">
              {subjects.map((s) => {
                const sum = weightSummary(deliverables.filter((d) => d.subject_id === s.id));
                const pct = sum.total > 0 ? Math.min(100, (sum.delivered / sum.total) * 100) : 0;
                return (
                  <li key={s.id}>
                    <div className="mb-1 flex flex-wrap items-baseline gap-x-3 text-sm">
                      <Link href={`/disciplinas/${s.id}`} className="inline-flex items-center gap-1.5 font-bold hover:underline">
                        <SubjectDot color={s.color} className="size-2.5" /> {s.name}
                      </Link>
                      <span className="ml-auto tabular-nums text-ink-soft">
                        {sum.total > 0 ? `${sum.delivered.toLocaleString("pt-BR")}% de ${sum.total.toLocaleString("pt-BR")}% entregue` : "sem pesos cadastrados"}
                        {sum.average !== null ? ` · média ${sum.average.toLocaleString("pt-BR")}` : ""}
                      </span>
                    </div>
                    <div className="h-2.5 overflow-hidden rounded-full bg-paper" role="img" aria-label={`${Math.round(pct)}% do peso entregue`}>
                      <div className="h-full rounded-full bg-[#1f72a8]" style={{ width: `${pct}%` }} />
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </Panel>

        <Panel id="contribuicao" title="Participação nos últimos 30 dias" note="Em ordem alfabética. Ajudar e comentar também é trabalho.">
          <table className="w-full text-left text-sm tabular-nums">
            <thead className="text-ink-soft">
              <tr>
                <th className="pb-2 font-bold">Integrante</th>
                <th className="pb-2 text-right font-bold">Concluiu</th>
                <th className="pb-2 text-right font-bold">Ajudou</th>
                <th className="pb-2 text-right font-bold">Comentários</th>
              </tr>
            </thead>
            <tbody>
              {contrib.map((c) => {
                const m = byId.get(c.profileId)!;
                return (
                  <tr key={c.profileId} className="border-t border-line">
                    <td className="py-2">
                      <Link href={`/equipe/${m.nickname}`} className="inline-flex items-center gap-2 font-bold hover:underline">
                        <ExplorerAvatar appearance={m.avatar} size={28} title="" /> {m.full_name.split(" ")[0]}
                      </Link>
                    </td>
                    <td className="py-2 text-right">{c.completed}</td>
                    <td className="py-2 text-right">{c.helped}</td>
                    <td className="py-2 text-right">{c.comments}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </Panel>
      </div>
    </>
  );
}
