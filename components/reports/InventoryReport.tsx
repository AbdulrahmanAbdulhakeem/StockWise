import { Boxes, PackageCheck } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatCompactCurrency } from "@/lib/format";
import { getLowStockProducts, getStockValue } from "@/lib/inventory";
import type { InventoryProduct } from "@/lib/types";

interface InventoryReportProps {
  products: InventoryProduct[];
}

const InventoryReport = ({ products }: InventoryReportProps) => {
  const lowStock = getLowStockProducts(products);
  const outOfStock = products.filter((product) => product.stock === 0);
  const stockUnits = products.reduce((sum, product) => sum + product.stock, 0);
  const valuation = getStockValue(products);

  const metrics = [
    {
      label: "Stock Units",
      value: new Intl.NumberFormat("en-US").format(stockUnits),
      className: "text-foreground",
    },
    {
      label: "Inventory Value",
      value: formatCompactCurrency(valuation),
      className: "text-foreground",
    },
    {
      label: "Low Stock",
      value: String(lowStock.length),
      className: "text-amber-600 dark:text-amber-400",
    },
    {
      label: "Out of Stock",
      value: String(outOfStock.length),
      className: "text-rose-600 dark:text-rose-400",
    },
  ];

  return (
    <div className="animate-fade-up rounded-xl border border-border/70 bg-card shadow-sm">
      <div className="flex items-center gap-2.5 border-b border-border/70 px-4 py-3">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-500/10 text-sky-600 ring-1 ring-inset ring-sky-500/15 dark:text-sky-400">
          <Boxes className="h-4 w-4" />
        </div>
        <div>
          <h2 className="font-heading text-sm font-semibold text-foreground">
            Inventory Report
          </h2>
          <p className="text-[11px] text-muted-foreground">
            Current stock health and valuation
          </p>
        </div>
      </div>

      <div className="grid gap-4 p-4 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.2fr)]">
        <div className="grid grid-cols-2 gap-2">
          {metrics.map((metric) => (
            <div
              key={metric.label}
              className="rounded-lg border border-border/70 bg-muted/30 p-3"
            >
              <p className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                {metric.label}
              </p>
              <p
                className={cn(
                  "mt-1 font-heading text-lg font-bold tabular-nums",
                  metric.className,
                )}
              >
                {metric.value}
              </p>
            </div>
          ))}
        </div>

        <div>
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              Low stock products
            </p>
            <span className="text-[11px] text-muted-foreground tabular-nums">
              {lowStock.length} flagged
            </span>
          </div>

          {lowStock.length === 0 ? (
            <div className="mt-1.5 flex flex-col items-center gap-1 rounded-lg border border-border/70 px-3 py-6 text-center">
              <PackageCheck className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
              <p className="text-xs font-medium text-foreground">
                All stock levels are healthy
              </p>
              <p className="text-[11px] text-muted-foreground">
                No products are below their reorder level.
              </p>
            </div>
          ) : (
            <div className="mt-1.5 divide-y divide-border/60 rounded-lg border border-border/70">
              {lowStock.slice(0, 4).map((product) => {
                const isOut = product.stock === 0;

                return (
                  <div
                    key={product.id}
                    className="flex items-center justify-between gap-2 px-3 py-2"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-xs font-medium text-foreground">
                        {product.name}
                      </p>
                      <p className="text-[10px] text-muted-foreground">
                        {product.sku} · reorder at {product.reorderLevel}
                      </p>
                    </div>
                    <span
                      className={cn(
                        "shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium ring-1 ring-inset",
                        isOut
                          ? "bg-rose-500/10 text-rose-600 ring-rose-500/15 dark:text-rose-400"
                          : "bg-amber-500/10 text-amber-600 ring-amber-500/15 dark:text-amber-400",
                      )}
                    >
                      {isOut ? "Out" : `${product.stock} left`}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default InventoryReport;
