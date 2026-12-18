// Roupas, calçados e acessórios da loja, no mesmo traço do avatar.
// Corpo: tronco 52–108 × 106–150, cintura em y 138, pernas até 184, pés até 198.
import type { ReactNode } from "react";
import type { ShopItemId } from "./items";

const INK = "#24384A";
const LINE = 2.4;
const stroke = { stroke: INK, strokeWidth: LINE, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
const thin = { stroke: INK, strokeWidth: 1.4, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

export const TORSO = "M54 112 C58 106 102 106 106 112 L108 146 C96 150 64 150 52 146 Z";

export function starPath(x: number, y: number, r: number) {
  return (
    Array.from({ length: 10 }, (_, i) => {
      const a = (Math.PI / 5) * i - Math.PI / 2;
      const rr = i % 2 ? r * 0.45 : r;
      return `${i ? "L" : "M"}${(x + rr * Math.cos(a)).toFixed(1)} ${(y + rr * Math.sin(a)).toFixed(1)}`;
    }).join(" ") + " Z"
  );
}

function Bow({ x, y, color, s = 1 }: { x: number; y: number; color: string; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} fill={color} {...thin}>
      <path d="M0 0 L-6 -4 L-6 4 Z" />
      <path d="M0 0 L6 -4 L6 4 Z" />
      <path d="M0 0 L-3 7 M0 0 L3 7" fill="none" stroke={color} strokeWidth="1.8" />
      <circle r="1.8" />
    </g>
  );
}

/** Manchas de oncinha espalhadas numa área. */
function Spots({ points }: { points: [number, number][] }) {
  return (
    <g>
      {points.map(([x, y], i) => (
        <g key={i}>
          <ellipse cx={x} cy={y} rx="3" ry="2.2" fill="#3A2416" transform={`rotate(${i * 37} ${x} ${y})`} />
          <ellipse cx={x} cy={y} rx="1.4" ry="1" fill="#8A5A2B" />
        </g>
      ))}
    </g>
  );
}

export type TopLook = { sleeve: string; short?: boolean; bare?: boolean; node: ReactNode };

/** Parte de cima: cor das mangas e o desenho do tronco (substitui camisa, colete e lenço). */
export function topLook(id: ShopItemId | null): TopLook | null {
  switch (id) {
    case "polo_marinho":
      return {
        sleeve: "#1F2F4A",
        short: true,
        node: (
          <g>
            <path d={TORSO} fill="#1F2F4A" {...stroke} />
            <path d="M64 106 L80 115 L70 121 Z M96 106 L80 115 L90 121 Z" fill="#FFF8EC" {...stroke} strokeWidth="1.8" />
            <path d="M80 115 L80 129" stroke="#FFF8EC" strokeWidth="2.4" />
            <circle cx="96" cy="124" r="1.6" fill="#FFF8EC" />
          </g>
        ),
      };
    case "camiseta_gatinho":
      return {
        sleeve: "#6E9BD1",
        short: true,
        node: (
          <g>
            <path d={TORSO} fill="#6E9BD1" {...stroke} />
            <path d="M66 108 Q80 115 94 108" fill="none" stroke="#4F7DB5" strokeWidth="2.4" />
            <ellipse cx="74" cy="117" rx="5" ry="1.6" fill="none" stroke="#F2B33D" strokeWidth="1.6" />
            <ellipse cx="83" cy="134" rx="10" ry="6" fill="#fff" {...thin} />
            <path d="M70 126 L70 120 L73 123 L77 120 L78 126 Z" fill="#fff" {...thin} />
            <circle cx="74" cy="127" r="5" fill="#fff" {...thin} />
            <circle cx="72.5" cy="127" r="0.9" fill="#5E8F5B" />
            <circle cx="75.8" cy="127" r="0.9" fill="#5E8F5B" />
            <path d="M93 133 Q99 128 97 122" fill="none" stroke="#fff" strokeWidth="2.6" />
            <path d={starPath(62, 136, 2.6)} fill="#F2B33D" />
            <path d={starPath(98, 116, 2.4)} fill="#F2B33D" />
            <circle cx="96" cy="140" r="1.2" fill="#E0607E" />
          </g>
        ),
      };
    case "cardiga_lacos":
      return {
        sleeve: "#7A1F2B",
        node: (
          <g>
            <path d={TORSO} fill="#FFF8EC" {...stroke} />
            <Bow x={80} y={116} color="#7A1F2B" s={0.6} />
            <path d="M54 112 C57 108 66 106 70 106 L74 148 C66 149 58 148 52 146 Z" fill="#7A1F2B" {...stroke} />
            <path d="M106 112 C103 108 94 106 90 106 L86 148 C94 149 102 148 108 146 Z" fill="#7A1F2B" {...stroke} />
            <Bow x={62} y={124} color="#F4EDE2" />
            <Bow x={98} y={124} color="#F4EDE2" />
            <Bow x={63} y={139} color="#F4EDE2" s={0.8} />
            <Bow x={97} y={139} color="#F4EDE2" s={0.8} />
          </g>
        ),
      };
    case "cropped_rosa":
      return {
        sleeve: "",
        bare: true,
        node: (
          <g>
            <path d="M56 116 C64 113 96 113 104 116 L106 136 C94 139 66 139 54 136 Z" fill="#F4A6B8" {...stroke} />
            <path d="M62 116 L64 106 M98 116 L96 106" stroke={INK} strokeWidth="1.8" />
            <Bow x={63} y={114} color="#E0607E" s={0.7} />
            <Bow x={97} y={114} color="#E0607E" s={0.7} />
            <path d="M62 124 Q80 128 98 124 M60 130 Q80 134 100 130" fill="none" stroke="#E68AA0" strokeWidth="1.4" />
          </g>
        ),
      };
    case "moletom_patinho":
      return {
        sleeve: "#F6D36B",
        node: (
          <g>
            <path d={TORSO} fill="#F6D36B" {...stroke} />
            <path d="M58 110 Q80 98 102 110 Q80 120 58 110 Z" fill="#F4EDE2" {...stroke} strokeWidth="2" />
            <path d="M74 116 L72 128 M86 116 L88 128" stroke="#F4EDE2" strokeWidth="1.8" />
            <circle cx="72" cy="129" r="1.8" fill="#E08A3C" />
            <circle cx="88" cy="129" r="1.8" fill="#E08A3C" />
            <circle cx="80" cy="136" r="8" fill="#FFE08A" {...thin} />
            <circle cx="77" cy="134" r="1" fill={INK} />
            <circle cx="83" cy="134" r="1" fill={INK} />
            <ellipse cx="80" cy="138" rx="3.4" ry="1.8" fill="#E08A3C" {...thin} strokeWidth="1" />
            <path d="M54 144 C66 147 94 147 106 144" fill="none" stroke="#E2B94C" strokeWidth="2.4" />
          </g>
        ),
      };
    case "jaqueta_zip":
      return {
        sleeve: "#24305E",
        node: (
          <g>
            <path d={TORSO} fill="#24305E" {...stroke} />
            <path d="M64 106 Q80 113 96 106 L96 112 Q80 119 64 112 Z" fill="#2E3B70" {...stroke} strokeWidth="2" />
            <path d="M80 116 L80 148" stroke="#C9C2BA" strokeWidth="2" strokeDasharray="1.6 1.4" />
            <rect x="78.4" y="117" width="3.2" height="5" rx="1" fill="#C9C2BA" />
            <path d="M58 128 L68 128 M92 128 L102 128" stroke="#3A4A85" strokeWidth="2" />
          </g>
        ),
      };
    case "blusa_oncinha":
      return {
        sleeve: "#C99A5B",
        node: (
          <g>
            <path d="M52 118 C64 114 96 114 108 118 L108 146 C96 150 64 150 52 146 Z" fill="#C99A5B" {...stroke} />
            <Spots points={[[60, 124], [72, 121], [86, 123], [99, 122], [64, 136], [79, 132], [93, 135], [104, 140], [57, 143], [84, 143]]} />
          </g>
        ),
      };
    case "sueter_listrado":
      return {
        sleeve: "#F2C4CC",
        node: (
          <g>
            <path d={TORSO} fill="#F2C4CC" {...stroke} />
            <path d="M55 119 L105 119 M54 129 L106 129 M53 139 L107 139" stroke="#D9768A" strokeWidth="4.4" />
            <path d="M64 107 Q80 113 96 107" fill="none" stroke="#D9768A" strokeWidth="2.6" />
            <Bow x={80} y={124} color="#7A1F2B" s={0.55} />
          </g>
        ),
      };
    default:
      return null;
  }
}

/** Parte de baixo (só no corpo inteiro). Calças cobrem as pernas até o tênis. */
export function BottomArt({ id }: { id: ShopItemId | null }) {
  const wide = (fill: string) => (
    <path d="M56 138 L104 138 L110 189 L84 189 L80 152 L76 189 L50 189 Z" fill={fill} {...stroke} />
  );
  switch (id) {
    case "jeans_largo":
      return (
        <g>
          {wide("#7F93A8")}
          <path d="M64 150 Q62 170 60 186 M96 150 Q98 170 100 186" stroke="#A3B3C4" strokeWidth="3" fill="none" />
          <path d="M57 142 L103 142" stroke="#5F7389" strokeWidth="1.6" />
          <path d="M62 142 C58 150 60 156 66 158" fill="none" stroke="#C9C2BA" strokeWidth="1.4" />
        </g>
      );
    case "jeans_estrelas":
      return (
        <g>
          {wide("#8FB3DA")}
          <path d="M64 150 Q62 170 60 186 M96 150 Q98 170 100 186" stroke="#B5CDE8" strokeWidth="3" fill="none" />
          {([[62, 160, "#E0607E"], [70, 178, "#F2B33D"], [57, 182, "#5E8F5B"], [92, 156, "#F2B33D"], [100, 172, "#E0607E"], [90, 182, "#2E6F8E"]] as const).map(([x, y, c]) => (
            <path key={`${x}-${y}`} d={starPath(x, y, 3)} fill={c} />
          ))}
          <path d={starPath(66, 168, 7)} fill="none" stroke="#fff" strokeWidth="1.2" />
          <rect x="62" y="139" width="16" height="3.4" rx="1.7" fill="#F4A6B8" {...thin} />
        </g>
      );
    case "cargo_lacos":
      return (
        <g>
          {wide("#A9C4DC")}
          <rect x="50" y="160" width="12" height="14" rx="2" fill="#97B4CF" {...thin} />
          <rect x="98" y="160" width="12" height="14" rx="2" fill="#97B4CF" {...thin} />
          <Bow x={56} y={158} color="#7A1F2B" s={0.7} />
          <Bow x={104} y={158} color="#7A1F2B" s={0.7} />
          <Bow x={80} y={141} color="#7A1F2B" s={0.8} />
        </g>
      );
    case "saia_babados":
      return (
        <g>
          <path d="M57 138 L103 138 L107 151 L53 151 Z" fill="#F4A6B8" {...stroke} />
          <path d="M53 150 L107 150 L111 163 Q104 160 98 164 Q92 160 86 164 Q80 160 74 164 Q68 160 62 164 Q56 160 49 163 Z" fill="#F4A6B8" {...stroke} />
          <Bow x={64} y={143} color="#E0607E" s={0.7} />
          <Bow x={96} y={143} color="#E0607E" s={0.7} />
        </g>
      );
    case "saia_xadrez":
      return (
        <g>
          <path d="M57 138 L103 138 L110 162 L50 162 Z" fill="#A07850" {...stroke} />
          <path d="M66 138 L62 162 M80 138 L80 162 M94 138 L98 162" stroke="#7E5C3A" strokeWidth="1.6" />
          <path d="M55 146 L105 146 M53 154 L107 154" stroke="#D9B97E" strokeWidth="1.4" />
          <path d="M73 138 L71 162 M87 138 L89 162" stroke="#D9B97E" strokeWidth="1" />
        </g>
      );
    case "calca_oncinha":
      return (
        <g>
          {wide("#C99A5B")}
          <Spots points={[[60, 146], [74, 144], [92, 147], [101, 152], [62, 160], [70, 172], [57, 182], [68, 184], [92, 164], [99, 178], [90, 184], [104, 182]]} />
        </g>
      );
    default:
      return null;
  }
}

/** Tênis no lugar das botas. Devolve null para usar as botas. */
export function ShoesArt({ id }: { id: ShopItemId | null }) {
  const pair = (body: string, sole: string, soleH = 3, top = 184) => (
    <g>
      <path d={`M60 ${top} L78 ${top} L80 193 L80 198 L56 198 C53 198 53 192 57 189 Z`} fill={body} {...stroke} />
      <path d={`M82 ${top} L100 ${top} L103 189 C107 192 107 198 104 198 L80 198 L80 193 Z`} fill={body} {...stroke} />
      <path d={`M55 ${198 - soleH} L80 ${198 - soleH} L80 198 L56 198 C54 198 54 ${198 - soleH} 55 ${198 - soleH} Z M80 ${198 - soleH} L105 ${198 - soleH} C106 ${198 - soleH} 106 198 104 198 L80 198 Z`} fill={sole} {...stroke} strokeWidth="1.8" />
    </g>
  );
  switch (id) {
    case "tenis_listras":
      return (
        <g>
          {pair("#F4EDE2", "#6B2230")}
          <path d="M57 189 C60 186 64 186 66 189 L60 195 Z M103 189 C100 186 96 186 94 189 L100 195 Z" fill="#7A1F2B" />
          <path d="M66 187 L70 194 M70 187 L74 194 M86 187 L90 194 M90 187 L94 194" stroke={INK} strokeWidth="1.6" />
        </g>
      );
    case "tenis_estrela":
      return (
        <g>
          {pair("#6E9BD1", "#F4EDE2")}
          <path d={starPath(70, 190, 3.6)} fill="#F4EDE2" {...thin} strokeWidth="0.8" />
          <path d={starPath(92, 190, 3.6)} fill="#F4EDE2" {...thin} strokeWidth="0.8" />
          <path d="M64 186 L72 186 M88 186 L96 186" stroke="#F4EDE2" strokeWidth="1.4" />
        </g>
      );
    case "tenis_plataforma":
      return (
        <g>
          {pair("#FFFFFF", "#F4EDE2", 6)}
          <path d="M64 187 L72 187 M88 187 L96 187" stroke="#C9C2BA" strokeWidth="1.4" />
        </g>
      );
    case "cano_alto":
      return (
        <g>
          {pair("#2B3F72", "#FFFFFF", 3, 176)}
          <path d="M56 190 C58 187 62 187 64 190 L64 195 L55 195 Z M104 190 C102 187 98 187 96 190 L96 195 L105 195 Z" fill="#FFFFFF" {...thin} />
          <path d="M66 180 L74 180 M66 184 L74 184 M86 180 L94 180 M86 184 L94 184" stroke="#FFFFFF" strokeWidth="1.4" />
          <circle cx="76" cy="190" r="2" fill="#FFFFFF" {...thin} strokeWidth="0.8" />
          <circle cx="84" cy="190" r="2" fill="#FFFFFF" {...thin} strokeWidth="0.8" />
        </g>
      );
    default:
      return null;
  }
}

/** Acessórios por cima da roupa (pescoço, peito e cintura). */
export function AccessoryArt({ id }: { id: ShopItemId | null }) {
  switch (id) {
    case "colar_estrela":
      return (
        <g>
          <path d="M65 108 Q80 124 95 108" fill="none" stroke="#9AA3A8" strokeWidth="1.6" />
          <path d="M68 108 Q80 130 92 108" fill="none" stroke="#C9C2BA" strokeWidth="1.4" />
          <path d={starPath(80, 121, 3.4)} fill="#E3E7E9" {...thin} strokeWidth="1" />
          <circle cx="80" cy="127.5" r="2.2" fill="#E3E7E9" {...thin} strokeWidth="1" />
        </g>
      );
    case "gravata_listrada":
      return (
        <g>
          <path d="M76 108 L84 108 L82.5 113 L86 140 L80 147 L74 140 L77.5 113 Z" fill="#6B2230" {...stroke} strokeWidth="1.8" />
          <path d="M76 119 L84 115 M75 127 L85 122 M75 135 L86 130 M76 142 L85 137" stroke="#F4EDE2" strokeWidth="1.3" />
        </g>
      );
    case "gravata_estrela":
      return (
        <g>
          <path d="M77 108 L83 108 L82 113 L82.5 134 L77.5 134 L78 113 Z" fill="#1E1E24" {...stroke} strokeWidth="1.6" />
          <path d={starPath(80, 138, 7)} fill="#1E1E24" {...stroke} strokeWidth="1.6" />
        </g>
      );
    case "bolsa_ombro":
      return (
        <g>
          <path d="M102 110 C92 124 70 136 50 140" fill="none" stroke={INK} strokeWidth="3.6" />
          <path d="M102 110 C92 124 70 136 50 140" fill="none" stroke="#C9A46A" strokeWidth="1.6" strokeDasharray="2 1.4" />
          <path d="M38 138 L60 138 L62 154 C55 157 43 157 36 154 Z" fill="#F4EDE2" {...stroke} />
          <path d="M38 138 L60 138 L58 145 L40 145 Z" fill="#EBE1D0" {...thin} />
          <circle cx="49" cy="145" r="2" fill="#F2B33D" {...thin} strokeWidth="1" />
        </g>
      );
    case "corrente_cintura":
      return (
        <g fill="none">
          <path d="M58 140 C60 152 70 156 76 150" stroke="#C9C2BA" strokeWidth="1.6" strokeDasharray="2 1.2" />
          <path d="M58 140 C58 158 72 164 80 156" stroke="#9AA3A8" strokeWidth="1.4" strokeDasharray="2 1.2" />
          <path d={starPath(66, 156, 3)} fill="#E3E7E9" {...thin} strokeWidth="0.9" />
          <path d={starPath(78, 159, 2.4)} fill="#E3E7E9" {...thin} strokeWidth="0.9" />
        </g>
      );
    default:
      return null;
  }
}
