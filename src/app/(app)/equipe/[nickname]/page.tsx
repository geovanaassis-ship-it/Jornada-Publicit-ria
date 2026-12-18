import type { Metadata } from "next";
import Link from "next/link";
import { Coins } from "lucide-react";
import { notFound } from "next/navigation";
import { requireMember } from "@/lib/auth";
import { getMemberByNickname } from "@/features/profile/queries";
import { ExplorerAvatar } from "@/components/avatar/explorer-avatar";
import { buttonVariants } from "@/components/ui/button";
import { formatDate } from "@/lib/dates";
import { listMemberMissions, listWorkload } from "@/features/missions/queries";
import { WorkloadBar } from "@/features/missions/components/workload-bar";
import { MissionList, byDueDate } from "@/features/missions/components/mission-list";
import { listDeliverables } from "@/features/academic/queries";
import { journeyProgress } from "@/features/journey/progress";
import { EMPTY_STATS, earnedBadges, levelFor } from "@/features/gamification/model";
import { BadgeStrip } from "@/features/gamification/components/badge-strip";
import { BadgeMedal, TIER_LABELS } from "@/features/gamification/components/badge-medal";
import { listBalances, listMemberStats } from "@/features/gamification/queries";

export async function generateMetadata({ params }: PageProps<"/equipe/[nickname]">): Promise<Metadata> {
  const { nickname } = await params;
  return { title: `@${nickname}` };
}

export default async function MemberPage({ params }: PageProps<"/equipe/[nickname]">) {
  const me = await requireMember();
  const { nickname } = await params;
  const member = await getMemberByNickname(nickname);
  if (!member) notFound();
  const isMe = member.id === me.id;
  const [{ owned, helping }, workload, balances, stats, deliverables] = await Promise.all([
    listMemberMissions(member.id),
    listWorkload(),
    listBalances(),
    listMemberStats(),
    listDeliverables(),
  ]);
  const balance = balances.find((b) => b.profile_id === member.id);
  const xp = balance?.xp ?? 0;
  const coins = balance?.coins ?? 0;
  const journey = journeyProgress(deliverables);
  const earned = earnedBadges(stats.get(member.id) ?? EMPTY_STATS, {
    regionsConquered: journey.regions.filter((r) => r.state === "conquistada" && r.total > 0).length,
    finished: journey.finished,
  });
  const load = workload.find((w) => w.profile_id === member.id);
  const first = member.full_name.split(" ")[0];

  return (
    <>
      <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center">
        <div className="grid h-44 w-36 shrink-0 place-items-end justify-center overflow-hidden rounded-panel border-2 border-ink bg-[linear-gradient(#bfe6ee,#e7f6ef)] pb-1">
          <ExplorerAvatar variant="full" appearance={member.avatar} size={160} title={`Avatar de ${member.full_name}`} />
        </div>
        <div className="min-w-0 flex-1">
          <h1 className="text-3xl font-extrabold sm:text-4xl">{member.full_name}</h1>
          <p className="mt-1 text-ink-soft">
            @{member.nickname}
            {member.can_manage_accounts ? " · gestor de contas" : ""}
            {!member.is_active ? " · conta desativada" : ""}
          </p>
          <p className="mt-1 text-sm text-ink-soft">Na jornada desde {formatDate(member.created_at)}</p>
          <p className="mt-2 text-sm">
            <Link href="/jornada" className="font-bold underline-offset-2 hover:underline">
              Nível {levelFor(xp).level}
            </Link>{" "}
            <span className="text-ink-soft">
              · {xp} XP · {earned.length} {earned.length === 1 ? "insígnia" : "insígnias"}
            </span>
          </p>
          <p className="mt-1 inline-flex items-center gap-1.5 text-sm">
            <Coins aria-hidden className="size-4 text-buoy" />
            <Link href="/loja" className="font-bold tabular-nums underline-offset-2 hover:underline">
              {coins} {coins === 1 ? "moeda" : "moedas"}
            </Link>
            <span className="text-ink-soft">para gastar na loja</span>
          </p>
          {earned.length ? (
            <a href="#insignias" className="mt-3 inline-flex rounded-chip bg-surface px-2 py-1 ring-1 ring-line hover:ring-ink">
              <BadgeStrip badges={earned} max={8} size={34} />
            </a>
          ) : null}
        </div>
        {isMe ? (
          <Link href="/configuracoes" className={buttonVariants({ variant: "secondary" })}>
            Editar perfil e avatar
          </Link>
        ) : null}
      </div>

      <section aria-labelledby="insignias" className="mt-8 rounded-panel border border-line bg-surface p-5">
        <h2 id="insignias" className="mb-3 text-xl font-bold">Insígnias</h2>
        {earned.length ? (
          <ul className="flex flex-wrap gap-x-4 gap-y-3">
            {earned.map((a) => (
              <li key={a.id} className="flex w-24 flex-col items-center gap-1 text-center" title={a.description}>
                <BadgeMedal tier={a.tier} icon={a.icon} earned size={52} />
                <span className="text-xs font-bold leading-tight">{a.name}</span>
                <span className="text-[11px] leading-none text-ink-soft">{TIER_LABELS[a.tier]}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-ink-soft">
            {isMe ? "Você ainda não tem insígnias. Veja na Jornada o que falta para a primeira." : `${first} ainda não tem insígnias.`}
          </p>
        )}
      </section>

      <section aria-labelledby="carga" className="mt-6 rounded-panel border border-line bg-surface p-5">
        <h2 id="carga" className="mb-3 text-xl font-bold">Carga da semana</h2>
        <WorkloadBar openEffort={load?.open_effort ?? 0} capacity={load?.weekly_capacity ?? member.weekly_capacity} />
        <p className="mt-2 text-sm text-ink-soft">
          Soma do esforço das missões abertas em que {isMe ? "você é" : `${first} é`} responsável
          {load?.overdue_missions ? `, ${load.overdue_missions} com prazo vencido` : ""}. A capacidade é definida
          {isMe ? " por você em Configurações" : " pela própria pessoa"}.
        </p>
      </section>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section aria-labelledby="responsavel" className="rounded-panel border border-line bg-surface p-5">
          <h2 id="responsavel" className="mb-2 text-xl font-bold">Responsável por</h2>
          <MissionList missions={owned.sort(byDueDate)} empty="Nenhuma missão aberta." />
        </section>
        <section aria-labelledby="colaborando" className="rounded-panel border border-line bg-surface p-5">
          <h2 id="colaborando" className="mb-2 text-xl font-bold">Colaborando em</h2>
          <MissionList missions={helping.sort(byDueDate)} empty="Nenhuma colaboração aberta." />
        </section>
      </div>
    </>
  );
}
