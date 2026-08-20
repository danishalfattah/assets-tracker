"use client";

import { useActionState, useState } from "react";
import { updateAssetDetails } from "./actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import type { Asset } from "@/generated/prisma/client";

export function EditAssetDialog({ asset }: { asset: Asset }) {
  const [open, setOpen] = useState(false);
  const [priceSource, setPriceSource] = useState(asset.priceSource);
  const isApi = priceSource === "api";
  const [state, formAction, pending] = useActionState(
    updateAssetDetails,
    undefined
  );

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button variant="ghost" size="sm" />}>
        Edit
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit aset</DialogTitle>
        </DialogHeader>
        <form action={formAction} className="flex flex-col gap-3">
          <input type="hidden" name="id" value={asset.id} />
          <div>
            <Label className="text-xs text-muted-foreground">Kategori</Label>
            <Input name="category" defaultValue={asset.category} required />
          </div>
          <div>
            <Label className="text-xs text-muted-foreground">Nama aset</Label>
            <Input name="name" defaultValue={asset.name} required />
          </div>
          <div>
            <Label className="text-xs text-muted-foreground">Lokasi</Label>
            <Input name="location" defaultValue={asset.location} required />
          </div>
          <div>
            <Label className="text-xs text-muted-foreground">Sumber harga</Label>
            <Select
              name="priceSource"
              value={priceSource}
              onValueChange={(v) => setPriceSource(v ?? "manual")}
            >
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="manual">Manual</SelectItem>
                <SelectItem value="api">Otomatis (API)</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label className="text-xs text-muted-foreground">
              Ticker {isApi && <span className="text-destructive">*</span>}
            </Label>
            <Input
              name="ticker"
              defaultValue={asset.ticker ?? ""}
              required={isApi}
              disabled={!isApi}
              placeholder="bitcoin / BBCA.JK"
            />
            {isApi && (
              <p className="mt-1 text-xs text-muted-foreground">
                Crypto: coin id CoinGecko. Saham/ETF: ticker Yahoo Finance (mis.{" "}
                <code>BBCA.JK</code>).
              </p>
            )}
          </div>
          {state?.error && (
            <p className="text-sm text-destructive">{state.error}</p>
          )}
          <DialogFooter>
            <Button type="submit" disabled={pending}>
              {pending ? "Menyimpan..." : "Simpan"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
