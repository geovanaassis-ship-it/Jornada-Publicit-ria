"use client";

import { useState } from "react";
import Link from "next/link";
import { Dialog as D } from "radix-ui";
import { Bell, Menu, X } from "lucide-react";
import { CompassMark } from "@/components/art/compass-mark";
import { ExplorerAvatar } from "@/components/avatar/explorer-avatar";
import { BadgeMedal } from "@/features/gamification/components/badge-medal";
import { SidebarContent, type CrewMember } from "./sidebar-content";

export function MobileHeader({ me, crew, unread = 0 }: { me: CrewMember; crew: CrewMember[]; unread?: number }) {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-paper/95 backdrop-blur lg:hidden">
      <div className="flex h-14 items-center gap-2 px-2">
        <D.Root open={open} onOpenChange={setOpen}>
          <D.Trigger className="grid size-11 place-items-center rounded-chip hover:bg-paper-deep" aria-label="Abrir menu">
            <Menu className="size-6" />
          </D.Trigger>
          <D.Portal>
            <D.Overlay className="fixed inset-0 z-50 bg-ink/40" />
            <D.Content className="fixed inset-y-0 left-0 z-50 w-[min(20rem,86vw)] overflow-y-auto bg-paper shadow-xl">
              <D.Title className="sr-only">Menu</D.Title>
              <D.Description className="sr-only">Áreas da plataforma e integrantes da equipe</D.Description>
              <D.Close className="absolute top-4 right-3 grid size-10 place-items-center rounded-chip hover:bg-paper-deep" aria-label="Fechar menu">
                <X className="size-5" />
              </D.Close>
              <SidebarContent me={me} crew={crew} unread={unread} onNavigate={() => setOpen(false)} />
            </D.Content>
          </D.Portal>
        </D.Root>

        <Link href="/inicio" className="flex min-w-0 items-center gap-2">
          <CompassMark size={28} />
          <span className="hidden truncate font-display font-bold sm:inline">Uma Jornada Publicitária</span>
        </Link>

        {/* faixa com a tripulação, sempre à mão no celular */}
        <div className="ml-auto flex -space-x-2">
          {crew.slice(0, 6).map((m) => (
            <Link
              key={m.id}
              href={`/equipe/${m.nickname}`}
              aria-label={`Perfil de ${m.full_name}${m.badges.length ? `, ${m.badges.length} ${m.badges.length === 1 ? "insígnia" : "insígnias"}` : ""}`}
              className="relative rounded-full ring-2 ring-paper"
            >
              <ExplorerAvatar appearance={m.avatar} size={28} title="" />
              {m.badges[0] ? (
                <BadgeMedal tier={m.badges[0].tier} icon={m.badges[0].icon} earned size={13} className="absolute -right-1 -bottom-1" />
              ) : null}
            </Link>
          ))}
        </div>

        <Link
          href="/notificacoes"
          className="relative grid size-11 shrink-0 place-items-center rounded-chip hover:bg-paper-deep"
          aria-label={unread ? `Avisos: ${unread} não lidos` : "Avisos"}
        >
          <Bell className="size-5" aria-hidden />
          {unread > 0 ? (
            <span className="absolute top-1.5 right-1 grid h-4 min-w-4 place-items-center rounded-full bg-signal px-1 text-[0.65rem] font-bold text-white tabular-nums">
              {unread > 9 ? "9+" : unread}
            </span>
          ) : null}
        </Link>
      </div>
    </header>
  );
}
