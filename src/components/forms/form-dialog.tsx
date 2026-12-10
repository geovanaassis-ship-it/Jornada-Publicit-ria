"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";

/** Botão que abre um formulário num diálogo e fecha/limpa ao concluir. */
export function FormDialog({
  title,
  triggerLabel,
  variant = "primary",
  wide = false,
  children,
}: {
  title: string;
  triggerLabel: string;
  variant?: "primary" | "secondary";
  wide?: boolean;
  children: (done: () => void) => React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [key, setKey] = useState(0);
  const router = useRouter();
  const done = useCallback(() => {
    setOpen(false);
    setKey((k) => k + 1);
    router.refresh();
  }, [router]);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant={variant}>
          <Plus aria-hidden /> {triggerLabel}
        </Button>
      </DialogTrigger>
      <DialogContent title={title} className={wide ? "sm:max-w-xl" : undefined}>
        <div key={key}>{children(done)}</div>
      </DialogContent>
    </Dialog>
  );
}
