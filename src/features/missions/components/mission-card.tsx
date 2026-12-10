import Link from "next/link";
import { ExplorerAvatar } from "@/components/avatar/explorer-avatar";
import type { Mission } from "@/features/missions/model";
import type { MemberLite } from "@/features/missions/member-lite";
import { firstName } from "@/features/missions/member-lite";
import { DueChip, EffortChip } from "./mission-chips";

export function MissionCard({ mission, members }: { mission: Mission; members: Map<string, MemberLite> }) {
  const owner = mission.owner_id ? members.get(mission.owner_id) : undefined;
  const helpers = mission.collaborator_ids.map((id) => members.get(id)).filter((m): m is MemberLite => !!m);
  return (
    <div className="grid gap-2.5 rounded-chip border border-line bg-surface p-3 shadow-[0_1px_0_rgba(23,50,77,0.08)]">
      <Link href={`/missoes/${mission.id}`} className="font-bold leading-snug hover:underline">
        {mission.title}
      </Link>
      <div className="flex flex-wrap items-center gap-1.5">
        <EffortChip effort={mission.effort} />
        <DueChip dueDate={mission.due_date} status={mission.status} />
      </div>
      <div className="flex items-center gap-2 text-sm text-ink-soft">
        {owner ? (
          <>
            <ExplorerAvatar appearance={owner.avatar} size={26} title="" />
            <span className="truncate">{firstName(owner.full_name)}</span>
          </>
        ) : (
          <span className="italic">Sem responsável</span>
        )}
        {helpers.length ? (
          <span className="ml-auto flex -space-x-2" aria-label={`Colaboradores: ${helpers.map((h) => firstName(h.full_name)).join(", ")}`}>
            {helpers.slice(0, 3).map((h) => (
              <ExplorerAvatar key={h.id} appearance={h.avatar} size={22} title="" className="rounded-full ring-2 ring-surface" />
            ))}
            {helpers.length > 3 ? <span className="pl-3 text-xs">+{helpers.length - 3}</span> : null}
          </span>
        ) : null}
      </div>
    </div>
  );
}
