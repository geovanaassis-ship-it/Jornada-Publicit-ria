"use client";

import { useActionState, useTransition } from "react";
import { toast } from "sonner";
import { Trash2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Select, Textarea } from "@/components/ui/select";
import { Field, FormMessage } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { SubmitButton } from "@/components/forms/submit-button";
import { FormDialog } from "@/components/forms/form-dialog";
import { useActionFeedback } from "@/components/forms/use-action-feedback";
import type { ActionState } from "@/lib/types";
import { archiveEntry, createDeposit, createExpense, updateGoal } from "../actions";
import { CATEGORY_LABELS, EXPENSE_CATEGORIES, monthLabel } from "../model";

type Opt = { id: string; name: string };

function Footer({ state, label }: { state: ActionState; label: string }) {
  return (
    <>
      {!state.ok && <FormMessage message={state.message} />}
      <SubmitButton pendingText="Salvando..." className="w-full sm:w-auto sm:justify-self-start">
        {label}
      </SubmitButton>
    </>
  );
}

function DepositForm({ members, months, defaults, onDone }: { members: Opt[]; months: string[]; defaults: { member: string; month: string; today: string }; onDone: () => void }) {
  const [state, action] = useActionState(createDeposit, { ok: false });
  useActionFeedback(state, onDone);
  const e = state.fieldErrors ?? {};
  return (
    <form action={action} className="grid gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Quem depositou" htmlFor="d-member" error={e.profile_id}>
          <Select name="profile_id" defaultValue={defaults.member}>
            {members.map((m) => (
              <option key={m.id} value={m.id}>{m.name}</option>
            ))}
          </Select>
        </Field>
        <Field label="Mês de referência" htmlFor="d-month" error={e.month}>
          <Select name="month" defaultValue={defaults.month}>
            {months.map((m) => (
              <option key={m} value={m}>{monthLabel(m)}</option>
            ))}
          </Select>
        </Field>
        <Field label="Valor (R$)" htmlFor="d-amount" error={e.amount}>
          <Input name="amount" inputMode="decimal" required placeholder="30,00" />
        </Field>
        <Field label="Data do depósito" htmlFor="d-date" error={e.paid_on}>
          <Input name="paid_on" type="date" required defaultValue={defaults.today} />
        </Field>
      </div>
      <Field label="Observações" htmlFor="d-note" error={e.note}>
        <Textarea name="note" rows={2} maxLength={500} />
      </Field>
      <Footer state={state} label="Registrar depósito" />
    </form>
  );
}

function ExpenseForm({ members, today, onDone }: { members: Opt[]; today: string; onDone: () => void }) {
  const [state, action] = useActionState(createExpense, { ok: false });
  useActionFeedback(state, onDone);
  const e = state.fieldErrors ?? {};
  return (
    <form action={action} className="grid gap-4">
      <Field label="Descrição do gasto" htmlFor="g-desc" error={e.description}>
        <Input name="description" required maxLength={200} placeholder="Ex.: Impressão do book" />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Categoria" htmlFor="g-cat" error={e.category}>
          <Select name="category" defaultValue="outros">
            {EXPENSE_CATEGORIES.map((c) => (
              <option key={c} value={c}>{CATEGORY_LABELS[c]}</option>
            ))}
          </Select>
        </Field>
        <Field label="Valor (R$)" htmlFor="g-amount" error={e.amount}>
          <Input name="amount" inputMode="decimal" required placeholder="0,00" />
        </Field>
        <Field label="Data da compra" htmlFor="g-date" error={e.spent_on}>
          <Input name="spent_on" type="date" required defaultValue={today} />
        </Field>
        <Field label="Quem pagou" htmlFor="g-paid" error={e.paid_by}>
          <Select name="paid_by" defaultValue="">
            <option value="">Caixa do grupo</option>
            {members.map((m) => (
              <option key={m.id} value={m.id}>{m.name}</option>
            ))}
          </Select>
        </Field>
      </div>
      <Field label="Observações" htmlFor="g-note" error={e.note}>
        <Textarea name="note" rows={2} maxLength={500} />
      </Field>
      <Footer state={state} label="Registrar gasto" />
    </form>
  );
}

export function NewDepositDialog(props: { members: Opt[]; months: string[]; defaults: { member: string; month: string; today: string } }) {
  return <FormDialog title="Registrar depósito" triggerLabel="Depósito">{(done) => <DepositForm {...props} onDone={done} />}</FormDialog>;
}

export function NewExpenseDialog(props: { members: Opt[]; today: string }) {
  return (
    <FormDialog title="Registrar gasto" triggerLabel="Gasto" variant="secondary">
      {(done) => <ExpenseForm {...props} onDone={done} />}
    </FormDialog>
  );
}

export function GoalDialog({ goal }: { goal: number }) {
  return (
    <FormDialog title="Meta até o fim do TCC" triggerLabel="Mudar meta" variant="secondary">
      {(done) => <GoalForm goal={goal} onDone={done} />}
    </FormDialog>
  );
}

function GoalForm({ goal, onDone }: { goal: number; onDone: () => void }) {
  const [state, action] = useActionState(updateGoal, { ok: false });
  useActionFeedback(state, onDone);
  return (
    <form action={action} className="grid gap-4">
      <Field label="Meta (R$)" htmlFor="m-goal" error={state.fieldErrors?.amount}>
        <Input name="amount" inputMode="decimal" required defaultValue={String(goal).replace(".", ",")} />
      </Field>
      <Footer state={state} label="Salvar meta" />
    </form>
  );
}

export function ArchiveEntryButton({ kind, id, label }: { kind: "deposit" | "expense"; id: string; label: string }) {
  const [pending, start] = useTransition();
  return (
    <Button
      variant="ghost"
      size="icon"
      disabled={pending}
      aria-label={`Retirar ${label} das contas`}
      onClick={() => {
        if (!window.confirm(`Retirar "${label}" das contas? Ele continua no histórico.`)) return;
        start(async () => {
          const r = await archiveEntry(kind, id);
          if (r.ok) toast.success(r.message);
          else toast.error(r.message ?? "Não foi possível concluir.");
        });
      }}
    >
      <Trash2 aria-hidden />
    </Button>
  );
}
