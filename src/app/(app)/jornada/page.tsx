import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Check, Coins, Store } from "lucide-react";
import { requireMember } from "@/lib/auth";
import { PageHeader } from "@/components/layout/page-header";
import { JourneyMap } from "@/components/art/journey-map";
import { ExplorerAvatar } from "@/components/avatar/explorer-avatar";
import { Button } from "@/components/ui/button";
import { listMembers } from "@/features/profile/queries";
import { listDeliverables } from "@/features/academic/queries";
import { journeyProgress } from "@/features/journey/progress";
import { EMPTY_STATS, achievementsFor, levelFor } from "@/features/gamification/model";
import { BadgeMedal, TIER_LABELS } from "@/features/gamification/components/badge-medal";
import { listBadgesByMember, listBalances, listMemberStats } from "@/features/gamification/queries";
import { BadgeStrip } from "@/features/gamification/components/badge-strip";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Jornada" };

const STATE_LABEL = { conquistada: "Conquistada", atual: "Equipe aqui", "a-caminho": "A caminho" } as const;

function LevelBar({ xp }: { xp: number }) {
  const l = levelFor(xp);
  return (
    <div>
      <div className="flex items-baseline justify-between text-sm">
        <span className="font-bold">Nível {l.level}</span>
        <span className="tabular-nums text-ink-soft">{xp} / {l.next} XP</span>
      </div>
      <div className="mt-1 h-2 overflow-hidden rounded-full bg-paper-deep" role="progressbar" aria-valuemin={l.current} aria-valuemax={l.next} aria-valuenow={xp} aria-label={`Progresso para o nível ${l.level + 1}`}>
        <div className="h-full rounded-full bg-buoy" style={{ width: `${Math.round(l.progress * 100)}%` }} />
      </div>
    </div>
  );
}

export default async function JourneyPage() {
  const me = await requireMember();
  await connection();
  const [members, deliverables, balances, stats, badgesOf] = await Promise.all([
    listMembers(),
    listDeliverables(),
    listBalances(),
    listMemberStats(),
    listBadgesByMember(),
  ]);

  const journey = journeyProgress(deliverables);
  const balanceOf = new Map(balances.map((b) => [b.profile_id, b]));
  const mine = balanceOf.get(me.id) ?? { xp: 0, coins: 0 };
  const teamXp = members.reduce((sum, m) => sum + (balanceOf.get(m.id)?.xp ?? 0), 0);
  const team = { regionsConquered: journey.regions.filter((r) => r.state === "conquistada" && r.total > 0).length, finished: journey.finished };
  const achievements = achievementsFor(stats.get(me.id) ?? EMPTY_STATS, team);
  const currentRegion = journey.regions[journey.current - 1];
  const byRegion = Map.groupBy(deliverables.filter((d) => d.region !== null), (d) => d.region as number);
  const noRegion = deliverables.filter((d) => d.region === null).length;

  return (
    <>
      <PageHeader
        title="Jornada"
        description="O mapa anda quando a equipe entrega os trabalhos das disciplinas. XP e moedas vêm das missões, das ideias aprovadas no Brainstorm e dos depósitos na caixinha, e servem para a loja de itens."
      />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)]">
        <div className="mx-auto w-full max-w-sm lg:sticky lg:top-6 lg:self-start">
          <div className="aspect-[420/1120] overflow-hidden rounded-panel border border-line bg-[#2A7E97]">
            <JourneyMap animateRoute={false} progress={{ states: journey.regions.map((r) => r.state), current: journey.current }} />
          </div>
        </div>

        <div className="space-y-6">
          <section aria-labelledby="onde" className="rounded-panel border-2 border-buoy bg-buoy-tint p-5">
            <h2 id="onde" className="text-lg font-bold">
              {journey.finished ? "A equipe chegou à Formatura!" : `A equipe está em: ${currentRegion.name}`}
            </h2>
            <p className="mt-1 text-ink-soft">
              {journey.finished
                ? "Todos os entregáveis da última região foram entregues."
                : currentRegion.total > currentRegion.delivered
                  ? `Faltam ${currentRegion.total - currentRegion.delivered} de ${currentRegion.total} entregáveis desta região para seguir viagem.`
                  : "Para o mapa andar, ligue os entregáveis às regiões (no cadastro de cada entregável)."}
            </p>
            {noRegion ? (
              <p className="mt-2 text-sm text-ink-soft">
                {noRegion} {noRegion === 1 ? "entregável ainda não tem região" : "entregáveis ainda não têm região"} e não conta{noRegion === 1 ? "" : "m"} no mapa.
              </p>
            ) : null}
          </section>

          <section aria-labelledby="regioes">
            <h2 id="regioes" className="text-lg font-bold">As sete regiões</h2>
            <ol className="mt-3 space-y-2">
              {[...journey.regions].reverse().map((r) => (
                <li key={r.position} className={cn("rounded-panel border bg-surface p-4", r.state === "atual" ? "border-buoy" : "border-line")}>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-bold">
                      {r.position}. {r.name}
                    </p>
                    <span
                      className={cn(
                        "inline-flex items-center gap-1 rounded-chip px-2 py-0.5 text-xs font-bold",
                        r.state === "conquistada" && "bg-island-tint text-ink",
                        r.state === "atual" && "bg-buoy-tint text-ink",
                        r.state === "a-caminho" && "bg-paper-deep text-ink-soft",
                      )}
                    >
                      {r.state === "conquistada" ? <Check aria-hidden className="size-3.5" /> : null}
                      {STATE_LABEL[r.state]}
                    </span>
                  </div>
                  {r.total ? (
                    <ul className="mt-2 space-y-1 text-sm">
                      {(byRegion.get(r.position) ?? []).map((d) => (
                        <li key={d.id} className="flex items-center gap-2">
                          <span aria-hidden className={cn("size-2 shrink-0 rounded-full", d.status === "entregue" ? "bg-island" : "bg-line")} />
                          <Link href={`/entregaveis/${d.id}`} className="underline-offset-2 hover:underline">
                            {d.title}
                          </Link>
                          <span className="text-ink-soft">{d.status === "entregue" ? "· entregue" : ""}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-1 text-sm text-ink-soft">Nenhum entregável ligado a esta região.</p>
                  )}
                </li>
              ))}
            </ol>
          </section>

          <section aria-labelledby="xp" className="rounded-panel border border-line bg-surface p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 id="xp" className="text-lg font-bold">XP da tripulação</h2>
                <p className="text-sm text-ink-soft">{teamXp} XP juntos. Cada um no seu ritmo: XP não muda o mapa nem a divisão de tarefas.</p>
              </div>
              <Button asChild variant="secondary" size="sm">
                <Link href="/loja"><Store aria-hidden /> Loja</Link>
              </Button>
            </div>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {members.map((m) => {
                const b = balanceOf.get(m.id) ?? { xp: 0, coins: 0 };
                return (
                  <li key={m.id} className="flex items-center gap-3 rounded-panel bg-paper p-3">
                    <ExplorerAvatar appearance={m.avatar} size={44} />
                    <div className="min-w-0 flex-1">
                      <Link href={`/equipe/${m.nickname}`} className="block truncate font-bold underline-offset-2 hover:underline">
                        {m.full_name}{m.id === me.id ? " (você)" : ""}
                      </Link>
                      <BadgeStrip badges={badgesOf(m.id)} max={5} size={18} className="mt-0.5" />
                      <LevelBar xp={b.xp} />
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>

          <section aria-labelledby="conquistas" className="rounded-panel border border-line bg-surface p-5">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 id="conquistas" className="text-lg font-bold">
                Suas insígnias <span className="text-ink-soft tabular-nums">· {achievements.filter((a) => a.done).length} de {achievements.length}</span>
              </h2>
              <p className="flex items-center gap-1.5 text-sm font-bold tabular-nums">
                <Coins aria-hidden className="size-4 text-buoy" /> {mine.coins} moedas
              </p>
            </div>
            <ul className="mt-4 grid gap-2 sm:grid-cols-2">
              {[...achievements].sort((a, b) => Number(b.done) - Number(a.done)).map((a) => (
                <li key={a.id} className={cn("flex items-center gap-3 rounded-panel border p-3", a.done ? "border-buoy bg-buoy-tint" : "border-line")}>
                  <BadgeMedal tier={a.tier} icon={a.icon} earned={a.done} size={44} />
                  <div className="min-w-0 flex-1">
                    <p className="font-bold leading-tight">
                      {a.name}
                      <span className="ml-1.5 text-xs font-normal text-ink-soft">{TIER_LABELS[a.tier]}</span>
                      <span className="sr-only">{a.done ? " (conquistada)" : " (ainda não)"}</span>
                    </p>
                    <p className="text-sm text-ink-soft">{a.description}</p>
                    {!a.done && a.goal > 1 ? (
                      <div className="mt-1.5 flex items-center gap-2">
                        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-paper-deep">
                          <div className="h-full rounded-full bg-ocean" style={{ width: `${(a.value / a.goal) * 100}%` }} />
                        </div>
                        <span className="text-xs tabular-nums text-ink-soft">
                          {a.unit === "reais" ? `R$ ${a.value} de R$ ${a.goal}` : `${a.value} de ${a.goal}`}
                        </span>
                      </div>
                    ) : null}
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </>
  );
}
