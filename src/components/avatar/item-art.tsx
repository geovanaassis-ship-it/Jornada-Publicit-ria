// Desenho dos itens da loja, no mesmo traço do avatar (cabeça em 80,70).
import type { ShopItemId } from "./items";

const INK = "#24384A";
const LINE = 2.4;
const stroke = { stroke: INK, strokeWidth: LINE, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

export function HatArt({ id }: { id: ShopItemId | null }) {
  switch (id) {
    case "bone":
      return (
        <g>
          <path d="M41 60 C39 36 58 25 80 25 C102 25 121 36 119 60 Q80 50 41 60 Z" fill="#C8553D" {...stroke} />
          <path d="M60 30 Q80 26 100 30" fill="none" stroke="#fff" strokeOpacity="0.35" strokeWidth="2" strokeLinecap="round" />
          <path d="M40 59 Q80 48 120 59 L123 65 Q80 56 37 65 Z" fill="#A8412D" {...stroke} />
          <circle cx="80" cy="26" r="3.2" fill="#A8412D" {...stroke} strokeWidth="1.8" />
        </g>
      );
    case "coroa_flores": {
      const flowers: [number, number, string][] = [
        [45, 47, "#F2B33D"],
        [58, 38, "#F4A6B8"],
        [80, 34, "#FFFFFF"],
        [102, 38, "#F4A6B8"],
        [115, 47, "#F2B33D"],
      ];
      return (
        <g>
          <path d="M40 52 Q80 26 120 52" fill="none" stroke="#3F6E3C" strokeWidth="5" strokeLinecap="round" />
          <path d="M40 52 Q80 26 120 52" fill="none" stroke="#5E8F5B" strokeWidth="2.6" strokeLinecap="round" />
          {[52, 70, 90, 108].map((x, i) => (
            <ellipse key={x} cx={x} cy={i % 3 === 0 ? 43 : 37} rx="5" ry="2.6" fill="#7FB27A" stroke={INK} strokeWidth="1.4" transform={`rotate(${i % 2 ? 25 : -25} ${x} ${i % 3 === 0 ? 43 : 37})`} />
          ))}
          {flowers.map(([x, y, c]) => (
            <g key={x}>
              {[0, 72, 144, 216, 288].map((a) => (
                <circle key={a} cx={x + 4.2 * Math.cos((a * Math.PI) / 180)} cy={y + 4.2 * Math.sin((a * Math.PI) / 180)} r="3.4" fill={c} stroke={INK} strokeWidth="1.3" />
              ))}
              <circle cx={x} cy={y} r="2.6" fill="#E08A3C" stroke={INK} strokeWidth="1.2" />
            </g>
          ))}
        </g>
      );
    }
    case "chapeu_explorador":
      return (
        <g>
          <ellipse cx="80" cy="50" rx="58" ry="11" fill="#C9A46A" {...stroke} />
          <path d="M49 50 C48 28 62 18 80 18 C98 18 112 28 111 50 Q80 57 49 50 Z" fill="#D9B97E" {...stroke} />
          <path d="M50 42 Q80 49 110 42 L111 49 Q80 56 49 49 Z" fill="#6E4A33" {...stroke} strokeWidth="2" />
          <path d="M62 26 Q72 21 82 21" fill="none" stroke="#fff" strokeOpacity="0.4" strokeWidth="2" strokeLinecap="round" />
        </g>
      );
    case "capelo":
      return (
        <g>
          <path d="M52 52 L52 38 Q80 32 108 38 L108 52 Q80 58 52 52 Z" fill="#2B3F52" {...stroke} />
          <path d="M80 14 L130 30 L80 46 L30 30 Z" fill="#33495E" {...stroke} />
          <path d="M80 30 L116 36 L116 54" fill="none" stroke="#F2B33D" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M112 54 L120 54 L119 64 L113 64 Z" fill="#F2B33D" stroke={INK} strokeWidth="1.6" strokeLinejoin="round" />
          <circle cx="80" cy="30" r="3.4" fill="#F2B33D" stroke={INK} strokeWidth="1.6" />
        </g>
      );
    default:
      return null;
  }
}

export function GlassesArt({ id }: { id: ShopItemId | null }) {
  switch (id) {
    case "oculos_redondos":
      return (
        <g fill="none" {...stroke}>
          <circle cx="65" cy="79" r="10.5" fill="#fff" fillOpacity="0.18" />
          <circle cx="95" cy="79" r="10.5" fill="#fff" fillOpacity="0.18" />
          <path d="M75.5 78 Q80 74 84.5 78" />
          <path d="M54.5 77 L43 73 M105.5 77 L117 73" />
        </g>
      );
    case "oculos_sol":
      return (
        <g {...stroke}>
          <path d="M52 72 L77 72 L76 82 C75 88 70 90 64 90 C57 90 53 87 52 81 Z" fill="#24384A" />
          <path d="M83 72 L108 72 L108 81 C107 87 103 90 96 90 C90 90 85 88 84 82 Z" fill="#24384A" />
          <path d="M77 74 Q80 72 83 74" fill="none" />
          <path d="M52 73 L43 71 M108 73 L117 71" fill="none" />
          <path d="M56 76 L62 76 M87 76 L93 76" stroke="#fff" strokeOpacity="0.55" strokeWidth="2" />
        </g>
      );
    default:
      return null;
  }
}

/** Itens das costas: parte de trás (antes do corpo) e parte da frente (alças). */
export function BackArt({ id, layer }: { id: ShopItemId | null; layer: "behind" | "front" }) {
  if (id === "mochila") {
    if (layer === "behind") {
      return (
        <g>
          <rect x="40" y="102" width="80" height="56" rx="14" fill="#B98B5E" {...stroke} />
          <rect x="34" y="122" width="12" height="26" rx="5" fill="#9C7149" {...stroke} strokeWidth="2" />
          <rect x="114" y="122" width="12" height="26" rx="5" fill="#9C7149" {...stroke} strokeWidth="2" />
        </g>
      );
    }
    return (
      <g fill="none" strokeLinecap="round">
        <path d="M62 108 C60 120 60 134 62 146" stroke={INK} strokeWidth="6.4" />
        <path d="M62 108 C60 120 60 134 62 146" stroke="#6E4A33" strokeWidth="3.4" />
        <path d="M98 108 C100 120 100 134 98 146" stroke={INK} strokeWidth="6.4" />
        <path d="M98 108 C100 120 100 134 98 146" stroke="#6E4A33" strokeWidth="3.4" />
      </g>
    );
  }
  if (id === "capa") {
    if (layer === "behind") {
      return <path d="M56 106 C42 136 34 168 28 196 Q80 206 132 196 C126 168 118 136 104 106 Z" fill="#7A3E8E" {...stroke} />;
    }
    return <circle cx="80" cy="110" r="3.6" fill="#F2B33D" stroke={INK} strokeWidth="1.6" />;
  }
  return null;
}
