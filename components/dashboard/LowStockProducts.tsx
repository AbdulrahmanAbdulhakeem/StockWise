import { ArrowRight, MoreHorizontal, Package, TriangleAlert } from "lucide-react";
import { cn } from "@/lib/utils";

const goods = [
  { name: "Wireless Earbuds", sku: "SKU-4821", stock: 2, max: 20 },
  { name: "USB-C Cable", sku: "SKU-1190", stock: 5, max: 20 },
  { name: "Phone Stand", sku: "SKU-7743", stock: 8, max: 20 },
  { name: "Bluetooth Speaker", sku: "SKU-3308", stock: 10, max: 20 },
  { name: "Power Bank", sku: "SKU-6612", stock: 12, max: 20 },
];

const LowStockProducts = () => {
  return (
    <div className="animate-fade-up h-full rounded-xl border border-border/70 bg-card shadow-sm">
      <div className="flex items-center justify-between border-b border-border/70 px-4 py-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500/10 text-amber-600 ring-1 ring-inset ring-amber-500/15 dark:text-amber-400">
            <TriangleAlert className="h-4 w-4" />
          </div>
          <div>
            <h2 className="font-heading text-sm font-semibold text-foreground">
              Low Stock Products
            </h2>
            <p className="text-[11px] text-muted-foreground">
              Items that need restocking soon
            </p>
          </div>
        </div>
        <button
          type="button"
          className="inline-flex items-center gap-1 rounded-lg text-xs font-medium text-primary transition-colors hover:text-primary/80"
        >
          View all <ArrowRight className="h-3 w-3" />
        </button>
      </div>

      <div className="divide-y divide-border/60">
        {goods.map((good) => {
          const critical = good.stock <= 3;
          const percent = Math.min((good.stock / good.max) * 100, 100);

          return (
            <div
              key={good.sku}
              className="group flex items-center gap-2.5 px-4 py-2 transition-colors hover:bg-muted/40"
            >
              <div
                className={cn(
                  "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ring-1 ring-inset",
                  critical
                    ? "bg-rose-500/10 text-rose-600 ring-rose-500/15 dark:text-rose-400"
                    : "bg-amber-500/10 text-amber-600 ring-amber-500/15 dark:text-amber-400",
                )}
              >
                <Package className="h-4 w-4" />
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-baseline gap-1.5">
                    <p className="truncate text-xs font-medium text-foreground">
                      {good.name}
                    </p>
                    <span className="hidden shrink-0 text-[10px] text-muted-foreground sm:inline">
                      {good.sku}
                    </span>
                  </div>
                  <span
                    className={cn(
                      "inline-flex shrink-0 items-center rounded-full px-2 py-0.5 text-[10px] font-medium ring-1 ring-inset",
                      critical
                        ? "bg-rose-500/10 text-rose-600 ring-rose-500/15 dark:text-rose-400"
                        : "bg-amber-500/10 text-amber-600 ring-amber-500/15 dark:text-amber-400",
                    )}
                  >
                    {good.stock} left
                  </span>
                </div>

                <div className="mt-1.5 flex items-center gap-2">
                  <div className="h-1 flex-1 overflow-hidden rounded-full bg-muted">
                    <div
                      className={cn(
                        "h-full rounded-full transition-all",
                        critical ? "bg-rose-500" : "bg-amber-500",
                      )}
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                  <span className="w-8 shrink-0 text-right text-[10px] text-muted-foreground tabular-nums">
                    {good.stock}/{good.max}
                  </span>
                </div>
              </div>

              <button
                type="button"
                aria-label={`Options for ${good.name}`}
                className="rounded-md p-1 text-muted-foreground opacity-0 transition-all hover:bg-muted hover:text-foreground group-hover:opacity-100"
              >
                <MoreHorizontal className="h-3.5 w-3.5" />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default LowStockProducts;
