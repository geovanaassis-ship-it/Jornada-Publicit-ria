import { useId } from "react";
import { cn } from "@/lib/utils";
import {
  HAIR_COLORS,
  HAIR_HIGHLIGHTS,
  OUTFIT_COLORS,
  SKIN_TONES,
  type AvatarAppearance,
  type HairStyle,
} from "./appearance";
import { BackArt, GlassesArt, HatArt } from "./item-art";
import { AccessoryArt, BottomArt, ShoesArt, TORSO, topLook } from "./outfit-art";

/** Penteados da loja (slot "hair") desenhados no lugar do corte básico. */
type HairShape = HairStyle | "rabo_ondulado" | "repicado_franja" | "liso_franja" | "chiquinhas";
const HAIR_SHAPES = ["rabo_ondulado", "repicado_franja", "liso_franja", "chiquinhas"] as const;

const INK = "#24384A";
const LINE = 2.4;

/** Mistura uma cor com branco (amount > 0) ou com preto (amount < 0). */
export function tint(hex: string, amount: number): string {
  const n = parseInt(hex.slice(1), 16);
  const target = amount >= 0 ? 255 : 0;
  const a = Math.abs(amount);
  const mix = (c: number) => Math.round(c + (target - c) * a);
  const r = mix((n >> 16) & 255);
  const g = mix((n >> 8) & 255);
  const b = mix(n & 255);
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
}

// O cabelo é desenhado num sistema menor (cabeça em 60,54) e ampliado para a
// cabeça grande do personagem (80,70). O traço é compensado pela escala.
const HEAD_TRANSFORM = "translate(80 70) scale(1.8 1.62) translate(-60 -54)";
const HAIR_LINE = LINE / 1.7;

function HairBack({ style, color }: { style: HairShape; color: string }) {
  const common = { fill: color, stroke: INK, strokeWidth: HAIR_LINE, strokeLinejoin: "round" as const };
  if (style === "longo") {
    return <path {...common} d="M35 54 C33 30 46 22 60 22 C75 22 87 31 85 54 L87 88 C80 93 72 90 71 82 L70 58 L50 58 L49 82 C48 90 40 93 33 88 Z" />;
  }
  if (style === "coque") return <circle {...common} cx="60" cy="22" r="9" />;
  if (style === "rabo_ondulado") {
    return (
      <g {...common}>
        <path d="M35 54 C33 30 46 22 60 22 C75 22 87 31 85 54 C89 62 83 70 88 78 C92 86 85 93 79 89 C75 86 72 87 70 81 L70 58 L50 58 L50 81 C48 87 45 86 41 89 C35 93 28 86 32 78 C37 70 31 62 35 54 Z" />
        <circle cx="60" cy="19" r="7.5" />
      </g>
    );
  }
  if (style === "repicado_franja") {
    return <path {...common} d="M35 52 C33 30 46 22 60 22 C75 22 87 31 85 52 L88 71 L82 67 L84 80 L76 72 L70 58 L50 58 L44 72 L36 80 L38 67 L32 71 Z" />;
  }
  if (style === "liso_franja") {
    return <path {...common} d="M35 54 C33 30 46 22 60 22 C75 22 87 31 85 54 L86 92 L71 92 L70 58 L50 58 L49 92 L34 92 Z" />;
  }
  if (style === "chiquinhas") {
    return (
      <g {...common}>
        <circle cx="41" cy="27" r="9" />
        <circle cx="79" cy="27" r="9" />
        <path d="M34 33 Q41 37 48 33 M72 33 Q79 37 86 33" fill="none" stroke="#F4A6B8" strokeWidth="2.2" />
      </g>
    );
  }
  if (style === "cacheado") {
    return (
      <g {...common}>
        <circle cx="37" cy="52" r="8" />
        <circle cx="83" cy="52" r="8" />
        <circle cx="41" cy="38" r="9.5" />
        <circle cx="79" cy="38" r="9.5" />
        <circle cx="51" cy="29" r="10.5" />
        <circle cx="69" cy="29" r="10.5" />
      </g>
    );
  }
  return null;
}

function HairFront({ style, color }: { style: HairShape; color: string }) {
  const common = { fill: color, stroke: INK, strokeWidth: HAIR_LINE, strokeLinejoin: "round" as const };
  const shine = <path d="M47 36 C51 32 56 31 60 31" fill="none" stroke="#fff" strokeOpacity="0.35" strokeWidth="1.6" strokeLinecap="round" />;
  switch (style) {
    case "curto":
      return <g><path {...common} d="M37 54 C35 33 47 25 60 25 C74 25 85 33 83 54 C78 44 70 40 61 41 C53 41 43 44 37 54 Z" />{shine}</g>;
    case "cacheado":
      return <path {...common} d="M39 48 C42 35 51 31 60 31 C70 31 78 35 81 48 C75 41 68 39 60 40 C52 39 45 41 39 48 Z" />;
    case "longo":
      return <g><path {...common} d="M38 54 C37 35 47 27 60 27 C73 27 83 35 82 54 C76 43 66 38 58 40 C52 42 44 46 38 54 Z" />{shine}</g>;
    case "coque":
      return <g><path {...common} d="M38 51 C37 35 47 29 60 29 C73 29 83 35 82 51 C77 43 70 39 60 39 C50 39 43 43 38 51 Z" />{shine}</g>;
    case "raspado":
      return <path {...common} d="M39 46 C41 35 50 31 60 31 C70 31 79 35 81 46 C74 41 67 40 60 40 C53 40 46 41 39 46 Z" opacity="0.9" />;
    case "rabo_ondulado":
    case "chiquinhas":
      return <g><path {...common} d="M38 51 C37 35 47 29 60 29 C73 29 83 35 82 51 C77 43 70 39 60 39 C50 39 43 43 38 51 Z" />{shine}</g>;
    case "repicado_franja":
      return <g><path {...common} d="M37 54 C35 33 47 25 60 25 C73 25 85 33 83 54 C80 46 72 41 64 41 L60 45 L56 41 C48 41 40 46 37 54 Z" />{shine}</g>;
    case "liso_franja":
      return <g><path {...common} d="M37 53 C35 33 47 25 60 25 C73 25 85 33 83 53 L82 46 L38 46 Z" />{shine}</g>;
    case "franja":
      return <g><path {...common} d="M37 55 C34 33 47 25 60 25 C74 25 86 33 83 55 L79 48 L74 53 L69 46 L63 52 L57 45 L51 52 L46 46 L41 53 Z" />{shine}</g>;
  }
}

/** Mechas loiras sobre a base escura (morena iluminada). */
function HairPattern({ id, base, light }: { id: string; base: string; light: string }) {
  return (
    <defs>
      <pattern id={id} width="13" height="40" patternUnits="userSpaceOnUse" patternTransform="rotate(10)">
        <rect width="13" height="40" fill={base} />
        <rect x="8" width="1.5" height="40" fill={light} opacity="0.8" />
        <rect x="3" width="0.8" height="40" fill={light} opacity="0.4" />
      </pattern>
    </defs>
  );
}

function Head({ appearance, hairFill }: { appearance: AvatarAppearance; hairFill?: string }) {
  const skin = SKIN_TONES[appearance.skin];
  const hair = hairFill ?? HAIR_COLORS[appearance.hairColor];
  const shape: HairShape = HAIR_SHAPES.find((h) => h === appearance.hair) ?? appearance.hairStyle;
  return (
    <g>
      <g transform={HEAD_TRANSFORM}>
        <HairBack style={shape} color={hair} />
      </g>
      {/* orelhas e rosto */}
      <circle cx="41" cy="76" r="8" fill={skin} stroke={INK} strokeWidth={LINE} />
      <circle cx="119" cy="76" r="8" fill={skin} stroke={INK} strokeWidth={LINE} />
      <ellipse cx="80" cy="70" rx="39" ry="37" fill={skin} stroke={INK} strokeWidth={LINE} />
      {/* olhos grandes com brilho */}
      <ellipse cx="65" cy="79" rx="5.2" ry="6.4" fill={INK} />
      <ellipse cx="95" cy="79" rx="5.2" ry="6.4" fill={INK} />
      <circle cx="66.8" cy="76.6" r="2" fill="#fff" />
      <circle cx="96.8" cy="76.6" r="2" fill="#fff" />
      <ellipse cx="56" cy="90" rx="6" ry="3.6" fill="#E9806B" opacity="0.35" />
      <ellipse cx="104" cy="90" rx="6" ry="3.6" fill="#E9806B" opacity="0.35" />
      <path d="M74 91 Q80 96.5 86 91" fill="none" stroke={INK} strokeWidth={LINE} strokeLinecap="round" />
      <g transform={HEAD_TRANSFORM}>
        <HairFront style={shape} color={hair} />
      </g>
      <GlassesArt id={appearance.glasses} />
      <HatArt id={appearance.hat} />
    </g>
  );
}

function Arm({ d, skin, sleeve, short }: { d: string; skin: string; sleeve: string | null; short?: boolean }) {
  return (
    <g fill="none" strokeLinecap="round">
      <path d={d} stroke={INK} strokeWidth="13" />
      <path d={d} stroke={sleeve && !short ? sleeve : skin} strokeWidth="8.4" />
      {sleeve && short ? (
        <path d={d} stroke={sleeve} strokeWidth="10" strokeDasharray="13 60" />
      ) : null}
    </g>
  );
}

function Body({ appearance, full }: { appearance: AvatarAppearance; full: boolean }) {
  const skin = SKIN_TONES[appearance.skin];
  const outfit = OUTFIT_COLORS[appearance.outfit];
  const scarf = appearance.outfit === 3 ? "#F2B33D" : "#E0674C";
  const shorts = "#B98B5E";
  const stroke = { stroke: INK, strokeWidth: LINE, strokeLinejoin: "round" as const };
  const top = topLook(appearance.top);
  const sleeve = top ? (top.bare ? null : top.sleeve) : tint(outfit, 0.15);
  const shoes = appearance.shoes ? <ShoesArt id={appearance.shoes} /> : null;
  const bottom = appearance.bottom ? <BottomArt id={appearance.bottom} /> : null;
  return (
    <g>
      <BackArt id={appearance.back} layer="behind" />
      {full && (
        <g>
          {/* pernas */}
          <rect x="64" y="156" width="12" height="30" fill={skin} {...stroke} />
          <rect x="84" y="156" width="12" height="30" fill={skin} {...stroke} />
          {shoes ?? (
            <g>
              <path d="M60 182 L78 182 L80 194 C80 197 78 198 75 198 L58 198 C55 198 55 194 57 191 Z" fill="#6E4A33" {...stroke} />
              <path d="M82 182 L100 182 L103 191 C105 194 105 198 102 198 L85 198 C82 198 80 197 80 194 Z" fill="#6E4A33" {...stroke} />
              <path d="M60 186 L78 186 M82 186 L100 186" stroke={tint("#6E4A33", 0.35)} strokeWidth="2" />
            </g>
          )}
          {bottom ?? <path d="M57 138 L103 138 L105 162 L83 162 L80 150 L77 162 L55 162 Z" fill={shorts} {...stroke} />}
        </g>
      )}
      {/* braços */}
      <Arm d="M54 116 C44 124 41 136 44 148" skin={skin} sleeve={sleeve} short={top?.short} />
      <Arm d="M106 116 C116 124 119 136 116 148" skin={skin} sleeve={sleeve} short={top?.short} />
      <circle cx="44" cy="151" r="6.5" fill={skin} {...stroke} />
      <circle cx="116" cy="151" r="6.5" fill={skin} {...stroke} />
      {top ? (
        <g>
          <path d={TORSO} fill={skin} {...stroke} />
          {top.node}
        </g>
      ) : (
        <g>
          {/* tronco: camisa clara e colete na cor escolhida */}
          <path d={TORSO} fill="#FFF8EC" {...stroke} />
          <path d="M54 112 C57 108 66 106 70 106 L76 146 C68 148 59 148 52 146 Z" fill={outfit} {...stroke} />
          <path d="M106 112 C103 108 94 106 90 106 L84 146 C92 148 101 148 108 146 Z" fill={outfit} {...stroke} />
          <rect x="92" y="124" width="10" height="8" rx="2" fill={tint(outfit, -0.18)} {...stroke} strokeWidth="1.8" />
          <rect x="58" y="124" width="10" height="8" rx="2" fill={tint(outfit, -0.18)} {...stroke} strokeWidth="1.8" />
          {/* lenço (só com o colete; acessórios da loja ficam no lugar dele) */}
          {appearance.accessory ? null : (
            <g>
              <path d="M62 106 Q80 116 98 106 L96 114 Q80 122 64 114 Z" fill={scarf} {...stroke} />
              <path d="M84 116 L90 128 L81 126 Z" fill={scarf} {...stroke} strokeWidth="2" />
            </g>
          )}
        </g>
      )}
      <AccessoryArt id={appearance.accessory} />
      <BackArt id={appearance.back} layer="front" />
    </g>
  );
}

function Pedestal() {
  return (
    <g>
      <ellipse cx="80" cy="207" rx="50" ry="11" fill="#7C878B" />
      <path d="M30 200 L30 207 A50 11 0 0 0 130 207 L130 200 Z" fill="#7C878B" />
      <ellipse cx="80" cy="200" rx="50" ry="11" fill="#A2ABAE" />
      <ellipse cx="80" cy="199" rx="40" ry="7.5" fill="#B9C1C3" />
      <path d="M52 196 l8 3 M96 203 l10 -2 M70 205 l6 1" stroke="#8D979A" strokeWidth="1.6" strokeLinecap="round" />
    </g>
  );
}

/**
 * Personagem explorador da equipe.
 * - `portrait`: busto num círculo (lista da tripulação, cabeçalhos).
 * - `full`: corpo inteiro sobre um pedestal de pedra (perfil, editor).
 * As camadas deixam espaço para chapéus, mochilas e acessórios da loja (Fase 6).
 */
export function ExplorerAvatar({
  appearance,
  size = 48,
  className,
  title,
  variant = "portrait",
}: {
  appearance: AvatarAppearance;
  size?: number;
  className?: string;
  title?: string;
  variant?: "portrait" | "full";
}) {
  const clipId = useId().replace(/:/g, "");
  const light = HAIR_HIGHLIGHTS[appearance.hairColor];
  const hairId = `${clipId}-luzes`;
  const pattern = light ? <HairPattern id={hairId} base={HAIR_COLORS[appearance.hairColor]} light={light} /> : null;
  const hairFill = light ? `url(#${hairId})` : undefined;
  const outfit = OUTFIT_COLORS[appearance.outfit];
  const label = title ?? "Avatar";

  if (variant === "full") {
    return (
      <svg
        viewBox="0 0 160 220"
        width={(size * 160) / 220}
        height={size}
        role="img"
        aria-label={label}
        className={cn("shrink-0", className)}
      >
        {pattern}
        <Pedestal />
        <ellipse cx="80" cy="199" rx="30" ry="5" fill="#000" opacity="0.14" />
        <Body appearance={appearance} full />
        <Head appearance={appearance} hairFill={hairFill} />
      </svg>
    );
  }

  return (
    <svg
      viewBox="16 14 128 128"
      width={size}
      height={size}
      role="img"
      aria-label={label}
      className={cn("shrink-0", className)}
    >
      {pattern}
      <defs>
        <clipPath id={clipId}>
          <circle cx="80" cy="78" r="62" />
        </clipPath>
      </defs>
      <circle cx="80" cy="78" r="62" fill={tint(outfit, 0.8)} />
      <g clipPath={`url(#${clipId})`}>
        <path d="M10 128 C40 118 60 124 80 118 C104 112 124 120 150 112 L150 150 L10 150 Z" fill={tint(outfit, 0.62)} />
        <Body appearance={appearance} full={false} />
        <Head appearance={appearance} hairFill={hairFill} />
      </g>
      <circle cx="80" cy="78" r="62" fill="none" stroke={INK} strokeWidth="3" />
    </svg>
  );
}
