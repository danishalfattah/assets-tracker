import { getResolvedAssets } from "@/lib/data";
import type { ResolvedAsset } from "@/lib/asset-value";
import { UpdateForm } from "./update-form";

export default async function UpdatePage() {
  const { assets } = await getResolvedAssets();

  const assetsByCategory = assets.reduce<Record<string, ResolvedAsset[]>>(
    (acc, asset) => {
      (acc[asset.category] ??= []).push(asset);
      return acc;
    },
    {}
  );

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-xl font-semibold">Update bulanan</h1>
        <p className="mt-1.5 max-w-lg text-sm text-muted-foreground">
          Harga aset dengan sumber live sudah diisi otomatis, tetap bisa
          diubah manual kalau perlu. Simpan untuk membuat snapshot net worth
          bulan ini.
        </p>
      </div>
      <UpdateForm assetsByCategory={assetsByCategory} />
    </div>
  );
}
