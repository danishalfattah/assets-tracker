"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { formatIDR, formatPercent, formatQty, formatUSD } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Sparkline } from "./dashboard-charts";
import type { ResolvedAsset } from "@/lib/asset-value";

export function HoldingsTable({
  assets,
  categoryColor,
}: {
  assets: ResolvedAsset[];
  categoryColor: Record<string, string>;
}) {
  const categories = ["Semua", ...Object.keys(categoryColor)];
  const [active, setActive] = useState("Semua");
  const filtered = active === "Semua" ? assets : assets.filter((a) => a.category === active);

  return (
    <Card className="rounded-2xl bg-card">
      <CardHeader className="flex flex-wrap items-center justify-between gap-3">
        <CardTitle className="text-[13px] font-medium tracking-wide text-muted-foreground uppercase">
          Holdings
        </CardTitle>
        <div className="flex flex-wrap gap-1">
          {categories.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setActive(c)}
              className={cn(
                "rounded-md px-2.5 py-1 text-xs font-medium transition-colors",
                active === c
                  ? "bg-secondary text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {c}
            </button>
          ))}
        </div>
      </CardHeader>
      <Table className="[&_td:first-child]:pl-4 [&_td:last-child]:pr-4 [&_th:first-child]:pl-4 [&_th:last-child]:pr-4">
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <TableHead>Aset</TableHead>
            <TableHead className="text-right">Qty</TableHead>
            <TableHead className="text-right">Harga</TableHead>
            <TableHead className="text-right">Nilai pasar</TableHead>
            <TableHead className="text-right">Perubahan</TableHead>
            <TableHead className="text-right">Tren</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {filtered.map((asset) => {
            const color = categoryColor[asset.category];
            const hasChange = asset.changePercent !== null;
            const changePositive = (asset.changePercent ?? 0) >= 0;
            return (
              <TableRow key={asset.id} className="border-border/50">
                <TableCell>
                  <div className="flex items-center gap-3">
                    <span
                      className="flex size-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold"
                      style={{
                        backgroundColor: `color-mix(in oklch, ${color} 22%, transparent)`,
                        color,
                      }}
                    >
                      {asset.category.charAt(0)}
                    </span>
                    <div>
                      <p className="font-medium">{asset.name}</p>
                      <p className="text-xs text-muted-foreground">{asset.location}</p>
                    </div>
                  </div>
                </TableCell>
                <TableCell className="text-right font-mono text-xs tnum">
                  {formatQty(asset.qty)}
                </TableCell>
                <TableCell className="text-right font-mono text-xs tnum">
                  {formatIDR(asset.price)}
                  {asset.priceUsd !== null && (
                    <p className="mt-0.5 text-[11px] text-muted-foreground">
                      {formatUSD(asset.priceUsd)}
                    </p>
                  )}
                </TableCell>
                <TableCell className="text-right font-mono text-sm font-medium tnum">
                  {formatIDR(asset.value)}
                </TableCell>
                <TableCell
                  className={cn(
                    "text-right font-mono text-xs tnum",
                    !hasChange && "text-muted-foreground",
                    hasChange && changePositive && "text-[var(--color-chart-4)]",
                    hasChange && !changePositive && "text-destructive"
                  )}
                >
                  {hasChange ? formatPercent(asset.changePercent!) : "-"}
                </TableCell>
                <TableCell>
                  <div className="flex justify-end">
                    {asset.sparkline && asset.sparkline.length > 1 ? (
                      <Sparkline data={asset.sparkline} positive={changePositive} />
                    ) : (
                      <span className="text-xs text-muted-foreground">-</span>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            );
          })}
          {filtered.length === 0 && (
            <TableRow>
              <TableCell colSpan={6} className="text-center text-muted-foreground">
                {assets.length === 0 ? (
                  <>
                    Belum ada aset.{" "}
                    <Link href="/assets" className="underline">
                      Tambah aset pertama
                    </Link>
                    .
                  </>
                ) : (
                  "Gak ada aset di kategori ini."
                )}
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </Card>
  );
}
