import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatCurrency, formatDate, initials } from "@/lib/format";

const statusStyles = {
  COMPLETED:
    "bg-emerald-500/10 text-emerald-600 ring-emerald-500/15 dark:text-emerald-400",
  PENDING:
    "bg-amber-500/10 text-amber-600 ring-amber-500/15 dark:text-amber-400",
  REFUNDED:
    "bg-rose-500/10 text-rose-600 ring-rose-500/15 dark:text-rose-400",
} as const;

const statusLabels = {
  COMPLETED: "Completed",
  PENDING: "Pending",
  REFUNDED: "Refunded",
} as const;

type Status = keyof typeof statusStyles;

interface RecentSaleItem {
  id: string;
  customerName: string;
  createdAt: string;
  itemCount: number;
  totalAmount: number;
  status: Status;
}

interface RecentSalesProps {
  sales: RecentSaleItem[];
}

const avatarGradients = [
  "from-violet-500 to-indigo-500",
  "from-sky-500 to-cyan-500",
  "from-emerald-500 to-teal-500",
  "from-amber-500 to-orange-500",
  "from-rose-500 to-pink-500",
];

const RecentSales = ({ sales }: RecentSalesProps) => {
  return (
    <div className="animate-fade-up h-full rounded-xl border border-border/70 bg-card shadow-sm">
      <div className="flex items-center justify-between border-b border-border/70 px-4 py-3">
        <div>
          <h2 className="font-heading text-sm font-semibold text-foreground">
            Recent Sales
          </h2>
          <p className="text-[11px] text-muted-foreground">
            Latest transactions from your store
          </p>
        </div>
        <button
          type="button"
          className="inline-flex items-center gap-1 rounded-lg py-1.5 text-xs font-medium text-primary transition-colors hover:text-primary/80"
        >
          View all <ArrowRight className="h-3 w-3" />
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-border/70 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              <th className="px-4 py-2 font-semibold">Customer</th>
              <th className="px-3 py-2 text-center font-semibold">Items</th>
              <th className="px-3 py-2 text-right font-semibold">Amount</th>
              <th className="px-4 py-2 text-right font-semibold">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/60">
            {sales.length === 0 ? (
              <tr>
                <td
                  colSpan={4}
                  className="px-4 py-8 text-center text-xs text-muted-foreground"
                >
                  No sales recorded yet.
                </td>
              </tr>
            ) : (
              sales.map((sale, index) => (
                <tr
                  key={sale.id}
                  className="transition-colors hover:bg-muted/40"
                >
                  <td className="px-4 py-2">
                    <div className="flex items-center gap-2.5">
                      <span
                        className={cn(
                          "flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-br text-[10px] font-bold text-white shadow-sm",
                          avatarGradients[index % avatarGradients.length],
                        )}
                      >
                        {initials(sale.customerName)}
                      </span>
                      <div className="flex flex-col leading-tight">
                        <span className="font-medium text-foreground">
                          {sale.customerName}
                        </span>
                        <span className="text-[10px] text-muted-foreground">
                          {formatDate(sale.createdAt)}
                        </span>
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-2 text-center text-muted-foreground tabular-nums">
                    {sale.itemCount}
                  </td>
                  <td className="px-3 py-2 text-right font-semibold text-foreground tabular-nums">
                    {formatCurrency(sale.totalAmount)}
                  </td>
                  <td className="px-4 py-2 text-right">
                    <span
                      className={cn(
                        "inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-medium ring-1 ring-inset",
                        statusStyles[sale.status],
                      )}
                    >
                      {statusLabels[sale.status]}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default RecentSales;
