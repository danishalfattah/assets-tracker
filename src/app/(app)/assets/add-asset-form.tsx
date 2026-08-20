"use client";

import { useActionState, useState } from "react";
import { addAsset } from "./actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FormattedNumberInput } from "@/components/ui/formatted-number-input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function AddAssetForm({ categories }: { categories: string[] }) {
  const [state, formAction, pending] = useActionState(addAsset, undefined);
  const [priceSource, setPriceSource] = useState("manual");
  const isApi = priceSource === "api";

  return (
    <Card className="rounded-2xl bg-card">
      <CardHeader>
        <CardTitle className="text-[13px] font-medium tracking-wide text-muted-foreground uppercase">
          Tambah aset baru
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form action={formAction} className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div>
            <Label className="text-xs text-muted-foreground">Kategori</Label>
            <Input name="category" list="categories" placeholder="mis. Saham" required />
            <datalist id="categories">
              {categories.map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>
          </div>
          <div>
            <Label className="text-xs text-muted-foreground">Nama aset</Label>
            <Input name="name" placeholder="mis. BBCA" required />
          </div>
          <div>
            <Label className="text-xs text-muted-foreground">Lokasi</Label>
            <Input name="location" placeholder="mis. Stockbit" required />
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
          <div className="sm:col-span-2">
            <Label className="text-xs text-muted-foreground">
              Ticker {isApi && <span className="text-destructive">*</span>}
            </Label>
            <Input
              name="ticker"
              placeholder="bitcoin / BBCA.JK"
              required={isApi}
              disabled={!isApi}
            />
            {isApi && (
              <p className="mt-1 text-xs text-muted-foreground">
                Crypto: coin id CoinGecko (mis. <code>bitcoin</code>). Saham/ETF: ticker
                Yahoo Finance (mis. <code>BBCA.JK</code>).
              </p>
            )}
          </div>
          <div>
            <Label className="text-xs text-muted-foreground">Qty</Label>
            <FormattedNumberInput name="qty" defaultValue={1} required />
          </div>
          <div>
            <Label className="text-xs text-muted-foreground">
              {isApi ? "Harga fallback" : "Harga awal"}
            </Label>
            <FormattedNumberInput name="manualPrice" prefix="Rp" defaultValue={0} />
          </div>
          <div className="flex items-end sm:col-span-3">
            <Button type="submit" disabled={pending}>
              {pending ? "Menambah..." : "Tambah aset"}
            </Button>
          </div>
          {state?.error && (
            <p className="text-sm text-destructive sm:col-span-3">{state.error}</p>
          )}
        </form>
      </CardContent>
    </Card>
  );
}
