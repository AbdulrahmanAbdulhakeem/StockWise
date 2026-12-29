import Link from "next/link";
import { Bell, Box, CircleHelp, Menu, Search } from "lucide-react";
import type { AppIdentity } from "@/lib/app-data";
import ThemeToggle from "@/components/layout/ThemeToggle";
import UserMenu from "@/components/layout/UserMenu";

export default function Navbar({
  identity,
  onMenuClick,
}: {
  identity: AppIdentity;
  onMenuClick?: () => void;
}) {
  return (
    <header className="sticky top-0 z-20 flex h-14 w-full shrink-0 items-center justify-between gap-3 border-b border-border/70 bg-background/80 px-4 backdrop-blur-xl sm:h-16 sm:px-5 lg:px-6">
      <div className="flex min-w-0 flex-1 items-center gap-2">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open navigation menu"
          className="rounded-lg p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground lg:hidden"
        >
          <Menu className="h-[18px] w-[18px]" />
        </button>

        <Link
          href="/"
          className="flex min-w-0 items-center gap-2 sm:hidden"
          aria-label="Stockwise home"
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-info text-primary-foreground shadow-sm">
            <Box className="h-4 w-4" />
          </span>
          <span className="truncate font-heading text-sm font-bold tracking-tight text-foreground">
            Stockwise
          </span>
        </Link>

        <div className="group relative hidden w-full max-w-md items-center gap-2 rounded-xl border border-border/80 bg-card px-3 py-1.5 text-sm shadow-sm transition-colors focus-within:border-ring/60 focus-within:ring-2 focus-within:ring-ring/15 sm:flex sm:py-2">
          <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search products, orders…"
            className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground/80"
          />
          <kbd className="hidden shrink-0 items-center gap-0.5 rounded-md border border-border bg-muted px-1.5 py-0.5 font-mono text-[10px] font-medium text-muted-foreground md:inline-flex">
            ⌘ K
          </kbd>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1.5">
        <button
          type="button"
          aria-label="Help"
          className="hidden rounded-lg p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground sm:block"
        >
          <CircleHelp className="h-[18px] w-[18px]" />
        </button>

        <ThemeToggle />

        <button
          type="button"
          aria-label="Notifications"
          className="relative rounded-lg p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          <Bell className="h-[18px] w-[18px]" />
          <span className="absolute right-1.5 top-1.5 flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full rounded-full bg-destructive/70 opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-destructive ring-2 ring-background" />
          </span>
        </button>

        <div className="mx-1 hidden h-6 w-px bg-border sm:block" />

        <UserMenu identity={identity} />
      </div>
    </header>
  );
}
