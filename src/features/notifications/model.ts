export type NotificationKind =
  | "missao_atribuida"
  | "colaborador_adicionado"
  | "comentario"
  | "orientacao_marcada"
  | "prazo_missao"
  | "missao_atrasada"
  | "prazo_entregavel"
  | "orientacao_amanha"
  | "deposito_mes"
  | "vale_roupa"
  | "novidade"
  | "insignia";

export type EmailStatus = "pendente" | "enviando" | "enviado" | "falhou" | "sem_configuracao" | "desligado";

export type AppNotification = {
  id: string;
  kind: NotificationKind;
  title: string;
  body: string | null;
  href: string | null;
  read_at: string | null;
  email_status: EmailStatus;
  created_at: string;
};

/** Avisos de prazo aparecem com destaque. */
export function isReminder(kind: NotificationKind) {
  return kind === "prazo_missao" || kind === "missao_atrasada" || kind === "prazo_entregavel" || kind === "orientacao_amanha" || kind === "deposito_mes";
}

/** Só caminhos internos do site (nunca um endereço externo). */
export function safeHref(href: string | null): string {
  return href && /^\/[a-z0-9/_-]*$/.test(href) && !href.startsWith("//") ? href : "/notificacoes";
}

/** Senha de app do Google vem em blocos com espaços ("abcd efgh ..."). */
export function normalizeAppPassword(value: string) {
  return value.replace(/\s+/g, "");
}

export function escapeHtml(text: string) {
  return text.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

/** Corpo do e-mail de um aviso (HTML simples, que funciona em qualquer leitor). */
export function renderNotificationEmail(n: { title: string; body: string | null; href: string | null }, siteUrl: string | null) {
  const link = siteUrl ? `${siteUrl}${safeHref(n.href)}` : null;
  const text = [n.title, n.body, link ? `Abrir: ${link}` : null, "", "Uma Jornada Publicitária"].filter((l) => l !== null).join("\n");
  const html = `<!doctype html><html lang="pt-BR"><body style="margin:0;background:#f4f1e8;font-family:Arial,Helvetica,sans-serif;color:#1d2b3a">
<div style="max-width:520px;margin:0 auto;padding:24px">
<p style="margin:0 0 16px;font-size:13px;color:#5b6b7a">Uma Jornada Publicitária</p>
<div style="background:#ffffff;border:1px solid #d9d3c3;border-radius:12px;padding:20px">
<h1 style="margin:0 0 8px;font-size:18px;line-height:1.35">${escapeHtml(n.title)}</h1>
${n.body ? `<p style="margin:0 0 16px;font-size:15px;line-height:1.5;color:#3d4c5b">${escapeHtml(n.body)}</p>` : ""}
${link ? `<a href="${escapeHtml(link)}" style="display:inline-block;background:#2f6d8c;color:#ffffff;text-decoration:none;font-weight:bold;padding:10px 16px;border-radius:8px">Abrir no site</a>` : ""}
</div>
<p style="margin:16px 0 0;font-size:12px;color:#5b6b7a">Você recebe este aviso porque faz parte da equipe. Para parar de receber por e-mail, desligue em Configurações no site.</p>
</div></body></html>`;
  return { text, html };
}
