import { ArrowRight, TriangleAlert } from "lucide-react";
import { cn } from "@/lib/utils";
import { initials } from "@/lib/format";
import type { InventoryProduct } from "@/lib/types";

interface LowStockAlertProps {
  products: InventoryProduct[];
}

const LowStockAlert = ({ products }: LowStockAlertProps) => {
  const visibleProducts = products.slice(0, 3);

  return (
    <div className="relative flex h-full flex-col overflow-hidden rounded-xl border border-amber-200/80 bg-gradient-to-br from-amber-50 via-amber-50 to-amber-100/70 p-4 shadow-sm dark:border-amber-500/20 dark:from-amber-500/10 dark:via-amber-500/[0.08] dark:to-amber-500/[0.04]">
      <TriangleAlert className="pointer-events-none absolute -right-4 -top-4 h-24 w-24 text-amber-500/10 dark:text-amber-400/10" />

      <div className="relative flex items-start justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-500/15 text-amber-700 ring-1 ring-inset ring-amber-600/20 dark:text-amber-300">
            <TriangleAlert className="h-4 w-4" />
          </span>
          <div>
            <h2 className="font-heading text-sm font-semibold leading-tight text-amber-950 dark:text-amber-50">
              Low Stock Alert
            </h2>
            <p className="mt-0.5 text-[11px] leading-tight text-amber-800/70 dark:text-amber-200/70">
              {products.length > 0
                ? `${products.length} products need restocking`
                : "All stock levels are healthy"}
            </p>
          </div>
        </div>

        {products.length > 0 && (
          <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-semibold tabular-nums text-amber-800 dark:text-amber-200">
            {products.length}
          </span>
        )}
      </div>

      {visibleProducts.length > 0 ? (
        <div className="relative mt-3 flex-1 divide-y divide-amber-900/10 dark:divide-amber-400/10">
          {visibleProducts.map((product) => {
            const isOut = product.stock === 0;

            return (
              <div
                key={product.id}
                className="flex items-center justify-between gap-3 py-2.5"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-card/80 text-[10px] font-bold text-amber-700 shadow-sm ring-1 ring-inset ring-amber-500/20 dark:bg-amber-500/10 dark:text-amber-300">
                    {initials(product.name)}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-medium leading-tight text-amber-950 dark:text-amber-50">
                      {product.name}
                    </p>
                    <p className="mt-0.5 text-[10px] leading-tight text-amber-800/60 dark:text-amber-200/60">
                      {product.sku}
                    </p>
                  </div>
                </div>

                <span
                  className={cn(
                    "shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ring-1 ring-inset",
                    isOut
                      ? "bg-rose-500/15 text-rose-700 ring-rose-600/20 dark:text-rose-300"
                      : "bg-amber-500/20 text-amber-800 ring-amber-700/20 dark:text-amber-100",
                  )}
                >
                  {isOut ? "Out of stock" : `${product.stock} left`}
                </span>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="relative flex flex-1 items-center justify-center py-6 text-center text-xs text-amber-800/70 dark:text-amber-200/70">
          Every product is above its reorder level.
        </div>
      )}

      <button
        type="button"
        className="relative mt-3 flex w-full items-center justify-center gap-1.5 rounded-lg bg-card/90 px-3 py-1.5 text-xs font-semibold text-amber-800 shadow-sm ring-1 ring-inset ring-amber-900/10 transition-colors hover:bg-card dark:bg-amber-500/10 dark:text-amber-200 dark:ring-amber-400/20 dark:hover:bg-amber-500/20"
      >
        View all products <ArrowRight className="h-3 w-3" />
      </button>
    </div>
  );
};

export default LowStockAlert;
