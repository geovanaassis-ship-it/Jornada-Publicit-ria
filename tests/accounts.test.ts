import { describe, expect, it } from "vitest";
import { changePasswordSchema, loginSchema, newMemberSchema, passwordSchema, setupSchema } from "@/features/accounts/schemas";
import { generateTempPassword } from "@/features/accounts/temp-password";
import { DEFAULT_APPEARANCE, normalizeAppearance } from "@/components/avatar/appearance";

describe("nickname", () => {
  it("normaliza para minúsculas e remove espaços", () => {
    const r = loginSchema.parse({ nickname: "  Ana.Silva ", password: "x" });
    expect(r.nickname).toBe("ana.silva");
  });
  it.each(["ab", "com espaço", "joão", "a".repeat(25), "ana@1"])("rejeita %s", (nickname) => {
    expect(newMemberSchema.safeParse({ nickname, fullName: "Ana", email: "a@uscs.br" }).success).toBe(false);
  });
});

describe("senhas", () => {
  it("exige confirmação igual na configuração inicial", () => {
    const r = setupSchema.safeParse({
      setupCode: "x", nickname: "ana", fullName: "Ana", email: "a@uscs.br", password: "12345678", confirm: "87654321",
    });
    expect(r.success).toBe(false);
  });
  it("não aceita nova senha igual à atual", () => {
    const r = changePasswordSchema.safeParse({ current: "abcdefgh", password: "abcdefgh", confirm: "abcdefgh" });
    expect(r.success).toBe(false);
  });
  it("gera senha provisória no formato palavra-número-palavra", () => {
    for (let i = 0; i < 50; i++) {
      const p = generateTempPassword();
      expect(p).toMatch(/^[a-z]+-\d{4}-[a-z]+$/);
      expect(p.length).toBeGreaterThanOrEqual(8);
    }
  });
});

describe("aparência do avatar", () => {
  it("usa o padrão para valores inválidos", () => {
    expect(normalizeAppearance(null)).toEqual(DEFAULT_APPEARANCE);
    expect(normalizeAppearance({ skin: 99, hairStyle: "moicano", hairColor: -1, outfit: "2" })).toEqual(DEFAULT_APPEARANCE);
  });
  it("mantém valores válidos", () => {
    expect(normalizeAppearance({ skin: 3, hairStyle: "coque", hairColor: 0, outfit: 5 }))
      .toEqual({ skin: 3, hairStyle: "coque", hairColor: 0, outfit: 5, hat: null, glasses: null, back: null });
  });
  it("aceita item da loja só no lugar certo", () => {
    const a = normalizeAppearance({ skin: 0, hairStyle: "coque", hairColor: 0, outfit: 0, hat: "capelo", glasses: "mochila", back: "inventado" });
    expect([a.hat, a.glasses, a.back]).toEqual(["capelo", null, null]);
  });
});

describe("tamanho da senha", () => {
  it("aceita 6 caracteres e recusa 5", () => {
    expect(passwordSchema.safeParse("abc123").success).toBe(true);
    expect(passwordSchema.safeParse("abc12").success).toBe(false);
  });
});
