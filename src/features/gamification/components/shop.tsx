"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Coins, Check, Gift, Ticket } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ExplorerAvatar } from "@/components/avatar/explorer-avatar";
import type { AvatarAppearance } from "@/components/avatar/appearance";
import { ITEM_SLOTS, SHOP_ITEMS, SLOT_LABELS, VOUCHER_SLOTS, isExpired, seasonalUntil, type ShopItemId } from "@/components/avatar/items";
import { cn } from "@/lib/utils";
import type { ActionState } from "@/lib/types";
import { buyItem, equipItem, redeemVoucher } from "../actions";

function form(entries: Record<string, string>) {
  const fd = new FormData();
  for (const [k, v] of Object.entries(entries)) fd.set(k, v);
  return fd;
}

export function Shop({ avatar, coins, vouchers, owned }: { avatar: AvatarAppearance; coins: number; vouchers: number; owned: ShopItemId[] }) {
  const [preview, setPreview] = useState<ShopItemId | null>(null);
  const [pending, start] = useTransition();
  const ownedSet = new Set(owned);
  const seasonal = SHOP_ITEMS.filter((i) => seasonalUntil(i.id) && !isExpired(i.id));
  const previewItem = SHOP_ITEMS.find((i) => i.id === preview) ?? null;
  const shown: AvatarAppearance = previewItem ? { ...avatar, [previewItem.slot]: previewItem.id } : avatar;

  const run = (fn: () => Promise<ActionState>) =>
    start(async () => {
      try {
        const r = await fn();
        if (r.ok) {
          toast.success(r.message ?? "Pronto.");
          setPreview(null);
        } else toast.error(r.message ?? "Não foi possível concluir.");
      } catch {
        toast.error("Não foi possível concluir. Recarregue a página e tente de novo.");
      }
    });

  return (
    <div className="grid gap-6 lg:grid-cols-[16rem_minmax(0,1fr)]">
      <aside className="lg:sticky lg:top-6 lg:self-start">
        <div className="rounded-panel border border-line bg-surface p-5 text-center">
          <div className="mx-auto w-fit rounded-panel bg-ocean-tint p-3">
            <ExplorerAvatar appearance={shown} size={168} variant="full" title="Seu avatar" />
          </div>
          <p className="mt-3 text-sm text-ink-soft" aria-live="polite">
            {previewItem ? `Provando: ${previewItem.name}` : "Toque em um item para provar"}
          </p>
          <p className="mt-3 flex items-center justify-center gap-2 font-display text-2xl font-extrabold tabular-nums">
            <Coins aria-hidden className="size-6 text-buoy" /> {coins}
          </p>
          <p className="text-xs text-ink-soft">moedas para gastar</p>
          {vouchers > 0 ? (
            <p className="mt-3 flex items-center justify-center gap-2 rounded-chip bg-buoy/25 px-3 py-2 text-sm font-bold">
              <Ticket aria-hidden className="size-4" />
              {vouchers === 1 ? "1 vale-roupa para usar" : `${vouchers} vales-roupa para usar`}
            </p>
          ) : null}
        </div>
      </aside>

      <div className="space-y-6">
        {seasonal.length ? (
          <section aria-labelledby="natal" className="rounded-panel border-2 border-signal/40 bg-surface p-4">
            <h2 id="natal" className="flex items-center gap-2 text-lg font-bold">
              <Gift aria-hidden className="size-5 text-signal" /> Coleção de Natal
            </h2>
            <p className="text-sm text-ink-soft">Grátis para toda a equipe até 5 de janeiro. Depois as peças voltam para o Polo Norte.</p>
            <ul className="mt-3 grid gap-3 sm:grid-cols-2">
              {seasonal.map((item) => {
                const wearing = avatar[item.slot] === item.id;
                const full = item.slot === "bottom" || item.slot === "shoes";
                return (
                  <li
                    key={item.id}
                    className={cn(
                      "flex items-center gap-3 rounded-panel border bg-surface p-3",
                      preview === item.id ? "border-ocean ring-2 ring-ocean-tint" : "border-line",
                    )}
                  >
                    <button
                      type="button"
                      onClick={() => setPreview(preview === item.id ? null : item.id)}
                      aria-pressed={preview === item.id}
                      aria-label={`Provar ${item.name}`}
                      className="shrink-0 rounded-chip bg-paper p-1"
                    >
                      <ExplorerAvatar appearance={{ ...avatar, [item.slot]: item.id }} size={56} variant={full ? "full" : "portrait"} />
                    </button>
                    <div className="min-w-0 flex-1">
                      <p className="font-bold leading-tight">{item.name}</p>
                      <p className="text-sm text-ink-soft">{wearing ? "Usando agora" : "Grátis até 5/1"}</p>
                    </div>
                    <Button
                      size="sm"
                      variant={wearing ? "secondary" : "primary"}
                      disabled={pending}
                      onClick={() => run(() => equipItem({ ok: false }, form({ slot: item.slot, item: wearing ? "" : item.id })))}
                    >
                      {wearing ? "Tirar" : (<><Check aria-hidden /> Usar</>)}
                    </Button>
                  </li>
                );
              })}
            </ul>
          </section>
        ) : null}
        {ITEM_SLOTS.map((slot) => (
          <section key={slot} aria-labelledby={`slot-${slot}`}>
            <h2 id={`slot-${slot}`} className="text-lg font-bold">{SLOT_LABELS[slot]}</h2>
            <ul className="mt-3 grid gap-3 sm:grid-cols-2">
              {SHOP_ITEMS.filter((i) => i.slot === slot && !seasonalUntil(i.id)).map((item) => {
                const has = ownedSet.has(item.id);
                const wearing = avatar[slot] === item.id;
                const affordable = coins >= item.price;
                return (
                  <li
                    key={item.id}
                    className={cn(
                      "flex items-center gap-3 rounded-panel border bg-surface p-3",
                      preview === item.id ? "border-ocean ring-2 ring-ocean-tint" : "border-line",
                    )}
                  >
                    <button
                      type="button"
                      onClick={() => setPreview(preview === item.id ? null : item.id)}
                      aria-pressed={preview === item.id}
                      aria-label={`Provar ${item.name}`}
                      className="shrink-0 rounded-chip bg-paper p-1"
                    >
                      {slot === "bottom" || slot === "shoes" ? (
                        <ExplorerAvatar appearance={{ ...avatar, [slot]: item.id }} size={56} variant="full" />
                      ) : (
                        <ExplorerAvatar appearance={{ ...avatar, [slot]: item.id }} size={56} />
                      )}
                    </button>
                    <div className="min-w-0 flex-1">
                      <p className="font-bold leading-tight">{item.name}</p>
                      <p className="text-sm text-ink-soft">
                        {has ? (wearing ? "Usando agora" : "Já é seu") : `${item.price} moedas`}
                      </p>
                    </div>
                    {has ? (
                      <Button
                        size="sm"
                        variant={wearing ? "secondary" : "primary"}
                        disabled={pending}
                        onClick={() => run(() => equipItem({ ok: false }, form({ slot, item: wearing ? "" : item.id })))}
                      >
                        {wearing ? "Tirar" : (<><Check aria-hidden /> Usar</>)}
                      </Button>
                    ) : vouchers > 0 && VOUCHER_SLOTS.includes(slot) ? (
                      <Button
                        size="sm"
                        disabled={pending}
                        onClick={() => run(() => redeemVoucher({ ok: false }, form({ item: item.id })))}
                      >
                        <Ticket aria-hidden /> Usar vale
                      </Button>
                    ) : (
                      <Button
                        size="sm"
                        disabled={pending || !affordable}
                        title={affordable ? undefined : `Faltam ${item.price - coins} moedas`}
                        onClick={() => run(() => buyItem({ ok: false }, form({ item: item.id })))}
                      >
                        Comprar
                      </Button>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
