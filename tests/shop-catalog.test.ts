import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { SHOP_ITEMS, validItemFor } from "@/components/avatar/items";
import { DEFAULT_APPEARANCE, normalizeAppearance } from "@/components/avatar/appearance";

const dir = join(__dirname, "..", "supabase", "migrations");
const sql = readdirSync(dir).map((f) => readFileSync(join(dir, f), "utf8")).join("\n");

describe("catálogo da loja", () => {
  it("todo item do site está no banco com o mesmo lugar e preço", () => {
    for (const item of SHOP_ITEMS) {
      const until = "until" in item ? `,\\s*date '${item.until}'` : "";
      const row = new RegExp(`\\('${item.id}',\\s*'[^']+',\\s*'${item.slot}',\\s*${item.price}${until}\\)`);
      expect(sql, item.id).toMatch(row);
    }
  });

  it("ids são únicos e aceitos pelo banco", () => {
    const ids = SHOP_ITEMS.map((i) => i.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(id).toMatch(/^[a-z_]{2,40}$/);
  });

  it("peça de Natal some do avatar depois de 5 de janeiro", () => {
    expect(validItemFor("hat", "gorro_natal", "2027-01-05")).toBe("gorro_natal");
    expect(validItemFor("hat", "gorro_natal", "2027-01-06")).toBeNull();
    expect(validItemFor("hat", "boina", "2030-01-01")).toBe("boina");
  });

  it("roupa só entra no lugar certo", () => {
    const a = normalizeAppearance({ ...DEFAULT_APPEARANCE, top: "cardiga_lacos", bottom: "cardiga_lacos", hair: "liso_franja", shoes: "boina" });
    expect([a.top, a.bottom, a.hair, a.shoes]).toEqual(["cardiga_lacos", null, "liso_franja", null]);
  });
});
