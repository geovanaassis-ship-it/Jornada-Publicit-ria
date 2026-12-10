/** Marca da plataforma: uma bússola simples. */
export function CompassMark({ size = 32 }: { size?: number }) {
  return (
    <svg viewBox="0 0 40 40" width={size} height={size} aria-hidden="true">
      <circle cx="20" cy="20" r="18" fill="#2E6F8E" stroke="#17324D" strokeWidth="2.5" />
      <path d="M20 6 L25 20 L20 34 L15 20 Z" fill="#EAF2F0" stroke="#17324D" strokeWidth="2" strokeLinejoin="round" />
      <path d="M20 6 L25 20 L15 20 Z" fill="#F2B33D" stroke="#17324D" strokeWidth="2" strokeLinejoin="round" />
      <circle cx="20" cy="20" r="2.5" fill="#17324D" />
    </svg>
  );
}
