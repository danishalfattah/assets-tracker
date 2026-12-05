"use client";

import { useActionState, useState } from "react";
import { format } from "date-fns";
import { updateContribution, type ContributionFormState } from "./actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FormattedNumberInput } from "@/components/ui/formatted-number-input";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

export function EditContributionDialog({
  entry,
  categories,
}: {
  entry: { id: string; category: string; amount: number; date: Date; note: string | null };
  categories: string[];
}) {
  const [open, setOpen] = useState(false);
  const [state, formAction, pending] = useActionState(
    async (prev: ContributionFormState, formData: FormData) => {
      const result = await updateContribution(prev, formData);
      if (result?.ok) setOpen(false);
      return result;
    },
    undefined
  );

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button variant="ghost" size="sm" />}>Edit</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit kontribusi</DialogTitle>
        </DialogHeader>
        <form action={formAction} className="flex flex-col gap-3">
          <input type="hidden" name="id" value={entry.id} />
          <div>
            <Label className="text-xs text-muted-foreground">Jumlah top up</Label>
            <FormattedNumberInput
              name="amount"
              prefix="Rp"
              defaultValue={entry.amount}
              required
            />
          </div>
          <div>
            <Label className="text-xs text-muted-foreground">Kategori</Label>
            <Input
              name="category"
              list={`categories-${entry.id}`}
              defaultValue={entry.category}
              required
            />
            <datalist id={`categories-${entry.id}`}>
              {categories.map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>
          </div>
          <div>
            <Label className="text-xs text-muted-foreground">Tanggal</Label>
            <Input
              type="date"
              name="date"
              defaultValue={format(entry.date, "yyyy-MM-dd")}
              required
            />
          </div>
          <div>
            <Label className="text-xs text-muted-foreground">Catatan</Label>
            <Input name="note" defaultValue={entry.note ?? ""} placeholder="opsional" />
          </div>
          {state?.error && <p className="text-sm text-destructive">{state.error}</p>}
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
