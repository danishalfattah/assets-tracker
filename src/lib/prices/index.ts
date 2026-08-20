import "server-only";
import { fetchCryptoPricesIDR, fetchCryptoPricesUSD, fetchCryptoSparklines } from "./crypto";
import { fetchStockPricesIDR, fetchStockSparklines } from "./stocks";

export { fetchUsdIdrRate } from "./fx";

/** A ticker containing a dot (e.g. "BBCA.JK") is a Yahoo Finance stock/ETF
 * symbol; anything else (e.g. "bitcoin") is treated as a CoinGecko coin id. */
function isStockTicker(ticker: string) {
  return ticker.includes(".");
}

/** Fetches live prices for every given ticker, routing to the right provider.
 * Never throws — a failed ticker is simply absent from the result, so callers
 * can fall back to the asset's stored manual price. */
export async function fetchLivePricesIDR(
  tickers: string[]
): Promise<Record<string, number>> {
  const unique = [...new Set(tickers)];
  const stockTickers = unique.filter(isStockTicker);
  const cryptoIds = unique.filter((t) => !isStockTicker(t));

  const [stockPrices, cryptoPrices] = await Promise.all([
    fetchStockPricesIDR(stockTickers),
    fetchCryptoPricesIDR(cryptoIds),
  ]);

  return { ...stockPrices, ...cryptoPrices };
}

/** Recent price history per ticker for holdings table sparklines. Manual
 * assets (no ticker) simply won't have an entry. */
export async function fetchSparklines(
  tickers: string[]
): Promise<Record<string, number[]>> {
  const unique = [...new Set(tickers)];
  const stockTickers = unique.filter(isStockTicker);
  const cryptoIds = unique.filter((t) => !isStockTicker(t));

  const [stockSparklines, cryptoSparklines] = await Promise.all([
    fetchStockSparklines(stockTickers),
    fetchCryptoSparklines(cryptoIds),
  ]);

  return { ...stockSparklines, ...cryptoSparklines };
}

/** USD prices for crypto tickers only, used for the holdings table's dollar
 * preview (stocks/ETFs are already IDR-native, no USD preview needed). */
export async function fetchCryptoUsdPrices(
  tickers: string[]
): Promise<Record<string, number>> {
  const cryptoIds = [...new Set(tickers)].filter((t) => !isStockTicker(t));
  return fetchCryptoPricesUSD(cryptoIds);
}
