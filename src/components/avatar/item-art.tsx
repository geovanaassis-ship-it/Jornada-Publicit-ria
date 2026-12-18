// Desenho dos itens da loja, no mesmo traço do avatar (cabeça em 80,70).
import type { ShopItemId } from "./items";
import { starPath } from "./outfit-art";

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
    case "gorro":
      return (
        <g>
          <path d="M42 58 C40 32 58 22 80 22 C102 22 120 32 118 58 Z" fill="#C8553D" {...stroke} />
          {[56, 68, 80, 92, 104].map((x) => (
            <path key={x} d={`M${x} 28 L${x} 56`} stroke="#A8412D" strokeWidth="2" />
          ))}
          <rect x="38" y="52" width="84" height="12" rx="6" fill="#F4EDE2" {...stroke} />
          <circle cx="80" cy="18" r="7" fill="#F4EDE2" {...stroke} />
        </g>
      );
    case "tiara":
      return (
        <g>
          <path d="M44 50 Q80 24 116 50" fill="none" stroke={INK} strokeWidth="5" strokeLinecap="round" />
          <path d="M44 50 Q80 24 116 50" fill="none" stroke="#F2B33D" strokeWidth="2.6" strokeLinecap="round" />
          {([[58, 38, 5], [80, 31, 7], [102, 38, 5]] as const).map(([x, y, r]) => (
            <path
              key={x}
              d={Array.from({ length: 10 }, (_, i) => {
                const a = (Math.PI / 5) * i - Math.PI / 2;
                const rr = i % 2 ? r * 0.45 : r;
                return `${i ? "L" : "M"}${(x + rr * Math.cos(a)).toFixed(1)} ${(y + rr * Math.sin(a)).toFixed(1)}`;
              }).join(" ") + " Z"}
              fill="#FFE08A"
              stroke={INK}
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
          ))}
        </g>
      );
    case "fones":
      return (
        <g>
          <path d="M38 74 C34 36 56 24 80 24 C104 24 126 36 122 74" fill="none" stroke={INK} strokeWidth="9" strokeLinecap="round" />
          <path d="M38 74 C34 36 56 24 80 24 C104 24 126 36 122 74" fill="none" stroke="#2E6F8E" strokeWidth="5" strokeLinecap="round" />
          <rect x="29" y="64" width="16" height="24" rx="7" fill="#2E6F8E" {...stroke} />
          <rect x="115" y="64" width="16" height="24" rx="7" fill="#2E6F8E" {...stroke} />
          <circle cx="37" cy="76" r="3" fill="#F2B33D" />
          <circle cx="123" cy="76" r="3" fill="#F2B33D" />
        </g>
      );
    case "gorro_croche":
      return (
        <g>
          <path d="M44 40 L48 18 L62 30 Z M116 40 L112 18 L98 30 Z" fill="#2B2A3F" {...stroke} />
          <path d="M42 60 C40 34 58 24 80 24 C102 24 120 34 118 60 Z" fill="#2B2A3F" {...stroke} />
          {[32, 40, 48].map((y) => (
            <path key={y} d={`M${44 - (y - 32) / 6} ${y + 2} Q80 ${y - 6} ${116 + (y - 32) / 6} ${y + 2}`} fill="none" stroke="#6E9BD1" strokeWidth="3.4" />
          ))}
          <rect x="38" y="53" width="84" height="10" rx="5" fill="#6E9BD1" {...stroke} />
          <path d="M42 62 L36 92 M118 62 L124 92" stroke={INK} strokeWidth="1.4" />
          <path d={starPath(36, 96, 7)} fill="#6E9BD1" {...stroke} strokeWidth="1.6" />
          <path d={starPath(124, 96, 7)} fill="#6E9BD1" {...stroke} strokeWidth="1.6" />
        </g>
      );
    case "chapeu_patinho":
      return (
        <g>
          <path d="M48 52 C47 30 62 22 80 22 C98 22 113 30 112 52 Z" fill="#F6D36B" {...stroke} />
          <path d="M34 58 Q80 42 126 58 L122 66 Q80 52 38 66 Z" fill="#F2C24D" {...stroke} />
          <circle cx="80" cy="38" r="7" fill="#FFE08A" {...stroke} strokeWidth="1.6" />
          <circle cx="77.6" cy="37" r="0.9" fill={INK} />
          <circle cx="82.4" cy="37" r="0.9" fill={INK} />
          <ellipse cx="80" cy="40.6" rx="2.8" ry="1.4" fill="#E08A3C" />
        </g>
      );
    case "boina":
      return (
        <g transform="rotate(-10 80 40)">
          <ellipse cx="82" cy="40" rx="42" ry="15" fill="#B98B5E" {...stroke} />
          <path d="M46 46 Q82 58 118 46" fill="none" stroke="#9C7149" strokeWidth="2.4" />
          <path d="M82 25 L82 20" stroke={INK} strokeWidth="3" />
          <rect x="94" y="34" width="8" height="7" rx="1.4" fill="#F4EDE2" stroke={INK} strokeWidth="1.2" />
        </g>
      );
    case "faixa_cabelo":
      return (
        <g fill="none" strokeLinecap="round">
          <path d="M40 60 Q42 26 80 24 Q118 26 120 60" stroke={INK} strokeWidth="9.4" />
          <path d="M40 60 Q42 26 80 24 Q118 26 120 60" stroke="#BFE6DA" strokeWidth="6" />
        </g>
      );
    case "flor_cabelo":
      return (
        <g>
          {[0, 72, 144, 216, 288].map((a) => (
            <ellipse key={a} cx={110 + 7 * Math.cos((a * Math.PI) / 180)} cy={44 + 7 * Math.sin((a * Math.PI) / 180)} rx="7" ry="5" fill="#F48FB1" stroke={INK} strokeWidth="1.4" transform={`rotate(${a} ${110 + 7 * Math.cos((a * Math.PI) / 180)} ${44 + 7 * Math.sin((a * Math.PI) / 180)})`} />
          ))}
          <circle cx="110" cy="44" r="3.6" fill="#F2B33D" stroke={INK} strokeWidth="1.2" />
        </g>
      );
    case "touca_saquinho":
      return (
        <g>
          <path d="M40 62 C36 34 56 22 80 22 C104 22 124 34 120 62 Q110 54 100 58 Q90 50 80 56 Q70 50 60 58 Q50 54 40 62 Z" fill="#F4A6C4" fillOpacity="0.92" {...stroke} />
          <path d="M54 34 L60 46 M96 30 L92 44 M74 26 L78 36 M108 44 L100 50" stroke="#fff" strokeOpacity="0.6" strokeWidth="1.6" />
          <path d="M46 32 C40 22 36 16 44 12 C48 18 50 22 50 30 Z M114 32 C120 22 124 16 116 12 C112 18 110 22 110 30 Z" fill="#F4A6C4" {...stroke} strokeWidth="1.8" />
          <path d="M45 29 L51 27 M115 29 L109 27" stroke="#B77AC7" strokeWidth="3" />
        </g>
      );
    case "antenas_alien":
      return (
        <g>
          <path d="M68 36 C66 24 64 16 60 8 M92 36 C94 24 96 16 100 8" fill="none" stroke={INK} strokeWidth="5.4" strokeLinecap="round" />
          <path d="M68 36 C66 24 64 16 60 8 M92 36 C94 24 96 16 100 8" fill="none" stroke="#9BC26B" strokeWidth="3" strokeLinecap="round" />
          <circle cx="60" cy="7" r="6" fill="#9BC26B" {...stroke} />
          <circle cx="100" cy="7" r="6" fill="#9BC26B" {...stroke} />
          <circle cx="58" cy="5" r="1.8" fill="#fff" opacity="0.7" />
          <circle cx="98" cy="5" r="1.8" fill="#fff" opacity="0.7" />
        </g>
      );
    case "chapeu_palhaco":
      return (
        <g transform="rotate(12 80 40)">
          <path d="M60 44 L80 2 L100 44 Z" fill="#2B2A5E" {...stroke} />
          <path d="M70 23 L75 23 L72 32 L67 32 Z M85 23 L90 23 L93 32 L88 32 Z M76 13 L84 13 L82 18 L78 18 Z M63 37 L70 37 L68 43 L61 43 Z M80 37 L88 37 L90 43 L82 43 Z" fill="#F4C7DA" />
          <ellipse cx="80" cy="44" rx="22" ry="4" fill="#F4C7DA" {...stroke} strokeWidth="1.6" />
          <path d={starPath(80, 1, 6)} fill="#F2B33D" {...stroke} strokeWidth="1.4" />
        </g>
      );
    case "capuz_gato":
      return (
        <g>
          <path d="M40 40 L42 14 L62 26 Z M120 40 L118 14 L98 26 Z" fill="#1E1E24" {...stroke} />
          <path d="M45 30 L46 20 L55 26 M115 30 L114 20 L105 26" fill="none" stroke="#3E8EDB" strokeWidth="2" />
          <path fillRule="evenodd" d="M30 66 a50 48 0 1 0 100 0 a50 48 0 1 0 -100 0 Z M45 75 a35 31 0 1 0 70 0 a35 31 0 1 0 -70 0 Z" fill="#1E1E24" {...stroke} />
          <path fill="none" d="M45 75 a35 31 0 1 0 70 0 a35 31 0 1 0 -70 0 Z" stroke="#3E8EDB" strokeWidth="3" />
        </g>
      );
    case "capuz_heroina":
      return (
        <g>
          <path fillRule="evenodd" d="M30 66 a50 48 0 1 0 100 0 a50 48 0 1 0 -100 0 Z M45 75 a35 31 0 1 0 70 0 a35 31 0 1 0 -70 0 Z" fill="#22202B" {...stroke} />
          <path fill="none" d="M45 75 a35 31 0 1 0 70 0 a35 31 0 1 0 -70 0 Z" stroke="#E0307E" strokeWidth="3" />
          <path d="M44 50 C52 34 64 28 80 27" fill="none" stroke="#7B4FA3" strokeWidth="2" />
        </g>
      );
    case "gorro_natal":
    case "gorro_barba_noel":
      return (
        <g>
          {id === "gorro_barba_noel" ? (
            <g>
              <path d="M44 82 C44 112 66 124 80 124 C94 124 116 112 116 82 C108 96 94 99 80 99 C66 99 52 96 44 82 Z" fill="#FBF7F0" {...stroke} />
              <path d="M80 92 C74 86 64 88 62 95 C68 96 76 96 80 92 C84 96 92 96 98 95 C96 88 86 86 80 92 Z" fill="#FBF7F0" {...stroke} strokeWidth="1.8" />
              <circle cx="80" cy="88" r="3.4" fill="#E9806B" stroke={INK} strokeWidth="1.4" />
            </g>
          ) : null}
          <path d="M44 56 C44 30 62 18 82 20 C104 22 122 36 128 64 C120 50 112 44 106 44 L116 56 Z" fill="#C8323C" {...stroke} />
          <rect x="38" y="50" width="84" height="13" rx="6.5" fill="#FBF7F0" {...stroke} />
          <circle cx="128" cy="66" r="7" fill="#FBF7F0" {...stroke} />
        </g>
      );
    case "chifres_rena":
      return (
        <g>
          <path d="M40 60 Q42 26 80 24 Q118 26 120 60" fill="none" stroke={INK} strokeWidth="7" strokeLinecap="round" />
          <path d="M40 60 Q42 26 80 24 Q118 26 120 60" fill="none" stroke="#8B5A3C" strokeWidth="4" strokeLinecap="round" />
          {[1, -1].map((d) => (
            <g key={d} transform={d === -1 ? "translate(160 0) scale(-1 1)" : undefined} fill="none" strokeLinecap="round" strokeLinejoin="round">
              <path d="M58 32 C54 22 50 14 42 8 M53 22 C48 20 44 20 40 22 M50 15 C52 10 52 6 50 2" stroke={INK} strokeWidth="6" />
              <path d="M58 32 C54 22 50 14 42 8 M53 22 C48 20 44 20 40 22 M50 15 C52 10 52 6 50 2" stroke="#B98B5E" strokeWidth="3" />
            </g>
          ))}
          <circle cx="80" cy="87" r="5.4" fill="#D93636" stroke={INK} strokeWidth="1.8" />
          <circle cx="78.4" cy="85.4" r="1.6" fill="#fff" opacity="0.7" />
        </g>
      );
    case "chapeu_duende":
      return (
        <g>
          <path d="M42 56 C44 34 60 22 80 22 C96 22 108 30 116 42 C126 40 134 34 138 24 C136 40 128 50 116 54 L118 56 Z" fill="#2F8A4E" {...stroke} />
          <path d="M38 52 L122 52 L120 62 L40 62 Z" fill="#C8323C" {...stroke} />
          <path d="M44 62 L50 70 L56 62 L62 70 L68 62 L74 70 L80 62 L86 70 L92 62 L98 70 L104 62 L110 70 L116 62" fill="#C8323C" stroke={INK} strokeWidth="1.6" strokeLinejoin="round" />
          <circle cx="139" cy="22" r="4.4" fill="#E2B94C" {...stroke} strokeWidth="1.6" />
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
    case "oculos_coracao": {
      const heart = (x: number) => `M${x} 89 C${x - 14} 80 ${x - 13} 69 ${x - 6} 69 C${x - 2} 69 ${x} 72 ${x} 74 C${x} 72 ${x + 2} 69 ${x + 6} 69 C${x + 13} 69 ${x + 14} 80 ${x} 89 Z`;
      return (
        <g {...stroke}>
          <path d={heart(65)} fill="#E0607E" />
          <path d={heart(95)} fill="#E0607E" />
          <path d="M71 75 Q80 71 89 75" fill="none" />
          <path d="M53 75 L43 72 M107 75 L117 72" fill="none" />
          <path d="M58 74 L61 72 M88 74 L91 72" stroke="#fff" strokeOpacity="0.7" strokeWidth="2" />
        </g>
      );
    }
    case "oculos_gatinho":
      return (
        <g {...stroke}>
          <path d="M46 70 C56 72 68 73 77 74 L76 82 C73 89 60 89 56 84 C53 80 50 75 46 70 Z" fill="#5A3825" />
          <path d="M114 70 C104 72 92 73 83 74 L84 82 C87 89 100 89 104 84 C107 80 110 75 114 70 Z" fill="#5A3825" />
          <path d="M57 77 C61 76 68 77 73 78 L72 83 C69 86 62 86 59 83 Z M103 77 C99 76 92 77 87 78 L88 83 C91 86 98 86 101 83 Z" fill="#7A5238" stroke="none" />
          <path d="M77 75 Q80 73 83 75" fill="none" />
          <circle cx="50" cy="72" r="1.2" fill="#D9A441" stroke="none" />
          <circle cx="110" cy="72" r="1.2" fill="#D9A441" stroke="none" />
        </g>
      );
    case "oculos_futurista":
      return (
        <g {...stroke}>
          <path d="M44 72 Q80 66 116 72 L113 82 Q100 90 86 84 L80 80 L74 84 Q60 90 47 82 Z" fill="#1E1E24" />
          <path d="M50 71 L62 64 L60 70 M110 71 L98 64 L100 70" fill="#C9C2BA" strokeWidth="1.4" />
          <path d="M54 76 L66 76 M94 76 L106 76" stroke="#fff" strokeOpacity="0.45" strokeWidth="2" />
        </g>
      );
    case "mascara_heroi":
      return (
        <path
          fillRule="evenodd"
          d="M44 72 C54 64 70 68 80 74 C90 68 106 64 116 72 C118 84 108 92 96 90 C88 89 84 84 80 84 C76 84 72 89 64 90 C52 92 42 84 44 72 Z M57 79 a8 7 0 1 0 16 0 a8 7 0 1 0 -16 0 Z M87 79 a8 7 0 1 0 16 0 a8 7 0 1 0 -16 0 Z"
          fill="#1E1E24"
          {...stroke}
        />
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
  if (id === "prancha") {
    if (layer === "behind") {
      return (
        <g transform="translate(36 0) rotate(24 80 140)">
          <path d="M80 62 C100 90 102 170 80 206 C58 170 60 90 80 62 Z" fill="#F2B33D" {...stroke} />
          <path d="M80 66 L80 202" stroke="#C8553D" strokeWidth="3" />
        </g>
      );
    }
    return null;
  }
  if (id === "capa_estrelada") {
    if (layer === "behind") {
      return (
        <g>
          <path d="M50 104 C34 134 26 168 20 196 Q80 208 140 196 C134 168 126 134 110 104 Z" fill="#1F2A55" {...stroke} />
          <path d="M22 192 Q80 204 138 192" fill="none" stroke="#D9A441" strokeWidth="2" />
          {([[34, 170, 4], [126, 160, 4], [30, 140, 2.6], [130, 130, 2.6], [40, 186, 2.4], [120, 186, 3]] as const).map(([x, y, r]) => (
            <path key={`${x}-${y}`} d={starPath(x, y, r)} fill="#E2B94C" />
          ))}
          <path d="M131 178 A5 5 0 1 1 125 172 A4 4 0 1 0 131 178 Z" fill="#E2B94C" />
        </g>
      );
    }
    return (
      <g>
        <path d="M58 106 C56 116 54 128 52 140 M102 106 C104 116 106 128 108 140" fill="none" stroke="#D9A441" strokeWidth="2" />
        <path d={starPath(80, 110, 4)} fill="#E2B94C" stroke={INK} strokeWidth="1.2" />
      </g>
    );
  }
  if (id === "saco_presentes") {
    if (layer === "behind") {
      return (
        <g>
          <path d="M104 104 C134 96 148 120 146 150 C144 170 122 176 108 168 C98 150 96 122 104 104 Z" fill="#B98B5E" {...stroke} />
          <rect x="108" y="88" width="16" height="16" rx="2" fill="#2F8A4E" {...stroke} strokeWidth="1.8" />
          <rect x="122" y="92" width="14" height="14" rx="2" fill="#C8323C" {...stroke} strokeWidth="1.8" transform="rotate(14 129 99)" />
          <path d="M116 88 L116 104 M108 96 L124 96" stroke="#E2B94C" strokeWidth="2" />
          <path d="M108 104 Q124 112 138 104" fill="none" stroke="#C8323C" strokeWidth="3" />
        </g>
      );
    }
    return <path d="M100 108 C86 122 66 136 54 146" fill="none" stroke="#C8323C" strokeWidth="3" strokeLinecap="round" />;
  }
  if (id === "asas") {
    if (layer === "behind") {
      return (
        <g {...stroke} fill="#9FD3E0">
          <path d="M72 116 C52 74 6 66 4 96 C2 120 38 130 72 126 Z" />
          <path d="M72 128 C44 130 18 152 30 168 C42 182 66 158 74 136 Z" fill="#F4A6B8" />
          <path d="M88 116 C108 74 154 66 156 96 C158 120 122 130 88 126 Z" />
          <path d="M88 128 C116 130 142 152 130 168 C118 182 94 158 86 136 Z" fill="#F4A6B8" />
          <circle cx="24" cy="94" r="5" fill="#fff" strokeWidth="1.4" />
          <circle cx="136" cy="94" r="5" fill="#fff" strokeWidth="1.4" />
        </g>
      );
    }
    return null;
  }
  return null;
}
