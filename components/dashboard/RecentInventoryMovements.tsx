import { ArrowDownRight, ArrowUpRight, Repeat } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatDate } from "@/lib/format";

interface RecentMovementItem {
  id: string;
  createdAt: string;
  productName: string;
  productSku: string;
  type: "IN" | "OUT";
  reason: string;
  quantity: number;
  note: string | null;
}

interface RecentInventoryMovementsProps {
  movements: RecentMovementItem[];
}

const RecentInventoryMovements = ({
  movements,
}: RecentInventoryMovementsProps) => {
  return (
    <div className="animate-fade-up flex h-full flex-col rounded-xl border border-border/70 bg-card shadow-sm">
      <div className="flex items-center gap-2.5 border-b border-border/70 px-4 py-3">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500/10 text-amber-600 ring-1 ring-inset ring-amber-500/15 dark:text-amber-400">
          <Repeat className="h-4 w-4" />
        </div>
        <div>
          <h2 className="font-heading text-sm font-semibold text-foreground">
            Recent Inventory Movements
          </h2>
          <p className="text-[11px] text-muted-foreground">
            Latest stock changes in your store
          </p>
        </div>
      </div>

      {movements.length === 0 ? (
        <div className="flex flex-1 items-center justify-center px-4 py-10 text-center text-xs text-muted-foreground">
          No inventory movements recorded yet.
        </div>
      ) : (
        <div className="flex-1 divide-y divide-border/60">
          {movements.map((movement) => {
            const isOut = movement.type === "OUT";
            const signedQuantity = isOut
              ? -Math.abs(movement.quantity)
              : Math.abs(movement.quantity);

            return (
              <div
                key={movement.id}
                className="flex items-center justify-between gap-3 px-4 py-2.5"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <span
                    className={cn(
                      "flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ring-1 ring-inset",
                      isOut
                        ? "bg-rose-500/10 text-rose-600 ring-rose-500/15 dark:text-rose-400"
                        : "bg-emerald-500/10 text-emerald-600 ring-emerald-500/15 dark:text-emerald-400",
                    )}
                  >
                    {isOut ? (
                      <ArrowDownRight className="h-3.5 w-3.5" />
                    ) : (
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    )}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-medium text-foreground">
                      {movement.productName}
                    </p>
                    <p className="text-[10px] text-muted-foreground">
                      {movement.productSku} · {movement.reason}
                      {movement.note ? ` · ${movement.note}` : ""}
                    </p>
                  </div>
                </div>
                <div className="flex shrink-0 flex-col items-end">
                  <span
                    className={cn(
                      "text-xs font-semibold tabular-nums",
                      isOut
                        ? "text-rose-600 dark:text-rose-400"
                        : "text-emerald-600 dark:text-emerald-400",
                    )}
                  >
                    {signedQuantity > 0
                      ? `+${signedQuantity}`
                      : signedQuantity}
                  </span>
                  <span className="text-[10px] text-muted-foreground">
                    {formatDate(movement.createdAt)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default RecentInventoryMovements;
