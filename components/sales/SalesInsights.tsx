import {
  Banknote,
  CreditCard,
  Landmark,
  TrendingUp,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { formatCompactCurrency, formatCurrency } from "@/lib/format";
import type {
  PaymentBreakdown,
  PaymentMethod,
  TopProduct,
} from "@/lib/types";

const methodStyles: Record<
  PaymentMethod,
  { icon: LucideIcon; bar: string; tile: string }
> = {
  Card: {
    icon: CreditCard,
    bar: "bg-primary",
    tile: "bg-primary/10 text-primary ring-primary/15",
  },
  Cash: {
    icon: Banknote,
    bar: "bg-emerald-500",
    tile: "bg-emerald-500/10 text-emerald-600 ring-emerald-500/15 dark:text-emerald-400",
  },
  Transfer: {
    icon: Landmark,
    bar: "bg-sky-500",
    tile: "bg-sky-500/10 text-sky-600 ring-sky-500/15 dark:text-sky-400",
  },
};

interface SalesInsightsProps {
  topProducts: TopProduct[];
  paymentMix: PaymentBreakdown[];
}

const SalesInsights = ({ topProducts, paymentMix }: SalesInsightsProps) => {
  const topRevenue = topProducts[0]?.revenue ?? 0;
  const totalOrders = paymentMix.reduce((sum, item) => sum + item.orders, 0);

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <div className="animate-fade-up rounded-xl border border-border/70 bg-card shadow-sm">
        <div className="flex items-center gap-2.5 border-b border-border/70 px-4 py-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600 ring-1 ring-inset ring-emerald-500/15 dark:text-emerald-400">
            <TrendingUp className="h-4 w-4" />
          </div>
          <div>
            <h2 className="font-heading text-sm font-semibold text-foreground">
              Top Products
            </h2>
            <p className="text-[11px] text-muted-foreground">
              Best performers by revenue
            </p>
          </div>
        </div>

        <div className="divide-y divide-border/60">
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
                  className="h-full rounded-full bg-emerald-500"
                  style={{
                    width: `${topRevenue ? (product.revenue / topRevenue) * 100 : 0}%`,
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="animate-fade-up rounded-xl border border-border/70 bg-card shadow-sm">
        <div className="flex items-center gap-2.5 border-b border-border/70 px-4 py-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-500/10 text-sky-600 ring-1 ring-inset ring-sky-500/15 dark:text-sky-400">
            <Wallet className="h-4 w-4" />
          </div>
          <div>
            <h2 className="font-heading text-sm font-semibold text-foreground">
              Payment Mix
            </h2>
            <p className="text-[11px] text-muted-foreground">
              Orders and value by method
            </p>
          </div>
        </div>

        <div className="space-y-3 p-4">
          {paymentMix.map((item) => {
            const style = methodStyles[item.method];
            const Icon = style.icon;
            const share = totalOrders ? (item.orders / totalOrders) * 100 : 0;

            return (
              <div key={item.method}>
                <div className="flex items-center gap-2.5">
                  <div
                    className={cn(
                      "flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ring-1 ring-inset",
                      style.tile,
                    )}
                  >
                    <Icon className="h-3.5 w-3.5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium text-foreground">
                      {item.method}
                    </p>
                    <p className="text-[10px] text-muted-foreground tabular-nums">
                      {item.orders} {item.orders === 1 ? "order" : "orders"} ·{" "}
                      {formatCompactCurrency(item.amount)}
                    </p>
                  </div>
                  <span className="text-xs font-semibold tabular-nums text-foreground">
                    {Math.round(share)}%
                  </span>
                </div>
                <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-muted">
                  <div
                    className={cn("h-full rounded-full", style.bar)}
                    style={{ width: `${share}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default SalesInsights;
