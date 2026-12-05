"use client";

import { useId, useState } from "react";
import { formatIDR, formatIDRCompact, formatPercent } from "@/lib/format";
import { monthOverMonthChange } from "@/lib/asset-value";
import { cn } from "@/lib/utils";

/** Labels are pre-formatted on the server so client/server time zones can't
 * produce a hydration mismatch. */
export type NetWorthPoint = { label: string; fullLabel: string; total: number };

const Y_TICKS = 4;

/** Plain-SVG area chart of net worth per snapshot. The SVG stretches to the
 * container (preserveAspectRatio="none" + non-scaling strokes) while dots,
 * labels and the tooltip are HTML positioned in percentages, so it renders
 * fully on the server, needs no resize observer and never shifts layout. */
export function NetWorthChart({ points }: { points: NetWorthPoint[] }) {
  const gradientId = useId();
  const [hover, setHover] = useState<number | null>(null);

  if (points.length < 2) {
    return (
      <p className="text-sm text-muted-foreground">
        Butuh minimal 2 snapshot buat nampilin grafik.
      </p>
    );
  }

  const totals = points.map((p) => p.total);
  const min = Math.min(...totals);
  const max = Math.max(...totals);
  const pad = (max - min) * 0.12 || Math.abs(max) * 0.1 || 1;
  const yMin = min - pad;
  const yMax = max + pad;

  const xOf = (i: number) => (i / (points.length - 1)) * 100;
  const yOf = (v: number) => (1 - (v - yMin) / (yMax - yMin)) * 100;

  const coords = points.map((p, i) => ({ x: xOf(i), y: yOf(p.total) }));
  const line = coords.map((c, i) => `${i === 0 ? "M" : "L"}${c.x},${c.y}`).join(" ");
  const area = `${line} L100,100 L0,100 Z`;

  const ticks = Array.from({ length: Y_TICKS }, (_, i) => {
    const value = yMax - ((yMax - yMin) * (i + 0.5)) / Y_TICKS;
    return { value, top: yOf(value) };
  });

  const labelStep = Math.ceil(points.length / 8);

  const first = points[0];
  const last = points[points.length - 1];
  const overall = monthOverMonthChange(first.total, last.total);
  const peakIndex = totals.indexOf(max);

  const active = hover !== null ? points[hover] : null;
  const activeChange =
    hover !== null && hover > 0
      ? monthOverMonthChange(points[hover - 1].total, points[hover].total)
      : null;

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap gap-x-8 gap-y-3 text-sm">
        <div>
          <p className="text-xs text-muted-foreground">
            {first.label} – {last.label}
          </p>
          <p
            className={cn(
              "mt-1 font-mono tnum",
              overall.diff >= 0 ? "text-[var(--color-chart-4)]" : "text-destructive"
            )}
          >
            {overall.diff >= 0 ? "+" : ""}
            {formatIDR(overall.diff)} ({formatPercent(overall.percent)})
          </p>
        </div>
        <div>
          <p className="text-xs text-muted-foreground">Tertinggi</p>
          <p className="mt-1 font-mono tnum">
            {formatIDR(max)}{" "}
            <span className="text-xs text-muted-foreground">{points[peakIndex].label}</span>
          </p>
        </div>
      </div>

      <div className="flex gap-3">
        {/* y-axis labels */}
        <div className="relative h-60 w-16 shrink-0">
          {ticks.map((t) => (
            <span
              key={t.value}
              className="absolute right-0 -translate-y-1/2 text-[11px] whitespace-nowrap text-muted-foreground tnum"
              style={{ top: `${t.top}%` }}
            >
              {formatIDRCompact(t.value)}
            </span>
          ))}
        </div>

        <div className="min-w-0 flex-1">
          <div
            className="relative h-60 touch-pan-y"
            role="img"
            aria-label={`Grafik net worth ${first.label} sampai ${last.label}, dari ${formatIDR(first.total)} ke ${formatIDR(last.total)}`}
            onPointerMove={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const frac = (e.clientX - rect.left) / rect.width;
              const idx = Math.round(frac * (points.length - 1));
              setHover(Math.min(points.length - 1, Math.max(0, idx)));
            }}
            onPointerLeave={() => setHover(null)}
          >
            {ticks.map((t) => (
              <div
                key={t.value}
                className="absolute inset-x-0 border-t border-dashed border-border"
                style={{ top: `${t.top}%` }}
              />
            ))}

            <svg
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              className="absolute inset-0 size-full overflow-visible"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--primary)" stopOpacity={0.28} />
                  <stop offset="100%" stopColor="var(--primary)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <path d={area} fill={`url(#${gradientId})`} />
              <path
                d={line}
                fill="none"
                stroke="var(--primary)"
                strokeWidth={2}
                strokeLinejoin="round"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
              />
            </svg>

            {hover !== null && (
              <div
                className="pointer-events-none absolute inset-y-0 border-l border-muted-foreground/40"
                style={{ left: `${coords[hover].x}%` }}
              />
            )}

            {coords.map((c, i) => (
              <span
                key={i}
                className={cn(
                  "pointer-events-none absolute size-2 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-card bg-[var(--primary)] transition-transform",
                  hover === i && "scale-150"
                )}
                style={{ left: `${c.x}%`, top: `${c.y}%` }}
              />
            ))}

            {active && hover !== null && (
              <div
                className="pointer-events-none absolute z-10 rounded-lg border border-border bg-popover px-3 py-2 text-xs shadow-lg"
                style={{
                  left: `${coords[hover].x}%`,
                  top: `${coords[hover].y}%`,
                  transform: `translate(${
                    coords[hover].x < 20 ? "0%" : coords[hover].x > 80 ? "-100%" : "-50%"
                  }, calc(-100% - 12px))`,
                }}
              >
                <p className="whitespace-nowrap text-muted-foreground">{active.fullLabel}</p>
                <p className="mt-0.5 font-mono text-sm whitespace-nowrap tnum">
                  {formatIDR(active.total)}
                </p>
                {activeChange && (
                  <p
                    className={cn(
                      "mt-0.5 font-mono whitespace-nowrap tnum",
                      activeChange.diff >= 0
                        ? "text-[var(--color-chart-4)]"
                        : "text-destructive"
                    )}
                  >
                    {activeChange.diff >= 0 ? "+" : ""}
                    {formatIDR(activeChange.diff)} ({formatPercent(activeChange.percent)})
                  </p>
                )}
              </div>
            )}
          </div>

          {/* x-axis labels; every other one hidden on small screens */}
          <div className="relative mt-2 h-4">
            {points.map((p, i) =>
              i === points.length - 1 ||
              (i % labelStep === 0 && points.length - 1 - i >= labelStep) ? (
                <span
                  key={i}
                  className={cn(
                    "absolute text-[11px] whitespace-nowrap text-muted-foreground",
                    i === 0
                      ? "translate-x-0"
                      : i === points.length - 1
                        ? "-translate-x-full"
                        : "-translate-x-1/2",
                    (i / labelStep) % 2 === 1 && i !== points.length - 1 && "max-sm:hidden"
                  )}
                  style={{ left: `${xOf(i)}%` }}
                >
                  {p.label}
                </span>
              ) : null
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
