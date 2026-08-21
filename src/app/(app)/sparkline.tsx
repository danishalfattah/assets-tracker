"use client";

// Plain SVG, no charting library — kept out of dashboard-charts.tsx on
// purpose so holdings-table.tsx doesn't have to pull in recharts just for
// this.
export function Sparkline({
  data,
  positive,
}: {
  data: number[];
  positive: boolean;
}) {
  const width = 88;
  const height = 28;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;

  const points = data
    .map((v, i) => {
      const x = (i / (data.length - 1)) * width;
      const y = height - ((v - min) / range) * height;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");

  const color = positive ? "var(--color-chart-4)" : "var(--destructive)";

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      className="overflow-visible"
      aria-hidden="true"
    >
      <polyline points={points} fill="none" stroke={color} strokeWidth={1.5} />
    </svg>
  );
}
