import { useId } from "react";
import { cn } from "@/lib/utils";
import { REGIONS } from "@/features/journey/regions";
import { rng, smoothPath } from "./shapes";
import { ART, Cloud, Flag, Island, Pine, Rock, RoundTree } from "./scenery";

// Posição do marcador de cada região (de baixo para cima).
const NODES: [number, number][] = [
  [178, 1004], [262, 866], [150, 724], [262, 586], [150, 446], [270, 306], [196, 204],
];

// Lado em que fica a placa com o nome (para não cobrir o cenário).
const LABEL_SIDE: ("left" | "right")[] = ["right", "left", "right", "left", "right", "left", "right"];

function Waves() {
  const rand = rng(42);
  return (
    <g stroke={ART.seaLine} strokeWidth="2.2" strokeLinecap="round" fill="none" opacity="0.7">
      {Array.from({ length: 46 }, (_, i) => {
        const x = Math.round(rand() * 400);
        const y = Math.round(rand() * 1120);
        return <path key={i} d={`M${x} ${y} q6 -5 12 0 q6 5 12 0`} />;
      })}
    </g>
  );
}

function Ship({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx="0" cy="10" rx="30" ry="6" fill={ART.foam} opacity="0.6" />
      <path d="M-26 0 L26 0 L18 12 L-18 12 Z" fill={ART.cliffDark} />
      <path d="M-26 0 L26 0 L24 4 L-24 4 Z" fill={ART.cliff} />
      <rect x="-1.5" y="-38" width="3" height="38" fill={ART.ink} />
      <path d="M2 -36 C18 -28 18 -10 2 -4 Z" fill="#FFF8EC" />
      <path d="M-2 -32 C-16 -24 -16 -10 -2 -6 Z" fill="#F6EBD8" />
      <path d="M-1.5 -38 L-1.5 -46 L10 -42 Z" fill={ART.coral} />
    </g>
  );
}

function Lighthouse({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx="0" cy="2" rx="14" ry="4" fill="#000" opacity="0.15" />
      <circle cx="0" cy="-46" r="22" fill={ART.goldLight} opacity="0.35" />
      <path d="M-9 0 L-6 -36 L6 -36 L9 0 Z" fill="#FFFFFF" />
      <path d="M-8.2 -10 L8.2 -10 L7.6 -18 L-7.6 -18 Z M-6.9 -26 L6.9 -26 L6.5 -32 L-6.5 -32 Z" fill={ART.coral} />
      <rect x="-8" y="-44" width="16" height="9" rx="2" fill={ART.gold} />
      <path d="M-9 -44 L0 -52 L9 -44 Z" fill={ART.ink} />
      <rect x="-10" y="-36" width="20" height="3" fill={ART.ink} />
    </g>
  );
}

function Telescope({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M0 -14 L-7 0 M0 -14 L7 0 M0 -14 L0 0" stroke={ART.cliffDark} strokeWidth="2" />
      <g transform="rotate(-28 0 -16)">
        <rect x="-10" y="-20" width="22" height="7" rx="2" fill={ART.ink} />
        <rect x="12" y="-21" width="5" height="9" rx="1.5" fill={ART.gold} />
      </g>
    </g>
  );
}

function Studio({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx="0" cy="2" rx="20" ry="5" fill="#000" opacity="0.15" />
      <rect x="-16" y="-20" width="32" height="22" fill="#F6EBD8" />
      <path d="M-20 -18 L0 -34 L20 -18 Z" fill={ART.coral} />
      <rect x="-5" y="-11" width="10" height="13" fill={ART.cliffDark} />
      <rect x="7" y="-15" width="6" height="6" fill="#9FD3E0" />
      {/* cavalete com tela */}
      <g transform="translate(30 0)">
        <path d="M-8 0 L0 -26 L8 0 M0 -26 L0 0" stroke={ART.cliffDark} strokeWidth="2" />
        <rect x="-10" y="-26" width="20" height="15" fill="#fff" stroke={ART.cliffDark} strokeWidth="1.5" />
        <circle cx="-4" cy="-20" r="3.2" fill={ART.coral} />
        <circle cx="3" cy="-17" r="3.2" fill={ART.gold} />
        <circle cx="4" cy="-22" r="2.4" fill={ART.sea} />
      </g>
    </g>
  );
}

function Flowers({ x, y, seed }: { x: number; y: number; seed: number }) {
  const rand = rng(seed);
  const colors = [ART.coral, ART.gold, "#F7F1E3", "#C97BD0"];
  return (
    <g>
      {Array.from({ length: 9 }, (_, i) => (
        <circle key={i} cx={x + rand() * 40 - 20} cy={y + rand() * 14 - 7} r="2.6" fill={colors[i % colors.length]} />
      ))}
    </g>
  );
}

function Mountain({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-26 0 L0 -40 L26 0 Z" fill={ART.rock} />
      <path d="M0 -40 L26 0 L4 0 Z" fill={ART.rockDark} />
      <path d="M-8 -28 L0 -40 L8 -28 L4 -25 L0 -29 L-4 -25 Z" fill="#fff" />
    </g>
  );
}

function Bunting({ x1, y1, x2, y2 }: { x1: number; y1: number; x2: number; y2: number }) {
  const colors = [ART.coral, ART.gold, ART.sea, "#fff"];
  const n = 7;
  return (
    <g>
      <path d={`M${x1} ${y1} Q${(x1 + x2) / 2} ${(y1 + y2) / 2 + 10} ${x2} ${y2}`} stroke={ART.ink} strokeWidth="1.2" fill="none" />
      {Array.from({ length: n }, (_, i) => {
        const t = (i + 0.5) / n;
        const x = x1 + (x2 - x1) * t;
        const y = y1 + (y2 - y1) * t + 10 * 4 * t * (1 - t) * 0.5 + 1;
        return <path key={i} d={`M${x - 4} ${y} L${x + 4} ${y} L${x} ${y + 8} Z`} fill={colors[i % colors.length]} />;
      })}
    </g>
  );
}

/** Brilho atrás da ilha da Formatura. */
function Glow({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`} opacity="0.3">
      <circle r="150" fill="#FFF3C4" opacity="0.35" />
      <circle r="110" fill="#FFF3C4" opacity="0.45" />
      {Array.from({ length: 16 }, (_, i) => (
        <path key={i} d="M0 0 L-8 -150 L8 -150 Z" fill="#FFF6D8" transform={`rotate(${i * 22.5})`} />
      ))}
    </g>
  );
}

function GraduationStage({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(1.3)`}>
      {/* pódio */}
      <path d="M-36 0 L36 0 L32 -12 L-32 -12 Z" fill="#C99A55" />
      <path d="M-32 -12 L32 -12 L30 -17 L-30 -17 Z" fill="#FFF3D1" />
      {/* capelo */}
      <path d="M-28 -46 L0 -60 L28 -46 L0 -32 Z" fill={ART.ink} />
      <path d="M-15 -40 L-15 -26 C-8 -20 8 -20 15 -26 L15 -40 L0 -32 Z" fill="#2F4A61" />
      <path d="M24 -45 L24 -26" stroke={ART.gold} strokeWidth="2.5" />
      <circle cx="24" cy="-24" r="3.5" fill={ART.gold} />
      {/* diploma */}
      <g transform="translate(-30 -22) rotate(-14)">
        <rect x="-12" y="-4" width="24" height="8" rx="4" fill="#FFF8EC" />
        <rect x="-2" y="-4.5" width="4" height="9" fill={ART.coral} />
      </g>
      {/* confete */}
      {[[-44, -70, ART.coral], [40, -78, ART.sea], [-20, -92, ART.gold], [52, -50, ART.coral], [-56, -40, ART.gold], [14, -96, "#C97BD0"]].map(([cx, cy, c], i) => (
        <rect key={i} x={cx as number} y={cy as number} width="5" height="3" rx="1" fill={c as string} transform={`rotate(${i * 37} ${cx} ${cy})`} />
      ))}
    </g>
  );
}

type NodeState = "conquistada" | "atual" | "a-caminho";

function Sign({ x, y, side, number, name, highlight, state }: { x: number; y: number; side: "left" | "right"; number: number; name: string; highlight?: boolean; state?: NodeState }) {
  const width = name.length * 6.1 + 22;
  const done = state === "conquistada";
  const ahead = state === "a-caminho";
  const sx = side === "right" ? x + 20 : x - 20 - width;
  return (
    <g>
      <rect x={sx} y={y - 11} width={width} height="22" rx="7" fill={highlight ? ART.gold : "#FFFDF7"} opacity={ahead ? 0.78 : 0.96} />
      <text x={sx + 11} y={y + 4} fontSize="11.5" fontWeight="700" fill={ART.ink} fontFamily="var(--font-bricolage), sans-serif">
        {name}
      </text>
      <circle cx={x} cy={y} r="14" fill={done ? ART.forest : "#fff"} stroke={done ? "#fff" : highlight ? ART.gold : ART.ink} strokeWidth="3" />
      {done ? (
        <path d={`M${x - 6} ${y} l4 4.5 l8 -9`} fill="none" stroke="#fff" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
      ) : (
        <text x={x} y={y + 4.5} textAnchor="middle" fontSize="13" fontWeight="800" fill={ART.ink} fontFamily="var(--font-bricolage), sans-serif">
          {number}
        </text>
      )}
    </g>
  );
}

/** Bandeira da equipe fincada na região atual. */
function TeamMarker({ x, y }: { x: number; y: number }) {
  return (
    <g aria-hidden>
      <circle cx={x} cy={y} r="22" fill="none" stroke={ART.gold} strokeWidth="3" className="team-pulse" />
      <path d={`M${x} ${y - 14} L${x} ${y - 52}`} stroke={ART.ink} strokeWidth="3" strokeLinecap="round" />
      <path d={`M${x} ${y - 52} L${x + 26} ${y - 44} L${x} ${y - 35} Z`} fill={ART.coral} stroke={ART.ink} strokeWidth="2" strokeLinejoin="round" />
      <style>{`
        .team-pulse { transform-origin: ${x}px ${y}px; animation: team-pulse 2.4s ease-out infinite; }
        @keyframes team-pulse { 0% { opacity: .9; transform: scale(.7); } 100% { opacity: 0; transform: scale(1.5); } }
        @media (prefers-reduced-motion: reduce) { .team-pulse { animation: none; opacity: .8; } }
      `}</style>
    </g>
  );
}

/**
 * Mapa vertical da jornada: sete ilhas ligadas por uma trilha, do Ponto de
 * Partida (embaixo) até a Formatura (no alto). Na Fase 6 ganha o estado de
 * cada região (concluída, em andamento, bloqueada) e o marcador da equipe.
 */
export function JourneyMap({
  className,
  fit = "meet",
  align = "xMidYMid",
  labels = true,
  animateRoute = true,
  progress,
}: {
  className?: string;
  fit?: "meet" | "slice";
  align?: "xMidYMid" | "xMidYMin" | "xMidYMax";
  labels?: boolean;
  animateRoute?: boolean;
  /** Estado de cada região (1 a 7) e onde a equipe está: liga o modo de progresso. */
  progress?: { states: NodeState[]; current: number };
}) {
  const id = useId().replace(/:/g, "");
  const route = smoothPath(NODES);
  // Trecho já percorrido: os primeiros segmentos da mesma curva.
  const walked = progress && progress.current > 1 ? route.split(" C").slice(0, progress.current).join(" C") : null;
  const marker = progress ? NODES[progress.current - 1] : null;

  return (
    <svg
      viewBox="0 0 420 1120"
      preserveAspectRatio={`${align} ${fit}`}
      className={cn("block h-full w-full", className)}
      role="img"
      aria-label={
        progress
          ? `Mapa da jornada: a equipe está em ${REGIONS[progress.current - 1].name}, região ${progress.current} de 7`
          : "Mapa da jornada: sete ilhas ligadas por uma trilha, do Ponto de Partida até a Formatura"
      }
    >
      <defs>
        <linearGradient id={`sea-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={ART.seaDeep} />
          <stop offset="1" stopColor={ART.sea} />
        </linearGradient>
        <mask id={`reveal-${id}`}>
          <path d={route} fill="none" stroke="#fff" strokeWidth="24" strokeLinecap="round" pathLength={1} className={animateRoute ? "journey-route" : undefined} />
        </mask>
        <style>{`
          .journey-route { stroke-dasharray: 1; stroke-dashoffset: 1; animation: journey-route 2.6s .3s cubic-bezier(.45,.05,.3,1) forwards; }
          @keyframes journey-route { to { stroke-dashoffset: 0; } }
          @media (prefers-reduced-motion: reduce) { .journey-route { animation: none; stroke-dashoffset: 0; } }
        `}</style>
      </defs>

      <rect x="-400" y="-200" width="1220" height="1520" fill={`url(#sea-${id})`} />
      <Waves />

      {/* 1. Ponto de Partida: praia, píer, acampamento */}
      <Island cx={150} cy={1010} rx={98} ry={46} seed={11}>
        <path d="M228 1018 L300 1030 L300 1038 L226 1028 Z" fill={ART.cliff} />
        <path d="M228 1018 L300 1030" stroke={ART.cliffDark} strokeWidth="1.5" />
        <path d="M100 1006 L114 984 L128 1006 Z" fill={ART.coral} />
        <path d="M114 984 L128 1006 L118 1006 Z" fill="#000" opacity="0.15" />
        <RoundTree x={84} y={1024} s={0.9} />
        <RoundTree x={70} y={996} s={0.75} />
        <Flag x={196} y={990} />
      </Island>
      <Ship x={318} y={1048} />

      {/* 2. Ilha da Descoberta: floresta e luneta */}
      <Island cx={290} cy={872} rx={92} ry={46} seed={23}>
        <Pine x={318} y={866} />
        <Pine x={336} y={880} s={0.85} />
        <Pine x={346} y={858} s={0.75} />
        <Pine x={226} y={884} s={0.8} />
        <ellipse cx="300" cy="894" rx="16" ry="5" fill={ART.sea} opacity="0.85" />
        <Telescope x={240} y={858} />
      </Island>

      {/* 3. Ilha das Ideias: o farol */}
      <Island cx={128} cy={732} rx={88} ry={45} seed={37}>
        <Lighthouse x={92} y={736} />
        <RoundTree x={190} y={742} s={0.8} />
        <Rock x={176} y={720} />
      </Island>

      {/* 4. Ilha da Criação: ateliê, cavalete e flores */}
      <Island cx={292} cy={592} rx={94} ry={47} seed={41}>
        <Studio x={322} y={596} />
        <Flowers x={234} y={604} seed={5} />
        <RoundTree x={214} y={584} s={0.75} color={ART.forest} />
      </Island>

      {/* 5. Ilha da Revisão: montanhas e mirante */}
      <Island cx={128} cy={452} rx={90} ry={46} seed={53}>
        <Mountain x={88} y={452} />
        <Mountain x={116} y={460} s={0.7} />
        <Flag x={188} y={444} color={ART.sea} s={0.9} />
        <Pine x={200} y={468} s={0.7} />
      </Island>

      {/* 6. A Reta Final: escada e bandeirinhas */}
      <Island cx={290} cy={312} rx={92} ry={46} seed={67}>
        <Bunting x1={222} y1={292} x2={340} y2={300} />
        <Flag x={222} y={300} color={ART.gold} />
        <Flag x={340} y={308} color={ART.gold} />
        <RoundTree x={350} y={332} s={0.7} />
      </Island>

      {/* 7. Formatura: ilha dourada */}
      <Glow x={210} y={150} />
      <Island
        cx={210} cy={150} rx={128} ry={58} seed={79} depth={22}
        palette={{ top: "#F4DE9C", light: "#FBEDC3", cliff: "#D9A85F", cliffDark: "#B07E3E", shore: "#FFF3D1" }}
      >
        <GraduationStage x={206} y={146} />
        <RoundTree x={112} y={164} s={0.8} />
        <RoundTree x={300} y={170} s={0.85} />
      </Island>

      <Cloud x={70} y={70} s={1.2} />
      <Cloud x={350} y={40} />
      <Cloud x={360} y={210} s={0.8} opacity={0.75} />
      <Cloud x={46} y={300} s={0.7} opacity={0.6} />

      {/* trilha */}
      <g mask={`url(#reveal-${id})`}>
        <path d={route} fill="none" stroke={ART.sand} strokeWidth="9" strokeLinecap="round" opacity="0.8" />
        <path d={route} fill="none" stroke="#fff" strokeWidth="3.5" strokeDasharray="7 9" strokeLinecap="round" opacity={progress ? 0.55 : 1} />
        {walked ? <path d={walked} fill="none" stroke={ART.gold} strokeWidth="5" strokeLinecap="round" /> : null}
      </g>

      {NODES.map(([x, y], i) =>
        labels ? (
          <Sign key={i} x={x} y={y} side={LABEL_SIDE[i]} number={i + 1} name={REGIONS[i].name} highlight={i === 6} state={progress?.states[i]} />
        ) : null,
      )}

      {marker ? <TeamMarker x={marker[0]} y={marker[1]} /> : null}
    </svg>
  );
}
