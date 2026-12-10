"use client";

import { useActionState, useEffect, useRef } from "react";
import { addComment } from "@/features/missions/actions";
import type { MissionComment } from "@/features/missions/queries";
import type { MemberLite } from "@/features/missions/member-lite";
import { ExplorerAvatar } from "@/components/avatar/explorer-avatar";
import { Textarea } from "@/components/ui/select";
import { Field, FormMessage } from "@/components/ui/field";
import { SubmitButton } from "@/components/forms/submit-button";

const when = new Intl.DateTimeFormat("pt-BR", {
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "America/Sao_Paulo",
});

export function CommentsSection({
  missionId,
  comments,
  names,
  members,
}: {
  missionId: string;
  comments: MissionComment[];
  names: Record<string, string>;
  members: MemberLite[];
}) {
  const [state, action] = useActionState(addComment.bind(null, missionId), { ok: false });
  const formRef = useRef<HTMLFormElement>(null);
  const avatars = new Map(members.map((m) => [m.id, m.avatar]));

  useEffect(() => {
    if (state.ok) formRef.current?.reset();
  }, [state]);

  return (
    <section aria-labelledby="comentarios">
      <h2 id="comentarios" className="mb-3 text-xl font-bold">Comentários</h2>
      {comments.length === 0 ? (
        <p className="mb-4 text-sm text-ink-soft">Nenhum comentário ainda.</p>
      ) : (
        <ul className="mb-4 grid gap-3">
          {comments.map((c) => {
            const avatar = c.author_id ? avatars.get(c.author_id) : undefined;
            return (
              <li key={c.id} className="flex gap-3">
                {avatar ? <ExplorerAvatar appearance={avatar} size={32} title="" /> : <span className="size-8 shrink-0 rounded-full bg-paper-deep" />}
                <div className="min-w-0 flex-1 rounded-chip border border-line bg-surface px-3 py-2">
                  <p className="text-sm">
                    <strong>{c.author_id ? (names[c.author_id] ?? "Ex-integrante") : "Ex-integrante"}</strong>{" "}
                    <time dateTime={c.created_at} className="text-ink-soft">{when.format(new Date(c.created_at))}</time>
                  </p>
                  <p className="mt-1 whitespace-pre-wrap break-words">{c.body}</p>
                </div>
              </li>
            );
          })}
        </ul>
      )}
      <form ref={formRef} action={action} className="grid gap-3">
        <Field label="Novo comentário" htmlFor="c-body" error={state.fieldErrors?.body} hint="Comentários não podem ser editados depois.">
          <Textarea name="body" maxLength={2000} className="min-h-20" required />
        </Field>
        {!state.ok && <FormMessage message={state.message} />}
        <SubmitButton pendingText="Publicando..." variant="secondary" className="justify-self-start">
          Comentar
        </SubmitButton>
      </form>
    </section>
  );
}
