"use client";

import * as React from "react";
import { Dialog as D } from "radix-ui";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

export const Dialog = D.Root;
export const DialogTrigger = D.Trigger;
export const DialogClose = D.Close;

export function DialogContent({
  title,
  description,
  className,
  children,
}: {
  title: string;
  description?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <D.Portal>
      <D.Overlay className="fixed inset-0 z-50 bg-ink/40" />
      <D.Content
        className={cn(
          "fixed z-50 grid w-full gap-4 bg-surface p-5 text-ink shadow-xl",
          "inset-x-0 bottom-0 max-h-[90dvh] overflow-y-auto rounded-t-panel",
          "sm:inset-auto sm:top-1/2 sm:left-1/2 sm:max-w-md sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-panel",
          className,
        )}
      >
        <div className="pr-8">
          <D.Title className="font-display text-xl font-bold">{title}</D.Title>
          {description ? (
            <D.Description className="mt-1 text-sm text-ink-soft">{description}</D.Description>
          ) : (
            <D.Description className="sr-only">{title}</D.Description>
          )}
        </div>
        {children}
        <D.Close
          className="absolute top-3 right-3 grid size-10 place-items-center rounded-chip text-ink-soft hover:bg-paper-deep"
          aria-label="Fechar"
        >
          <X className="size-5" />
        </D.Close>
      </D.Content>
    </D.Portal>
  );
}
