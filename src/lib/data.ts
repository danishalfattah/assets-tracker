import "server-only";
import { prisma } from "@/lib/prisma";
import {
  fetchCryptoUsdPrices,
  fetchLivePricesIDR,
  fetchSparklines,
  fetchUsdIdrRate,
} from "@/lib/prices";
import {
  allocationPercent,
  categoryPnL,
  categoryTotals,
  grandTotal,
  resolveAssets,
  type ResolvedAsset,
} from "@/lib/asset-value";

export async function getResolvedAssets(
  options: { withSparklines?: boolean; withUsdPreview?: boolean } = {}
): Promise<{
  assets: ResolvedAsset[];
  totals: Record<string, number>;
  total: number;
  allocation: Record<string, number>;
}> {
  const assets = await prisma.asset.findMany({ orderBy: { category: "asc" } });
  const tickers = assets
    .filter((a) => a.priceSource === "api" && a.ticker)
    .map((a) => a.ticker as string);

  const [livePrices, sparklines, usdPrices] = await Promise.all([
    fetchLivePricesIDR(tickers),
    options.withSparklines ? fetchSparklines(tickers) : Promise.resolve({}),
    options.withUsdPreview ? fetchCryptoUsdPrices(tickers) : Promise.resolve({}),
  ]);
  const resolved = resolveAssets(assets, livePrices, sparklines, usdPrices);
  const totals = categoryTotals(resolved);

  return {
    assets: resolved,
    totals,
    total: grandTotal(totals),
    allocation: allocationPercent(totals),
  };
}

export async function getContributedByCategory(): Promise<
  Record<string, number>
> {
  const grouped = await prisma.contributionEntry.groupBy({
    by: ["category"],
    _sum: { amount: true },
  });
  const result: Record<string, number> = {};
  for (const row of grouped) {
    result[row.category] = row._sum.amount ?? 0;
  }
  return result;
}

export async function getCategoryPnL(totals: Record<string, number>) {
  const contributed = await getContributedByCategory();
  return categoryPnL(totals, contributed);
}

export async function getPreviousSnapshot() {
  return prisma.netWorthSnapshot.findFirst({ orderBy: { date: "desc" } });
}

export async function getGoal() {
  return prisma.goal.findFirst();
}

export async function getUsdIdrRate(): Promise<number | null> {
  return fetchUsdIdrRate();
}
