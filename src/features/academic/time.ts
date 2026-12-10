/** Separa orientações futuras (mais próxima primeiro) e passadas (mais recente primeiro). */
export function splitByNow<T extends { meeting_at: string }>(items: T[], now = new Date()) {
  const t = now.getTime();
  const upcoming = items.filter((s) => Date.parse(s.meeting_at) >= t).sort((a, b) => a.meeting_at.localeCompare(b.meeting_at));
  const past = items.filter((s) => Date.parse(s.meeting_at) < t).sort((a, b) => b.meeting_at.localeCompare(a.meeting_at));
  return { upcoming, past };
}
