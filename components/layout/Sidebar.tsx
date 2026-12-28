"use client";

import {
  Box,
  ChartColumn,
  Home,
  Layers,
  Settings,
  ShoppingCart,
  Sparkles,
  WalletCards,
} from "lucide-react";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { AppIdentity } from "@/lib/app-data";
import { cn } from "@/lib/utils";
import { initials } from "@/lib/format";

const menu = [
  { label: "Dashboard", url: "/", icon: Home },
  { label: "Products", url: "/product", icon: WalletCards },
  { label: "Inventory", url: "/inventory", icon: Layers },
  { label: "Sales", url: "/sales", icon: ShoppingCart },
  { label: "Reports", url: "/reports", icon: ChartColumn },
  { label: "Settings", url: "/settings", icon: Settings },
];

const SideBar = ({
  identity,
  onNavigate,
}: {
  identity: AppIdentity;
  onNavigate?: () => void;
}) => {
  const pathname = usePathname();
  const displayName = identity.userName ?? identity.userEmail ?? "Account";

  return (
    <aside className="flex h-full w-64 shrink-0 flex-col border-r border-sidebar-border bg-sidebar">
      <div className="flex h-16 shrink-0 items-center gap-3 border-b border-sidebar-border px-5">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-info text-primary-foreground shadow-lg shadow-primary/25">
          <Box className="h-[18px] w-[18px]" />
        </div>
        <div className="flex flex-col leading-tight">
          <span className="font-heading text-[15px] font-bold tracking-tight text-sidebar-foreground">
            Stockwise
          </span>
          <span className="text-[11px] font-medium text-muted-foreground">
            Inventory Suite
          </span>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto p-3">
        <p className="px-3 pb-2 pt-2 text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground/70">
          Menu
        </p>
        <div className="flex flex-col gap-1">
          {menu.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.url === "/"
                ? pathname === "/"
                : pathname.startsWith(item.url);

            return (
              <Link
                href={item.url}
                key={item.url}
                onClick={onNavigate}
                className={cn(
                  "group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200",
                  isActive
                    ? "bg-sidebar-accent text-sidebar-accent-foreground"
                    : "text-muted-foreground hover:bg-muted/70 hover:text-foreground",
                )}
              >
                {isActive && (
                  <span className="absolute left-0 top-1/2 h-5 w-1 -translate-y-1/2 rounded-full bg-primary" />
                )}
                <Icon
                  className={cn(
                    "h-[18px] w-[18px] shrink-0 transition-colors",
                    isActive
                      ? "text-primary"
                      : "text-muted-foreground group-hover:text-foreground",
                  )}
                />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>

      <div className="mx-3 mb-3 overflow-hidden rounded-2xl bg-gradient-to-br from-primary to-info p-4 text-primary-foreground shadow-lg shadow-primary/20">
        <Sparkles className="h-5 w-5" />
        <p className="mt-2 text-sm font-semibold">Pro insights</p>
        <p className="mt-0.5 text-xs leading-relaxed text-primary-foreground/80">
          Unlock forecasting and advanced analytics.
        </p>
        <button
          type="button"
          className="mt-3 w-full rounded-lg bg-white/15 py-1.5 text-xs font-semibold text-white backdrop-blur transition-colors hover:bg-white/25"
        >
          Upgrade plan
        </button>
      </div>

      <div className="flex items-center gap-3 border-t border-sidebar-border p-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-primary to-info text-xs font-bold text-primary-foreground">
          {initials(displayName)}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-sidebar-foreground">
            {displayName}
          </p>
          <p className="truncate text-xs text-muted-foreground">
            {identity.businessName ?? identity.userEmail ?? "Stockwise"}
          </p>
        </div>
        <Link
          href="/settings"
          aria-label="Account settings"
          onClick={onNavigate}
          className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          <Settings className="h-4 w-4" />
        </Link>
      </div>
    </aside>
  );
};

export default SideBar;
