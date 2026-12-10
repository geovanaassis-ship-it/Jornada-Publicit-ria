"use client";

import { useActionState } from "react";
import { Input } from "@/components/ui/input";
import { Select, Textarea } from "@/components/ui/select";
import { Field, FormMessage } from "@/components/ui/field";
import { SubmitButton } from "@/components/forms/submit-button";
import { useActionFeedback } from "@/components/forms/use-action-feedback";
import { REGIONS } from "@/features/journey/regions";
import { LINK_CATEGORIES, LINK_CATEGORY_LABELS, SUBJECT_COLORS, type Deliverable, type GuidanceSession, type Subject } from "@/features/academic/model";
import { toLocalInput } from "@/features/academic/schemas";
import type { ActionState } from "@/lib/types";

type Action<T> = (prev: ActionState<T>, fd: FormData) => Promise<ActionState<T>>;
type Opt = { id: string; name: string };

function SubjectSelect({ subjects, value, error }: { subjects: Opt[]; value?: string | null; error?: string }) {
  return (
    <Field label="Disciplina" htmlFor="f-subject" error={error}>
      <Select name="subject_id" defaultValue={value ?? ""}>
        <option value="">Geral (sem disciplina)</option>
        {subjects.map((s) => (
          <option key={s.id} value={s.id}>
            {s.name}
          </option>
        ))}
      </Select>
    </Field>
  );
}

function Footer({ state, label }: { state: ActionState<unknown>; label: string }) {
  return (
    <>
      {!state.ok && <FormMessage message={state.message} />}
      <SubmitButton pendingText="Salvando..." className="w-full sm:w-auto sm:justify-self-start">
        {label}
      </SubmitButton>
    </>
  );
}

export function SubjectForm<T>({ action, subject, label, onDone }: { action: Action<T>; subject?: Subject; label: string; onDone?: () => void }) {
  const [state, formAction] = useActionState(action, { ok: false });
  useActionFeedback(state, onDone);
  const e = state.fieldErrors ?? {};
  return (
    <form action={formAction} className="grid gap-4">
      <Field label="Nome" htmlFor="s-name" error={e.name}>
        <Input name="name" defaultValue={subject?.name} required maxLength={100} placeholder="Ex.: Projeto Experimental" />
      </Field>
      <Field label="Professor(a)" htmlFor="s-prof" error={e.professor_name} hint="Só o nome; professores não têm conta.">
        <Input name="professor_name" defaultValue={subject?.professor_name} maxLength={100} />
      </Field>
      <fieldset>
        <legend className="mb-2 text-sm font-bold">Cor</legend>
        <div className="flex flex-wrap gap-2">
          {SUBJECT_COLORS.map((c, i) => (
            <label key={c.hex} className="cursor-pointer">
              <input type="radio" name="color" value={i} defaultChecked={(subject?.color ?? 0) === i} className="peer sr-only" />
              <span
                className="block size-9 rounded-full border-2 border-transparent peer-checked:border-ink peer-checked:ring-2 peer-checked:ring-buoy peer-checked:ring-offset-2 peer-focus-visible:outline-3 peer-focus-visible:outline-buoy"
                style={{ backgroundColor: c.hex }}
              />
              <span className="sr-only">{c.label}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <Footer state={state} label={label} />
    </form>
  );
}

export function DeliverableForm<T>({
  action,
  deliverable,
  subjects,
  defaultSubjectId,
  label,
  onDone,
}: {
  action: Action<T>;
  deliverable?: Deliverable;
  subjects: Opt[];
  defaultSubjectId?: string;
  label: string;
  onDone?: () => void;
}) {
  const [state, formAction] = useActionState(action, { ok: false });
  useActionFeedback(state, onDone);
  const e = state.fieldErrors ?? {};
  return (
    <form action={formAction} className="grid gap-4">
      <Field label="Título" htmlFor="d-title" error={e.title}>
        <Input name="title" defaultValue={deliverable?.title} required maxLength={140} placeholder="Ex.: Relatório de pesquisa" />
      </Field>
      <SubjectSelect subjects={subjects} value={deliverable?.subject_id ?? defaultSubjectId} error={e.subject_id} />
      <Field label="Descrição" htmlFor="d-desc" error={e.description} hint="Opcional. Critérios, formato, observações do professor.">
        <Textarea name="description" defaultValue={deliverable?.description} maxLength={5000} />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Peso na nota (%)" htmlFor="d-weight" error={e.weight}>
          <Input name="weight" inputMode="decimal" defaultValue={deliverable?.weight ?? ""} placeholder="Ex.: 30" />
        </Field>
        <Field label="Prazo" htmlFor="d-due" error={e.due_date}>
          <Input type="date" name="due_date" defaultValue={deliverable?.due_date ?? ""} />
        </Field>
      </div>
      {deliverable ? (
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Situação" htmlFor="d-status" error={e.status}>
            <Select name="status" defaultValue={deliverable.status}>
              <option value="pendente">Pendente</option>
              <option value="entregue">Entregue</option>
            </Select>
          </Field>
          <Field label="Nota (0 a 10)" htmlFor="d-grade" error={e.grade} hint="Quando sair.">
            <Input name="grade" inputMode="decimal" defaultValue={deliverable.grade ?? ""} />
          </Field>
        </div>
      ) : null}
      <Field label="Região da jornada" htmlFor="d-region" error={e.region} hint="Opcional. Entregar faz a equipe avançar no mapa.">
        <Select name="region" defaultValue={deliverable?.region ?? ""}>
          <option value="">Nenhuma</option>
          {REGIONS.map((r) => (
            <option key={r.position} value={r.position}>
              {r.position}. {r.name}
            </option>
          ))}
        </Select>
      </Field>
      <Footer state={state} label={label} />
    </form>
  );
}

export function GuidanceForm<T>({
  action,
  session,
  subjects,
  label,
  onDone,
}: {
  action: Action<T>;
  session?: GuidanceSession;
  subjects: (Opt & { professor_name: string })[];
  label: string;
  onDone?: () => void;
}) {
  const [state, formAction] = useActionState(action, { ok: false });
  useActionFeedback(state, onDone);
  const e = state.fieldErrors ?? {};
  return (
    <form action={formAction} className="grid gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Professor(a)" htmlFor="g-prof" error={e.professor_name}>
          <Input name="professor_name" defaultValue={session?.professor_name} required maxLength={100} list="professores" />
        </Field>
        <Field label="Data e horário" htmlFor="g-at" error={e.meeting_at} hint="Horário de Brasília.">
          <Input type="datetime-local" name="meeting_at" defaultValue={session ? toLocalInput(session.meeting_at) : ""} required />
        </Field>
      </div>
      <datalist id="professores">
        {[...new Set(subjects.map((s) => s.professor_name).filter(Boolean))].map((p) => (
          <option key={p} value={p} />
        ))}
      </datalist>
      <SubjectSelect subjects={subjects} value={session?.subject_id} error={e.subject_id} />
      <Field label="Local ou link" htmlFor="g-loc" error={e.location} hint="Opcional. Sala, Meet, Teams...">
        <Input name="location" defaultValue={session?.location} maxLength={200} />
      </Field>
      <Field label="Anotações" htmlFor="g-notes" error={e.notes} hint="Opcional. O que foi conversado.">
        <Textarea name="notes" defaultValue={session?.notes} maxLength={10000} className="min-h-36" />
      </Field>
      <Footer state={state} label={label} />
    </form>
  );
}

export function LinkForm<T>({
  action,
  subjects,
  deliverables,
  label,
  onDone,
}: {
  action: Action<T>;
  subjects: Opt[];
  deliverables: { id: string; title: string }[];
  label: string;
  onDone?: () => void;
}) {
  const [state, formAction] = useActionState(action, { ok: false });
  useActionFeedback(state, onDone);
  const e = state.fieldErrors ?? {};
  return (
    <form action={formAction} className="grid gap-4">
      <Field label="Nome" htmlFor="l-title" error={e.title}>
        <Input name="title" required maxLength={140} placeholder="Ex.: Pasta de referências no Drive" />
      </Field>
      <Field label="Link" htmlFor="l-url" error={e.url} hint="Google Drive, Canva, Figma, artigos...">
        <Input name="url" type="url" required placeholder="https://" />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Tipo" htmlFor="l-cat" error={e.category}>
          <Select name="category" defaultValue="outro">
            {LINK_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {LINK_CATEGORY_LABELS[c]}
              </option>
            ))}
          </Select>
        </Field>
        <SubjectSelect subjects={subjects} error={e.subject_id} />
      </div>
      {deliverables.length ? (
        <Field label="Entregável" htmlFor="l-deliv" error={e.deliverable_id} hint="Opcional. O link aparece na página do entregável.">
          <Select name="deliverable_id" defaultValue="">
            <option value="">Nenhum</option>
            {deliverables.map((d) => (
              <option key={d.id} value={d.id}>
                {d.title}
              </option>
            ))}
          </Select>
        </Field>
      ) : null}
      <Footer state={state} label={label} />
    </form>
  );
}
