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
    case "corpete_circo":
      return {
        sleeve: "#1F2F5A",
        node: (
          <g>
            <path d={TORSO} fill="#1F2F5A" {...stroke} />
            <path d="M54 116 Q80 110 106 116 L106 121 Q80 115 54 121 Z" fill="#F4EDE2" {...thin} />
            <path d="M66 120 L80 146 L94 120" fill="none" stroke="#D9A441" strokeWidth="2" />
            <path d="M62 146 L80 154 L98 146" fill="#1F2F5A" {...thin} />
            <circle cx="52" cy="119" r="7.5" fill="#7A1F2B" {...stroke} strokeWidth="2" />
            <circle cx="108" cy="119" r="7.5" fill="#7A1F2B" {...stroke} strokeWidth="2" />
            <Bow x={80} y={110} color="#E2B94C" s={1.1} />
          </g>
        ),
      };
    case "sueter_palhaco":
      return {
        sleeve: "#F4C7DA",
        node: (
          <g>
            <path d={TORSO} fill="#F4C7DA" {...stroke} />
            <path d="M58 108 Q64 116 70 110 Q75 117 80 111 Q85 117 90 110 Q96 116 102 108 Q80 100 58 108 Z" fill="#B77AC7" {...stroke} strokeWidth="1.8" />
            <Bow x={80} y={113} color="#4F6FC7" s={0.8} />
            {[124, 134, 144].map((y) => <circle key={y} cx="80" cy={y} r="3.2" fill="#FFFFFF" {...thin} />)}
            <path d={starPath(96, 130, 3)} fill="#B77AC7" />
          </g>
        ),
      };
    case "traje_heroina":
      return {
        sleeve: "#22202B",
        node: (
          <g>
            <path d={TORSO} fill="#22202B" {...stroke} />
            <path d="M54 114 C60 124 60 136 54 146 L52 146 Z M106 114 C100 124 100 136 106 146 L108 146 Z" fill="#E0307E" />
            <path d="M66 110 Q80 128 94 110" fill="none" stroke="#7B4FA3" strokeWidth="3" />
            <path d="M56 140 L80 147 L104 140" fill="none" stroke="#E0307E" strokeWidth="2.4" />
          </g>
        ),
      };
    case "uniforme_estelar":
      return {
        sleeve: "#1E1E24",
        node: (
          <g>
            <path d={TORSO} fill="#1E1E24" {...stroke} />
            <path d="M66 106 L68 112 L92 112 L94 106" fill="#2B2A3F" {...thin} />
            <path d="M56 112 L60 108 M104 112 L100 108" stroke="#3E8EDB" strokeWidth="3" />
            <circle cx="80" cy="122" r="7" fill="#F4E7B8" {...thin} />
            <path d={starPath(80, 122, 4)} fill="none" stroke="#1E1E24" strokeWidth="1.2" />
            <path d={starPath(80, 134, 2.8)} fill="#F4E7B8" />
            <path d={starPath(80, 141, 2)} fill="#F4E7B8" />
            <circle cx="80" cy="146" r="1" fill="#F4E7B8" />
          </g>
        ),
      };
    case "casaco_noel":
      return {
        sleeve: "#C8323C",
        node: (
          <g>
            <path d={TORSO} fill="#C8323C" {...stroke} />
            <path d="M62 107 Q80 116 98 107 L97 113 Q80 122 63 113 Z" fill="#FBF7F0" {...stroke} strokeWidth="1.8" />
            <rect x="76" y="114" width="8" height="34" rx="3" fill="#FBF7F0" {...thin} />
            <rect x="53" y="134" width="54" height="7" fill="#1E1E24" />
            <rect x="74" y="132.5" width="12" height="10" rx="1.6" fill="none" stroke="#E2B94C" strokeWidth="2.2" />
          </g>
        ),
      };
    case "vestido_mamae_noel":
      return {
        sleeve: "#C8323C",
        node: (
          <g>
            <path d={TORSO} fill="#C8323C" {...stroke} />
            <path d="M60 108 Q80 124 100 108 L100 114 Q80 130 60 114 Z" fill="#FBF7F0" {...stroke} strokeWidth="1.8" />
            {[128, 136, 144].map((y) => <circle key={y} cx="80" cy={y} r="1.8" fill="#FBF7F0" {...thin} strokeWidth="0.8" />)}
            <path d="M53 140 Q80 146 107 140" fill="none" stroke="#2F7A45" strokeWidth="2.6" />
          </g>
        ),
      };
    case "moletom_rena":
      return {
        sleeve: "#8B5A3C",
        node: (
          <g>
            <path d={TORSO} fill="#8B5A3C" {...stroke} />
            <ellipse cx="80" cy="134" rx="15" ry="11" fill="#D9B48A" />
            <path d="M72 120 L68 112 M68 115 L64 113 M88 120 L92 112 M92 115 L96 113" stroke="#5A3825" strokeWidth="2" />
            <circle cx="76" cy="127" r="1.2" fill={INK} />
            <circle cx="84" cy="127" r="1.2" fill={INK} />
            <circle cx="80" cy="132" r="3" fill="#D93636" {...thin} strokeWidth="1" />
          </g>
        ),
      };
    case "tunica_duende":
      return {
        sleeve: "#2F8A4E",
        node: (
          <g>
            <path d={TORSO} fill="#2F8A4E" {...stroke} />
            <path d="M58 108 L64 120 L70 110 L75 122 L80 111 L85 122 L90 110 L96 120 L102 108 Q80 100 58 108 Z" fill="#C8323C" {...stroke} strokeWidth="1.8" />
            <rect x="53" y="136" width="54" height="6" fill="#5A3825" />
            <rect x="75" y="135" width="10" height="8" rx="1.4" fill="none" stroke="#E2B94C" strokeWidth="2" />
            <circle cx="80" cy="128" r="1.8" fill="#E2B94C" />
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
    case "saia_arlequim":
      return (
        <g>
          <path d="M58 138 L102 138 L114 168 L46 168 Z" fill="#F4EDE2" {...stroke} />
          {[52, 66, 80, 94, 108].map((x) => (
            <path key={x} d={`M${x - 7} 140 L${x + 7} 140 L${x} 174 Z`} fill="#7A1F2B" {...thin} />
          ))}
          {[52, 66, 80, 94, 108].map((x, i) => (
            <circle key={x} cx={x} cy="176" r="3.4" fill={i % 2 ? "#2E4FB8" : "#D93636"} {...thin} strokeWidth="1" />
          ))}
          {[59, 73, 87, 101].map((x) => <path key={x} d={starPath(x, 152, 3)} fill="#E2B94C" />)}
          <path d="M57 139 L103 139" stroke="#1F2F5A" strokeWidth="3" />
        </g>
      );
    case "calca_coracao":
      return (
        <g>
          {wide("#B9A3D9")}
          <path d="M62 164 C58 160 62 155 65 159 C68 155 72 160 68 164 L65 168 Z" fill="#F48FB1" {...thin} />
          <path d="M94 172 C90 168 94 163 97 167 C100 163 104 168 100 172 L97 176 Z" fill="#F48FB1" {...thin} />
        </g>
      );
    case "legging_heroina":
      return (
        <g>
          <path d="M57 138 L103 138 L98 187 L83 187 L80 152 L77 187 L62 187 Z" fill="#22202B" {...stroke} />
          <path d="M60 146 C64 160 64 172 64 186 M100 146 C96 160 96 172 96 186" stroke="#E0307E" strokeWidth="2.6" fill="none" />
        </g>
      );
    case "calca_tatica":
      return (
        <g>
          <path d="M57 138 L103 138 L98 187 L83 187 L80 152 L77 187 L62 187 Z" fill="#1E1E24" {...stroke} />
          <path d="M58 148 L78 148 M82 148 L102 148" stroke="#6B7280" strokeWidth="3" />
          <path d="M60 158 L72 158 L72 162 M100 158 L88 158 L88 162" fill="none" stroke="#3E8EDB" strokeWidth="2" />
          <circle cx="70" cy="172" r="6" fill="#4B5563" {...thin} />
          <circle cx="90" cy="172" r="6" fill="#4B5563" {...thin} />
          <path d={starPath(70, 172, 3.4)} fill="#F4E7B8" />
          <path d={starPath(90, 172, 3.4)} fill="#F4E7B8" />
        </g>
      );
    case "calca_noel":
      return (
        <g>
          {wide("#C8323C")}
          <path d="M50 183 L76 183 L76 189 L50 189 Z M84 183 L110 183 L110 189 L84 189 Z" fill="#FBF7F0" {...thin} />
        </g>
      );
    case "saia_mamae_noel":
      return (
        <g>
          <path d="M57 138 L103 138 L111 162 L49 162 Z" fill="#C8323C" {...stroke} />
          <path d="M49 160 L111 160 L112 168 Q80 172 48 168 Z" fill="#FBF7F0" {...stroke} strokeWidth="1.8" />
        </g>
      );
    case "calca_duende":
      return (
        <g>
          <path d="M57 138 L103 138 L98 187 L83 187 L80 152 L77 187 L62 187 Z" fill="#FBF7F0" {...stroke} />
          {[146, 156, 166, 176].map((y) => (
            <path key={y} d={`M${y < 152 ? 58 : 62} ${y} L${y < 152 ? 102 : 78} ${y} M82 ${y} L98 ${y}`} stroke="#C8323C" strokeWidth="4.6" />
          ))}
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
    case "cano_alto_rosa":
      return (
        <g>
          {pair("#22202B", "#FFFFFF", 3, 176)}
          <path d="M66 180 L74 180 M66 184 L74 184 M86 180 L94 180 M86 184 L94 184" stroke="#E0307E" strokeWidth="1.6" />
          <path d="M56 190 C58 187 62 187 64 190 L64 195 L55 195 Z M104 190 C102 187 98 187 96 190 L96 195 L105 195 Z" fill="#FFFFFF" {...thin} />
        </g>
      );
    case "botas_estelares":
      return (
        <g>
          {pair("#1E1E24", "#9AA3A8", 4, 170)}
          <path d="M60 176 L78 176 M82 176 L100 176" stroke="#4B5563" strokeWidth="3" />
          <path d={starPath(69, 186, 2.6)} fill="#F4E7B8" />
          <path d={starPath(91, 186, 2.6)} fill="#F4E7B8" />
        </g>
      );
    case "botas_noel":
      return (
        <g>
          {pair("#1E1E24", "#1E1E24", 3, 172)}
          <path d="M59 170 L79 170 L79 177 L59 177 Z M81 170 L101 170 L101 177 L81 177 Z" fill="#FBF7F0" {...thin} />
        </g>
      );
    case "sapatos_duende":
      return (
        <g>
          {pair("#2F8A4E", "#1F5E35")}
          <path d="M56 192 C50 190 48 184 52 182 M104 192 C110 190 112 184 108 182" fill="none" stroke={INK} strokeWidth="5" strokeLinecap="round" />
          <path d="M56 192 C50 190 48 184 52 182 M104 192 C110 190 112 184 108 182" fill="none" stroke="#2F8A4E" strokeWidth="2.6" strokeLinecap="round" />
          <circle cx="52" cy="181" r="2.4" fill="#E2B94C" {...thin} strokeWidth="1" />
          <circle cx="108" cy="181" r="2.4" fill="#E2B94C" {...thin} strokeWidth="1" />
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
    case "xale_lua":
      return (
        <g>
          <path d="M50 112 C60 103 100 103 110 112 L118 142 Q109 136 101 144 Q91 137 80 146 Q69 137 59 144 Q51 136 42 142 Z" fill="#7FA8D9" {...stroke} />
          <path d="M45 132 Q52 128 59 134 Q69 128 80 136 Q91 128 101 134 Q108 128 115 132" fill="none" stroke="#3E5C99" strokeWidth="4" />
          {[[60, 118], [72, 124], [88, 124], [100, 118], [66, 132], [94, 132]].map(([x, y]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r="2" fill="#B9D2EE" />
          ))}
          <path d={starPath(80, 112, 3.6)} fill="#FFFFFF" {...thin} strokeWidth="0.9" />
          <path d={starPath(57, 124, 2.8)} fill="#E2B94C" />
          <path d={starPath(103, 126, 2.8)} fill="#E2B94C" />
          <path d="M112 132 A5 5 0 1 1 106 126 A4 4 0 1 0 112 132 Z" fill="#E2B94C" />
          <path d="M59 144 L59 150 M101 144 L101 150" stroke="#C9C2BA" strokeWidth="1" />
          <path d="M59 150 l-2 3 l2 3 l2 -3 Z M101 150 l-2 3 l2 3 l2 -3 Z" fill="#DDEBF7" {...thin} strokeWidth="0.8" />
        </g>
      );
    case "copo_refri":
      return (
        <g>
          <path d="M122 126 L126 116" stroke="#E0607E" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M108 128 L126 128 L124 156 L110 156 Z" fill="#DDEBF7" fillOpacity="0.85" {...stroke} strokeWidth="1.8" />
          <path d="M109 134 L125 134 L124 155 L110 155 Z" fill="#6B2A1A" />
          <rect x="111" y="135" width="5" height="5" rx="1" fill="#E9F3FB" opacity="0.85" />
          <rect x="117" y="138" width="5" height="5" rx="1" fill="#E9F3FB" opacity="0.85" />
          <circle cx="116" cy="151" r="6.5" fill="none" />
        </g>
      );
    case "balao_estrela":
      return (
        <g>
          <path d="M44 148 C40 120 30 96 24 74" fill="none" stroke={INK} strokeWidth="1" />
          <circle cx="22" cy="56" r="17" fill="#C0367A" {...stroke} />
          <path d={starPath(17, 52, 7)} fill="#F2B33D" />
          <path d={starPath(29, 62, 5)} fill="#7B4FA3" />
          <path d="M14 46 Q18 42 24 42" fill="none" stroke="#fff" strokeOpacity="0.5" strokeWidth="2" strokeLinecap="round" />
          <path d="M20 73 L24 73 L22 76 Z" fill="#C0367A" {...thin} />
        </g>
      );
    case "pulseiras_spike":
      return (
        <g>
          {[44, 116].map((x) => (
            <g key={x}>
              <rect x={x - 8} y="139" width="16" height="7" rx="3" fill="#24305E" {...thin} />
              {[-5, 0, 5].map((d) => (
                <path key={d} d={`M${x + d - 1.6} 139 L${x + d} 135 L${x + d + 1.6} 139 Z`} fill="#E3E7E9" {...thin} strokeWidth="0.8" />
              ))}
              <path d={`M${x - 7} 142.5 L${x + 7} 142.5`} stroke="#F4EDE2" strokeWidth="1" strokeDasharray="1 1.5" />
            </g>
          ))}
        </g>
      );
    case "cachecol_natal":
      return (
        <g>
          <path d="M60 106 Q80 118 100 106 L99 115 Q80 126 61 115 Z" fill="#C8323C" {...stroke} />
          <path d="M92 114 L98 140 L88 141 L85 117 Z" fill="#C8323C" {...stroke} />
          <path d="M66 111 L70 118 M76 114 L78 121 M86 114 L84 121 M94 110 L91 118 M90 124 L96 123 M91 132 L97 131" stroke="#2F8A4E" strokeWidth="3" />
          <path d="M88 141 L88 145 M91 141 L91 145 M94 141 L94 145 M97 140 L97 144" stroke={INK} strokeWidth="1.2" />
        </g>
      );
    default:
      return null;
  }
}
