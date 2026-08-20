"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { categoryTotals, grandTotal, type AssetLike } from "@/lib/asset-value";

export type UpdateState = { error?: string } | undefined;

function toNumber(value: FormDataEntryValue | null, fallback = 0) {
  const parsed = parseFloat(String(value ?? ""));
  return Number.isFinite(parsed) ? parsed : fallback;
}

export async function updateMonthly(
  _prevState: UpdateState,
  formData: FormData
): Promise<UpdateState> {
  const assets = await prisma.asset.findMany();
  if (assets.length === 0) {
    return { error: "Belum ada aset. Tambahkan aset dulu di Kelola aset." };
  }

  const updated: AssetLike[] = [];

  await prisma.$transaction(
    assets.map((asset) => {
      const qty = toNumber(formData.get(`qty-${asset.id}`), asset.qty);
      const price = toNumber(
        formData.get(`price-${asset.id}`),
        asset.manualPrice ?? 0
      );
      updated.push({ ...asset, qty, manualPrice: price });
      return prisma.asset.update({
        where: { id: asset.id },
        data: { qty, manualPrice: price },
      });
    })
  );

  const resolved = updated.map((a) => ({
    ...a,
    price: a.manualPrice ?? 0,
    value: a.qty * (a.manualPrice ?? 0),
  }));
  const totals = categoryTotals(resolved);
  const total = grandTotal(totals);

  const categories = [...new Set(assets.map((a) => a.category))];
  const contributionCreates = categories
    .map((category) => {
      const amount = toNumber(formData.get(`contribution-${category}`), 0);
      if (amount <= 0) return null;
      const note = String(formData.get(`contributionNote-${category}`) ?? "").trim();
      return { category, amount, note: note || null };
    })
    .filter((entry): entry is NonNullable<typeof entry> => entry !== null);

  const note = String(formData.get("note") ?? "").trim();

  await prisma.$transaction([
    ...contributionCreates.map((entry) =>
      prisma.contributionEntry.create({ data: entry })
    ),
    prisma.netWorthSnapshot.create({
      data: { totalValue: total, breakdown: totals, note: note || null },
    }),
  ]);

  revalidatePath("/");
  revalidatePath("/update");
  redirect("/");
}
