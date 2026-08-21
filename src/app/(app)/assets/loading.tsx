import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default function AssetsLoading() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-xl font-semibold">Kelola aset</h1>
        <Skeleton className="mt-2 h-4 w-full max-w-lg" />
      </div>

      <Card className="rounded-2xl bg-card">
        <CardHeader>
          <CardTitle className="text-[13px] font-medium tracking-wide text-muted-foreground uppercase">
            &nbsp;
          </CardTitle>
        </CardHeader>
        <div className="grid grid-cols-1 gap-3 px-4 pb-6 sm:grid-cols-3 sm:px-6">
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <Skeleton key={i} className="h-8 w-full" />
          ))}
        </div>
      </Card>

      <Card className="rounded-2xl bg-card">
        <CardHeader>
          <CardTitle className="text-[13px] font-medium tracking-wide text-muted-foreground uppercase">
            &nbsp;
          </CardTitle>
        </CardHeader>
        <div className="flex items-end gap-3 px-4 pb-6 sm:px-6">
          <Skeleton className="h-8 flex-1" />
          <Skeleton className="h-8 w-32" />
        </div>
      </Card>

      <Card className="rounded-2xl bg-card">
        <CardHeader>
          <CardTitle className="text-[13px] font-medium tracking-wide text-muted-foreground uppercase">
            &nbsp;
          </CardTitle>
        </CardHeader>
        <div className="flex flex-col gap-3 px-4 pb-6 sm:px-6">
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} className="flex items-center gap-3">
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-4 flex-1" />
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-4 w-20" />
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
