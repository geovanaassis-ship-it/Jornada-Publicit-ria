"use client";

import { useActionState, useEffect, useState } from "react";
import { toast } from "sonner";
import { Check } from "lucide-react";
import { updateAvatar } from "@/features/profile/actions";
import { ExplorerAvatar } from "@/components/avatar/explorer-avatar";
import {
  HAIR_COLORS,
  HAIR_STYLES,
  HAIR_STYLE_LABELS,
  OUTFIT_COLORS,
  SKIN_TONES,
  type AvatarAppearance,
} from "@/components/avatar/appearance";
import { FormMessage } from "@/components/ui/field";
import { SubmitButton } from "@/components/forms/submit-button";
import { cn } from "@/lib/utils";

function Swatches({
  legend,
  name,
  colors,
  value,
  onChange,
}: {
  legend: string;
  name: keyof AvatarAppearance;
  colors: readonly string[];
  value: number;
  onChange: (i: number) => void;
}) {
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-bold">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {colors.map((color, i) => (
          <label key={color} className="relative cursor-pointer">
            <input type="radio" name={name} value={i} checked={value === i} onChange={() => onChange(i)} className="peer sr-only" />
            <span
              className="grid size-10 place-items-center rounded-full border-2 border-ink/20 peer-checked:border-ink peer-focus-visible:outline-3 peer-focus-visible:outline-buoy"
              style={{ backgroundColor: color }}
            >
              {value === i ? <Check className="size-4 text-white drop-shadow" aria-hidden /> : null}
            </span>
            <span className="sr-only">{`${legend} opção ${i + 1}`}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function AvatarEditor({ initial }: { initial: AvatarAppearance }) {
  const [look, setLook] = useState(initial);
  const [state, action] = useActionState(updateAvatar, { ok: false });

  useEffect(() => {
    if (state.ok) toast.success(state.message);
  }, [state]);

  return (
    <form action={action} className="grid gap-6 sm:grid-cols-[auto_minmax(0,1fr)] sm:items-start">
      <div className="justify-self-center sm:sticky sm:top-6">
        <ExplorerAvatar appearance={look} size={160} title="Prévia do seu avatar" />
      </div>
      <div className="grid gap-5">
        <Swatches legend="Tom de pele" name="skin" colors={SKIN_TONES} value={look.skin} onChange={(skin) => setLook({ ...look, skin })} />
        <fieldset>
          <legend className="mb-2 text-sm font-bold">Cabelo</legend>
          <div className="flex flex-wrap gap-2">
            {HAIR_STYLES.map((style) => (
              <label key={style} className="cursor-pointer">
                <input
                  type="radio"
                  name="hairStyle"
                  value={style}
                  checked={look.hairStyle === style}
                  onChange={() => setLook({ ...look, hairStyle: style })}
                  className="peer sr-only"
                />
                <span
                  className={cn(
                    "inline-flex h-10 items-center rounded-chip border border-line bg-surface px-3 text-sm font-bold",
                    "peer-checked:border-ink peer-checked:bg-ink peer-checked:text-white peer-focus-visible:outline-3 peer-focus-visible:outline-buoy",
                  )}
                >
                  {HAIR_STYLE_LABELS[style]}
                </span>
              </label>
            ))}
          </div>
        </fieldset>
        <Swatches legend="Cor do cabelo" name="hairColor" colors={HAIR_COLORS} value={look.hairColor} onChange={(hairColor) => setLook({ ...look, hairColor })} />
        <Swatches legend="Cor da jaqueta" name="outfit" colors={OUTFIT_COLORS} value={look.outfit} onChange={(outfit) => setLook({ ...look, outfit })} />
        <p className="text-sm text-ink-soft">Chapéus, mochilas e outros itens chegam com a loja, na fase da jornada.</p>
        {!state.ok && <FormMessage message={state.message} />}
        <SubmitButton pendingText="Salvando..." className="w-full sm:w-auto sm:justify-self-start">Salvar avatar</SubmitButton>
      </div>
    </form>
  );
}
