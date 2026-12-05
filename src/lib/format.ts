const rupiah = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

export function formatIDR(value: number) {
  return rupiah.format(Math.round(value));
}

const rupiahCompact = new Intl.NumberFormat("id-ID", {
  notation: "compact",
  maximumFractionDigits: 1,
});

/** Short axis-label form, e.g. "Rp 24,1 jt". */
export function formatIDRCompact(value: number) {
  return `Rp ${rupiahCompact.format(value)}`;
}

export function formatPercent(value: number, digits = 1) {
  return `${value >= 0 ? "+" : ""}${value.toFixed(digits)}%`;
}

const dollar = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 2,
});

export function formatUSD(value: number) {
  return dollar.format(value);
}

export function formatQty(value: number) {
  return new Intl.NumberFormat("id-ID", { maximumFractionDigits: 8 }).format(
    value
  );
}
