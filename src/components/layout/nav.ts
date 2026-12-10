import { Compass, KanbanSquare, Settings, Users, type LucideIcon } from "lucide-react";

export type NavItem = { href: string; label: string; icon: LucideIcon };

// As outras áreas (Jornada, Calendário...) entram aqui conforme
// cada fase fica pronta. Nenhum link leva a uma página que ainda não existe.
export const NAV_ITEMS: NavItem[] = [
  { href: "/inicio", label: "Início", icon: Compass },
  { href: "/missoes", label: "Missões", icon: KanbanSquare },
  { href: "/equipe", label: "Equipe", icon: Users },
  { href: "/configuracoes", label: "Configurações", icon: Settings },
];
