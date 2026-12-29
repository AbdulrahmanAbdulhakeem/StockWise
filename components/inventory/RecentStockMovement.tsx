"use client";

import { useState } from "react";
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  PackageSearch,
  RotateCcwClock,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { formatDate, initials } from "@/lib/format";
import { getNetChange, signedQuantity } from "@/lib/inventory";
import type { StockMovement } from "@/lib/types";

const avatarGradients = [
  "from-violet-500 to-indigo-500",
  "from-sky-500 to-cyan-500",
  "from-emerald-500 to-teal-500",
  "from-amber-500 to-orange-500",
  "from-rose-500 to-pink-500",
];

const typeStyles = {
  "Stock In":
    "bg-emerald-500/10 text-emerald-600 ring-emerald-500/15 dark:text-emerald-400",
  "Stock Out":
    "bg-rose-500/10 text-rose-600 ring-rose-500/15 dark:text-rose-400",
} as const;

const PAGE_SIZE = 8;

interface RecentStockMovementProps {
  movements: StockMovement[];
}

const RecentStockMovement = ({ movements }: RecentStockMovementProps) => {
  const [expanded, setExpanded] = useState(false);
  const visibleMovements = expanded ? movements : movements.slice(0, PAGE_SIZE);
  const netChange = getNetChange(visibleMovements);
  const stockInCount = visibleMovements.filter(
    (movement) => movement.type === "Stock In",
  ).length;
  const stockOutCount = visibleMovements.length - stockInCount;
  const hasMore = movements.length > PAGE_SIZE;

  return (
    <div className="animate-fade-up flex flex-col overflow-hidden rounded-xl border border-border/70 bg-card shadow-sm">
      <div className="flex items-center justify-between border-b border-border/70 px-4 py-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500/10 text-amber-600 ring-1 ring-inset ring-amber-500/15 dark:text-amber-400">
            <RotateCcwClock className="h-4 w-4" />
          </div>
          <div>
            <h2 className="font-heading text-sm font-semibold text-foreground">
              Recent Stock Movements
            </h2>
            <p className="text-[11px] text-muted-foreground">
              Latest inventory changes
            </p>
          </div>
        </div>
        {hasMore && (
          <button
            type="button"
            onClick={() => setExpanded((value) => !value)}
            className="inline-flex items-center gap-1 rounded-lg py-1.5 text-xs font-medium text-primary transition-colors hover:text-primary/80"
          >
            {expanded ? "Show less" : `View all (${movements.length})`}
            <ArrowRight
              className={cn(
                "h-3 w-3 transition-transform",
                expanded && "-rotate-90",
              )}
            />
          </button>
        )}
      </div>

      {movements.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-2 px-4 py-10 text-center">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-muted text-muted-foreground">
            <PackageSearch className="h-5 w-5" />
          </div>
          <p className="text-sm font-medium text-foreground">No movements yet</p>
          <p className="text-xs text-muted-foreground">
            Stock movements will appear here once recorded.
          </p>
        </div>
      ) : (
        <>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead>
                <tr className="border-b border-border/70 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  <th className="whitespace-nowrap px-4 py-2.5 text-left font-semibold">
                    Date
                  </th>
                  <th className="px-4 py-2.5 text-left font-semibold">
                    Product
                  </th>
                  <th className="whitespace-nowrap px-4 py-2.5 text-left font-semibold">
                    Type
                  </th>
                  <th className="whitespace-nowrap px-4 py-2.5 text-right font-semibold">
                    Quantity
                  </th>
                  <th className="whitespace-nowrap px-4 py-2.5 text-left font-semibold">
                    Reason
                  </th>
                  <th className="px-4 py-2.5 text-left font-semibold">Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {visibleMovements.map((movement, index) => {
                  const isStockOut = movement.type === "Stock Out";
                  const quantity = signedQuantity(movement);

                  return (
                    <tr
                      key={movement.id}
                      className="group transition-colors hover:bg-muted/40"
                    >
                      <td className="whitespace-nowrap px-4 py-2.5 text-xs text-muted-foreground">
                        {formatDate(movement.date)}
                      </td>
                      <td className="px-4 py-2.5">
                        <div className="flex items-center gap-2.5">
                          <span
                            className={cn(
                              "flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br text-[10px] font-bold text-white shadow-sm",
                              avatarGradients[index % avatarGradients.length],
                            )}
                          >
                            {initials(movement.productName)}
                          </span>
                          <span className="text-xs font-medium text-foreground">
                            {movement.productName}
                          </span>
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-4 py-2.5">
                        <span
                          className={cn(
                            "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-medium ring-1 ring-inset",
                            typeStyles[movement.type],
                          )}
                        >
                          {isStockOut ? (
                            <ArrowDownRight className="h-3 w-3" />
                          ) : (
                            <ArrowUpRight className="h-3 w-3" />
                          )}
                          {movement.type}
                        </span>
                      </td>
                      <td
                        className={cn(
                          "whitespace-nowrap px-4 py-2.5 text-right text-xs font-semibold tabular-nums",
                          isStockOut
                            ? "text-rose-600 dark:text-rose-400"
                            : "text-emerald-600 dark:text-emerald-400",
                        )}
                      >
                        {quantity > 0 ? `+${quantity}` : quantity}
                      </td>
                      <td className="whitespace-nowrap px-4 py-2.5">
                        <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                          <span
                            className={cn(
                              "h-1.5 w-1.5 rounded-full",
                              movement.reason === "Restock"
                                ? "bg-emerald-500"
                                : "bg-sky-500",
                            )}
                          />
                          {movement.reason}
                        </span>
                      </td>
                      <td className="px-4 py-2.5 text-xs text-muted-foreground">
                        <span
                          className="block max-w-[160px] truncate"
                          title={movement.note}
                        >
                          {movement.note}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/70 bg-muted/20 px-4 py-2.5 text-[11px]">
            <div className="flex items-center gap-1.5 text-muted-foreground">
              <span>Net change</span>
              <span
                className={cn(
                  "font-semibold tabular-nums",
                  netChange >= 0
                    ? "text-emerald-600 dark:text-emerald-400"
                    : "text-rose-600 dark:text-rose-400",
                )}
              >
                {netChange >= 0 ? `+${netChange}` : netChange} units
              </span>
              {hasMore && !expanded && (
                <span className="text-muted-foreground/70">
                  · showing {visibleMovements.length} of {movements.length}
                </span>
              )}
            </div>
            <div className="flex items-center gap-3 text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                {stockInCount} stock in
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
                {stockOutCount} stock out
              </span>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default RecentStockMovement;
