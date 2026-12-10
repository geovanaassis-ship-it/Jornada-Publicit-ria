import Link from "next/link";
import { ExplorerAvatar } from "@/components/avatar/explorer-avatar";
import { workloadLevel, type Workload } from "@/features/missions/model";
import type { Profile } from "@/lib/types";
import { WorkloadBar } from "./workload-bar";

/** Carga de cada integrante. Só informa: nada é redistribuído automaticamente. */
export function TeamWorkload({ members, workload }: { members: Profile[]; workload: Workload[] }) {
  const byId = new Map(workload.map((w) => [w.profile_id, w]));
  const over = members.filter((m) => {
    const w = byId.get(m.id);
    return w && workloadLevel(w.open_effort, w.weekly_capacity) === "acima_da_capacidade";
  });
  return (
    <div className="grid gap-4">
      {over.length ? (
        <p role="status" className="rounded-chip bg-signal-tint px-3 py-2 text-sm text-signal">
          {over.map((m) => m.full_name.split(" ")[0]).join(", ")} {over.length > 1 ? "estão" : "está"} acima da
          capacidade da semana. Vale conversar e, se fizer sentido, redistribuir em equipe — nada muda sozinho.
        </p>
      ) : null}
      <ul className="grid gap-4">
        {members.map((m) => {
          const w = byId.get(m.id);
          return (
            <li key={m.id} className="flex items-center gap-3">
              <Link href={`/equipe/${m.nickname}`} className="shrink-0" aria-label={`Ver ${m.full_name}`}>
                <ExplorerAvatar appearance={m.avatar} size={40} title="" />
              </Link>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold">{m.full_name}</p>
                <WorkloadBar openEffort={w?.open_effort ?? 0} capacity={w?.weekly_capacity ?? m.weekly_capacity} compact />
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
