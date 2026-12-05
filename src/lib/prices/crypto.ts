import "server-only";

/** CoinGecko coin ids, e.g. "bitcoin", "ethereum". Fetches IDR prices in one batched call.
 * The IDR and USD helpers deliberately request the exact same URL (both
 * currencies), so Next's fetch memoization/cache turns them into one call. */
export async function fetchCryptoPricesIDR(
  coinIds: string[]
): Promise<Record<string, number>> {
  if (coinIds.length === 0) return {};

  const url = `https://api.coingecko.com/api/v3/simple/price?ids=${encodeURIComponent(
    coinIds.join(",")
  )}&vs_currencies=idr,usd`;

  try {
    const res = await fetch(url, { next: { revalidate: 60 } });
    if (!res.ok) return {};
    const data = (await res.json()) as Record<string, { idr?: number }>;
    const prices: Record<string, number> = {};
    for (const id of coinIds) {
      const price = data[id]?.idr;
      if (typeof price === "number") prices[id] = price;
    }
    return prices;
  } catch {
    return {};
  }
}

/** USD prices, used only for the holdings table's dollar preview. */
export async function fetchCryptoPricesUSD(
  coinIds: string[]
): Promise<Record<string, number>> {
  if (coinIds.length === 0) return {};

  const url = `https://api.coingecko.com/api/v3/simple/price?ids=${encodeURIComponent(
    coinIds.join(",")
  )}&vs_currencies=idr,usd`;

  try {
    const res = await fetch(url, { next: { revalidate: 60 } });
    if (!res.ok) return {};
    const data = (await res.json()) as Record<string, { usd?: number }>;
    const prices: Record<string, number> = {};
    for (const id of coinIds) {
      const price = data[id]?.usd;
      if (typeof price === "number") prices[id] = price;
    }
    return prices;
  } catch {
    return {};
  }
}

/** Daily closing prices for the last `days`, used for the holdings table
 * sparkline. One request per coin (CoinGecko has no free batched history). */
export async function fetchCryptoSparklines(
  coinIds: string[],
  days = 7
): Promise<Record<string, number[]>> {
  const results = await Promise.all(
    coinIds.map(async (id) => {
      const url = `https://api.coingecko.com/api/v3/coins/${encodeURIComponent(
        id
      )}/market_chart?vs_currency=idr&days=${days}&interval=daily`;
      try {
        const res = await fetch(url, { next: { revalidate: 3600 } });
        if (!res.ok) return [id, null] as const;
        const data = (await res.json()) as { prices?: [number, number][] };
        const closes = (data.prices ?? []).map(([, price]) => price);
        return [id, closes.length > 0 ? closes : null] as const;
      } catch {
        return [id, null] as const;
      }
    })
  );

  const sparklines: Record<string, number[]> = {};
  for (const [id, closes] of results) {
    if (closes) sparklines[id] = closes;
  }
  return sparklines;
}
