"use client";

import { Cell, Pie, PieChart } from "recharts";
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { formatIDR } from "@/lib/format";

export function AllocationDonut({
  data,
}: {
  data: { category: string; value: number; percent: number; color: string }[];
}) {
  const config: ChartConfig = Object.fromEntries(
    data.map((row) => [row.category, { label: row.category, color: row.color }])
  );

  return (
    <div className="flex flex-wrap items-center justify-center gap-10">
      <ChartContainer config={config} className="h-56 w-56 shrink-0">
        <PieChart>
          <ChartTooltip
            content={
              <ChartTooltipContent
                hideLabel
                formatter={(value, name) => [
                  `${formatIDR(Number(value))} `,
                  ` ${name}`,
                ]}
              />
            }
          />
          <Pie
            data={data}
            dataKey="value"
            nameKey="category"
            innerRadius={56}
            outerRadius={88}
            strokeWidth={2}
            stroke="var(--card)"
          >
            {data.map((row) => (
              <Cell key={row.category} fill={row.color} />
            ))}
          </Pie>
        </PieChart>
      </ChartContainer>

      <div className="grid grid-cols-[auto_auto_auto] items-baseline gap-x-5 gap-y-3 text-sm">
        {data.map((row) => (
          <div key={row.category} className="col-span-3 grid grid-cols-subgrid items-baseline">
            <span className="flex items-center gap-2">
              <span
                className="size-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: row.color }}
              />
              <span className="text-foreground">{row.category}</span>
            </span>
            <span className="text-right text-muted-foreground tnum">
              {row.percent.toFixed(1)}%
            </span>
            <span className="text-right font-mono tnum">{formatIDR(row.value)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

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
