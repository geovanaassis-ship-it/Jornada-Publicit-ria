import { ChartScene } from "@/components/art/chart-scene";
import { CompassMark } from "@/components/art/compass-mark";

export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="grid min-h-dvh grid-rows-[auto_1fr] lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:grid-rows-1">
      <div className="relative h-64 overflow-hidden border-b-[3px] border-ink bg-[#CFE3EA] sm:h-80 lg:h-auto lg:border-r-[3px] lg:border-b-0">
        {/* No celular a carta inteira cabe na faixa; no computador ela preenche a coluna. */}
        <ChartScene fit="meet" className="lg:hidden" />
        <ChartScene className="hidden lg:block" />
      </div>
      <main className="flex flex-col px-5 py-8 sm:px-10 lg:justify-center lg:py-12">
        <div className="mx-auto w-full max-w-sm">
          <div className="mb-8 flex items-center gap-3">
            <CompassMark size={40} />
            <p className="font-display text-lg leading-tight font-bold">
              Uma Jornada
              <br />
              Publicitária
            </p>
          </div>
          {children}
        </div>
      </main>
    </div>
  );
}
