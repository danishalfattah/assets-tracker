import { describe, expect, it } from "vitest";
import {
  allocationPercent,
  categoryPnL,
  categoryTotals,
  monthOverMonthChange,
  resolveAssetPrice,
  resolveAssets,
} from "./asset-value";

const btc = {
  id: "1",
  category: "Crypto",
  name: "BTC SPOT",
  location: "Pluang",
  ticker: "bitcoin",
  priceSource: "api",
  qty: 0.00797781,
  manualPrice: 1200000000,
};

const cash = {
  id: "2",
  category: "Liquid Cash",
  name: "Cash",
  location: "Dompet",
  ticker: null,
  priceSource: "manual",
  qty: 1,
  manualPrice: 354000,
};

describe("resolveAssetPrice", () => {
  it("uses the live price when available for API assets", () => {
    const result = resolveAssetPrice(btc, { bitcoin: 1300000000 });
    expect(result).toEqual({ price: 1300000000, priceOrigin: "api" });
  });

  it("falls back to the manual price when the live fetch has no data", () => {
    const result = resolveAssetPrice(btc, {});
    expect(result).toEqual({ price: 1200000000, priceOrigin: "fallback" });
  });

  it("always uses the manual price for manual assets", () => {
    const result = resolveAssetPrice(cash, { bitcoin: 1300000000 });
    expect(result).toEqual({ price: 354000, priceOrigin: "manual" });
  });
});

describe("resolveAssets / categoryTotals / allocationPercent", () => {
  it("computes value, category totals and allocation percentages", () => {
    const resolved = resolveAssets([btc, cash], { bitcoin: 1276817316 });
    expect(resolved[0].value).toBeCloseTo(0.00797781 * 1276817316, 2);
    expect(resolved[1].value).toBe(354000);

    const totals = categoryTotals(resolved);
    expect(totals["Crypto"]).toBeCloseTo(10186205.95, 0);
    expect(totals["Liquid Cash"]).toBe(354000);

    const allocation = allocationPercent(totals);
    const sum = Object.values(allocation).reduce((a, b) => a + b, 0);
    expect(sum).toBeCloseTo(100, 5);
  });
});

describe("categoryPnL", () => {
  it("matches the excel crypto cost-basis example (18.37jt in, 11.71jt now)", () => {
    const result = categoryPnL(
      { Crypto: 11714505.39 },
      { Crypto: 18374293 }
    );
    expect(result).toHaveLength(1);
    expect(result[0].gain).toBeCloseTo(-6659787.61, 1);
    expect(result[0].gainPercent).toBeCloseTo(-36.245, 1);
  });

  it("does not divide by zero when nothing has been contributed yet", () => {
    const result = categoryPnL({ Saham: 1000 }, {});
    expect(result[0].gainPercent).toBe(0);
  });
});

describe("monthOverMonthChange", () => {
  it("computes diff and percent vs last month", () => {
    const result = monthOverMonthChange(25276932.02390463, 29469016.47);
    expect(result.diff).toBeCloseTo(4192084.45, 1);
    expect(result.percent).toBeCloseTo(16.58, 1);
  });
});
