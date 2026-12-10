import type { Metadata } from "next";
import Link from "next/link";
import { requireMember } from "@/lib/auth";
import { greeting } from "@/lib/dates";
import { listMembers } from "@/features/profile/queries";
import { ExplorerAvatar } from "@/components/avatar/explorer-avatar";

export const metadata: Metadata = { title: "Início" };

const ROADMAP = [
  { label: "Contas, perfis e avatares", ready: true },
  { label: "Missões, Kanban e carga de trabalho", ready: false },
  { label: "Disciplinas, entregáveis, calendário e orientações", ready: false },
  { label: "Avisos por e-mail", ready: false },
  { label: "Indicadores", ready: false },
  { label: "Mapa da jornada, conquistas e loja", ready: false },
];

export default async function HomePage() {
  const me = await requireMember();
  const crew = await listMembers();
  const firstName = me.full_name.split(" ")[0];

  return (
    <>
      <h1 className="text-3xl font-extrabold sm:text-4xl">
        {greeting()}, {firstName}.
      </h1>
      <p className="mt-2 max-w-2xl text-ink-soft">
        Seis trajetórias individuais. Uma jornada coletiva. Um destino: a formação em Publicidade e
        Propaganda.
      </p>

      <section aria-labelledby="tripulacao-inicio" className="mt-10">
        <h2 id="tripulacao-inicio" className="text-xl font-bold">
          Tripulação
        </h2>
        <ul className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-6">
          {crew.map((m) => (
            <li key={m.id}>
              <Link
                href={`/equipe/${m.nickname}`}
                className="flex flex-col items-center gap-2 rounded-panel p-2 text-center hover:bg-surface"
              >
                <ExplorerAvatar appearance={m.avatar} size={72} title={`Avatar de ${m.full_name}`} />
                <span className="text-sm font-bold">{m.full_name.split(" ")[0]}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="construcao" className="mt-10 rounded-panel border-2 border-ink bg-surface p-5 sm:p-6">
        <h2 id="construcao" className="text-xl font-bold">
          A plataforma está sendo construída por etapas
        </h2>
        <p className="mt-1 text-ink-soft">
          Este painel vai mostrar prazos, tarefas e alertas assim que o módulo de missões entrar no
          ar.
        </p>
        <ol className="mt-4 grid gap-2">
          {ROADMAP.map((step, i) => (
            <li key={step.label} className="flex items-center gap-3">
              <span
                className={
                  step.ready
                    ? "grid size-7 place-items-center rounded-full bg-island text-sm font-bold text-white"
                    : "grid size-7 place-items-center rounded-full border-2 border-line text-sm font-bold text-ink-faint"
                }
                aria-hidden
              >
                {i + 1}
              </span>
              <span className={step.ready ? "font-bold" : "text-ink-soft"}>
                {step.label}
                <span className="sr-only">{step.ready ? " (pronto)" : " (em breve)"}</span>
              </span>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}
