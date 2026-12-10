"use client";

import { FormDialog } from "@/components/forms/form-dialog";
import { createDeliverable, createGuidance, createLink, createSubject } from "@/features/academic/actions";
import { DeliverableForm, GuidanceForm, LinkForm, SubjectForm } from "./forms";

type Opt = { id: string; name: string; professor_name: string };

export function NewSubjectDialog() {
  return (
    <FormDialog title="Nova disciplina" triggerLabel="Nova disciplina">
      {(done) => <SubjectForm action={createSubject} label="Criar disciplina" onDone={done} />}
    </FormDialog>
  );
}

export function NewDeliverableDialog({ subjects, defaultSubjectId, variant }: { subjects: Opt[]; defaultSubjectId?: string; variant?: "primary" | "secondary" }) {
  return (
    <FormDialog title="Novo entregável" triggerLabel="Novo entregável" variant={variant} wide>
      {(done) => (
        <DeliverableForm action={createDeliverable} subjects={subjects} defaultSubjectId={defaultSubjectId} label="Criar entregável" onDone={done} />
      )}
    </FormDialog>
  );
}

export function NewGuidanceDialog({ subjects }: { subjects: Opt[] }) {
  return (
    <FormDialog title="Registrar orientação" triggerLabel="Registrar orientação" wide>
      {(done) => <GuidanceForm action={createGuidance} subjects={subjects} label="Registrar" onDone={done} />}
    </FormDialog>
  );
}

export function NewLinkDialog({ subjects, deliverables }: { subjects: Opt[]; deliverables: { id: string; title: string }[] }) {
  return (
    <FormDialog title="Adicionar link" triggerLabel="Adicionar link">
      {(done) => <LinkForm action={createLink} subjects={subjects} deliverables={deliverables} label="Adicionar" onDone={done} />}
    </FormDialog>
  );
}
