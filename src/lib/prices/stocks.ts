import "server-only";

type YahooChartResponse = {
  chart: {
    result:
      | {
          meta: { regularMarketPrice?: number };
          indicators?: { quote?: { close?: (number | null)[] }[] };
        }[]
      | null;
    error: unknown;
  };
};

async function fetchYahooChart(ticker: string, range: string) {
  const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(
    ticker
  )}?range=${range}&interval=1d`;

  try {
    const res = await fetch(url, {
      next: { revalidate: 60 },
      headers: { "User-Agent": "Mozilla/5.0" },
    });
    if (!res.ok) return null;
    return (await res.json()) as YahooChartResponse;
  } catch {
    return null;
  }
}

async function fetchOneStockPrice(ticker: string): Promise<number | null> {
  const data = await fetchYahooChart(ticker, "5d");
  const price = data?.chart.result?.[0]?.meta.regularMarketPrice;
  return typeof price === "number" ? price : null;
}

/** IDX tickers formatted like "BBCA.JK". Fetched individually (no free batch
 * endpoint); failures for one ticker don't affect the others. */
export async function fetchStockPricesIDR(
  tickers: string[]
): Promise<Record<string, number>> {
  const results = await Promise.all(
    tickers.map(async (ticker) => [ticker, await fetchOneStockPrice(ticker)] as const)
  );

  const prices: Record<string, number> = {};
  for (const [ticker, price] of results) {
    if (price !== null) prices[ticker] = price;
  }
  return prices;
}

/** Recent daily closes per ticker, used for the holdings table sparkline. */
export async function fetchStockSparklines(
  tickers: string[],
  range = "5d"
): Promise<Record<string, number[]>> {
  const results = await Promise.all(
    tickers.map(async (ticker) => {
      const data = await fetchYahooChart(ticker, range);
      const closes = data?.chart.result?.[0]?.indicators?.quote?.[0]?.close
        ?.filter((c): c is number => typeof c === "number");
      return [ticker, closes && closes.length > 0 ? closes : null] as const;
    })
  );

  const sparklines: Record<string, number[]> = {};
  for (const [ticker, closes] of results) {
    if (closes) sparklines[ticker] = closes;
  }
  return sparklines;
}
