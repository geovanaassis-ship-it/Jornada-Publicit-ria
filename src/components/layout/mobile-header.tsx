"use client";

import { useState } from "react";
import Link from "next/link";
import { Dialog as D } from "radix-ui";
import { Menu, X } from "lucide-react";
import { CompassMark } from "@/components/art/compass-mark";
import { ExplorerAvatar } from "@/components/avatar/explorer-avatar";
import { SidebarContent, type CrewMember } from "./sidebar-content";

export function MobileHeader({ me, crew }: { me: CrewMember; crew: CrewMember[] }) {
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
              <SidebarContent me={me} crew={crew} onNavigate={() => setOpen(false)} />
            </D.Content>
          </D.Portal>
        </D.Root>

        <Link href="/inicio" className="flex items-center gap-2">
          <CompassMark size={28} />
          <span className="font-display font-bold">Uma Jornada Publicitária</span>
        </Link>

        {/* faixa com a tripulação, sempre à mão no celular */}
        <div className="ml-auto flex -space-x-2 pr-1">
          {crew.slice(0, 6).map((m) => (
            <Link key={m.id} href={`/equipe/${m.nickname}`} aria-label={`Perfil de ${m.full_name}`} className="rounded-full ring-2 ring-paper">
              <ExplorerAvatar appearance={m.avatar} size={28} title="" />
            </Link>
          ))}
        </div>
      </div>
    </header>
  );
}
