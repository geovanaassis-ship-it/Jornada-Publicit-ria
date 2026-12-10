"use client";

import { Bar, BarChart, CartesianGrid, Rectangle, ResponsiveContainer, Tooltip, XAxis, YAxis, type BarShapeProps, type TooltipContentProps } from "recharts";
import type { NameType, ValueType } from "recharts/types/component/DefaultTooltipContent";
import type { WeekBucket } from "../model";

// Paleta validada (scripts do guia de visualização): passa nas checagens de
// daltonismo e contraste sobre o fundo branco.
const ON_TIME = "#1f72a8";
const LATE = "#c8553d";
const GRID = "#e1eae8";
const TEXT_SOFT = "#4a627a";

function Swatch({ color }: { color: string }) {
  return <span className="inline-block size-2.5 shrink-0 rounded-sm" style={{ backgroundColor: color }} aria-hidden />;
}

function ChartTooltip({ active, payload }: TooltipContentProps<ValueType, NameType>) {
  if (!active || !payload?.length) return null;
  const b = payload[0].payload as WeekBucket;
  return (
    <div className="rounded-chip border border-line bg-surface px-3 py-2 text-sm shadow-md">
      <p className="mb-1 font-bold">Semana de {b.label}</p>
      <p className="flex items-center gap-2"><Swatch color={ON_TIME} /> Sem atraso: <strong className="tabular-nums">{b.onTime}</strong></p>
      <p className="flex items-center gap-2"><Swatch color={LATE} /> Depois do prazo: <strong className="tabular-nums">{b.late}</strong></p>
    </div>
  );
}

export function WeeklyChart({ data }: { data: WeekBucket[] }) {
  const max = Math.max(1, ...data.map((d) => d.onTime + d.late));
  return (
    <div>
      <ul className="mb-3 flex flex-wrap gap-4 text-sm text-ink-soft" aria-label="Legenda">
        <li className="flex items-center gap-2"><Swatch color={ON_TIME} /> Sem atraso (no prazo ou sem prazo)</li>
        <li className="flex items-center gap-2"><Swatch color={LATE} /> Depois do prazo</li>
      </ul>
      <div className="h-56 w-full" role="img" aria-label="Missões concluídas por semana nas últimas 12 semanas. A tabela abaixo traz os números.">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 8, right: 4, bottom: 0, left: -24 }} barCategoryGap="30%">
            <CartesianGrid vertical={false} stroke={GRID} />
            <XAxis dataKey="label" tickLine={false} axisLine={{ stroke: GRID }} tick={{ fill: TEXT_SOFT, fontSize: 12 }} interval="preserveStartEnd" minTickGap={12} />
            <YAxis allowDecimals={false} domain={[0, max]} tickLine={false} axisLine={false} tickMargin={6} tick={{ fill: TEXT_SOFT, fontSize: 12 }} />
            <Tooltip content={ChartTooltip} cursor={{ fill: "rgba(29,43,58,0.06)" }} />
            <Bar
              dataKey="onTime"
              stackId="s"
              fill={ON_TIME}
              maxBarSize={24}
              stroke="#ffffff"
              strokeWidth={1}
              isAnimationActive={false}
              // Ponta arredondada só quando não há segmento de atraso em cima.
              shape={(props: BarShapeProps) => (
                <Rectangle {...props} radius={(props.payload as WeekBucket).late ? 0 : [4, 4, 0, 0]} />
              )}
            />
            <Bar dataKey="late" stackId="s" fill={LATE} maxBarSize={24} radius={[4, 4, 0, 0]} stroke="#ffffff" strokeWidth={1} isAnimationActive={false} />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <details className="mt-3 text-sm">
        <summary className="cursor-pointer font-bold text-ink-soft">Ver em tabela</summary>
        <table className="mt-2 w-full text-left tabular-nums">
          <thead className="text-ink-soft">
            <tr><th className="py-1 font-bold">Semana de</th><th className="py-1 font-bold">Sem atraso</th><th className="py-1 font-bold">Depois do prazo</th></tr>
          </thead>
          <tbody>
            {data.map((d) => (
              <tr key={d.week} className="border-t border-line"><td className="py-1">{d.label}</td><td className="py-1">{d.onTime}</td><td className="py-1">{d.late}</td></tr>
            ))}
          </tbody>
        </table>
      </details>
    </div>
  );
}
