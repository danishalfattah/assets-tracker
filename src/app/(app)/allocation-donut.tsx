"use client";

import { useState } from "react";
import { formatIDR } from "@/lib/format";
import { cn } from "@/lib/utils";

type Slice = { category: string; value: number; percent: number; color: string };

const SIZE = 224;
const RADIUS = 72; // middle of the ring: (outer 88 + inner 56) / 2
const STROKE = 32;
const GAP = 0.6; // in pathLength units (0-100), separates adjacent slices

/** Plain-SVG donut. Replaces a recharts PieChart: same look, but renders on
 * the server with zero chart-library JS, so there's no lazy-load placeholder
 * and no layout shift when it appears. */
export function AllocationDonut({ data }: { data: Slice[] }) {
  const [active, setActive] = useState<string | null>(null);

  const drawable = data.filter((row) => row.value > 0);
  const sum = drawable.reduce((acc, row) => acc + row.value, 0);
  const total = data.reduce((acc, row) => acc + row.value, 0);
  const gap = drawable.length > 1 ? GAP : 0;

  const shares = drawable.map((row) => (row.value / sum) * 100);
  const arcs = drawable.map((row, i) => ({
    row,
    start: shares.slice(0, i).reduce((acc, s) => acc + s, 0),
    length: Math.max(shares[i] - gap, 0.01),
  }));

  const activeRow = data.find((row) => row.category === active);

  return (
    <div className="flex flex-wrap items-center justify-center gap-10">
      <div className="relative size-56 shrink-0">
        <svg
          viewBox={`0 0 ${SIZE} ${SIZE}`}
          className="size-full -rotate-90"
          role="img"
          aria-label="Alokasi aset per kategori"
        >
          <circle
            cx={SIZE / 2}
            cy={SIZE / 2}
            r={RADIUS}
            fill="none"
            stroke="var(--muted)"
            strokeWidth={STROKE}
          />
          {arcs.map(({ row, start, length }) => (
            <circle
              key={row.category}
              cx={SIZE / 2}
              cy={SIZE / 2}
              r={RADIUS}
              fill="none"
              stroke={row.color}
              strokeWidth={active === row.category ? STROKE + 6 : STROKE}
              pathLength={100}
              strokeDasharray={`${length} ${100 - length}`}
              strokeDashoffset={-start}
              className={cn(
                "cursor-pointer transition-[stroke-width,opacity] duration-150",
                active && active !== row.category && "opacity-40"
              )}
              onMouseEnter={() => setActive(row.category)}
              onMouseLeave={() => setActive(null)}
              onClick={() => setActive((cur) => (cur === row.category ? null : row.category))}
            >
              <title>{`${row.category}: ${formatIDR(row.value)}`}</title>
            </circle>
          ))}
        </svg>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-xs text-muted-foreground">
            {activeRow ? activeRow.category : "Total"}
          </span>
          <span className="font-mono text-sm font-medium tnum">
            {formatIDR(activeRow ? activeRow.value : total)}
          </span>
          {activeRow && (
            <span className="text-xs text-muted-foreground tnum">
              {activeRow.percent.toFixed(1)}%
            </span>
          )}
        </div>
      </div>

      <div className="grid grid-cols-[auto_auto_auto] items-baseline gap-x-5 gap-y-3 text-sm">
        {data.map((row) => (
          <div
            key={row.category}
            className={cn(
              "col-span-3 grid grid-cols-subgrid items-baseline transition-opacity",
              active && active !== row.category && "opacity-40"
            )}
            onMouseEnter={() => setActive(row.category)}
            onMouseLeave={() => setActive(null)}
          >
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
