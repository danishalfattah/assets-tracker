import { Suspense } from "react";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { DashboardContent } from "./dashboard-content";

function DashboardSkeleton() {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-xl font-semibold">Dashboard</h1>

      <Card className="rounded-2xl bg-card p-4 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-6">
          <div>
            <Skeleton className="h-4 w-28" />
            <Skeleton className="mt-2 h-9 w-56" />
            <Skeleton className="mt-2 h-4 w-40" />
          </div>
          <div className="flex flex-wrap gap-6 sm:gap-8">
            <div>
              <Skeleton className="h-4 w-24" />
              <Skeleton className="mt-2 h-6 w-32" />
            </div>
            <div>
              <Skeleton className="h-4 w-16" />
              <Skeleton className="mt-2 h-6 w-20" />
            </div>
          </div>
        </div>
      </Card>

      <Card className="rounded-2xl bg-card">
        <CardHeader>
          <CardTitle className="text-[13px] font-medium tracking-wide text-muted-foreground uppercase">
            Alokasi
          </CardTitle>
        </CardHeader>
        <div className="flex h-56 items-center justify-center px-4 pb-6 sm:px-6">
          <div className="size-56 animate-pulse rounded-full border-[16px] border-muted" />
        </div>
      </Card>

      <Card className="rounded-2xl bg-card">
        <CardHeader>
          <CardTitle className="text-[13px] font-medium tracking-wide text-muted-foreground uppercase">
            &nbsp;
          </CardTitle>
        </CardHeader>
        <div className="flex flex-col gap-3 px-4 pb-6 sm:px-6">
          {[0, 1, 2].map((row) => (
            <div key={row} className="flex items-center gap-3">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-4 flex-1" />
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-4 w-16" />
            </div>
          ))}
        </div>
      </Card>

      <Card className="rounded-2xl bg-card">
        <CardHeader>
          <CardTitle className="text-[13px] font-medium tracking-wide text-muted-foreground uppercase">
            &nbsp;
          </CardTitle>
        </CardHeader>
        <div className="flex flex-col gap-3 px-4 pb-6 sm:px-6">
          {[0, 1, 2, 3].map((row) => (
            <div key={row} className="flex items-center gap-3">
              <Skeleton className="h-8 w-8 rounded-full" />
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-4 flex-1" />
              <Skeleton className="h-4 w-20" />
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <DashboardContent />
    </Suspense>
  );
}
