import { useId } from "react";
import { cn } from "@/lib/utils";
import {
  HAIR_COLORS,
  OUTFIT_COLORS,
  SKIN_TONES,
  type AvatarAppearance,
  type HairStyle,
} from "./appearance";

const INK = "#17324D";

/** Mistura uma cor com branco (0 = cor original, 1 = branco). */
function tint(hex: string, amount: number): string {
  const n = parseInt(hex.slice(1), 16);
  const mix = (c: number) => Math.round(c + (255 - c) * amount);
  const r = mix((n >> 16) & 255);
  const g = mix((n >> 8) & 255);
  const b = mix(n & 255);
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
}

function HairBack({ style, color }: { style: HairStyle; color: string }) {
  if (style === "longo") {
    return (
      <path
        d="M35 54 C33 30 46 22 60 22 C75 22 87 31 85 54 L87 92 C80 97 72 94 71 86 L70 58 L50 58 L49 86 C48 94 40 97 33 92 Z"
        fill={color}
        stroke={INK}
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
    );
  }
  if (style === "coque") {
    return <circle cx="60" cy="21" r="10" fill={color} stroke={INK} strokeWidth="2.5" />;
  }
  if (style === "cacheado") {
    return (
      <g fill={color} stroke={INK} strokeWidth="2.5">
        <circle cx="38" cy="50" r="9" />
        <circle cx="82" cy="50" r="9" />
        <circle cx="42" cy="36" r="10" />
        <circle cx="78" cy="36" r="10" />
        <circle cx="52" cy="27" r="11" />
        <circle cx="68" cy="27" r="11" />
      </g>
    );
  }
  return null;
}

function HairFront({ style, color }: { style: HairStyle; color: string }) {
  const common = { fill: color, stroke: INK, strokeWidth: 2.5, strokeLinejoin: "round" as const };
  switch (style) {
    case "curto":
      return <path {...common} d="M37 52 C35 33 47 25 60 25 C74 25 85 33 83 52 C78 43 70 39 61 40 C53 40 43 43 37 52 Z" />;
    case "cacheado":
      return <path {...common} d="M39 47 C42 34 51 30 60 30 C70 30 78 34 81 47 C75 40 68 38 60 39 C52 38 45 40 39 47 Z" />;
    case "longo":
      return <path {...common} d="M38 52 C37 35 47 27 60 27 C73 27 83 35 82 52 C76 42 66 37 58 39 C52 41 44 45 38 52 Z" />;
    case "coque":
      return <path {...common} d="M38 50 C37 35 47 28 60 28 C73 28 83 35 82 50 C77 42 70 38 60 38 C50 38 43 42 38 50 Z" />;
    case "raspado":
      return <path {...common} d="M39 46 C41 35 50 30 60 30 C70 30 79 35 81 46 C74 41 67 39 60 39 C53 39 46 41 39 46 Z" opacity="0.92" />;
    case "franja":
      return <path {...common} d="M37 54 C34 33 47 25 60 25 C74 25 86 33 83 54 L79 47 L74 52 L69 45 L63 51 L57 44 L51 51 L46 45 L41 52 Z" />;
  }
}

export function ExplorerAvatar({
  appearance,
  size = 48,
  className,
  title,
}: {
  appearance: AvatarAppearance;
  size?: number;
  className?: string;
  title?: string;
}) {
  const clipId = useId();
  const skin = SKIN_TONES[appearance.skin];
  const hair = HAIR_COLORS[appearance.hairColor];
  const outfit = OUTFIT_COLORS[appearance.outfit];
  const scarf = appearance.outfit === 2 ? "#C8553D" : "#F2B33D";

  return (
    <svg
      viewBox="0 0 120 120"
      width={size}
      height={size}
      role="img"
      aria-label={title ?? "Avatar"}
      className={cn("shrink-0", className)}
    >
      <defs>
        <clipPath id={clipId}>
          <circle cx="60" cy="60" r="58" />
        </clipPath>
      </defs>
      <circle cx="60" cy="60" r="58" fill={tint(outfit, 0.78)} />
      <g clipPath={`url(#${clipId})`}>
        {/* contornos de "relevo" no fundo, como numa carta */}
        <path d="M-4 96 C20 86 40 92 60 86 C82 80 100 88 124 80" fill="none" stroke={tint(outfit, 0.55)} strokeWidth="2" />
        <path d="M-4 106 C22 98 42 104 62 98 C84 92 102 100 124 94" fill="none" stroke={tint(outfit, 0.6)} strokeWidth="2" />

        <HairBack style={appearance.hairStyle} color={hair} />

        {/* corpo e jaqueta de explorador */}
        <path d="M22 122 C22 98 38 86 60 86 C82 86 98 98 98 122 Z" fill={outfit} stroke={INK} strokeWidth="2.5" />
        <path d="M60 90 L60 122" stroke={INK} strokeWidth="2" opacity="0.5" />
        <rect x="70" y="100" width="12" height="9" rx="2" fill={tint(outfit, 0.25)} stroke={INK} strokeWidth="2" />

        {/* pescoço e lenço */}
        <path d="M52 70 L52 86 L68 86 L68 70 Z" fill={skin} stroke={INK} strokeWidth="2.5" />
        <path d="M43 86 Q60 97 77 86 L75 94 Q60 103 45 94 Z" fill={scarf} stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
        <path d="M66 96 L72 108 L64 106 Z" fill={scarf} stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />

        {/* cabeça */}
        <circle cx="38" cy="56" r="5.5" fill={skin} stroke={INK} strokeWidth="2.5" />
        <circle cx="82" cy="56" r="5.5" fill={skin} stroke={INK} strokeWidth="2.5" />
        <ellipse cx="60" cy="54" rx="22" ry="23" fill={skin} stroke={INK} strokeWidth="2.5" />

        {/* rosto */}
        <circle cx="52" cy="56" r="2.6" fill={INK} />
        <circle cx="68" cy="56" r="2.6" fill={INK} />
        <circle cx="47" cy="63" r="3.4" fill="#E58F7B" opacity="0.4" />
        <circle cx="73" cy="63" r="3.4" fill="#E58F7B" opacity="0.4" />
        <path d="M54 65 Q60 70 66 65" fill="none" stroke={INK} strokeWidth="2.4" strokeLinecap="round" />

        <HairFront style={appearance.hairStyle} color={hair} />
      </g>
      <circle cx="60" cy="60" r="58" fill="none" stroke={INK} strokeWidth="2.5" />
    </svg>
  );
}
