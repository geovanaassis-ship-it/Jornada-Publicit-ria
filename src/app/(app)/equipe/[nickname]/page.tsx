import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireMember } from "@/lib/auth";
import { getMemberByNickname } from "@/features/profile/queries";
import { ExplorerAvatar } from "@/components/avatar/explorer-avatar";
import { buttonVariants } from "@/components/ui/button";
import { formatDate } from "@/lib/dates";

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
        </div>
        {isMe ? (
          <Link href="/configuracoes" className={buttonVariants({ variant: "secondary" })}>
            Editar perfil e avatar
          </Link>
        ) : null}
      </div>

      <dl className="mt-8 grid gap-3 sm:grid-cols-2">
        <div className="rounded-panel border border-line bg-surface p-4">
          <dt className="text-sm text-ink-soft">Capacidade semanal</dt>
          <dd className="font-display text-2xl font-bold">{member.weekly_capacity} pontos</dd>
        </div>
      </dl>

      <section aria-labelledby="desempenho" className="mt-8 rounded-panel border-2 border-dashed border-line p-5">
        <h2 id="desempenho" className="text-xl font-bold">Desempenho e tarefas</h2>
        <p className="mt-1 text-ink-soft">
          Carga da semana, tarefas e entregas de {member.full_name.split(" ")[0]} aparecem aqui quando
          o módulo de missões entrar no ar (próxima fase).
        </p>
      </section>
    </>
  );
}
