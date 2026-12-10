"use client";

import { useActionState, useState, useTransition } from "react";
import { toast } from "sonner";
import { AtSign, KeyRound, Plus, ShieldCheck, UserX, UserCheck } from "lucide-react";
import { createMember, renameMember, resetPassword, setMemberActive, setMemberManager } from "@/features/accounts/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field, FormMessage } from "@/components/ui/field";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { SubmitButton } from "@/components/forms/submit-button";
import { ExplorerAvatar } from "@/components/avatar/explorer-avatar";
import type { ActionState } from "@/lib/types";
import type { Profile } from "@/lib/types";

function RenameDialog({ member }: { member: Profile }) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="secondary" size="sm">
          <AtSign aria-hidden /> Alterar nickname
        </Button>
      </DialogTrigger>
      <DialogContent title={`Alterar o nickname de ${member.full_name}`} description="É o nome usado para entrar. A senha continua a mesma.">
        {open ? <RenameForm member={member} onDone={() => setOpen(false)} /> : null}
      </DialogContent>
    </Dialog>
  );
}

function RenameForm({ member, onDone }: { member: Profile; onDone: () => void }) {
  const [state, action] = useActionState<ActionState, FormData>(
    async (prev, fd) => {
      const result = await renameMember(member.id, prev, fd);
      if (result.ok) {
        toast.success(result.message ?? "Nickname alterado.");
        onDone();
      }
      return result;
    },
    { ok: false },
  );
  return (
    <form action={action} className="grid gap-4">
      <Field label="Novo nickname" htmlFor={`rename-${member.id}`} error={state.fieldErrors?.nickname} hint="Letras sem acento, números, ponto ou _.">
        <Input id={`rename-${member.id}`} name="nickname" defaultValue={member.nickname} autoComplete="off" autoCapitalize="none" required />
      </Field>
      {!state.ok && state.message ? <FormMessage message={state.message} /> : null}
      <SubmitButton pendingText="Salvando...">Salvar nickname</SubmitButton>
    </form>
  );
}

function TempPasswordNotice({ nickname, password }: { nickname: string; password: string }) {
  return (
    <div className="grid gap-2 rounded-chip bg-buoy-tint p-4">
      <p className="text-sm">
        Passe estes dados para <strong>@{nickname}</strong>. A senha provisória aparece só agora e
        precisa ser trocada no primeiro acesso.
      </p>
      <p className="font-display text-xl font-bold break-all select-all">{password}</p>
      <Button
        type="button"
        variant="secondary"
        size="sm"
        className="justify-self-start"
        onClick={() => navigator.clipboard.writeText(password).then(() => toast.success("Senha copiada."))}
      >
        Copiar senha
      </Button>
    </div>
  );
}

function AddMemberDialog() {
  const [open, setOpen] = useState(false);
  const [state, action] = useActionState(createMember, { ok: false });
  const [formKey, setFormKey] = useState(0);
  const e = state.fieldErrors ?? {};

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) setFormKey((k) => k + 1);
      }}
    >
      <DialogTrigger asChild>
        <Button>
          <Plus aria-hidden /> Adicionar integrante
        </Button>
      </DialogTrigger>
      <DialogContent title="Adicionar integrante" description="A conta é criada com uma senha provisória.">
        <AddMemberBody key={formKey} state={state} action={action} errors={e} />
      </DialogContent>
    </Dialog>
  );
}

function AddMemberBody({
  state,
  action,
  errors: e,
}: {
  state: Awaited<ReturnType<typeof createMember>>;
  action: (formData: FormData) => void;
  errors: Record<string, string>;
}) {
  const [submitted, setSubmitted] = useState(false);
  if (submitted && state.ok && state.data) {
    return <TempPasswordNotice nickname={state.data.nickname} password={state.data.tempPassword} />;
  }
  return (
    <form action={(fd) => { setSubmitted(true); action(fd); }} className="grid gap-4">
      <Field label="Nome completo" htmlFor="new-fullName" error={submitted ? e.fullName : undefined}>
        <Input name="fullName" required />
      </Field>
      <Field label="Nickname" htmlFor="new-nickname" error={submitted ? e.nickname : undefined} hint="Usado para entrar.">
        <Input name="nickname" autoCapitalize="none" spellCheck={false} required />
      </Field>
      <Field label="E-mail da faculdade" htmlFor="new-email" error={submitted ? e.email : undefined} hint="Recebe os avisos de tarefas.">
        <Input name="email" type="email" required />
      </Field>
      {submitted && !state.ok && <FormMessage message={state.message} />}
      <SubmitButton pendingText="Criando...">Criar conta</SubmitButton>
    </form>
  );
}

function MemberRow({ member, meId, managerCount }: { member: Profile; meId: string; managerCount: number }) {
  const [pending, startTransition] = useTransition();
  const [tempPassword, setTempPassword] = useState<string | null>(null);
  const isMe = member.id === meId;

  function run<T>(fn: () => Promise<{ ok: boolean; message?: string; data?: T }>, onOk?: (data?: T) => void) {
    startTransition(async () => {
      const result = await fn();
      if (!result.ok) toast.error(result.message ?? "Não foi possível concluir.");
      else {
        if (result.message) toast.success(result.message);
        onOk?.(result.data);
      }
    });
  }

  return (
    <li className="grid gap-3 rounded-panel border border-line bg-surface p-4">
      <div className="flex items-center gap-3">
        <ExplorerAvatar appearance={member.avatar} size={44} title="" />
        <div className="min-w-0 flex-1">
          <p className="truncate font-bold">
            {member.full_name} {isMe ? <span className="font-normal text-ink-soft">(você)</span> : null}
          </p>
          <p className="truncate text-sm text-ink-soft">
            @{member.nickname} · {member.email}
          </p>
          <p className="mt-0.5 flex flex-wrap gap-1.5 text-xs">
            {member.can_manage_accounts && <span className="rounded-full bg-ocean-tint px-2 py-0.5 font-bold text-ocean-deep">Gestor de contas</span>}
            {!member.is_active && <span className="rounded-full bg-signal-tint px-2 py-0.5 font-bold text-signal">Desativado</span>}
            {member.is_active && member.must_change_password && <span className="rounded-full bg-buoy-tint px-2 py-0.5 font-bold text-ink">Senha provisória</span>}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <RenameDialog member={member} />
        {!isMe && (
          <>
          {member.is_active && (
            <Dialog onOpenChange={(open) => !open && setTempPassword(null)}>
              <DialogTrigger asChild>
                <Button variant="secondary" size="sm" disabled={pending}>
                  <KeyRound aria-hidden /> Redefinir senha
                </Button>
              </DialogTrigger>
              <DialogContent title={`Redefinir a senha de @${member.nickname}?`} description="A senha atual deixa de funcionar e uma senha provisória é criada.">
                {tempPassword ? (
                  <TempPasswordNotice nickname={member.nickname} password={tempPassword} />
                ) : (
                  <Button variant="danger" disabled={pending} onClick={() => run(() => resetPassword(member.id), (d) => setTempPassword(d?.tempPassword ?? null))}>
                    {pending ? "Redefinindo..." : "Redefinir senha"}
                  </Button>
                )}
              </DialogContent>
            </Dialog>
          )}

          {member.is_active && (member.can_manage_accounts || managerCount < 2) && (
            <Button
              variant="secondary"
              size="sm"
              disabled={pending}
              onClick={() => run(() => setMemberManager(member.id, !member.can_manage_accounts))}
            >
              <ShieldCheck aria-hidden /> {member.can_manage_accounts ? "Remover de gestor" : "Tornar gestor"}
            </Button>
          )}

          <Button variant="ghost" size="sm" disabled={pending} onClick={() => run(() => setMemberActive(member.id, !member.is_active))}>
            {member.is_active ? <><UserX aria-hidden /> Desativar</> : <><UserCheck aria-hidden /> Reativar</>}
          </Button>
          </>
        )}
      </div>
    </li>
  );
}

export function MembersManager({ members, meId }: { members: Profile[]; meId: string }) {
  const managerCount = members.filter((m) => m.can_manage_accounts && m.is_active).length;


  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-ink-soft">
          {managerCount} de 2 gestores de contas. Só os gestores criam contas, redefinem senhas e
          desativam integrantes.
        </p>
        <AddMemberDialog />
      </div>
      <ul className="grid gap-3">
        {members.map((m) => (
          <MemberRow key={m.id} member={m} meId={meId} managerCount={managerCount} />
        ))}
      </ul>
    </div>
  );
}
