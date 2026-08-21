import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default function UpdateLoading() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-xl font-semibold">Update bulanan</h1>
        <Skeleton className="mt-2 h-4 w-full max-w-lg" />
      </div>

      {[0, 1].map((card) => (
        <Card key={card} className="rounded-2xl bg-card">
          <CardHeader>
            <CardTitle className="text-[13px] font-medium tracking-wide text-muted-foreground uppercase">
              &nbsp;
            </CardTitle>
          </CardHeader>
          <div className="flex flex-col gap-4 px-4 pb-6 sm:px-6">
            {[0, 1, 2].map((row) => (
              <div
                key={row}
                className="grid grid-cols-1 items-end gap-2 border-b pb-3 last:border-b-0 last:pb-0 sm:grid-cols-[1fr_120px_160px]"
              >
                <Skeleton className="h-8 w-40" />
                <Skeleton className="h-8 w-full" />
                <Skeleton className="h-8 w-full" />
              </div>
            ))}
          </div>
        </Card>
      ))}

      <Skeleton className="h-10 w-40 rounded-lg" />
    </div>
  );
}
