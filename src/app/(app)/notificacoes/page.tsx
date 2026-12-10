import type { Metadata } from "next";
import { Bell, CalendarClock } from "lucide-react";
import { requireMember } from "@/lib/auth";
import { PageHeader } from "@/components/layout/page-header";
import { listMyNotifications } from "@/features/notifications/queries";
import { openNotification } from "@/features/notifications/actions";
import { isReminder } from "@/features/notifications/model";
import { MarkAllReadButton } from "@/features/notifications/components/notification-controls";

export const metadata: Metadata = { title: "Avisos" };

const when = new Intl.DateTimeFormat("pt-BR", {
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "America/Sao_Paulo",
});

export default async function NotificationsPage() {
  await requireMember();
  const items = await listMyNotifications();
  const unread = items.filter((n) => !n.read_at).length;

  return (
    <>
      <PageHeader title="Avisos" description="Missões passadas para você, comentários, orientações e lembretes de prazo.">
        {unread ? <MarkAllReadButton /> : null}
      </PageHeader>
      {items.length === 0 ? (
        <div className="rounded-panel border-2 border-dashed border-line p-8 text-center">
          <h2 className="text-xl font-bold">Nenhum aviso por enquanto</h2>
          <p className="mt-1 text-ink-soft">Quando alguém passar uma missão para você, comentar ou marcar uma orientação, aparece aqui.</p>
        </div>
      ) : (
        <ul className="divide-y divide-line overflow-hidden rounded-panel border border-line bg-surface">
          {items.map((n) => {
            const Icon = isReminder(n.kind) ? CalendarClock : Bell;
            return (
              <li key={n.id}>
                <form action={openNotification.bind(null, n.id)}>
                  <button
                    type="submit"
                    className={`flex w-full items-start gap-3 px-4 py-3.5 text-left hover:bg-paper ${n.read_at ? "" : "bg-ocean-tint/40"}`}
                  >
                    <Icon className={`mt-0.5 size-5 shrink-0 ${isReminder(n.kind) ? "text-signal" : "text-ocean"}`} aria-hidden />
                    <span className="min-w-0 flex-1">
                      <span className={`block ${n.read_at ? "" : "font-bold"}`}>{n.title}</span>
                      {n.body ? <span className="mt-0.5 block text-sm text-ink-soft">{n.body}</span> : null}
                      <span className="mt-1 block text-xs text-ink-soft">{when.format(new Date(n.created_at))}</span>
                    </span>
                    {n.read_at ? null : (
                      <span className="mt-1.5 size-2.5 shrink-0 rounded-full bg-ocean">
                        <span className="sr-only">Não lido</span>
                      </span>
                    )}
                  </button>
                </form>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
