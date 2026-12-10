import type { Metadata } from "next";
import { JourneyMap } from "@/components/art/journey-map";
import { CompassMark } from "@/components/art/compass-mark";
import { ExplorerAvatar } from "@/components/avatar/explorer-avatar";
import { HAIR_STYLES, type AvatarAppearance } from "@/components/avatar/appearance";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field } from "@/components/ui/field";

export const metadata: Metadata = { title: "Painel de estilo" };

const PALETTE = [
  { name: "Papel verde-mar", hex: "#EAF2F0", use: "Fundo" },
  { name: "Tinta de carta", hex: "#17324D", use: "Texto e contornos" },
  { name: "Oceano", hex: "#2E6F8E", use: "Ações principais" },
  { name: "Ilha", hex: "#5E8F5B", use: "Concluído, progresso" },
  { name: "Boia", hex: "#F2B33D", use: "Onde estamos, Formatura" },
  { name: "Sinal", hex: "#C8553D", use: "Atrasos, sobrecarga" },
];

const SAMPLES: AvatarAppearance[] = HAIR_STYLES.map((hairStyle, i) => ({
  hairStyle,
  skin: [0, 2, 4, 1, 3, 2][i],
  hairColor: [3, 0, 1, 5, 4, 2][i],
  outfit: [0, 1, 2, 3, 4, 5][i],
  hat: null,
  glasses: null,
  back: null,
}));

export default function StyleBoardPage() {
  return (
    <main className="chart-grid min-h-dvh">
      <div className="mx-auto max-w-5xl px-5 py-10 sm:px-8">
        <div className="flex items-center gap-3">
          <CompassMark size={44} />
          <div>
            <h1 className="text-3xl font-extrabold sm:text-4xl">Painel de estilo</h1>
            <p className="text-ink-soft">Uma Jornada Publicitária: direção visual para aprovação.</p>
          </div>
        </div>

        <section className="mt-10 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <div className="overflow-hidden rounded-panel border-[3px] border-ink">
            <div className="aspect-[3/5] bg-[#2A7E97]"><JourneyMap /></div>
          </div>
          <div className="grid content-start gap-4">
            <h2 className="text-2xl font-bold">Sete ilhas, uma trilha</h2>
            <p className="text-ink-soft">
              A jornada sobe do Ponto de Partida, com o barco no píer, até a Formatura no alto do
              mapa. Cada ilha tem um cenário próprio: floresta e luneta na Descoberta, o farol nas
              Ideias, o ateliê na Criação, o mirante na Revisão e bandeirinhas na Reta Final.
            </p>
            <p className="text-ink-soft">
              As ilhas são vistas de cima com o penhasco aparecendo (2,5D). A Formatura é a única
              dourada, com pódio, capelo, diploma e confete. O avanço no mapa vem das entregas
              reais da equipe, não de pontos.
            </p>
            <p className="text-ink-soft">
              Movimento: um único momento, a rota sendo traçada ao abrir a tela. O resto da interface
              fica quieta para não atrapalhar o trabalho.
            </p>
          </div>
        </section>

        <section className="mt-12">
          <h2 className="text-2xl font-bold">Cores</h2>
          <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {PALETTE.map((c) => (
              <li key={c.hex} className="overflow-hidden rounded-panel border border-line bg-surface">
                <div className="h-20 border-b border-line" style={{ backgroundColor: c.hex }} />
                <div className="p-3">
                  <p className="font-bold">{c.name}</p>
                  <p className="text-sm text-ink-soft">{c.use}</p>
                  <p className="text-xs text-ink-faint">{c.hex}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-12">
          <h2 className="text-2xl font-bold">Tipografia</h2>
          <div className="mt-4 grid gap-4 rounded-panel border border-line bg-surface p-6">
            <p className="font-display text-5xl font-extrabold">Ilha da Criação</p>
            <p className="font-display text-2xl font-bold">Bricolage Grotesque para títulos: tem personalidade sem perder a seriedade.</p>
            <p className="max-w-prose">
              Atkinson Hyperlegible para o texto corrido. Foi desenhada para máxima legibilidade:
              letras como I, l e 1 nunca se confundem, o que ajuda em prazos, pontos e nomes lidos
              rapidamente no celular.
            </p>
          </div>
        </section>

        <section className="mt-12">
          <h2 className="text-2xl font-bold">Exploradores</h2>
          <p className="mt-1 text-ink-soft">
            Exemplos de combinações. Cada integrante monta o seu em Configurações; chapéus, mochilas e
            acessórios chegam com a loja.
          </p>
          <ul className="mt-5 grid grid-cols-3 gap-4 sm:grid-cols-6">
            {SAMPLES.map((a, i) => (
              <li key={i} className="grid justify-items-center gap-2">
                <ExplorerAvatar variant="full" appearance={a} size={150} title={`Exemplo de avatar ${i + 1}`} />
              </li>
            ))}
          </ul>
          <div className="mt-6 flex items-center gap-2">
            {SAMPLES.map((a, i) => (
              <ExplorerAvatar key={i} appearance={a} size={36} title="" />
            ))}
            <span className="ml-2 text-sm text-ink-soft">Tamanho da barra lateral</span>
          </div>
        </section>

        <section className="mt-12 mb-6">
          <h2 className="text-2xl font-bold">Componentes</h2>
          <div className="mt-4 grid gap-6 rounded-panel border border-line bg-surface p-6 sm:grid-cols-2">
            <div className="flex flex-wrap items-start gap-3">
              <Button type="button">Criar missão</Button>
              <Button type="button" variant="secondary">Filtrar</Button>
              <Button type="button" variant="danger">Excluir</Button>
            </div>
            <Field label="Título da missão" htmlFor="exemplo" hint="Exemplo de campo de formulário.">
              <Input placeholder="Reformular o anúncio de revista" />
            </Field>
            <div className="flex flex-wrap gap-2 text-sm">
              <span className="rounded-full bg-island-tint px-3 py-1 font-bold text-island">Concluída</span>
              <span className="rounded-full bg-ocean-tint px-3 py-1 font-bold text-ocean-deep">Em andamento</span>
              <span className="rounded-full bg-buoy-tint px-3 py-1 font-bold">Em revisão</span>
              <span className="rounded-full bg-signal-tint px-3 py-1 font-bold text-signal">Atrasada</span>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
