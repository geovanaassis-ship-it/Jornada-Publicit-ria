import type { Metadata } from "next";
import Link from "next/link";
import { requireMember } from "@/lib/auth";
import { listMembers } from "@/features/profile/queries";
import { ExplorerAvatar } from "@/components/avatar/explorer-avatar";
import { PageHeader } from "@/components/layout/page-header";

export const metadata: Metadata = { title: "Equipe" };

export default async function TeamPage() {
  await requireMember();
  const crew = await listMembers();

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
              <div className="min-w-0">
                <p className="truncate font-display text-lg font-bold">{m.full_name}</p>
                <p className="text-sm text-ink-soft">@{m.nickname}</p>
                <p className="mt-1 text-sm">
                  Capacidade semanal: <strong>{m.weekly_capacity} pontos</strong>
                </p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
