"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  RefreshCw,
  Wallet,
  History,
  PanelLeft,
  LogOut,
  Menu,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { logout } from "./actions";

const links = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/update", label: "Update bulanan", icon: RefreshCw },
  { href: "/assets", label: "Kelola aset", icon: Wallet },
  { href: "/history", label: "Riwayat", icon: History },
] as const;

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex flex-1">
      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-40 bg-black/60 md:hidden"
        />
      )}

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-64 shrink-0 -translate-x-full flex-col overflow-y-auto border-r border-sidebar-border bg-sidebar transition-transform duration-200 md:translate-x-0",
          mobileOpen && "translate-x-0",
          !mobileOpen && "md:transition-[width]",
          collapsed && "md:w-[76px]"
        )}
      >
        <div className="flex items-center justify-between gap-2 px-4 py-5">
          {!collapsed && (
            <div className="flex items-center gap-2.5">
              <span className="flex size-7 items-center justify-center rounded-lg bg-primary text-sm font-semibold text-primary-foreground">
                L
              </span>
              <span className="text-[15px] font-medium">Ledger</span>
            </div>
          )}
          <button
            type="button"
            onClick={() => setCollapsed((v) => !v)}
            aria-label={collapsed ? "Buka sidebar" : "Tutup sidebar"}
            className="hidden size-7 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-accent hover:text-foreground md:flex"
          >
            <PanelLeft size={16} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Tutup menu"
            className="flex size-7 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-accent hover:text-foreground md:hidden"
          >
            <Menu size={18} aria-hidden="true" />
          </button>
        </div>

        <nav className="flex flex-col gap-0.5 px-3">
          {links.map((link) => {
            const active = pathname === link.href;
            const Icon = link.icon;
            return (
              <Link
                key={link.href}
                href={link.href}
                title={collapsed ? link.label : undefined}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors",
                  active
                    ? "bg-secondary text-foreground"
                    : "text-muted-foreground hover:bg-accent hover:text-foreground",
                  collapsed && "md:justify-center md:px-0"
                )}
              >
                <Icon size={17} strokeWidth={2} className="shrink-0" />
                <span className={cn(collapsed && "md:hidden")}>{link.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto border-t border-sidebar-border px-3 py-3">
          <form action={logout}>
            <button
              type="submit"
              title={collapsed ? "Keluar" : undefined}
              className={cn(
                "flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-foreground",
                collapsed && "md:justify-center md:px-0"
              )}
            >
              <LogOut size={17} strokeWidth={2} className="shrink-0" />
              <span className={cn(collapsed && "md:hidden")}>Keluar</span>
            </button>
          </form>
        </div>
      </aside>

      <div
        className={cn(
          "flex min-w-0 flex-1 flex-col transition-[margin] duration-200 md:ml-64",
          collapsed && "md:ml-[76px]"
        )}
      >
        <header className="flex items-center gap-3 border-b border-border/70 px-4 py-3 md:hidden">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Buka menu"
            className="flex size-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-accent hover:text-foreground"
          >
            <Menu size={18} aria-hidden="true" />
          </button>
          <span className="text-sm font-medium">Ledger</span>
        </header>
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-8 sm:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
