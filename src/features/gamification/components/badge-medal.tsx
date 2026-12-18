import {
  Clock,
  Flag,
  GraduationCap,
  HandHeart,
  Lightbulb,
  Map as MapIcon,
  MessageCircle,
  PiggyBank,
  Rocket,
  Shirt,
  Sparkles,
  ThumbsUp,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { BadgeIcon, BadgeTier } from "../model";

const ICONS: Record<BadgeIcon, LucideIcon> = {
  flag: Flag,
  rocket: Rocket,
  clock: Clock,
  hand: HandHeart,
  message: MessageCircle,
  bulb: Lightbulb,
  sparkles: Sparkles,
  vote: ThumbsUp,
  piggy: PiggyBank,
  shirt: Shirt,
  map: MapIcon,
  cap: GraduationCap,
};

export const TIER_LABELS: Record<BadgeTier, string> = { bronze: "Bronze", prata: "Prata", ouro: "Ouro", lendaria: "Lendária" };

const TIERS: Record<BadgeTier, { rim: string; face: string; ribbon: [string, string] }> = {
  bronze: { rim: "#A86A35", face: "#E3A66B", ribbon: ["#2E6F8E", "#24597A"] },
  prata: { rim: "#7F8B92", face: "#D5DCE0", ribbon: ["#5E8F5B", "#4A7548"] },
  ouro: { rim: "#C9871A", face: "#F6C95B", ribbon: ["#C8553D", "#A8412D"] },
  lendaria: { rim: "#17324D", face: "#5B8FC7", ribbon: ["#7B4FA3", "#5F3A82"] },
};

/** Medalha desenhada: fita, aro na cor do nível e o símbolo da insígnia. Apagada se ainda não foi ganha. */
export function BadgeMedal({ tier, icon, earned, size = 56, className }: { tier: BadgeTier; icon: BadgeIcon; earned: boolean; size?: number; className?: string }) {
  const Icon = ICONS[icon];
  const t = earned ? TIERS[tier] : { rim: "#B9B3A6", face: "#E7E2D6", ribbon: ["#CFC9BC", "#BDB7AA"] as [string, string] };
  return (
    <span aria-hidden className={cn("relative inline-block shrink-0", className)} style={{ width: size, height: size * 1.15 }}>
      <svg viewBox="0 0 60 69" width={size} height={size * 1.15} className="absolute inset-0">
        <path d="M18 34 L10 66 L20 60 L26 68 L30 40 Z" fill={t.ribbon[0]} stroke="#24384A" strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M42 34 L50 66 L40 60 L34 68 L30 40 Z" fill={t.ribbon[1]} stroke="#24384A" strokeWidth="1.6" strokeLinejoin="round" />
        <circle cx="30" cy="27" r="25" fill={t.rim} stroke="#24384A" strokeWidth="2" />
        <circle cx="30" cy="27" r="19" fill={t.face} stroke="#24384A" strokeWidth="1.4" />
        {tier === "lendaria" && earned ? (
          <path d="M30 0 L33 6 L27 6 Z M8 12 L14 14 L10 18 Z M52 12 L46 14 L50 18 Z" fill="#F2B33D" />
        ) : null}
        <path d="M17 18 Q22 11 30 10" fill="none" stroke="#fff" strokeOpacity={earned ? 0.55 : 0.3} strokeWidth="2.4" strokeLinecap="round" />
      </svg>
      <Icon
        className="absolute"
        style={{ left: "50%", transform: "translate(-50%, -50%)", top: size * 1.15 * (27 / 69), width: size * 0.36, height: size * 0.36 }}
        color={earned ? "#24384A" : "#9C968A"}
        strokeWidth={2.2}
      />
    </span>
  );
}
