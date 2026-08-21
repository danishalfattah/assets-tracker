"use client";

import dynamic from "next/dynamic";

// recharts is one of the heaviest deps in this app — split it into its own
// chunk instead of shipping it eagerly with the rest of the dashboard.
// Must be dynamic()'d from a Client Component: calling next/dynamic directly
// from a Server Component doesn't actually code-split.
const AllocationDonut = dynamic(
  () => import("./dashboard-charts").then((m) => m.AllocationDonut),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-56 items-center justify-center">
        <div className="size-56 animate-pulse rounded-full border-[16px] border-muted" />
      </div>
    ),
  }
);

export { AllocationDonut as AllocationDonutLazy };
