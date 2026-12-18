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
  const mine = balances.find((b) => b.profile_id === me.id);
  const coins = mine?.coins ?? 0;
  const vouchers = mine?.vouchers_left ?? 0;
  const owned = purchases
    .filter((p) => p.profile_id === me.id)
    .map((p) => itemById(p.item_id)?.id)
    .filter((id): id is ShopItemId => Boolean(id));

  return (
    <>
      <PageHeader
        title="Loja"
        description="Moedas vêm de missões concluídas, da ajuda a colegas, das entregas da equipe, das ideias aprovadas e dos depósitos na caixinha (1 moeda a cada R$ 10). A cada R$ 100 depositados você ganha um vale-roupa para pegar uma roupa, um calçado ou um acessório de graça."
      />
      <Shop avatar={me.avatar} coins={coins} vouchers={vouchers} owned={owned} />
    </>
  );
}
