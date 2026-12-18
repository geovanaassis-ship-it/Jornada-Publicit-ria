import type { Metadata } from "next";
import { connection } from "next/server";
import { requireMember } from "@/lib/auth";
import { PageHeader } from "@/components/layout/page-header";
import { listMembers } from "@/features/profile/queries";
import { todayInBrazil } from "@/features/missions/model";
import { financeReady, getFinance } from "@/features/finance/queries";
import { CATEGORY_LABELS, dayLabel, financeSummary, money, monthLabel } from "@/features/finance/model";
import { ArchiveEntryButton, GoalDialog, NewDepositDialog, NewExpenseDialog } from "@/features/finance/components/finance-forms";

export const metadata: Metadata = { title: "Financeiro" };

function Tile({ label, value, note }: { label: string; value: string; note?: string }) {
  return (
    <div className="rounded-panel border border-line bg-surface p-4">
      <p className="text-sm text-ink-soft">{label}</p>
      <p className="font-display text-2xl font-extrabold tabular-nums sm:text-3xl">{value}</p>
      {note ? <p className="text-xs text-ink-soft">{note}</p> : null}
    </div>
  );
}

function Panel({ id, title, note, children }: { id: string; title: string; note?: string; children: React.ReactNode }) {
  return (
    <section aria-labelledby={id} className="mt-6 rounded-panel border border-line bg-surface p-5">
      <h2 id={id} className="text-lg font-bold">{title}</h2>
      {note ? <p className="mt-0.5 text-sm text-ink-soft">{note}</p> : null}
      <div className="mt-4 overflow-x-auto">{children}</div>
    </section>
  );
}

const th = "px-2 py-2 text-left font-bold text-ink-soft";
const td = "border-t border-line px-2 py-2 tabular-nums";

export default async function FinancePage() {
  const me = await requireMember();
  await connection();
  if (!(await financeReady())) {
    return (
      <>
        <PageHeader title="Financeiro" />
        <section className="rounded-panel border-2 border-signal bg-surface p-6">
          <h2 className="text-xl font-bold">Falta atualizar o banco de dados</h2>
          <p className="mt-2 text-ink-soft">
            No Supabase, abra o SQL Editor, cole o arquivo 20261214000008_finance.sql (pasta supabase/migrations) e clique em Run. Depois, recarregue a página.
          </p>
        </section>
      </>
    );
  }
  const today = todayInBrazil();
  const [members, { settings, deposits, expenses }] = await Promise.all([listMembers(), getFinance()]);
  const s = financeSummary({ settings, deposits, expenses, memberIds: members.map((m) => m.id), today });
  const nameOf = new Map(members.map((m) => [m.id, m.full_name.split(" ")[0]]));
  const opts = members.map((m) => ({ id: m.id, name: m.full_name }));
  const thisMonth = `${today.slice(0, 7)}-01`;
  const defaultMonth = s.months.includes(thisMonth) ? thisMonth : s.months[0];
  const period = `${monthLabel(settings.first_month)} a ${monthLabel(settings.last_month)}`;

  return (
    <>
      <PageHeader title="Financeiro" description={`Arrecadação e gastos do grupo, de ${period}. Todos veem e registram; nada é apagado. Cada R$ 10 depositados viram 1 moeda na loja, e a cada R$ 100 você ganha um vale-roupa.`}>
        <div className="flex flex-wrap gap-2">
          <NewDepositDialog members={opts} months={s.months} defaults={{ member: me.id, month: defaultMonth, today }} />
          <NewExpenseDialog members={opts} today={today} />
        </div>
      </PageHeader>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Tile label="Total arrecadado" value={money.format(s.collected)} />
        <Tile label="Total gasto" value={money.format(s.spent)} />
        <Tile label="Saldo atual" value={money.format(s.balance)} />
        <Tile label="Meta" value={`${Math.round(s.goalProgress * 1000) / 10}%`} note={`de ${money.format(settings.goal)} até ${monthLabel(settings.last_month)}`} />
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <div className="h-2.5 min-w-40 flex-1 overflow-hidden rounded-full bg-paper-deep" role="progressbar" aria-label="Progresso da meta" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(s.goalProgress * 100)}>
          <div className="h-full rounded-full bg-island" style={{ width: `${s.goalProgress * 100}%` }} />
        </div>
        {me.can_manage_accounts ? <GoalDialog goal={settings.goal} /> : null}
      </div>

      <Panel id="por-mes" title="Arrecadação por mês" note="“A registrar” conta quem ainda não tem depósito no mês, só para os meses que já começaram.">
        <table className="w-full min-w-[34rem] text-sm">
          <thead>
            <tr><th className={th}>Mês</th><th className={th}>Arrecadado</th><th className={th}>Acumulado</th><th className={th}>Contribuíram</th><th className={th}>A registrar</th><th className={th}>Gasto no mês</th></tr>
          </thead>
          <tbody>
            {s.rows.map((r) => (
              <tr key={r.month}>
                <td className={`${td} font-bold`}>{monthLabel(r.month)}</td>
                <td className={td}>{money.format(r.collected)}</td>
                <td className={td}>{money.format(r.cumulative)}</td>
                <td className={td}>{r.contributors}</td>
                <td className={td}>{r.pending ?? "—"}</td>
                <td className={td}>{money.format(r.spent)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Panel>

      <Panel id="por-integrante" title="Resumo por integrante">
        <table className="w-full min-w-[40rem] text-sm">
          <thead>
            <tr>
              <th className={th}>Integrante</th>
              {s.months.map((m) => <th key={m} className={th}>{monthLabel(m).replace("/20", "/")}</th>)}
              <th className={th}>Total</th>
              <th className={th}>% do total</th>
            </tr>
          </thead>
          <tbody>
            {members.map((m) => {
              const entry = s.byMember.get(m.id);
              return (
                <tr key={m.id}>
                  <td className={`${td} font-bold`}>{m.full_name}</td>
                  {s.months.map((mo) => {
                    const v = entry?.byMonth.get(mo);
                    return <td key={mo} className={td}>{v ? money.format(v) : <span className="text-ink-faint">—</span>}</td>;
                  })}
                  <td className={`${td} font-bold`}>{money.format(entry?.total ?? 0)}</td>
                  <td className={td}>{s.collected ? `${Math.round(((entry?.total ?? 0) / s.collected) * 100)}%` : "—"}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </Panel>

      <div className="grid gap-x-6 lg:grid-cols-2">
        <Panel id="depositos" title="Depósitos">
          {deposits.length ? (
            <ul className="divide-y divide-line text-sm">
              {deposits.map((d) => (
                <li key={d.id} className="flex items-center gap-3 py-2">
                  <div className="min-w-0 flex-1">
                    <p className="font-bold">{nameOf.get(d.profile_id) ?? "Ex-integrante"} · {money.format(d.amount)}</p>
                    <p className="text-ink-soft">{monthLabel(d.month)} · depositado em {dayLabel(d.paid_on)}{d.note ? ` · ${d.note}` : ""}</p>
                  </div>
                  <ArchiveEntryButton kind="deposit" id={d.id} label={`depósito de ${money.format(d.amount)}`} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-ink-soft">Nenhum depósito registrado ainda.</p>
          )}
        </Panel>
        <Panel id="gastos" title="Gastos">
          {expenses.length ? (
            <ul className="divide-y divide-line text-sm">
              {expenses.map((g) => (
                <li key={g.id} className="flex items-center gap-3 py-2">
                  <div className="min-w-0 flex-1">
                    <p className="font-bold">{g.description} · {money.format(g.amount)}</p>
                    <p className="text-ink-soft">
                      {dayLabel(g.spent_on)} · {CATEGORY_LABELS[g.category]} · {g.paid_by ? `pago por ${nameOf.get(g.paid_by) ?? "ex-integrante"}` : "caixa do grupo"}
                      {g.note ? ` · ${g.note}` : ""}
                    </p>
                  </div>
                  <ArchiveEntryButton kind="expense" id={g.id} label={g.description} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-ink-soft">Nenhum gasto registrado ainda.</p>
          )}
        </Panel>
      </div>
    </>
  );
}
