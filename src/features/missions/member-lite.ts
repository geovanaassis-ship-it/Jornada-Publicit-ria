import type { AvatarAppearance } from "@/components/avatar/appearance";
import type { Profile } from "@/lib/types";

/** Só o que a interface precisa de cada integrante (sem e-mail). */
export type MemberLite = { id: string; nickname: string; full_name: string; avatar: AvatarAppearance };

export function toMemberLite(p: Profile): MemberLite {
  return { id: p.id, nickname: p.nickname, full_name: p.full_name, avatar: p.avatar };
}

export function firstName(fullName: string): string {
  return fullName.trim().split(/\s+/)[0] ?? fullName;
}
