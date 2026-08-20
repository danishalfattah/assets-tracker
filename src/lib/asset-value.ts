export type AssetLike = {
  id: string;
  category: string;
  name: string;
  location: string;
  ticker: string | null;
  priceSource: string;
  qty: number;
  manualPrice: number | null;
};

export type ResolvedAsset = AssetLike & {
  price: number;
  value: number;
  priceOrigin: "manual" | "api" | "fallback";
  sparkline: number[] | null;
  changePercent: number | null;
  priceUsd: number | null;
};

/** Resolves the price to use for an asset: live API price when available,
 * otherwise the manual/last-known price. */
export function resolveAssetPrice(
  asset: AssetLike,
  livePrices: Record<string, number>
): { price: number; priceOrigin: ResolvedAsset["priceOrigin"] } {
  if (asset.priceSource === "api" && asset.ticker) {
    const live = livePrices[asset.ticker];
    if (live !== undefined && Number.isFinite(live)) {
      return { price: live, priceOrigin: "api" };
    }
    return { price: asset.manualPrice ?? 0, priceOrigin: "fallback" };
  }
  return { price: asset.manualPrice ?? 0, priceOrigin: "manual" };
}

/** % change from the first to the last point of a price series. */
export function sparklineChangePercent(
  series: number[] | null | undefined
): number | null {
  if (!series || series.length < 2) return null;
  const first = series[0];
  const last = series[series.length - 1];
  if (first === 0) return null;
  return ((last - first) / first) * 100;
}

export function resolveAssets(
  assets: AssetLike[],
  livePrices: Record<string, number>,
  sparklines: Record<string, number[]> = {},
  usdPrices: Record<string, number> = {}
): ResolvedAsset[] {
  return assets.map((asset) => {
    const { price, priceOrigin } = resolveAssetPrice(asset, livePrices);
    const sparkline = asset.ticker ? (sparklines[asset.ticker] ?? null) : null;
    const priceUsd = asset.ticker ? (usdPrices[asset.ticker] ?? null) : null;
    return {
      ...asset,
      price,
      value: asset.qty * price,
      priceOrigin,
      priceUsd,
      sparkline,
      changePercent: sparklineChangePercent(sparkline),
    };
  });
}

export function categoryTotals(
  valued: { category: string; value: number }[]
): Record<string, number> {
  const totals: Record<string, number> = {};
  for (const asset of valued) {
    totals[asset.category] = (totals[asset.category] ?? 0) + asset.value;
  }
  return totals;
}

export function grandTotal(totals: Record<string, number>): number {
  return Object.values(totals).reduce((sum, v) => sum + v, 0);
}

export function allocationPercent(
  totals: Record<string, number>
): Record<string, number> {
  const total = grandTotal(totals);
  const percentages: Record<string, number> = {};
  for (const [category, value] of Object.entries(totals)) {
    percentages[category] = total === 0 ? 0 : (value / total) * 100;
  }
  return percentages;
}

export type CategoryPnL = {
  category: string;
  current: number;
  contributed: number;
  gain: number;
  gainPercent: number;
};

/** Compares current category value against total contributed for that
 * category, generalizing the Excel's crypto-only top-up tracker. */
export function categoryPnL(
  totals: Record<string, number>,
  contributedByCategory: Record<string, number>
): CategoryPnL[] {
  const categories = new Set([
    ...Object.keys(totals),
    ...Object.keys(contributedByCategory),
  ]);
  return [...categories].map((category) => {
    const current = totals[category] ?? 0;
    const contributed = contributedByCategory[category] ?? 0;
    const gain = current - contributed;
    const gainPercent = contributed === 0 ? 0 : (gain / contributed) * 100;
    return { category, current, contributed, gain, gainPercent };
  });
}

export function monthOverMonthChange(previous: number, current: number) {
  const diff = current - previous;
  const percent = previous === 0 ? 0 : (diff / previous) * 100;
  return { diff, percent };
}
