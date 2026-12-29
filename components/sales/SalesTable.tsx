"use client";

import { useState } from "react";
import {
  Banknote,
  ChevronRight,
  CreditCard,
  Landmark,
  ReceiptText,
  Search,
  SearchX,
  type LucideIcon,
} from "lucide-react";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { formatCurrency, formatDate } from "@/lib/format";
import {
  getSaleAmountPaid,
  getSaleItemCount,
  getSaleTotal,
  getSubtotal,
  getVat,
} from "@/lib/sales";
import type { PaymentMethod, Sale, SaleStatus } from "@/lib/types";

const statusStyles: Record<SaleStatus, string> = {
  Completed:
    "bg-emerald-500/10 text-emerald-600 ring-emerald-500/15 dark:text-emerald-400",
  Pending:
    "bg-amber-500/10 text-amber-600 ring-amber-500/15 dark:text-amber-400",
  Refunded:
    "bg-rose-500/10 text-rose-600 ring-rose-500/15 dark:text-rose-400",
};

const paymentIcons: Record<PaymentMethod, LucideIcon> = {
  Card: CreditCard,
  Cash: Banknote,
  Transfer: Landmark,
};

const statusFilters = ["All", "Completed", "Pending", "Refunded"] as const;
type StatusFilter = (typeof statusFilters)[number];

interface SalesTableProps {
  sales: Sale[];
}

const StatusBadge = ({ status }: { status: SaleStatus }) => (
  <span
    className={cn(
      "inline-flex items-center rounded-full px-2.5 py-1 text-[10px] font-medium ring-1 ring-inset",
      statusStyles[status],
    )}
  >
    {status}
  </span>
);

const PaymentBadge = ({ method }: { method: PaymentMethod }) => {
  const Icon = paymentIcons[method];

  return (
    <span className="inline-flex items-center gap-1 rounded-md border border-border/70 bg-muted/40 px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
      <Icon className="h-3 w-3" />
      {method}
    </span>
  );
};

const TransactionDetails = ({ sale }: { sale: Sale }) => {
  const subtotal = getSubtotal(sale.lines);
  const vat = getVat(sale.lines);
  const total = getSaleTotal(sale);
  const paid = getSaleAmountPaid(sale);
  const balance = paid - total;

  return (
    <>
      <SheetHeader className="border-b border-border/70 pr-10">
        <SheetTitle>{sale.id}</SheetTitle>
        <SheetDescription>
          {formatDate(sale.date)} · {getSaleItemCount(sale)} items
        </SheetDescription>
        <div className="mt-1 flex flex-wrap items-center gap-1.5">
          <StatusBadge status={sale.status} />
          <PaymentBadge method={sale.paymentMethod} />
        </div>
      </SheetHeader>

      <div className="flex-1 space-y-4 overflow-y-auto px-4 pb-2">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            Customer
          </p>
          <p className="mt-1 text-sm font-medium text-foreground">
            {sale.customer}
          </p>
        </div>

        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            Items
          </p>
          <div className="mt-1.5 divide-y divide-border/60 rounded-lg border border-border/70">
            {sale.lines.map((line) => (
              <div
                key={line.productId}
                className="flex items-center justify-between gap-2 px-3 py-2"
              >
                <div className="min-w-0">
                  <p className="truncate text-xs font-medium text-foreground">
                    {line.productName}
                  </p>
                  <p className="text-[10px] text-muted-foreground">
                    {line.quantity} × {formatCurrency(line.unitPrice)}
                  </p>
                </div>
                <span className="shrink-0 text-xs font-semibold tabular-nums text-foreground">
                  {formatCurrency(line.quantity * line.unitPrice)}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-1.5 rounded-lg bg-muted/40 p-3 text-xs">
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Subtotal</span>
            <span className="tabular-nums text-foreground">
              {formatCurrency(subtotal)}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">VAT (7.5%)</span>
            <span className="tabular-nums text-foreground">
              {formatCurrency(vat)}
            </span>
          </div>
          <div className="flex items-center justify-between border-t border-border/60 pt-1.5 text-sm font-semibold">
            <span>Total</span>
            <span className="tabular-nums">{formatCurrency(total)}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Amount paid</span>
            <span className="tabular-nums text-foreground">
              {formatCurrency(paid)}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">
              {balance > 0 ? "Change due" : "Balance"}
            </span>
            <span
              className={cn(
                "font-semibold tabular-nums",
                balance === 0
                  ? "text-emerald-600 dark:text-emerald-400"
                  : balance > 0
                    ? "text-sky-600 dark:text-sky-400"
                    : "text-rose-600 dark:text-rose-400",
              )}
            >
              {formatCurrency(Math.abs(balance))}
            </span>
          </div>
        </div>
      </div>

      <SheetFooter className="border-t border-border/70">
        <SheetClose className="flex w-full items-center justify-center rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary/90">
          Done
        </SheetClose>
      </SheetFooter>
    </>
  );
};

const SalesTable = ({ sales }: SalesTableProps) => {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<StatusFilter>("All");
  const [selected, setSelected] = useState<Sale | null>(null);

  const normalizedQuery = query.trim().toLowerCase();

  const filtered = sales.filter((sale) => {
    const matchesStatus = status === "All" || sale.status === status;
    const matchesQuery =
      !normalizedQuery ||
      sale.id.toLowerCase().includes(normalizedQuery) ||
      sale.customer.toLowerCase().includes(normalizedQuery) ||
      sale.paymentMethod.toLowerCase().includes(normalizedQuery);

    return matchesStatus && matchesQuery;
  });

  const filteredTotal = filtered.reduce(
    (sum, sale) => sum + getSaleTotal(sale),
    0,
  );

  return (
    <>
      <div className="animate-fade-up rounded-xl border border-border/70 bg-card shadow-sm">
        <div className="flex flex-col gap-3 border-b border-border/70 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-500/10 text-sky-600 ring-1 ring-inset ring-sky-500/15 dark:text-sky-400">
              <ReceiptText className="h-4 w-4" />
            </div>
            <div>
              <h2 className="font-heading text-sm font-semibold text-foreground">
                Recent Transactions
              </h2>
              <p className="text-[11px] text-muted-foreground">
                Showing {filtered.length} of {sales.length} orders
              </p>
            </div>
          </div>

          <div className="group relative flex items-center gap-2 rounded-lg border border-border/80 bg-card px-2.5 py-1.5 text-sm shadow-sm transition-colors focus-within:border-ring/60 focus-within:ring-2 focus-within:ring-ring/15 sm:w-64">
            <Search className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
            <input
              type="text"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search ID, customer, method"
              className="w-full bg-transparent text-xs outline-none placeholder:text-muted-foreground/80"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 border-b border-border/70 px-4 py-2.5">
          {statusFilters.map((filter) => {
            const isActive = status === filter;

            return (
              <button
                key={filter}
                type="button"
                aria-pressed={isActive}
                onClick={() => setStatus(filter)}
                className={cn(
                  "rounded-lg border px-2.5 py-1.5 text-[11px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40",
                  isActive
                    ? "border-transparent bg-primary text-primary-foreground shadow-sm"
                    : "border-border/70 bg-card text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
              >
                {filter}
              </button>
            );
          })}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead>
              <tr className="border-b border-border/70 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                <th className="px-4 py-2.5 text-left font-semibold">
                  Transaction
                </th>
                <th className="px-4 py-2.5 text-center font-semibold">Items</th>
                <th className="px-4 py-2.5 text-right font-semibold">Amount</th>
                <th className="px-4 py-2.5 text-left font-semibold">Payment</th>
                <th className="px-4 py-2.5 text-right font-semibold">Status</th>
                <th className="w-12 px-4 py-2.5" />
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center">
                    <div className="flex flex-col items-center gap-2 text-muted-foreground">
                      <SearchX className="h-6 w-6" />
                      <p className="text-sm font-medium">
                        No transactions found
                      </p>
                      <p className="text-xs">
                        Try a different search term or status.
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                filtered.map((sale) => (
                  <tr
                    key={sale.id}
                    onClick={() => setSelected(sale)}
                    className="group cursor-pointer transition-colors hover:bg-muted/40"
                  >
                    <td className="px-4 py-2.5">
                      <p className="text-xs font-semibold text-foreground">
                        {sale.id}
                      </p>
                      <p className="text-[10px] text-muted-foreground">
                        {formatDate(sale.date)}
                      </p>
                    </td>
                    <td className="px-4 py-2.5 text-center text-xs text-muted-foreground tabular-nums">
                      {getSaleItemCount(sale)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-2.5 text-right text-xs font-semibold text-foreground tabular-nums">
                      {formatCurrency(getSaleTotal(sale))}
                    </td>
                    <td className="px-4 py-2.5">
                      <PaymentBadge method={sale.paymentMethod} />
                    </td>
                    <td className="px-4 py-2.5 text-right">
                      <StatusBadge status={sale.status} />
                    </td>
                    <td className="px-4 py-2.5 text-right">
                      <button
                        type="button"
                        onClick={(event) => {
                          event.stopPropagation();
                          setSelected(sale);
                        }}
                        aria-label={`View ${sale.id}`}
                        className="inline-flex h-6 w-6 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                      >
                        <ChevronRight className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/70 bg-muted/20 px-4 py-2.5 text-[11px]">
          <span className="text-muted-foreground">
            {filtered.length} {filtered.length === 1 ? "order" : "orders"}
          </span>
          <div className="flex items-center gap-1.5 text-muted-foreground">
            <span>Filtered total</span>
            <span className="font-semibold tabular-nums text-foreground">
              {formatCurrency(filteredTotal)}
            </span>
          </div>
        </div>
      </div>

      <Sheet
        open={selected !== null}
        onOpenChange={(open) => {
          if (!open) setSelected(null);
        }}
      >
        <SheetContent className="w-full sm:max-w-md">
          {selected && <TransactionDetails sale={selected} />}
        </SheetContent>
      </Sheet>
    </>
  );
};

export default SalesTable;
