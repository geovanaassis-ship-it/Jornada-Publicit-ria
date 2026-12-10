import { requireMember } from "@/lib/auth";
import { listMembers } from "@/features/profile/queries";
import { SidebarContent, type CrewMember } from "@/components/layout/sidebar-content";
import { MobileHeader } from "@/components/layout/mobile-header";

function toCrew(p: { id: string; nickname: string; full_name: string; avatar: CrewMember["avatar"] }): CrewMember {
  return { id: p.id, nickname: p.nickname, full_name: p.full_name, avatar: p.avatar };
}

export default async function AppLayout({ children }: LayoutProps<"/">) {
  const me = await requireMember();
  const crew = (await listMembers()).map(toCrew);

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[17rem_minmax(0,1fr)]">
      <aside className="sticky top-0 hidden h-dvh overflow-y-auto border-r border-line bg-paper lg:block">
        <SidebarContent me={toCrew(me)} crew={crew} />
      </aside>
      <MobileHeader me={toCrew(me)} crew={crew} />
      <main id="conteudo" className="chart-grid min-h-dvh">
        <div className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6 lg:px-10 lg:py-10">{children}</div>
      </main>
    </div>
  );
}
