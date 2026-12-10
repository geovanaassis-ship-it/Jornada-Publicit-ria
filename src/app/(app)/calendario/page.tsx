import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { requireMember } from "@/lib/auth";
import { PageHeader } from "@/components/layout/page-header";
import { listBoardMissions } from "@/features/missions/queries";
import { listDeliverables, listGuidanceSessions } from "@/features/academic/queries";
import { buildCalendarEvents, monthGrid, parseMonth, shiftMonth, type CalendarEvent } from "@/features/academic/model";
import { todayInBrazil } from "@/features/missions/model";

export const metadata: Metadata = { title: "Calendário" };

const KIND: Record<CalendarEvent["kind"], { label: string; dot: string; chip: string }> = {
  orientacao: { label: "Orientação", dot: "bg-ocean", chip: "bg-ocean-tint text-ocean-deep" },
  entregavel: { label: "Entregável", dot: "bg-signal", chip: "bg-signal-tint text-ink" },
  missao: { label: "Missão", dot: "bg-island", chip: "bg-island-tint text-ink" },
};
const WEEKDAYS = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
const monthName = new Intl.DateTimeFormat("pt-BR", { month: "long", year: "numeric", timeZone: "UTC" });
const dayName = new Intl.DateTimeFormat("pt-BR", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });

function EventChip({ e }: { e: CalendarEvent }) {
  return (
    <Link
      href={e.href}
      title={`${KIND[e.kind].label}: ${e.title}`}
      className={`block truncate rounded px-1.5 py-0.5 text-xs font-bold ${KIND[e.kind].chip} ${e.done ? "line-through opacity-60" : ""} hover:brightness-95`}
    >
      {e.time ? `${e.time} ` : ""}
      {e.title}
    </Link>
  );
}

export default async function CalendarPage({ searchParams }: PageProps<"/calendario">) {
  await requireMember();
  await connection();
  const today = todayInBrazil();
  const { mes } = await searchParams;
  const { year, month } = parseMonth(mes, today);
  const [missions, deliverables, sessions] = await Promise.all([listBoardMissions(), listDeliverables(), listGuidanceSessions()]);
  const events = buildCalendarEvents({ missions, deliverables, sessions });
  const byDate = Map.groupBy(events, (e) => e.date);
  const weeks = monthGrid(year, month);
  const prefix = `${year}-${String(month).padStart(2, "0")}`;
  const monthEvents = events.filter((e) => e.date.startsWith(prefix));
  const agendaDays = [...new Set(monthEvents.map((e) => e.date))];
  const title = monthName.format(new Date(Date.UTC(year, month - 1, 1)));

  return (
    <>
      <PageHeader title="Calendário" description="Prazos de missões e entregáveis e as orientações marcadas." />
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-1">
          <Link href={`/calendario?mes=${shiftMonth(year, month, -1)}`} className="grid size-10 place-items-center rounded-chip border border-line bg-surface hover:bg-paper" aria-label="Mês anterior">
            <ChevronLeft className="size-5" aria-hidden />
          </Link>
          <Link href={`/calendario?mes=${shiftMonth(year, month, 1)}`} className="grid size-10 place-items-center rounded-chip border border-line bg-surface hover:bg-paper" aria-label="Próximo mês">
            <ChevronRight className="size-5" aria-hidden />
          </Link>
        </div>
        <h2 className="text-2xl font-extrabold first-letter:uppercase">{title}</h2>
        {!today.startsWith(prefix) ? (
          <Link href="/calendario" className="text-sm font-bold text-ocean-deep underline">Voltar para hoje</Link>
        ) : null}
        <ul className="ml-auto flex flex-wrap gap-3 text-sm text-ink-soft" aria-label="Legenda">
          {Object.values(KIND).map((k) => (
            <li key={k.label} className="inline-flex items-center gap-1.5"><span className={`size-2.5 rounded-full ${k.dot}`} aria-hidden />{k.label}</li>
          ))}
        </ul>
      </div>

      {/* Grade do mês: telas médias para cima */}
      <div className="hidden overflow-hidden rounded-panel border border-line bg-surface md:block">
        <div className="grid grid-cols-7 border-b border-line bg-paper text-center text-sm font-bold text-ink-soft">
          {WEEKDAYS.map((d) => <div key={d} className="py-2">{d}</div>)}
        </div>
        {weeks.map((week) => (
          <div key={week[0].date} className="grid grid-cols-7 border-b border-line last:border-b-0">
            {week.map(({ date, inMonth }) => {
              const list = byDate.get(date) ?? [];
              const isToday = date === today;
              return (
                <div key={date} className={`min-h-28 border-r border-line p-1.5 last:border-r-0 ${inMonth ? "" : "bg-paper/60 text-ink-faint"}`}>
                  <div className={`mb-1 grid size-7 place-items-center rounded-full text-sm font-bold tabular-nums ${isToday ? "bg-ocean text-white" : ""}`}>
                    {Number(date.slice(8))}
                  </div>
                  <div className="grid gap-1">
                    {list.slice(0, 3).map((e) => <EventChip key={e.href + e.date} e={e} />)}
                    {list.length > 3 ? <span className="px-1 text-xs font-bold text-ink-soft">+{list.length - 3} mais</span> : null}
                  </div>
                </div>
              );
            })}
          </div>
        ))}
      </div>

      {/* Agenda: lista do mês, usada no celular e como resumo */}
      <section aria-label="Agenda do mês" className="rounded-panel border border-line bg-surface p-5 md:mt-6">
        <h3 className="mb-2 text-lg font-bold">Agenda do mês</h3>
        {agendaDays.length === 0 ? (
          <p className="text-sm text-ink-soft">Nada marcado neste mês.</p>
        ) : (
          <ol className="divide-y divide-line">
            {agendaDays.map((date) => (
              <li key={date} className="py-3">
                <p className={`mb-1.5 text-sm font-bold first-letter:uppercase ${date === today ? "text-ocean-deep" : "text-ink-soft"}`}>
                  {dayName.format(new Date(`${date}T12:00:00Z`))}
                  {date === today ? " · hoje" : ""}
                </p>
                <ul className="grid gap-1.5">
                  {(byDate.get(date) ?? []).map((e) => (
                    <li key={e.href} className="flex items-center gap-2">
                      <span className={`size-2.5 shrink-0 rounded-full ${KIND[e.kind].dot}`} aria-hidden />
                      <span className="sr-only">{KIND[e.kind].label}:</span>
                      {e.time ? <span className="tabular-nums text-sm text-ink-soft">{e.time}</span> : null}
                      <Link href={e.href} className={`min-w-0 truncate font-bold hover:underline ${e.done ? "line-through opacity-60" : ""}`}>{e.title}</Link>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
        )}
      </section>
    </>
  );
}
