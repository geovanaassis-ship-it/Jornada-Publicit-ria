"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogOut } from "lucide-react";
import { cn } from "@/lib/utils";
import { ExplorerAvatar } from "@/components/avatar/explorer-avatar";
import { CompassMark } from "@/components/art/compass-mark";
import type { AvatarAppearance } from "@/components/avatar/appearance";
import { signOut } from "@/features/auth/actions";
import { BadgeStrip } from "@/features/gamification/components/badge-strip";
import type { Badge } from "@/features/gamification/model";
import { NAV_ITEMS } from "./nav";

export type CrewMember = {
  id: string;
  nickname: string;
  full_name: string;
  avatar: AvatarAppearance;
  /** Insígnias conquistadas, das mais raras às mais comuns */
  badges: Badge[];
};

function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function SidebarContent({
  me,
  crew,
  unread = 0,
  onNavigate,
}: {
  me: CrewMember;
  crew: CrewMember[];
  unread?: number;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();

  return (
    <div className="flex h-full flex-col">
      <Link href="/inicio" onClick={onNavigate} className="flex items-center gap-3 px-5 pt-6 pb-5">
        <CompassMark size={36} />
        <span className="font-display text-[1.05rem] leading-tight font-bold">
          Uma Jornada
          <br />
          Publicitária
        </span>
      </Link>

      <nav aria-label="Áreas" className="px-3">
        <ul className="grid gap-0.5">
          {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
            const active = isActive(pathname, href) && !pathname.startsWith("/equipe/");
            return (
              <li key={href}>
                <Link
                  href={href}
                  onClick={onNavigate}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex h-11 items-center gap-3 rounded-chip px-3 font-bold text-ink-soft transition-colors hover:bg-paper-deep hover:text-ink",
                    active && "bg-ink text-white hover:bg-ink hover:text-white",
                  )}
                >
                  <Icon className="size-[1.15rem]" aria-hidden />
                  {label}
                  {href === "/notificacoes" && unread > 0 ? (
                    <span className="ml-auto grid h-5 min-w-5 place-items-center rounded-full bg-signal px-1.5 text-xs font-bold text-white tabular-nums">
                      {unread > 99 ? "99+" : unread}
                      <span className="sr-only"> não lidos</span>
                    </span>
                  ) : null}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <section aria-labelledby="tripulacao" className="mt-7 px-3">
        <h2 id="tripulacao" className="px-3 pb-2 font-sans text-sm font-bold text-ink-soft">
          Tripulação
        </h2>
        <ul className="grid gap-0.5">
          {crew.map((m) => {
            const href = `/equipe/${m.nickname}`;
            const active = pathname === href;
            return (
              <li key={m.id}>
                <Link
                  href={href}
                  onClick={onNavigate}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex items-center gap-3 rounded-chip px-2 py-1.5 transition-colors hover:bg-paper-deep",
                    active && "bg-surface ring-2 ring-ink",
                  )}
                >
                  <ExplorerAvatar appearance={m.avatar} size={36} title="" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[0.95rem] font-bold">{m.full_name.split(" ")[0]}</span>
                    <span className="block truncate text-xs text-ink-soft">@{m.nickname}</span>
                  </span>
                  <BadgeStrip badges={m.badges} max={3} size={20} className="shrink-0" />
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      <div className="mt-auto flex items-center gap-3 border-t border-line px-5 py-4">
        <ExplorerAvatar appearance={me.avatar} size={32} title="" />
        <span className="min-w-0 flex-1 truncate text-sm font-bold">{me.full_name.split(" ")[0]}</span>
        <form action={signOut}>
          <button
            type="submit"
            className="grid size-10 place-items-center rounded-chip text-ink-soft hover:bg-paper-deep hover:text-ink"
            aria-label="Sair"
            title="Sair"
          >
            <LogOut className="size-[1.1rem]" />
          </button>
        </form>
      </div>
    </div>
  );
}
