import { cn } from "@/lib/utils";
import type { Badge } from "../model";
import { BadgeMedal, TIER_LABELS } from "./badge-medal";

/**
 * Fileira de medalhas que fica ao lado do avatar: mostra as mais raras primeiro
 * e resume o resto em "+n". Todo mundo vê as insígnias de todo mundo.
 */
export function BadgeStrip({
  badges,
  max = 4,
  size = 18,
  className,
}: {
  badges: Badge[];
  max?: number;
  size?: number;
  className?: string;
}) {
  if (!badges.length) return null;
  const shown = badges.slice(0, max);
  const rest = badges.length - shown.length;
  const label = `${badges.length} ${badges.length === 1 ? "insígnia" : "insígnias"}: ${badges.map((b) => b.name).join(", ")}`;
  return (
    <span className={cn("inline-flex items-center gap-0.5", className)} title={label}>
      <span className="sr-only">{label}</span>
      {shown.map((b) => (
        <span key={b.id} title={`${b.name} (${TIER_LABELS[b.tier]})`} className="inline-flex">
          <BadgeMedal tier={b.tier} icon={b.icon} earned size={size} />
        </span>
      ))}
      {rest > 0 ? (
        <span aria-hidden className="ml-0.5 text-[11px] font-bold text-ink-soft tabular-nums">
          +{rest}
        </span>
      ) : null}
    </span>
  );
}
