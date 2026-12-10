import type { Metadata } from "next";
import { requireMember } from "@/lib/auth";
import { listMembers } from "@/features/profile/queries";
import { PageHeader } from "@/components/layout/page-header";
import { ProfileForm } from "@/features/profile/components/profile-form";
import { AvatarEditor } from "@/features/profile/components/avatar-editor";
import { ChangePasswordForm } from "@/components/forms/change-password-form";
import { MembersManager } from "@/features/accounts/components/members-manager";

export const metadata: Metadata = { title: "Configurações" };

function Section({ id, title, description, children }: { id: string; title: string; description?: string; children: React.ReactNode }) {
  return (
    <section aria-labelledby={id} className="rounded-panel border border-line bg-surface p-5 sm:p-6">
      <h2 id={id} className="text-xl font-bold">{title}</h2>
      {description ? <p className="mt-1 text-sm text-ink-soft">{description}</p> : null}
      <div className="mt-5">{children}</div>
    </section>
  );
}

export default async function SettingsPage() {
  const me = await requireMember();
  const members = me.can_manage_accounts ? await listMembers({ includeInactive: true }) : [];
  const managers = me.can_manage_accounts ? [] : (await listMembers()).filter((m) => m.can_manage_accounts);

  return (
    <>
      <PageHeader title="Configurações" />
      <div className="grid gap-6">
        <Section id="perfil" title="Meu perfil">
          <ProfileForm fullName={me.full_name} weeklyCapacity={me.weekly_capacity} />
        </Section>

        <Section id="avatar" title="Meu avatar" description="Monte o seu explorador. Ele aparece na barra lateral e no seu perfil.">
          <AvatarEditor initial={me.avatar} />
        </Section>

        <Section id="seguranca" title="Segurança">
          <div className="max-w-sm">
            <ChangePasswordForm />
          </div>
        </Section>

        <Section id="integrantes" title="Integrantes">
          {me.can_manage_accounts ? (
            <MembersManager members={members} meId={me.id} />
          ) : (
            <p className="text-ink-soft">
              Contas e senhas são administradas pelos gestores de contas:{" "}
              <strong className="text-ink">{managers.map((m) => m.full_name).join(" e ") || "nenhum definido"}</strong>.
              Fale com um deles para cadastrar alguém ou redefinir uma senha.
            </p>
          )}
        </Section>
      </div>
    </>
  );
}
