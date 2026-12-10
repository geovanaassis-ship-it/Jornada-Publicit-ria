"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { CompassMark } from "@/components/art/compass-mark";

// Aparece quando algo falha ao carregar. O caso mais comum: a página estava
// aberta e o site foi atualizado nesse meio-tempo. Recarregar resolve.
export default function Error({ error }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="grid min-h-dvh place-items-center px-5">
      <div className="grid max-w-sm gap-4">
        <CompassMark size={44} />
        <h1 className="text-3xl font-bold">Não foi possível carregar</h1>
        <p className="text-ink-soft">
          Isso costuma acontecer quando a página ficou aberta enquanto o site era atualizado.
          Recarregue e tente de novo. O que você digitou pode precisar ser preenchido outra vez.
          Se o erro continuar, avise a gestora do site.
        </p>
        <Button onClick={() => window.location.reload()} className="justify-self-start">
          Recarregar a página
        </Button>
      </div>
    </main>
  );
}
