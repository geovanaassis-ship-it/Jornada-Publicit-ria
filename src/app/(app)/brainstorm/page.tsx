import type { Metadata } from "next";
import { connection } from "next/server";
import { requireMember } from "@/lib/auth";
import { PageHeader } from "@/components/layout/page-header";
import { listMembers } from "@/features/profile/queries";
import { listIdeas } from "@/features/brainstorm/queries";
import { withVotes } from "@/features/brainstorm/model";
import { IdeaCloud } from "@/features/brainstorm/components/idea-cloud";

export const metadata: Metadata = { title: "Brainstorm" };

export default async function BrainstormPage() {
  const me = await requireMember();
  await connection();
  const [members, data] = await Promise.all([listMembers({ includeInactive: true }), listIdeas()]);

  return (
    <>
      <PageHeader
        title="Brainstorm"
        description="Joguem ideias sem filtro. Depois cada um dá uma nota de viabilidade de 1 a 5: as mais viáveis crescem na nuvem. As boas viram missão com um toque, e ideia aprovada por um colega rende 3 moedas para quem teve."
      />
      {data ? (
        <IdeaCloud
          ideas={withVotes(data.ideas, data.votes, me.id)}
          authors={Object.fromEntries(members.map((m) => [m.id, m.full_name.split(" ")[0]]))}
        />
      ) : (
        <section className="rounded-panel border-2 border-signal bg-surface p-6">
          <h2 className="text-xl font-bold">Falta atualizar o banco de dados</h2>
          <p className="mt-2 text-ink-soft">
            No Supabase, abra o SQL Editor, cole o arquivo 20261218000009_brainstorm.sql (pasta supabase/migrations) e clique em Run. Depois, recarregue a página.
          </p>
        </section>
      )}
    </>
  );
}
