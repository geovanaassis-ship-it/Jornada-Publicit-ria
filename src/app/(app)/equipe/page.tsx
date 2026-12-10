import type { Metadata } from "next";
import Link from "next/link";
import { requireMember } from "@/lib/auth";
import { listMembers } from "@/features/profile/queries";
import { ExplorerAvatar } from "@/components/avatar/explorer-avatar";
import { PageHeader } from "@/components/layout/page-header";
import { listWorkload } from "@/features/missions/queries";
import { WorkloadBar } from "@/features/missions/components/workload-bar";

export const metadata: Metadata = { title: "Equipe" };

export default async function TeamPage() {
  await requireMember();
  const [crew, workload] = await Promise.all([listMembers(), listWorkload()]);
  const loads = new Map(workload.map((w) => [w.profile_id, w]));

  return (
    <>
      <PageHeader title="Equipe" description="Quem está na jornada e quanto cada um consegue assumir por semana." />
      <ul className="grid gap-3 sm:grid-cols-2">
        {crew.map((m) => (
          <li key={m.id}>
            <Link
              href={`/equipe/${m.nickname}`}
              className="flex items-center gap-4 rounded-panel border border-line bg-surface p-4 transition-colors hover:border-ink"
            >
              <ExplorerAvatar appearance={m.avatar} size={64} title="" />
              <div className="min-w-0 flex-1">
                <p className="truncate font-display text-lg font-bold">{m.full_name}</p>
                <p className="mb-2 text-sm text-ink-soft">@{m.nickname}</p>
                <WorkloadBar openEffort={loads.get(m.id)?.open_effort ?? 0} capacity={m.weekly_capacity} compact />
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
