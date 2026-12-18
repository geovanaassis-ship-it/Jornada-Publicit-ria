"use client";

import { useActionState, useEffect, useState } from "react";
import { toast } from "sonner";
import { Check } from "lucide-react";
import { updateAvatar } from "@/features/profile/actions";
import { ExplorerAvatar } from "@/components/avatar/explorer-avatar";
import {
  HAIR_COLORS,
  HAIR_COLOR_LABELS,
  HAIR_HIGHLIGHTS,
  HAIR_STYLES,
  HAIR_STYLE_LABELS,
  OUTFIT_COLORS,
  SKIN_TONES,
  type AvatarAppearance,
} from "@/components/avatar/appearance";
import { ART, Cloud, Island, Pine, RoundTree } from "@/components/art/scenery";
import { FormMessage } from "@/components/ui/field";
import { SubmitButton } from "@/components/forms/submit-button";

function Swatches({
  legend,
  name,
  colors,
  value,
  onChange,
  labels,
  highlights,
}: {
  labels?: readonly string[];
  highlights?: Partial<Record<number, string>>;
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
            <input type="radio" name={name} value={i} checked={value === i} onChange={() => onChange(i)} className="peer sr-only" aria-label={labels?.[i]} />
            <span
              className="grid size-10 place-items-center rounded-full border-2 border-ink/20 peer-checked:border-ink peer-checked:ring-2 peer-checked:ring-buoy peer-checked:ring-offset-2 peer-focus-visible:outline-3 peer-focus-visible:outline-buoy"
              style={{
                backgroundColor: color,
                backgroundImage: highlights?.[i] ? `repeating-linear-gradient(104deg, transparent 0 5px, ${highlights[i]} 5px 7px)` : undefined,
              }}
              title={labels?.[i]}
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

/** Cenário da prévia: céu, uma ilhota e árvores atrás do pedestal. */
function PreviewScene() {
  return (
    <svg viewBox="0 0 240 280" preserveAspectRatio="xMidYMax slice" className="absolute inset-0 h-full w-full" aria-hidden>
      <rect width="240" height="280" fill="#BFE6EE" />
      <rect y="170" width="240" height="110" fill={ART.sea} />
      <path d="M0 176 q10 -5 20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0" stroke={ART.seaLine} strokeWidth="2.5" fill="none" />
      <Cloud x={50} y={46} s={0.9} />
      <Cloud x={196} y={80} s={0.7} opacity={0.8} />
      <Island cx={120} cy={232} rx={118} ry={34} seed={9} depth={14}>
        <Pine x={30} y={226} s={0.9} />
        <Pine x={208} y={230} s={0.8} />
        <RoundTree x={196} y={214} s={0.7} />
      </Island>
    </svg>
  );
}

export function AvatarEditor({ initial }: { initial: AvatarAppearance }) {
  const [look, setLook] = useState(initial);
  const [state, action] = useActionState(updateAvatar, { ok: false });

  useEffect(() => {
    if (state.ok) toast.success(state.message);
  }, [state]);

  return (
    <form action={action} className="grid gap-6 md:grid-cols-[15rem_minmax(0,1fr)] md:items-start">
      <div className="relative mx-auto h-72 w-60 overflow-hidden rounded-panel border-[3px] border-ink md:sticky md:top-6">
        <PreviewScene />
        <div className="absolute inset-x-0 bottom-3 flex justify-center">
          <ExplorerAvatar variant="full" appearance={look} size={230} title="Prévia do seu avatar" />
        </div>
      </div>
      <div className="grid gap-5">
        <fieldset>
          <legend className="mb-2 text-sm font-bold">Cabelo</legend>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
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
                <span className="grid justify-items-center gap-1 rounded-panel border-2 border-line bg-surface p-2 text-xs font-bold peer-checked:border-ink peer-checked:bg-buoy/25 peer-focus-visible:outline-3 peer-focus-visible:outline-buoy">
                  <ExplorerAvatar appearance={{ ...look, hair: null, hairStyle: style }} size={52} title="" />
                  {HAIR_STYLE_LABELS[style]}
                </span>
              </label>
            ))}
          </div>
          {look.hair ? (
            <p className="mt-2 text-sm text-ink-soft">
              Você está usando um penteado da loja. Para voltar a um destes, tire o penteado na Loja.
            </p>
          ) : null}
        </fieldset>
        <Swatches legend="Tom de pele" name="skin" colors={SKIN_TONES} value={look.skin} onChange={(skin) => setLook({ ...look, skin })} />
        <Swatches legend="Cor do cabelo" name="hairColor" colors={HAIR_COLORS} labels={HAIR_COLOR_LABELS} highlights={HAIR_HIGHLIGHTS} value={look.hairColor} onChange={(hairColor) => setLook({ ...look, hairColor })} />
        <Swatches legend="Cor do colete" name="outfit" colors={OUTFIT_COLORS} value={look.outfit} onChange={(outfit) => setLook({ ...look, outfit })} />
        <p className="text-sm text-ink-soft">Penteados, roupas, calçados e acessórios ficam na Loja. Com uma roupa da loja, o colete fica guardado.</p>
        {!state.ok && <FormMessage message={state.message} />}
        <SubmitButton pendingText="Salvando..." className="w-full sm:w-auto sm:justify-self-start">Salvar avatar</SubmitButton>
      </div>
    </form>
  );
}
