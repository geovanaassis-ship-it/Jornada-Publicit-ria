"use client";

import { useActionState, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import { Archive, Check, ListPlus, RotateCcw, X } from "lucide-react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/select";
import { SubmitButton } from "@/components/forms/submit-button";
import { cn } from "@/lib/utils";
import type { ActionState } from "@/lib/types";
import { archiveIdea, createIdea, ideaToMission, setIdeaStatus, voteIdea } from "../actions";
import { SCORE_LABELS, STATUS_LABELS, bubbleSize, bubbleTone, cloudOrder, type IdeaStatus, type IdeaView } from "../model";

const SIZE = {
  1: "px-3 py-1.5 text-sm",
  2: "px-4 py-2 text-base",
  3: "px-5 py-3 text-lg",
  4: "px-6 py-4 text-xl",
} as const;
const TONE = {
  nova: "border-2 border-dashed border-ocean/40 bg-surface",
  baixa: "border-2 border-signal/40 bg-signal-tint",
  media: "border-2 border-buoy/60 bg-buoy-tint",
  alta: "border-2 border-island/60 bg-island-tint",
} as const;
const TILT = ["-rotate-2", "rotate-1", "-rotate-1", "rotate-2", "rotate-0"];
const LIFT = ["mt-0", "mt-4", "mt-1", "mt-6", "mt-2"];

function QuickAdd() {
  const formRef = useRef<HTMLFormElement>(null);
  const [more, setMore] = useState(false);
  const [state, action] = useActionState<ActionState, FormData>(async (p, fd) => {
    const r = await createIdea(p, fd);
    if (r.ok) {
      toast.success(r.message);
      formRef.current?.reset();
      setMore(false);
    } else if (r.message) toast.error(r.message);
    return r;
  }, { ok: false });
  const e = state.fieldErrors ?? {};
  return (
    <form ref={formRef} action={action} className="rounded-panel border border-line bg-surface p-4">
      <label htmlFor="idea-title" className="text-sm font-bold">Jogue uma ideia na nuvem</label>
      <div className="mt-2 flex flex-col gap-2 sm:flex-row">
        <Input id="idea-title" name="title" required maxLength={120} placeholder="Ex.: Lata gigante da Baly na Paulista" aria-invalid={e.title ? true : undefined} className="flex-1" />
        <SubmitButton pendingText="Jogando...">Jogar ideia</SubmitButton>
      </div>
      {e.title ? <p className="mt-1 text-sm text-signal">{e.title}</p> : null}
      {more ? (
        <div className="mt-3 grid gap-3 sm:grid-cols-[1fr_12rem]">
          <Textarea name="details" rows={2} maxLength={1000} placeholder="Detalhes (opcional): como funcionaria, quanto custaria..." aria-label="Detalhes" />
          <Input name="tag" maxLength={30} placeholder="Tema (opcional): Mídia, Evento..." aria-label="Tema" />
        </div>
      ) : (
        <button type="button" onClick={() => setMore(true)} className="mt-2 text-sm font-bold text-ocean underline-offset-2 hover:underline">
          + detalhes e tema
        </button>
      )}
    </form>
  );
}

function IdeaPanel({ idea, authorName, onClose }: { idea: IdeaView; authorName: string; onClose: () => void }) {
  const [pending, start] = useTransition();
  const router = useRouter();
  const run = (fn: () => Promise<ActionState<{ id: string }> | ActionState>, after?: (r: ActionState<{ id: string }>) => void) =>
    start(async () => {
      const r = (await fn()) as ActionState<{ id: string }>;
      if (r.ok) {
        toast.success(r.message ?? "Pronto.");
        after?.(r);
        router.refresh();
      } else toast.error(r.message ?? "Não foi possível concluir.");
    });

  return (
    <DialogContent title={idea.title} description={`Ideia de ${authorName}${idea.tag ? ` · ${idea.tag}` : ""}`}>
      {idea.details ? <p className="whitespace-pre-line text-ink-soft">{idea.details}</p> : null}

      <fieldset>
        <legend className="text-sm font-bold">Quão viável você acha?</legend>
        <div className="mt-2 grid grid-cols-5 gap-1.5">
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              disabled={pending}
              aria-pressed={idea.mine === n}
              onClick={() => run(() => voteIdea(idea.id, idea.mine === n ? 0 : n))}
              className={cn(
                "grid gap-0.5 rounded-chip border px-1 py-2 text-center text-xs font-bold transition-colors",
                idea.mine === n ? "border-ink bg-ink text-white" : "border-line bg-surface hover:bg-paper-deep",
              )}
            >
              <span className="font-display text-lg">{n}</span>
              {SCORE_LABELS[n]}
            </button>
          ))}
        </div>
        <p className="mt-2 text-sm text-ink-soft">
          {idea.votes ? `Média da equipe: ${String(idea.average).replace(".", ",")} (${idea.votes} ${idea.votes === 1 ? "voto" : "votos"})` : "Ninguém votou ainda."}
          {idea.mine ? " · toque de novo na sua nota para tirar o voto" : ""}
        </p>
      </fieldset>

      <div className="flex flex-wrap gap-2 border-t border-line pt-4">
        {idea.mission_id ? (
          <Button asChild size="sm">
            <Link href={`/missoes/${idea.mission_id}`}>Ver missão</Link>
          </Button>
        ) : (
          <Button size="sm" disabled={pending} onClick={() => run(() => ideaToMission(idea.id), (r) => r.data && router.push(`/missoes/${r.data.id}`))}>
            <ListPlus aria-hidden /> Virar missão
          </Button>
        )}
        {idea.status !== "aprovada" ? (
          <Button size="sm" variant="secondary" disabled={pending} onClick={() => run(() => setIdeaStatus(idea.id, "aprovada"))}>
            <Check aria-hidden /> Aprovar
          </Button>
        ) : null}
        {idea.status !== "descartada" ? (
          <Button size="sm" variant="secondary" disabled={pending} onClick={() => run(() => setIdeaStatus(idea.id, "descartada"))}>
            <X aria-hidden /> Descartar
          </Button>
        ) : null}
        {idea.status !== "aberta" ? (
          <Button size="sm" variant="ghost" disabled={pending} onClick={() => run(() => setIdeaStatus(idea.id, "aberta"))}>
            <RotateCcw aria-hidden /> Reabrir
          </Button>
        ) : null}
        <Button
          size="sm"
          variant="ghost"
          disabled={pending}
          onClick={() => window.confirm("Tirar esta ideia da nuvem? Ela continua no histórico.") && run(() => archiveIdea(idea.id), onClose)}
        >
          <Archive aria-hidden /> Tirar da nuvem
        </Button>
      </div>
    </DialogContent>
  );
}

export function IdeaCloud({ ideas, authors }: { ideas: IdeaView[]; authors: Record<string, string> }) {
  const [filter, setFilter] = useState<IdeaStatus>("aberta");
  const [openId, setOpenId] = useState<string | null>(null);
  const shown = cloudOrder(ideas.filter((i) => i.status === filter));
  const open = ideas.find((i) => i.id === openId) ?? null;
  const count = (s: IdeaStatus) => ideas.filter((i) => i.status === s).length;

  return (
    <div className="space-y-5">
      <QuickAdd />

      <nav aria-label="Filtro" className="flex flex-wrap gap-2">
        {(Object.keys(STATUS_LABELS) as IdeaStatus[]).map((s) => (
          <button
            key={s}
            type="button"
            aria-pressed={filter === s}
            onClick={() => setFilter(s)}
            className={cn(
              "inline-flex h-9 items-center gap-1.5 rounded-full border px-4 text-sm font-bold",
              filter === s ? "border-ink bg-ink text-white" : "border-line bg-surface hover:bg-paper-deep",
            )}
          >
            {STATUS_LABELS[s]} <span className="tabular-nums opacity-70">{count(s)}</span>
          </button>
        ))}
      </nav>

      <section
        aria-label={`Nuvem de ideias: ${STATUS_LABELS[filter].toLowerCase()}`}
        className="relative min-h-72 overflow-hidden rounded-[2rem] border border-line bg-[radial-gradient(ellipse_at_30%_20%,#ffffff_0%,#eef6f8_45%,#d9ebf0_100%)] px-4 py-8 sm:px-8"
      >
        {shown.length ? (
          <ul className="flex flex-wrap items-start justify-center gap-x-4 gap-y-3">
            {shown.map((idea, i) => {
              const size = bubbleSize(idea);
              return (
                <li key={idea.id} className={cn(LIFT[i % LIFT.length])}>
                  <button
                    type="button"
                    onClick={() => setOpenId(idea.id)}
                    className={cn(
                      "max-w-[18rem] rounded-[999px] text-center font-bold leading-snug text-ink shadow-sm transition-transform hover:scale-105 focus-visible:scale-105",
                      SIZE[size],
                      TONE[bubbleTone(idea.average)],
                      TILT[i % TILT.length],
                      filter === "descartada" && "opacity-70",
                    )}
                  >
                    {idea.title}
                    <span className="mt-0.5 block text-xs font-normal text-ink-soft">
                      {idea.votes ? `${String(idea.average).replace(".", ",")} · ${idea.votes} ${idea.votes === 1 ? "voto" : "votos"}` : "sem votos"}
                      {idea.mine ? "" : " · vote!"}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="grid min-h-56 place-items-center text-center text-ink-soft">
            {filter === "aberta" ? "A nuvem está vazia. Jogue a primeira ideia aí em cima!" : `Nenhuma ideia ${filter === "aprovada" ? "aprovada" : "descartada"} ainda.`}
          </p>
        )}
      </section>

      <ul aria-label="Legenda" className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-ink-soft">
        <li className="flex items-center gap-2"><span aria-hidden className={cn("size-4 rounded-full", TONE.nova)} /> Sem votos</li>
        <li className="flex items-center gap-2"><span aria-hidden className={cn("size-4 rounded-full", TONE.baixa)} /> Pouco viável (abaixo de 2,5)</li>
        <li className="flex items-center gap-2"><span aria-hidden className={cn("size-4 rounded-full", TONE.media)} /> Talvez (2,5 a 3,4)</li>
        <li className="flex items-center gap-2"><span aria-hidden className={cn("size-4 rounded-full", TONE.alta)} /> Viável (3,5 ou mais)</li>
        <li>Bolha maior = nota mais alta e mais votos</li>
      </ul>

      <Dialog open={open !== null} onOpenChange={(o) => !o && setOpenId(null)}>
        {open ? <IdeaPanel idea={open} authorName={open.created_by ? (authors[open.created_by] ?? "ex-integrante") : "alguém"} onClose={() => setOpenId(null)} /> : null}
      </Dialog>
    </div>
  );
}
