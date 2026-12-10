import { useId } from "react";
import { cn } from "@/lib/utils";

const INK = "#17324D";

/**
 * Carta náutica ilustrada: do Ponto de Partida até a Formatura.
 * Única animação: a rota é traçada uma vez ao carregar (respeita
 * "reduzir movimento").
 */
export function ChartScene({ className, fit = "slice" }: { className?: string; fit?: "slice" | "meet" }) {
  const maskId = `route-${useId().replace(/:/g, "")}`;
  const route =
    "M118 612 C170 560 236 590 268 530 C300 470 214 430 250 368 C286 306 388 352 430 296 C470 242 410 196 470 150";

  return (
    <svg
      viewBox="0 0 640 720"
      preserveAspectRatio={`xMidYMid ${fit}`}
      className={cn("block h-full w-full", className)}
      role="img"
      aria-label="Mapa ilustrado com ilhas ligadas por uma rota pontilhada até a ilha da Formatura"
    >
      <defs>
        <mask id={maskId}>
          <path d={route} fill="none" stroke="white" strokeWidth="14" strokeLinecap="round" className="route-draw" pathLength={1} />
        </mask>
        <style>{`
          .route-draw { stroke-dasharray: 1; stroke-dashoffset: 1; animation: route-draw 2.4s 0.3s cubic-bezier(.45,.05,.3,1) forwards; }
          @keyframes route-draw { to { stroke-dashoffset: 0; } }
          @media (prefers-reduced-motion: reduce) { .route-draw { animation: none; stroke-dashoffset: 0; } }
        `}</style>
      </defs>

      {/* mar */}
      <rect width="640" height="720" fill="#CFE3EA" />
      <g fill="none" stroke="#B5D2DD" strokeWidth="2">
        {[80, 170, 260, 350, 440, 530, 620, 700].map((y, i) => (
          <path key={y} d={`M-20 ${y} C80 ${y - 18 + (i % 2) * 10} 160 ${y + 16} 260 ${y} S460 ${y - 14} 660 ${y + 6}`} />
        ))}
      </g>

      {/* ilha do Ponto de Partida */}
      <g>
        <path d="M60 640 C40 600 80 572 122 578 C168 584 196 608 186 640 C176 676 92 684 60 640 Z" fill="#EAD9B4" stroke={INK} strokeWidth="3" />
        <path d="M78 632 C70 606 100 592 126 596 C154 600 170 616 162 636 C152 660 96 662 78 632 Z" fill="#7FAA74" />
        <path d="M118 600 L118 566" stroke={INK} strokeWidth="3" strokeLinecap="round" />
        <path d="M118 566 L144 574 L118 584 Z" fill="#C8553D" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
      </g>

      {/* ilha da Descoberta */}
      <g>
        <path d="M206 552 C196 516 240 494 282 504 C324 514 340 548 318 572 C294 598 220 590 206 552 Z" fill="#EAD9B4" stroke={INK} strokeWidth="3" />
        <path d="M226 548 C222 524 252 512 280 518 C306 524 316 546 302 562 C286 578 232 572 226 548 Z" fill="#6E9F6B" />
        <path d="M262 536 l10 -22 l10 22 z" fill="#5E8F5B" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
      </g>

      {/* ilha das Ideias */}
      <g>
        <path d="M196 380 C180 340 220 312 262 318 C306 324 322 352 312 384 C300 420 214 424 196 380 Z" fill="#EAD9B4" stroke={INK} strokeWidth="3" />
        <path d="M214 376 C206 350 236 334 262 338 C290 342 300 362 292 382 C282 404 224 404 214 376 Z" fill="#7FAA74" />
        <circle cx="256" cy="360" r="11" fill="#FCEFD2" stroke={INK} strokeWidth="2.5" />
        <path d="M251 372 h10" stroke={INK} strokeWidth="2.5" strokeLinecap="round" />
      </g>

      {/* ilha da Criação */}
      <g>
        <path d="M386 312 C372 276 410 252 448 260 C488 268 500 296 486 324 C470 354 398 348 386 312 Z" fill="#EAD9B4" stroke={INK} strokeWidth="3" />
        <path d="M404 308 C398 286 422 272 446 276 C472 280 480 298 470 316 C458 336 410 332 404 308 Z" fill="#6E9F6B" />
        <path d="M424 316 l14 -34 l14 34 z" fill="#8FB486" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
        <path d="M432 300 l6 -14 l6 14" fill="#fff" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
      </g>

      {/* ilha da Formatura (destino) */}
      <g>
        <path d="M420 168 C400 118 452 84 504 92 C560 100 580 140 562 178 C540 222 440 220 420 168 Z" fill="#F7E3B0" stroke={INK} strokeWidth="3" />
        <path d="M442 164 C432 130 468 108 504 114 C540 120 552 146 540 170 C524 198 452 196 442 164 Z" fill="#7FAA74" />
        {/* capelo */}
        <path d="M470 150 L500 136 L530 150 L500 164 Z" fill={INK} stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
        <path d="M484 157 L484 170 C492 176 508 176 516 170 L516 157" fill={INK} />
        <path d="M528 151 L528 168" stroke="#F2B33D" strokeWidth="3" strokeLinecap="round" />
        <circle cx="528" cy="170" r="3.5" fill="#F2B33D" />
        {/* brilho de chegada */}
        <g stroke="#F2B33D" strokeWidth="3" strokeLinecap="round">
          <path d="M500 110 L500 98" /><path d="M476 116 L468 106" /><path d="M524 116 L532 106" />
        </g>
      </g>

      {/* rota pontilhada, revelada pela máscara */}
      <path d={route} fill="none" stroke={INK} strokeWidth="3.5" strokeDasharray="2 12" strokeLinecap="round" mask={`url(#${maskId})`} />

      {/* rosa dos ventos */}
      <g transform="translate(110 110)">
        <circle r="44" fill="#EAF2F0" stroke={INK} strokeWidth="2.5" />
        <circle r="34" fill="none" stroke={INK} strokeWidth="1.5" strokeDasharray="2 5" />
        <path d="M0 -38 L8 0 L0 38 L-8 0 Z" fill={INK} />
        <path d="M-38 0 L0 -8 L38 0 L0 8 Z" fill="#2E6F8E" />
        <path d="M0 -38 L8 0 L0 0 Z" fill="#C8553D" />
        <circle r="4" fill="#F2B33D" stroke={INK} strokeWidth="2" />
        <text y="-50" textAnchor="middle" fontSize="16" fontWeight="700" fill={INK} fontFamily="var(--font-bricolage)">N</text>
      </g>
    </svg>
  );
}
