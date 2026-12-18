import "server-only";
import { after } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { deliverPendingEmails } from "@/features/notifications/delivery";
import { TEAM_BADGES, TIER_LABELS, type Badge } from "./model";

/**
 * Depois de a página ser enviada, registra as insígnias novas e avisa quem
 * ganhou (e a equipe, nas de ouro e lendárias). O banco decide quem recebe o
 * aviso e nunca repete; o site só informa o que cada pessoa conquistou.
 */
export function scheduleBadgeAwards(members: { id: string; badges: Badge[] }[]) {
  const awards = members.flatMap((m) =>
    m.badges.map((b) => ({
      profile_id: m.id,
      badge_id: b.id,
      name: b.name,
      tier: b.tier,
      tier_label: TIER_LABELS[b.tier],
      description: b.description,
      team: TEAM_BADGES.has(b.id),
    })),
  );
  if (!awards.length) return;
  after(async () => {
    try {
      const { data, error } = await createAdminClient().rpc("award_badges", { p_awards: awards });
      if (error) {
        // SQL 018 ainda não rodado: as insígnias aparecem, só não há aviso.
        if (error.code !== "PGRST202") console.error("[insignias]", error.code, error.message);
        return;
      }
      if (data) await deliverPendingEmails();
    } catch (err) {
      console.error("[insignias]", err instanceof Error ? err.message : err);
    }
  });
}
