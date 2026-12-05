import { format } from "date-fns";
import { id as idLocale } from "date-fns/locale";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatIDR, formatPercent } from "@/lib/format";
import { monthOverMonthChange } from "@/lib/asset-value";
import { ConfirmDeleteButton } from "@/components/confirm-delete-button";
import { deleteContribution, deleteSnapshot } from "./actions";
import { EditContributionDialog } from "./edit-contribution-dialog";
import { NetWorthChart, type NetWorthPoint } from "./net-worth-chart";

export default async function HistoryPage() {
  const [snapshots, contributions, assetCategories] = await Promise.all([
    prisma.netWorthSnapshot.findMany({
      orderBy: { date: "desc" },
      select: { id: true, date: true, totalValue: true, note: true },
    }),
    prisma.contributionEntry.findMany({ orderBy: { date: "desc" } }),
    prisma.asset.findMany({ distinct: ["category"], select: { category: true } }),
  ]);
  const categories = [
    ...new Set([
      ...assetCategories.map((a) => a.category),
      ...contributions.map((c) => c.category),
    ]),
  ].sort();

  const chartPoints: NetWorthPoint[] = [...snapshots].reverse().map((snap) => ({
    label: format(snap.date, "MMM yy", { locale: idLocale }),
    fullLabel: format(snap.date, "d MMMM yyyy", { locale: idLocale }),
    total: snap.totalValue,
  }));

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-xl font-semibold">Riwayat</h1>
        <p className="mt-1.5 max-w-lg text-sm text-muted-foreground">
          Log semua snapshot net worth bulanan dan kontribusi/top-up yang
          pernah dicatat.
        </p>
      </div>

      {chartPoints.length > 0 && (
        <Card className="rounded-2xl bg-card">
          <CardHeader>
            <CardTitle className="text-[13px] font-medium tracking-wide text-muted-foreground uppercase">
              Pertumbuhan net worth
            </CardTitle>
          </CardHeader>
          <CardContent>
            <NetWorthChart points={chartPoints} />
          </CardContent>
        </Card>
      )}

      <Card className="rounded-2xl bg-card">
        <CardHeader>
          <CardTitle className="text-[13px] font-medium tracking-wide text-muted-foreground uppercase">
            Snapshot bulanan
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Table className="[&_td:first-child]:pl-0 [&_th:first-child]:pl-0">
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead>Tanggal</TableHead>
                <TableHead className="text-right">Total net worth</TableHead>
                <TableHead className="text-right">Perubahan</TableHead>
                <TableHead>Catatan</TableHead>
                <TableHead className="text-right">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {snapshots.map((snap, i) => {
                const previous = snapshots[i + 1];
                const change = previous
                  ? monthOverMonthChange(previous.totalValue, snap.totalValue)
                  : null;
                return (
                  <TableRow key={snap.id} className="border-border/50">
                    <TableCell className="whitespace-nowrap">
                      {format(snap.date, "d MMMM yyyy", { locale: idLocale })}
                    </TableCell>
                    <TableCell className="text-right font-mono tnum">
                      {formatIDR(snap.totalValue)}
                    </TableCell>
                    <TableCell
                      className={
                        "text-right font-mono text-xs tnum " +
                        (change === null
                          ? "text-muted-foreground"
                          : change.diff >= 0
                            ? "text-[var(--color-chart-4)]"
                            : "text-destructive")
                      }
                    >
                      {change === null ? "-" : formatPercent(change.percent)}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {snap.note ?? "-"}
                    </TableCell>
                    <TableCell className="text-right">
                      <form action={deleteSnapshot.bind(null, snap.id)}>
                        <ConfirmDeleteButton
                          confirmMessage={`Hapus snapshot ${format(snap.date, "d MMMM yyyy", { locale: idLocale })}? Aksi ini gak bisa dibatalin.`}
                        />
                      </form>
                    </TableCell>
                  </TableRow>
                );
              })}
              {snapshots.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} className="text-center text-muted-foreground">
                    Belum ada snapshot. Isi Update bulanan buat mulai.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Card className="rounded-2xl bg-card">
        <CardHeader>
          <CardTitle className="text-[13px] font-medium tracking-wide text-muted-foreground uppercase">
            Kontribusi / top-up
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Table className="[&_td:first-child]:pl-0 [&_th:first-child]:pl-0">
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead>Tanggal</TableHead>
                <TableHead>Kategori</TableHead>
                <TableHead className="text-right">Jumlah</TableHead>
                <TableHead>Catatan</TableHead>
                <TableHead className="text-right">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {contributions.map((entry) => (
                <TableRow key={entry.id} className="border-border/50">
                  <TableCell className="whitespace-nowrap">
                    {format(entry.date, "d MMMM yyyy", { locale: idLocale })}
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary" className="font-normal">
                      {entry.category}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right font-mono tnum">
                    {formatIDR(entry.amount)}
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {entry.note ?? "-"}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <EditContributionDialog entry={entry} categories={categories} />
                      <form action={deleteContribution.bind(null, entry.id)}>
                        <ConfirmDeleteButton
                          confirmMessage={`Hapus kontribusi ${entry.category} sejumlah ${formatIDR(entry.amount)}? Aksi ini gak bisa dibatalin.`}
                        />
                      </form>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              {contributions.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} className="text-center text-muted-foreground">
                    Belum ada kontribusi tercatat.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
