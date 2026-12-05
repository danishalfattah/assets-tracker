import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default function HistoryLoading() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-xl font-semibold">Riwayat</h1>
        <Skeleton className="mt-2 h-4 w-full max-w-lg" />
      </div>

      <Card className="rounded-2xl bg-card">
        <CardHeader>
          <CardTitle className="text-[13px] font-medium tracking-wide text-muted-foreground uppercase">
            Pertumbuhan net worth
          </CardTitle>
        </CardHeader>
        <div className="flex flex-col gap-5 px-4 pb-6 sm:px-6">
          <div className="flex gap-8">
            <Skeleton className="h-10 w-48" />
            <Skeleton className="h-10 w-40" />
          </div>
          <Skeleton className="h-[264px] w-full rounded-lg" />
        </div>
      </Card>

      {[0, 1].map((card) => (
        <Card key={card} className="rounded-2xl bg-card">
          <CardHeader>
            <CardTitle className="text-[13px] font-medium tracking-wide text-muted-foreground uppercase">
              &nbsp;
            </CardTitle>
          </CardHeader>
          <div className="flex flex-col gap-3 px-4 pb-6 sm:px-6">
            {[0, 1, 2, 3, 4].map((row) => (
              <div key={row} className="flex items-center gap-3">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-4 flex-1" />
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-4 w-32" />
              </div>
            ))}
          </div>
        </Card>
      ))}
    </div>
  );
}
