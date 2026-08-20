import { redirect } from "next/navigation";
import { isAuthenticated } from "@/lib/session";
import { AppShell } from "./app-shell";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Defense in depth: proxy already redirects unauthenticated requests, but
  // Server Actions on this subtree are re-checked here too.
  if (!(await isAuthenticated())) {
    redirect("/login");
  }

  return <AppShell>{children}</AppShell>;
}
