import "server-only";

/** IDR per 1 USD, used to show the total net worth in USD too. Frankfurter
 * is a free ECB-backed rates API, no key needed. */
export async function fetchUsdIdrRate(): Promise<number | null> {
  try {
    const res = await fetch(
      "https://api.frankfurter.dev/v1/latest?base=USD&symbols=IDR",
      { next: { revalidate: 3600 } }
    );
    if (!res.ok) return null;
    const data = (await res.json()) as { rates?: { IDR?: number } };
    return typeof data.rates?.IDR === "number" ? data.rates.IDR : null;
  } catch {
    return null;
  }
}
