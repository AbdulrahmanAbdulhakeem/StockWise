import { Trophy } from "lucide-react";
import { formatCurrency } from "@/lib/format";
import type { TopProduct } from "@/lib/types";

interface TopProductsReportProps {
  topProducts: TopProduct[];
}

const TopProductsReport = ({ topProducts }: TopProductsReportProps) => {
  const topRevenue = topProducts[0]?.revenue ?? 0;

  return (
    <div className="animate-fade-up flex h-full flex-col rounded-xl border border-border/70 bg-card shadow-sm">
      <div className="flex items-center gap-2.5 border-b border-border/70 px-4 py-3">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500/10 text-amber-600 ring-1 ring-inset ring-amber-500/15 dark:text-amber-400">
          <Trophy className="h-4 w-4" />
        </div>
        <div>
          <h2 className="font-heading text-sm font-semibold text-foreground">
            Best-Selling Products
          </h2>
          <p className="text-[11px] text-muted-foreground">
            By revenue in selected range
          </p>
        </div>
      </div>

      {topProducts.length === 0 ? (
        <div className="flex flex-1 items-center justify-center px-4 py-10 text-center text-xs text-muted-foreground">
          No sales in this range.
        </div>
      ) : (
        <div className="flex-1 divide-y divide-border/60">
          {topProducts.map((product, index) => (
            <div key={product.productName} className="px-4 py-2.5">
              <div className="flex items-center gap-2.5">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-muted text-[10px] font-bold text-muted-foreground tabular-nums">
                  {index + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-medium text-foreground">
                    {product.productName}
                  </p>
                  <p className="text-[10px] text-muted-foreground">
                    {product.quantity} sold
                  </p>
                </div>
                <span className="shrink-0 text-xs font-semibold tabular-nums text-foreground">
                  {formatCurrency(product.revenue)}
                </span>
              </div>
              <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-primary"
                  style={{
                    width: `${
                      topRevenue ? (product.revenue / topRevenue) * 100 : 0
                    }%`,
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default TopProductsReport;
