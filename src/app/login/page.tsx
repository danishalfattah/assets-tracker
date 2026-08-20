"use client";

import { useActionState } from "react";
import { login } from "./actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function LoginPage() {
  const [state, formAction, pending] = useActionState(login, undefined);

  return (
    <div className="flex flex-1 items-center justify-center p-4">
      <div className="w-full max-w-[22rem] rounded-2xl bg-card p-8 ring-1 ring-foreground/10">
        <div className="mb-8 flex flex-col items-center gap-3">
          <span className="flex size-9 items-center justify-center rounded-lg bg-primary text-base font-semibold text-primary-foreground">
            L
          </span>
          <div className="text-center">
            <p className="text-base font-medium">Ledger</p>
            <p className="text-xs text-muted-foreground">Personal net worth</p>
          </div>
        </div>
        <form action={formAction} className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="password" className="text-xs text-muted-foreground">
              Password
            </Label>
            <Input
              id="password"
              name="password"
              type="password"
              autoFocus
              required
              placeholder="••••••••"
            />
          </div>
          {state?.error && <p className="text-sm text-destructive">{state.error}</p>}
          <Button type="submit" disabled={pending} className="mt-1 w-full">
            {pending ? "Masuk..." : "Masuk"}
          </Button>
        </form>
      </div>
    </div>
  );
}
