import type { Badge } from "../model";
import { BadgeMedal, TIER_LABELS } from "./badge-medal";

const PER_SIDE = 4;

/**
 * Medalhas penduradas dentro do quadro do avatar, nas laterais: as mais raras
 * à esquerda, as seguintes à direita e o resto resumido em "+n".
 */
export function FrameBadges({ badges }: { badges: Badge[] }) {
  const left = badges.slice(0, PER_SIDE);
  const right = badges.slice(PER_SIDE, PER_SIDE * 2);
  const rest = badges.length - left.length - right.length;
  const label = `${badges.length} ${badges.length === 1 ? "insígnia" : "insígnias"}: ${badges.map((b) => b.name).join(", ")}`;
  const column = (list: Badge[]) =>
    list.map((b) => (
      <span key={b.id} title={`${b.name} (${TIER_LABELS[b.tier]})`} className="inline-flex drop-shadow-sm">
        <BadgeMedal tier={b.tier} icon={b.icon} earned size={22} />
      </span>
    ));
  return (
    <a href="#insignias" aria-label={`Ver insígnias. ${label}`} className="absolute inset-0 rounded-panel focus-visible:outline-2 focus-visible:outline-ink">
      <span className="absolute top-1.5 left-1 flex flex-col gap-0.5">{column(left)}</span>
      {right.length ? <span className="absolute top-1.5 right-1 flex flex-col gap-0.5">{column(right)}</span> : null}
      {rest > 0 ? (
        <span className="absolute right-1 bottom-1 rounded-full bg-surface px-1.5 text-[11px] font-bold text-ink ring-1 ring-ink tabular-nums">
          +{rest}
        </span>
      ) : null}
    </a>
  );
}
