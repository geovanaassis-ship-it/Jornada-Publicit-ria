import { describeMissionEntry } from "@/features/missions/history";
import type { ActivityEntry } from "@/features/missions/queries";

const when = new Intl.DateTimeFormat("pt-BR", {
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "America/Sao_Paulo",
});

export function MissionHistory({ entries, names }: { entries: ActivityEntry[]; names: Record<string, string> }) {
  const lines = entries
    .map((e) => ({ e, phrases: describeMissionEntry(e, names) }))
    .filter((x) => x.phrases.length > 0);
  return (
    <section aria-labelledby="historico">
      <h2 id="historico" className="mb-3 text-xl font-bold">Histórico</h2>
      {lines.length === 0 ? (
        <p className="text-sm text-ink-soft">Sem alterações registradas.</p>
      ) : (
        <ol className="grid gap-3 border-l-2 border-line pl-4">
          {lines.map(({ e, phrases }) => (
            <li key={e.id} className="relative text-sm">
              <span className="absolute top-1.5 -left-[1.3rem] size-2.5 rounded-full bg-ocean" aria-hidden />
              <p>
                <strong>{e.actor_id ? (names[e.actor_id] ?? "Ex-integrante") : "Sistema"}</strong> {phrases.join("; ")}.
              </p>
              <time dateTime={e.created_at} className="text-ink-soft">
                {when.format(new Date(e.created_at))}
              </time>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
