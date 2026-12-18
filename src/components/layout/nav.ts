import { Bell, Lightbulb, Wallet, Map as MapIcon, Store, BookOpen, ChartColumn, CalendarDays, Compass, GraduationCap, KanbanSquare, Library, Settings, Users, type LucideIcon } from "lucide-react";

export type NavItem = { href: string; label: string; icon: LucideIcon };

export const NAV_ITEMS: NavItem[] = [
  { href: "/inicio", label: "Início", icon: Compass },
  { href: "/missoes", label: "Missões", icon: KanbanSquare },
  { href: "/brainstorm", label: "Brainstorm", icon: Lightbulb },
  { href: "/jornada", label: "Jornada", icon: MapIcon },
  { href: "/loja", label: "Loja", icon: Store },
  { href: "/notificacoes", label: "Avisos", icon: Bell },
  { href: "/calendario", label: "Calendário", icon: CalendarDays },
  { href: "/indicadores", label: "Indicadores", icon: ChartColumn },
  { href: "/disciplinas", label: "Disciplinas", icon: GraduationCap },
  { href: "/orientacoes", label: "Orientações", icon: BookOpen },
  { href: "/biblioteca", label: "Biblioteca", icon: Library },
  { href: "/financeiro", label: "Financeiro", icon: Wallet },
  { href: "/equipe", label: "Equipe", icon: Users },
  { href: "/configuracoes", label: "Configurações", icon: Settings },
];
