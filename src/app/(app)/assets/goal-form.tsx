"use client";

import { useActionState } from "react";
import { setGoal } from "./actions";
import { Button } from "@/components/ui/button";
import { FormattedNumberInput } from "@/components/ui/formatted-number-input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function GoalForm({ currentTarget }: { currentTarget?: number }) {
  const [state, formAction, pending] = useActionState(setGoal, undefined);

  return (
    <Card className="rounded-2xl bg-card">
      <CardHeader>
        <CardTitle className="text-[13px] font-medium tracking-wide text-muted-foreground uppercase">
          Target net worth
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form action={formAction} className="flex items-end gap-3">
          <div className="flex-1">
            <Label className="text-xs text-muted-foreground">Target</Label>
            <FormattedNumberInput
              name="targetAmount"
              prefix="Rp"
              defaultValue={currentTarget}
              placeholder="100.000.000"
            />
          </div>
          <Button type="submit" disabled={pending}>
            {pending ? "Menyimpan..." : "Simpan target"}
          </Button>
        </form>
        {state?.error && (
          <p className="mt-2 text-sm text-destructive">{state.error}</p>
        )}
      </CardContent>
    </Card>
  );
}
