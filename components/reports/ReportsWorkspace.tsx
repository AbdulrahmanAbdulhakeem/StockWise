"use client";

import { useState } from "react";
import ReportStats from "@/components/reports/ReportStats";
import RevenueChart from "@/components/reports/RevenueChart";
import TopProductsReport from "@/components/reports/TopProductsReport";
import InventoryReport from "@/components/reports/InventoryReport";
import { cn } from "@/lib/utils";
import { formatShortDate } from "@/lib/format";
import {
  addDays,
  filterSales,
  getDailySeries,
  getPreviousBounds,
  getRangeBounds,
  getRevenueGrowth,
  type ReportRange,
} from "@/lib/reports";
import { getSalesSummary, getTopProducts } from "@/lib/sales";
import { getStockValue } from "@/lib/inventory";
import type { InventoryProduct, Sale } from "@/lib/types";

const rangeOptions: { label: string; value: ReportRange }[] = [
  { label: "Today", value: "today" },
  { label: "Last 7 days", value: "7d" },
  { label: "Last 30 days", value: "30d" },
  { label: "Custom", value: "custom" },
];

const dateInputClass =
  "h-8 rounded-lg border border-input bg-card px-2 text-xs text-foreground outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50";

interface ReportsWorkspaceProps {
  sales: Sale[];
  products: InventoryProduct[];
  today: string;
}

const ReportsWorkspace = ({ sales, products, today }: ReportsWorkspaceProps) => {
  const [range, setRange] = useState<ReportRange>("7d");
  const [customStart, setCustomStart] = useState(addDays(today, -6));
  const [customEnd, setCustomEnd] = useState(today);

  const bounds = getRangeBounds(range, today, customStart, customEnd);
  const filtered = filterSales(sales, bounds);
  const previous = filterSales(sales, getPreviousBounds(bounds));

  const summary = getSalesSummary(filtered, today);
  const growth = getRevenueGrowth(filtered, previous);
  const series = getDailySeries(filtered, bounds);
  const topProducts = getTopProducts(filtered);
  const inventoryValue = getStockValue(products);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 rounded-xl border border-border/70 bg-card p-3 shadow-sm lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {rangeOptions.map((option) => {
            const isActive = range === option.value;

            return (
              <button
                key={option.value}
                type="button"
                aria-pressed={isActive}
                onClick={() => setRange(option.value)}
                className={cn(
                  "rounded-lg border px-2.5 py-1.5 text-[11px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40",
                  isActive
                    ? "border-transparent bg-primary text-primary-foreground shadow-sm"
                    : "border-border/70 bg-card text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
              >
                {option.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {range === "custom" && (
            <div className="flex items-center gap-1.5">
              <input
                type="date"
                value={customStart}
                max={customEnd}
                onChange={(event) => setCustomStart(event.target.value)}
                aria-label="Start date"
                className={dateInputClass}
              />
              <span className="text-[11px] text-muted-foreground">to</span>
              <input
                type="date"
                value={customEnd}
                min={customStart}
                onChange={(event) => setCustomEnd(event.target.value)}
                aria-label="End date"
                className={dateInputClass}
              />
            </div>
          )}

          <span className="text-[11px] text-muted-foreground tabular-nums">
            {formatShortDate(bounds.start)} – {formatShortDate(bounds.end)}
          </span>
        </div>
      </div>

      <ReportStats
        summary={summary}
        growth={growth}
        inventoryValue={inventoryValue}
      />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1.5fr_1fr]">
        <RevenueChart series={series} />
        <TopProductsReport topProducts={topProducts} />
      </div>

      <InventoryReport products={products} />
    </div>
  );
};

export default ReportsWorkspace;
