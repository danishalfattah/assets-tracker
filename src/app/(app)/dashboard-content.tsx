import Link from "next/link";
import { format } from "date-fns";
import { id as idLocale } from "date-fns/locale";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  getContributedByCategory,
  getGoal,
  getPreviousSnapshot,
  getResolvedAssets,
  getUsdIdrRate,
} from "@/lib/data";
import { categoryPnL, monthOverMonthChange } from "@/lib/asset-value";
import { formatIDR, formatPercent, formatUSD } from "@/lib/format";
import { AllocationDonut } from "./allocation-donut";
import { HoldingsTable } from "./holdings-table";
import { CATEGORY_COLORS } from "./chart-colors";
import { cn } from "@/lib/utils";
import { ConfirmDeleteButton } from "@/components/confirm-delete-button";
import { deleteContributionsByCategory } from "./history/actions";

export async function DashboardContent() {
  // Everything in one round: none of these depend on each other, so awaiting
  // them one after another just stacked DB + price-API latency.
  const [{ assets, totals, total, allocation }, previousSnapshot, goal, usdRate, contributed] =
    await Promise.all([
      getResolvedAssets({ withSparklines: true, withUsdPreview: true }),
      getPreviousSnapshot(),
      getGoal(),
      getUsdIdrRate(),
      getContributedByCategory(),
    ]);
  const totalUsd = usdRate ? total / usdRate : null;
  const pnl = categoryPnL(totals, contributed).filter((row) => row.contributed > 0);

  const previousTotal = previousSnapshot?.totalValue ?? total;
  const mom = monthOverMonthChange(previousTotal, total);
  const positive = mom.diff >= 0;
  const goalPercent = goal ? Math.min(100, (total / goal.targetAmount) * 100) : null;

  const categories = Object.keys(totals).sort((a, b) => (totals[b] ?? 0) - (totals[a] ?? 0));
  const categoryColor: Record<string, string> = {};
  categories.forEach((c, i) => {
    categoryColor[c] = CATEGORY_COLORS[i % CATEGORY_COLORS.length];
  });

  const allocationData = categories
    .filter((c) => totals[c] !== 0)
    .map((c) => ({
      category: c,
      value: totals[c],
      percent: allocation[c] ?? 0,
      color: categoryColor[c],
    }));

  const sortedAssets = [...assets].sort((a, b) => b.value - a.value);

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-xl font-semibold">Dashboard</h1>

      <Card className="rounded-2xl bg-card p-4 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-6">
          <div>
            <p className="text-sm text-muted-foreground">Total net worth</p>
            <div className="mt-1.5 flex items-baseline gap-3">
              <span className="font-mono text-2xl font-semibold tnum sm:text-4xl">
                {formatIDR(total)}
              </span>
              <span
                className={cn(
                  "flex items-center gap-0.5 text-sm font-medium tnum",
                  positive ? "text-[var(--color-chart-4)]" : "text-destructive"
                )}
              >
                {positive ? <ArrowUpRight size={15} /> : <ArrowDownRight size={15} />}
                {formatPercent(mom.percent)}
              </span>
            </div>
            {totalUsd !== null && (
              <p className="mt-1 font-mono text-sm text-muted-foreground tnum">
                {formatUSD(totalUsd)}
              </p>
            )}
            <p className="mt-1.5 text-xs text-muted-foreground">
              {previousSnapshot
                ? `Terakhir update: ${format(previousSnapshot.date, "d MMMM yyyy", { locale: idLocale })}`
                : "Belum pernah update"}
            </p>
          </div>

          <div className="flex flex-wrap gap-6 sm:gap-8">
            <div>
              <p className="text-sm text-muted-foreground">Growth bulan ini</p>
              <p
                className={cn(
                  "mt-1.5 font-mono text-lg tnum",
                  positive ? "text-[var(--color-chart-4)]" : "text-destructive"
                )}
              >
                {positive ? "+" : ""}
                {formatIDR(mom.diff)}
              </p>
              <p className="mt-0.5 text-[11px] text-muted-foreground">
                {previousSnapshot
                  ? `${format(previousSnapshot.date, "d MMM", { locale: idLocale })} - ${format(new Date(), "d MMM", { locale: idLocale })}`
                  : "belum ada pembanding"}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">
                {goal ? "Target" : "Belum ada target"}
              </p>
              {goal ? (
                <>
                  <p className="mt-1.5 font-mono text-lg tnum">{goalPercent?.toFixed(1)}%</p>
                  <p className="mt-0.5 text-[11px] text-muted-foreground">
                    dari {formatIDR(goal.targetAmount)}
                  </p>
                </>
              ) : (
                <Link href="/assets" className="mt-1.5 block text-sm underline underline-offset-4">
                  Set target
                </Link>
              )}
            </div>
          </div>
        </div>
      </Card>

      <Card className="rounded-2xl bg-card">
        <CardHeader>
          <CardTitle className="text-[13px] font-medium tracking-wide text-muted-foreground uppercase">
            Alokasi
          </CardTitle>
        </CardHeader>
        <CardContent>
          {allocationData.length > 0 ? (
            <AllocationDonut data={allocationData} />
          ) : (
            <p className="text-sm text-muted-foreground">Belum ada aset.</p>
          )}
        </CardContent>
      </Card>

      {pnl.length > 0 && (
        <Card className="rounded-2xl bg-card">
          <CardHeader>
            <CardTitle className="text-[13px] font-medium tracking-wide text-muted-foreground uppercase">
              Top up vs nilai sekarang
            </CardTitle>
          </CardHeader>
          <Table className="[&_td:first-child]:pl-4 [&_td:last-child]:pr-4 [&_th:first-child]:pl-4 [&_th:last-child]:pr-4">
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead>Kategori</TableHead>
                <TableHead className="text-right">Top up</TableHead>
                <TableHead className="text-right">Nilai sekarang</TableHead>
                <TableHead className="text-right">Selisih</TableHead>
                <TableHead className="text-right">Persentase</TableHead>
                <TableHead className="text-right">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {pnl.map((row) => {
                const rowPositive = row.gain >= 0;
                return (
                  <TableRow key={row.category} className="border-border/50">
                    <TableCell>
                      <span className="flex items-center gap-2">
                        <span
                          className="size-1.5 shrink-0 rounded-full"
                          style={{ backgroundColor: categoryColor[row.category] }}
                        />
                        {row.category}
                      </span>
                    </TableCell>
                    <TableCell className="text-right font-mono text-xs tnum">
                      {formatIDR(row.contributed)}
                    </TableCell>
                    <TableCell className="text-right font-mono text-xs tnum">
                      {formatIDR(row.current)}
                    </TableCell>
                    <TableCell
                      className={cn(
                        "text-right font-mono text-xs tnum",
                        rowPositive ? "text-[var(--color-chart-4)]" : "text-destructive"
                      )}
                    >
                      {rowPositive ? "+" : ""}
                      {formatIDR(row.gain)}
                    </TableCell>
                    <TableCell
                      className={cn(
                        "text-right font-mono text-xs font-medium tnum",
                        rowPositive ? "text-[var(--color-chart-4)]" : "text-destructive"
                      )}
                    >
                      {formatPercent(row.gainPercent)}
                    </TableCell>
                    <TableCell className="text-right">
                      <form action={deleteContributionsByCategory.bind(null, row.category)}>
                        <ConfirmDeleteButton
                          confirmMessage={`Hapus semua kontribusi kategori "${row.category}" (total top-up ${formatIDR(row.contributed)})? Aksi ini gak bisa dibatalin.`}
                        />
                      </form>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </Card>
      )}

      <HoldingsTable assets={sortedAssets} categoryColor={categoryColor} />
    </div>
  );
}
