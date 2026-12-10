import { describe, expect, it } from "vitest";
import { escapeHtml, normalizeAppPassword, renderNotificationEmail, safeHref } from "@/features/notifications/model";

describe("avisos", () => {
  it("só aceita links internos do site", () => {
    expect(safeHref("/missoes/abc-123")).toBe("/missoes/abc-123");
    expect(safeHref("https://golpe.com")).toBe("/notificacoes");
    expect(safeHref("//golpe.com")).toBe("/notificacoes");
    expect(safeHref(null)).toBe("/notificacoes");
  });

  it("tira os espaços da senha de app do Google", () => {
    expect(normalizeAppPassword("abcd efgh ijkl mnop")).toBe("abcdefghijklmnop");
  });

  it("escapa HTML no corpo do e-mail", () => {
    expect(escapeHtml(`<b>"oi"</b> & 'tchau'`)).toBe("&lt;b&gt;&quot;oi&quot;&lt;/b&gt; &amp; &#39;tchau&#39;");
    const { html, text } = renderNotificationEmail(
      { title: "Mel comentou em: <script>", body: "Ficou ótimo", href: "/missoes/1" },
      "https://jornada.example",
    );
    expect(html).not.toContain("<script>");
    expect(html).toContain("https://jornada.example/missoes/1");
    expect(text).toContain("Abrir: https://jornada.example/missoes/1");
  });

  it("sem endereço do site, o e-mail sai sem link", () => {
    const { html, text } = renderNotificationEmail({ title: "Teste", body: null, href: "/x" }, null);
    expect(html).not.toContain("Abrir no site");
    expect(text).not.toContain("Abrir:");
  });
});
