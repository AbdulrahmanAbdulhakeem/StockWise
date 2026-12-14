import { ChartColumn } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatCurrency, formatShortDate } from "@/lib/format";
import type { DailyPoint } from "@/lib/reports";

interface RevenueChartProps {
  series: DailyPoint[];
}

const RevenueChart = ({ series }: RevenueChartProps) => {
  const totalRevenue = series.reduce((sum, point) => sum + point.revenue, 0);
  const transactions = series.reduce(
    (sum, point) => sum + point.transactions,
    0,
  );
  const maxRevenue = Math.max(1, ...series.map((point) => point.revenue));
  const labelStep = Math.max(Math.ceil(series.length / 7), 1);

  return (
    <div className="animate-fade-up flex h-full flex-col rounded-xl border border-border/70 bg-card shadow-sm">
      <div className="flex items-center gap-2.5 border-b border-border/70 px-4 py-3">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary ring-1 ring-inset ring-primary/15">
          <ChartColumn className="h-4 w-4" />
        </div>
        <div>
          <h2 className="font-heading text-sm font-semibold text-foreground">
            Revenue Over Time
          </h2>
          <p className="text-[11px] text-muted-foreground">
            {formatCurrency(totalRevenue)} · {transactions} transactions
          </p>
        </div>
      </div>

      <div className="flex flex-1 flex-col justify-end px-4 pb-3 pt-4">
        <div className="flex h-44 items-end gap-1">
          {series.map((point) => {
            const height =
              point.revenue > 0
                ? Math.max((point.revenue / maxRevenue) * 100, 4)
                : 1;

            return (
              <div
                key={point.date}
                className="group flex h-full flex-1 items-end"
                title={`${formatShortDate(point.date)} · ${formatCurrency(
                  point.revenue,
                )} · ${point.transactions} txns`}
              >
                <div
                  className={cn(
                    "w-full rounded-t transition-opacity group-hover:opacity-80",
                    point.revenue > 0
                      ? "bg-gradient-to-t from-primary/50 to-primary"
                      : "bg-muted",
                  )}
                  style={{ height: `${height}%` }}
                />
              </div>
            );
          })}
        </div>

        <div className="mt-1.5 flex gap-1 text-[10px] text-muted-foreground">
          {series.map((point, index) => {
            const visible =
              series.length <= 8 ||
              index % labelStep === 0 ||
              index === series.length - 1;

            return (
              <span key={point.date} className="flex-1 truncate text-center">
                {visible ? formatShortDate(point.date) : ""}
              </span>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default RevenueChart;
