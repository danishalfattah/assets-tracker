"use client";

import { useActionState } from "react";
import { updateMonthly } from "./actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FormattedNumberInput } from "@/components/ui/formatted-number-input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { ResolvedAsset } from "@/lib/asset-value";

export function UpdateForm({
  assetsByCategory,
}: {
  assetsByCategory: Record<string, ResolvedAsset[]>;
}) {
  const [state, formAction, pending] = useActionState(updateMonthly, undefined);
  const categories = Object.keys(assetsByCategory);

  return (
    <form action={formAction} className="flex flex-col gap-4">
      {categories.map((category) => (
        <Card key={category} className="rounded-2xl bg-card">
          <CardHeader>
            <CardTitle className="text-[13px] font-medium tracking-wide text-muted-foreground uppercase">
              {category}
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            {assetsByCategory[category].map((asset) => (
              <div
                key={asset.id}
                className="grid grid-cols-1 items-end gap-2 border-b pb-3 last:border-b-0 last:pb-0 sm:grid-cols-[1fr_120px_160px]"
              >
                <div>
                  <p className="text-sm font-medium">{asset.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {asset.location}
                    {asset.priceSource === "api" && (
                      <Badge variant="outline" className="ml-2 text-[10px]">
                        {asset.priceOrigin === "api" ? "live" : "fallback"}
                      </Badge>
                    )}
                  </p>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Qty</Label>
                  <FormattedNumberInput name={`qty-${asset.id}`} defaultValue={asset.qty} />
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Harga satuan</Label>
                  <FormattedNumberInput
                    name={`price-${asset.id}`}
                    prefix="Rp"
                    defaultValue={asset.price}
                  />
                </div>
              </div>
            ))}

            <div className="grid grid-cols-1 items-end gap-2 rounded-md bg-muted/50 p-3 sm:grid-cols-[160px_1fr]">
              <div>
                <Label className="text-xs text-muted-foreground">
                  Top up bulan ini (opsional)
                </Label>
                <FormattedNumberInput name={`contribution-${category}`} prefix="Rp" />
              </div>
              <div>
                <Label className="text-xs text-muted-foreground">Catatan</Label>
                <Input
                  name={`contributionNote-${category}`}
                  placeholder="mis. gaji bulan ini"
                />
              </div>
            </div>
          </CardContent>
        </Card>
      ))}

      <Card className="rounded-2xl bg-card">
        <CardContent className="pt-4">
          <Label className="text-xs text-muted-foreground">
            Catatan snapshot bulan ini (opsional)
          </Label>
          <Input name="note" placeholder="mis. baru cair beasiswa" />
        </CardContent>
      </Card>

      {state?.error && <p className="text-sm text-destructive">{state.error}</p>}

      <Button type="submit" disabled={pending} className="self-start">
        {pending ? "Menyimpan..." : "Simpan update bulan ini"}
      </Button>
    </form>
  );
}
