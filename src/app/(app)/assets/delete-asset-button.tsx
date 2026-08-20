"use client";

import { Button } from "@/components/ui/button";

export function DeleteAssetButton({ assetName }: { assetName: string }) {
  return (
    <Button
      type="submit"
      variant="ghost"
      size="sm"
      onClick={(e) => {
        if (!confirm(`Hapus "${assetName}"? Aksi ini gak bisa dibatalin.`)) {
          e.preventDefault();
        }
      }}
    >
      Hapus
    </Button>
  );
}
