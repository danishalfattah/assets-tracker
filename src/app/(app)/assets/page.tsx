import { prisma } from "@/lib/prisma";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AddAssetForm } from "./add-asset-form";
import { GoalForm } from "./goal-form";
import { EditAssetDialog } from "./edit-asset-dialog";
import { DeleteAssetButton } from "./delete-asset-button";
import { deleteAsset } from "./actions";

export default async function AssetsPage() {
  const [assets, goal] = await Promise.all([
    prisma.asset.findMany({ orderBy: [{ category: "asc" }, { name: "asc" }] }),
    prisma.goal.findFirst(),
  ]);
  const categories = [...new Set(assets.map((a) => a.category))];

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-xl font-semibold">Kelola aset</h1>
        <p className="mt-1.5 max-w-lg text-sm text-muted-foreground">
          Tambah instrumen baru, ubah kategori/ticker, atau hapus aset yang
          sudah gak dipakai. Qty & harga bulanan diisi di halaman Update
          bulanan.
        </p>
      </div>

      <AddAssetForm categories={categories} />
      <GoalForm currentTarget={goal?.targetAmount} />

      <Card className="rounded-2xl bg-card">
        <CardHeader>
          <CardTitle className="text-[13px] font-medium tracking-wide text-muted-foreground uppercase">
            Semua aset
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead>Kategori</TableHead>
                <TableHead>Nama</TableHead>
                <TableHead>Lokasi</TableHead>
                <TableHead>Sumber harga</TableHead>
                <TableHead>Ticker</TableHead>
                <TableHead className="text-right">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {assets.map((asset) => (
                <TableRow key={asset.id} className="border-border/50">
                  <TableCell>
                    <Badge variant="secondary">{asset.category}</Badge>
                  </TableCell>
                  <TableCell>{asset.name}</TableCell>
                  <TableCell className="text-muted-foreground">
                    {asset.location}
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {asset.priceSource === "api" ? "Otomatis" : "Manual"}
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {asset.ticker ?? "-"}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <EditAssetDialog asset={asset} />
                      <form action={deleteAsset.bind(null, asset.id)}>
                        <DeleteAssetButton assetName={asset.name} />
                      </form>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              {assets.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className="text-center text-muted-foreground">
                    Belum ada aset.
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
