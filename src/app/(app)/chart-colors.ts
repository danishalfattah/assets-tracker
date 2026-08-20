// Plain data, intentionally NOT in a "use client" file: Next.js turns every
// export of a "use client" module into a client reference, which breaks
// when a Server Component reads a plain constant (not a component) from it.
export const CATEGORY_COLORS = [
  "var(--color-chart-1)",
  "var(--color-chart-2)",
  "var(--color-chart-3)",
  "var(--color-chart-4)",
  "var(--color-chart-5)",
];
