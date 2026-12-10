"use client";

import { useActionState, useEffect, useState } from "react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Select, Textarea } from "@/components/ui/select";
import { Field, FormMessage } from "@/components/ui/field";
import { SubmitButton } from "@/components/forms/submit-button";
import { ExplorerAvatar } from "@/components/avatar/explorer-avatar";
import {
  EFFORTS,
  EFFORT_LABELS,
  MISSION_STATUSES,
  STATUS_LABELS,
  WORKLOAD_LABELS,
  workloadLevel,
  type Effort,
  type Mission,
  type Workload,
} from "@/features/missions/model";
import { firstName, type MemberLite } from "@/features/missions/member-lite";
import type { ActionState } from "@/lib/types";

type Action<T> = (prev: ActionState<T>, formData: FormData) => Promise<ActionState<T>>;

/**
 * Formulário de missão (criar e editar). Ao escolher o responsável, mostra a
 * carga atual da pessoa só como informação: a escolha é sempre da equipe.
 */
export function MissionForm<T>({
  action,
  members,
  workload,
  mission,
  defaultOwnerId,
  submitLabel,
  onDone,
  deliverables = [],
  defaultDeliverableId,
}: {
  action: Action<T>;
  members: MemberLite[];
  workload: Workload[];
  mission?: Mission;
  defaultOwnerId?: string;
  submitLabel: string;
  onDone?: (state: ActionState<T>) => void;
  deliverables?: { id: string; title: string }[];
  defaultDeliverableId?: string;
}) {
  const [state, formAction] = useActionState(action, { ok: false });
  const [ownerId, setOwnerId] = useState(mission?.owner_id ?? defaultOwnerId ?? "");
  const [effort, setEffort] = useState<number>(mission?.effort ?? 2);
  const e = state.fieldErrors ?? {};

  useEffect(() => {
    if (state.ok) {
      if (state.message) toast.success(state.message);
      onDone?.(state);
    }
  }, [state, onDone]);

  const ownerLoad = workload.find((w) => w.profile_id === ownerId);
  const ownerName = members.find((m) => m.id === ownerId)?.full_name;
  const statusUnchanged = mission?.status ?? "a_fazer";
  // Missão concluída não pesa na carga; ao editar, desconta o esforço atual.
  const alreadyCounted = mission && mission.owner_id === ownerId && mission.status !== "concluida" ? mission.effort : 0;
  const projected = ownerLoad ? ownerLoad.open_effort - alreadyCounted + effort : 0;

  return (
    <form action={formAction} className="grid gap-4">
      <Field label="Título" htmlFor="m-title" error={e.title}>
        <Input name="title" defaultValue={mission?.title} required maxLength={140} placeholder="Ex.: Pesquisa de público da Baly" />
      </Field>
      <Field label="Descrição" htmlFor="m-description" error={e.description} hint="Opcional. O que precisa ser entregue?">
        <Textarea name="description" defaultValue={mission?.description} maxLength={5000} />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Esforço" htmlFor="m-effort" error={e.effort}>
          <Select name="effort" value={effort} onChange={(ev) => setEffort(Number(ev.target.value))}>
            {EFFORTS.map((n) => (
              <option key={n} value={n}>
                {EFFORT_LABELS[n as Effort]}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Prazo" htmlFor="m-due" error={e.due_date} hint="Opcional.">
          <Input type="date" name="due_date" defaultValue={mission?.due_date ?? ""} />
        </Field>
      </div>
      <Field label="Responsável" htmlFor="m-owner" error={e.owner_id}>
        <Select name="owner_id" value={ownerId} onChange={(ev) => setOwnerId(ev.target.value)}>
          <option value="">Sem responsável por enquanto</option>
          {members.map((m) => (
            <option key={m.id} value={m.id}>
              {m.full_name}
            </option>
          ))}
        </Select>
      </Field>
      {ownerLoad && ownerName ? (
        <p
          className={
            workloadLevel(projected, ownerLoad.weekly_capacity) === "acima_da_capacidade"
              ? "-mt-2 rounded-chip bg-signal-tint px-3 py-2 text-sm text-signal"
              : "-mt-2 text-sm text-ink-soft"
          }
        >
          Com esta missão, {firstName(ownerName)} fica com {projected} de {ownerLoad.weekly_capacity} pontos (
          {WORKLOAD_LABELS[workloadLevel(projected, ownerLoad.weekly_capacity)].toLowerCase()}).
          {workloadLevel(projected, ownerLoad.weekly_capacity) === "acima_da_capacidade"
            ? " Vale conversar com a equipe antes de confirmar."
            : ""}
        </p>
      ) : null}
      {deliverables.length ? (
        <Field label="Entregável" htmlFor="m-deliverable" hint="Opcional. Liga a missão a uma entrega de disciplina.">
          <Select name="deliverable_id" defaultValue={mission?.deliverable_id ?? defaultDeliverableId ?? ""}>
            <option value="">Nenhum</option>
            {deliverables.map((d) => (
              <option key={d.id} value={d.id}>
                {d.title}
              </option>
            ))}
          </Select>
        </Field>
      ) : mission?.deliverable_id ? (
        <input type="hidden" name="deliverable_id" value={mission.deliverable_id} />
      ) : null}
      {mission ? (
        <Field label="Status" htmlFor="m-status" error={e.status}>
          <Select name="status" defaultValue={statusUnchanged}>
            {MISSION_STATUSES.map((s) => (
              <option key={s} value={s}>
                {STATUS_LABELS[s]}
              </option>
            ))}
          </Select>
        </Field>
      ) : null}
      <fieldset>
        <legend className="mb-2 text-sm font-bold">Colaboradores</legend>
        <div className="flex flex-wrap gap-2">
          {members
            .filter((m) => m.id !== ownerId)
            .map((m) => (
              <label key={m.id} className="cursor-pointer">
                <input
                  type="checkbox"
                  name="collaborator_ids"
                  value={m.id}
                  defaultChecked={mission?.collaborator_ids.includes(m.id)}
                  className="peer sr-only"
                />
                <span className="inline-flex h-10 items-center gap-2 rounded-full border border-line bg-surface pr-3 pl-1 text-sm font-bold peer-checked:border-ocean peer-checked:bg-ocean-tint peer-focus-visible:outline-3 peer-focus-visible:outline-buoy">
                  <ExplorerAvatar appearance={m.avatar} size={30} title="" />
                  {firstName(m.full_name)}
                </span>
              </label>
            ))}
        </div>
      </fieldset>
      {!state.ok && <FormMessage message={state.message} />}
      <SubmitButton pendingText="Salvando..." className="w-full sm:w-auto sm:justify-self-start">
        {submitLabel}
      </SubmitButton>
    </form>
  );
}
