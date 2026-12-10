// Peças de cenário reutilizáveis: ilhas em 2,5D, árvores, pedras, nuvens.
import { blobPath } from "./shapes";

export const ART = {
  sea: "#3E9CB2",
  seaDeep: "#2A7E97",
  seaLine: "#5BB2C5",
  foam: "#EAF7F8",
  sand: "#F2DCA4",
  sandDark: "#DDBB7A",
  grass: "#8CC66C",
  grassLight: "#A8D886",
  grassDark: "#5F9E4E",
  forest: "#3F7F48",
  cliff: "#BF8E5E",
  cliffDark: "#8E6443",
  rock: "#A2ABAE",
  rockDark: "#7C878B",
  gold: "#F2B33D",
  goldLight: "#F8D27A",
  ink: "#24384A",
  coral: "#E0674C",
  white: "#FFFFFF",
} as const;

type IslandPalette = { top: string; light: string; cliff: string; cliffDark: string; shore: string };

export const GRASSY: IslandPalette = { top: ART.grass, light: ART.grassLight, cliff: ART.cliff, cliffDark: ART.cliffDark, shore: ART.sand };

/** Ilha vista de cima com a borda do penhasco aparecendo (efeito 2,5D). */
export function Island({
  cx, cy, rx, ry, seed, depth = 16, palette = GRASSY, children,
}: {
  cx: number; cy: number; rx: number; ry: number; seed: number; depth?: number;
  palette?: IslandPalette; children?: React.ReactNode;
}) {
  return (
    <g>
      <path d={blobPath(cx, cy + depth + 8, rx * 1.12, ry * 1.1, seed)} fill={ART.foam} opacity="0.55" />
      <path d={blobPath(cx, cy + depth + 4, rx * 1.05, ry * 1.04, seed)} fill={palette.shore} />
      <path d={blobPath(cx, cy + depth, rx, ry, seed)} fill={palette.cliffDark} />
      <path d={blobPath(cx, cy + depth * 0.5, rx, ry, seed)} fill={palette.cliff} />
      <path d={blobPath(cx, cy, rx, ry, seed)} fill={palette.top} />
      <path d={blobPath(cx - rx * 0.12, cy - ry * 0.18, rx * 0.68, ry * 0.55, seed + 7)} fill={palette.light} opacity="0.7" />
      {children}
    </g>
  );
}

export function Pine({ x, y, s = 1, color = ART.forest }: { x: number; y: number; s?: number; color?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx="0" cy="2" rx="9" ry="3" fill="#000" opacity="0.15" />
      <rect x="-2" y="-6" width="4" height="8" fill={ART.cliffDark} />
      <path d="M0 -34 L11 -14 L-11 -14 Z" fill={color} />
      <path d="M0 -26 L13 -4 L-13 -4 Z" fill={color} />
      <path d="M0 -34 L11 -14 L0 -14 Z M0 -26 L13 -4 L0 -4 Z" fill="#000" opacity="0.12" />
    </g>
  );
}

export function RoundTree({ x, y, s = 1, color = ART.grassDark }: { x: number; y: number; s?: number; color?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx="0" cy="2" rx="10" ry="3.5" fill="#000" opacity="0.15" />
      <rect x="-2" y="-8" width="4" height="10" fill={ART.cliffDark} />
      <circle cx="0" cy="-16" r="11" fill={color} />
      <circle cx="3.5" cy="-13" r="7" fill="#000" opacity="0.1" />
      <circle cx="-4" cy="-20" r="4" fill="#fff" opacity="0.18" />
    </g>
  );
}

export function Rock({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-9 2 L-6 -6 L2 -9 L9 -3 L8 2 Z" fill={ART.rock} />
      <path d="M2 -9 L9 -3 L8 2 L1 2 Z" fill={ART.rockDark} />
    </g>
  );
}

export function Cloud({ x, y, s = 1, opacity = 0.9 }: { x: number; y: number; s?: number; opacity?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={opacity}>
      <ellipse cx="0" cy="0" rx="22" ry="8" fill="#fff" />
      <circle cx="-8" cy="-5" r="8" fill="#fff" />
      <circle cx="6" cy="-7" r="10" fill="#fff" />
    </g>
  );
}

export function Flag({ x, y, color = ART.coral, s = 1 }: { x: number; y: number; color?: string; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x="-1.2" y="-26" width="2.4" height="26" fill={ART.ink} />
      <path d="M1 -26 L17 -21 L1 -15 Z" fill={color} />
    </g>
  );
}
