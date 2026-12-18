import { requireMember } from "@/lib/auth";
import { listMembers } from "@/features/profile/queries";
import { SidebarContent, type CrewMember } from "@/components/layout/sidebar-content";
import { MobileHeader } from "@/components/layout/mobile-header";
import { missingMigrations } from "@/lib/schema-check";
import { countUnread } from "@/features/notifications/queries";
import { listBadgesByMember } from "@/features/gamification/queries";
import { scheduleBadgeAwards } from "@/features/gamification/badge-awards";
import type { Badge } from "@/features/gamification/model";

type Person = { id: string; nickname: string; full_name: string; avatar: CrewMember["avatar"] };

/** Insígnias de todos, para aparecerem ao lado do avatar. Se o banco ainda não estiver em dia, a lateral fica sem elas. */
async function badgesLookup(): Promise<(id: string) => Badge[]> {
  try {
    return await listBadgesByMember();
  } catch {
    return () => [];
  }
}

export default async function AppLayout({ children }: LayoutProps<"/">) {
  const me = await requireMember();
  const [members, missing, unread, badgesOf] = await Promise.all([listMembers(), missingMigrations(), countUnread(), badgesLookup()]);
  const toCrew = (p: Person): CrewMember => ({ id: p.id, nickname: p.nickname, full_name: p.full_name, avatar: p.avatar, badges: badgesOf(p.id) });
  const crew = members.map(toCrew);
  scheduleBadgeAwards(crew);

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[17rem_minmax(0,1fr)]">
      <aside className="sticky top-0 hidden h-dvh overflow-y-auto border-r border-line bg-paper lg:block">
        <SidebarContent me={toCrew(me)} crew={crew} unread={unread} />
      </aside>
      <MobileHeader me={toCrew(me)} crew={crew} unread={unread} />
      <main id="conteudo" className="chart-grid min-h-dvh">
        <div className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6 lg:px-10 lg:py-10">
          {missing.length ? (
            <section className="rounded-panel border-2 border-signal bg-surface p-6">
              <h1 className="text-2xl font-bold">Falta atualizar o banco de dados</h1>
              <p className="mt-2 text-ink-soft">
                Esta versão do site precisa de tabelas novas. No Supabase, abra o SQL Editor, cole o
                conteúdo {missing.length > 1 ? "destes arquivos (em ordem)" : "deste arquivo"} da pasta
                supabase/migrations e clique em Run. Depois, recarregue a página.
              </p>
              <ul className="mt-3 list-disc pl-5 font-bold">
                {missing.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
            </section>
          ) : (
            children
          )}
        </div>
      </main>
    </div>
  );
}
