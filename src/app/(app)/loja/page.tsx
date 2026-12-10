import type { Metadata } from "next";
import { connection } from "next/server";
import { requireMember } from "@/lib/auth";
import { PageHeader } from "@/components/layout/page-header";
import { listBalances, listPurchases } from "@/features/gamification/queries";
import { itemById, type ShopItemId } from "@/components/avatar/items";
import { Shop } from "@/features/gamification/components/shop";

export const metadata: Metadata = { title: "Loja" };

export default async function ShopPage() {
  const me = await requireMember();
  await connection();
  const [balances, purchases] = await Promise.all([listBalances(), listPurchases()]);
  const coins = balances.find((b) => b.profile_id === me.id)?.coins ?? 0;
  const owned = purchases
    .filter((p) => p.profile_id === me.id)
    .map((p) => itemById(p.item_id)?.id)
    .filter((id): id is ShopItemId => Boolean(id));

  return (
    <>
      <PageHeader
        title="Loja"
        description="Moedas vêm de missões concluídas (mais para as maiores), da ajuda em missões de colegas e de cada entrega da equipe. Compre itens para o seu avatar."
      />
      <Shop avatar={me.avatar} coins={coins} owned={owned} />
    </>
  );
}
