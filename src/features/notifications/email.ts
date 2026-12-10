import "server-only";
import nodemailer, { type Transporter } from "nodemailer";
import { normalizeAppPassword } from "./model";

// Envio pelo Gmail (USCS) com senha de app. As variáveis ficam só na Vercel:
//   GMAIL_USER         endereço que envia
//   GMAIL_APP_PASSWORD senha de app gerada no Google (não é a senha da conta)

export function emailSender(): string | null {
  return process.env.GMAIL_USER?.trim() || null;
}

export function isEmailConfigured(): boolean {
  return Boolean(emailSender() && process.env.GMAIL_APP_PASSWORD?.trim());
}

/** Endereço público do site, para os links dos e-mails. */
export function siteUrl(): string | null {
  const explicit = process.env.APP_URL?.trim();
  if (explicit) return explicit.replace(/\/$/, "");
  const prod = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  return prod ? `https://${prod}` : null;
}

let transporter: Transporter | null = null;

function getTransporter() {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 465,
      secure: true,
      auth: { user: emailSender()!, pass: normalizeAppPassword(process.env.GMAIL_APP_PASSWORD ?? "") },
    });
  }
  return transporter;
}

export type SendResult = { ok: true } | { ok: false; error: string };

export async function sendEmail(message: { to: string; subject: string; text: string; html: string }): Promise<SendResult> {
  if (!isEmailConfigured()) return { ok: false, error: "E-mail não configurado (faltam GMAIL_USER e GMAIL_APP_PASSWORD)." };
  try {
    await getTransporter().sendMail({
      from: { name: "Uma Jornada Publicitária", address: emailSender()! },
      to: message.to,
      subject: message.subject,
      text: message.text,
      html: message.html,
    });
    return { ok: true };
  } catch (err) {
    const e = err as { code?: string; responseCode?: number; message?: string };
    // Mensagem curta e sem dados sensíveis.
    const error =
      e.code === "EAUTH" || e.responseCode === 535
        ? "O Gmail recusou o login. Confira GMAIL_USER e a senha de app."
        : `Falha no envio (${e.code ?? e.responseCode ?? "erro"}).`;
    console.error("[email]", e.code, e.responseCode, e.message);
    return { ok: false, error };
  }
}
