import type { AvatarAppearance } from "@/components/avatar/appearance";

export type Profile = {
  id: string;
  nickname: string;
  full_name: string;
  email: string;
  can_manage_accounts: boolean;
  is_active: boolean;
  must_change_password: boolean;
  weekly_capacity: number;
  avatar: AvatarAppearance;
  created_at: string;
};

/** Retorno padrão das Server Actions usadas com useActionState. */
export type ActionState<T = undefined> = {
  ok: boolean;
  message?: string;
  fieldErrors?: Record<string, string>;
  data?: T;
};

export const PROFILE_COLUMNS =
  "id, nickname, full_name, email, can_manage_accounts, is_active, must_change_password, weekly_capacity, avatar, created_at";
