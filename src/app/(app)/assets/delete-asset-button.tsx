"use client";

import { ConfirmDeleteButton } from "@/components/confirm-delete-button";

export function DeleteAssetButton({ assetName }: { assetName: string }) {
  return (
    <ConfirmDeleteButton
      confirmMessage={`Hapus "${assetName}"? Aksi ini gak bisa dibatalin.`}
    />
  );
}
