"use client";

import { useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Repeat,
  Save,
} from "lucide-react";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { useRouter } from "next/navigation";
import { movementReasonValues, movementTypeValues } from "@/lib/enums";
import { cn } from "@/lib/utils";
import type {
  InventoryProduct,
  StockMovementReason,
  StockMovementType,
} from "@/lib/types";

const reasonsByType: Record<StockMovementType, StockMovementReason[]> = {
  "Stock In": ["Restock", "Return", "Adjustment"],
  "Stock Out": ["Sale", "Faulty", "Missing"],
};

type SubmitState = "idle" | "saving" | "success" | "error";

interface StockMovementFormProps {
  products: InventoryProduct[];
}

const StockMovementForm = ({ products }: StockMovementFormProps) => {
  const router = useRouter();
  const [type, setType] = useState<StockMovementType>("Stock In");
  const [productId, setProductId] = useState<string | null>(
    products[0]?.id ?? null,
  );
  const [quantity, setQuantity] = useState("");
  const [reason, setReason] = useState<StockMovementReason>(
    reasonsByType["Stock In"][0],
  );
  const [note, setNote] = useState("");
  const [state, setState] = useState<SubmitState>("idle");

  const productOptions = products.map((product) => ({
    label: `${product.name} · ${product.sku}`,
    value: product.id,
  }));
  
  const reasonOptions = reasonsByType[type].map((value) => ({
    label: value,
    value,
  }));

  const changeType = (next: StockMovementType) => {
    setType(next);
    setReason(reasonsByType[next][0]);
    setState("idle");
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const parsedQuantity = Number(quantity);

    if (!productId || !Number.isFinite(parsedQuantity) || parsedQuantity <= 0) {
      setState("error");
      return;
    }

    setState("saving");

    try {
      const response = await fetch("/api/inventory/movements", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId,
          quantity: Math.floor(parsedQuantity),
          note: note.trim(),
          reason: movementReasonValues[reason],
          type: movementTypeValues[type],
        }),
      });

      if (!response.ok) {
        setState("error");
        return;
      }

      setState("success");
      setQuantity("");
      setNote("");
      router.refresh();
    } catch {
      setState("error");
    }
  };

  const hasProducts = products.length > 0;

  return (
    <div className="rounded-xl border border-border/70 bg-card shadow-sm">
      <div className="flex flex-col gap-3 border-b border-border/70 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary ring-1 ring-inset ring-primary/15">
            <Repeat className="h-[18px] w-[18px]" />
          </div>
          <div>
            <h2 className="font-heading text-sm font-semibold text-foreground">
              Record Stock Movement
            </h2>
            <p className="text-[11px] text-muted-foreground">
              Update stock levels by recording an in or out movement.
            </p>
          </div>
        </div>

        <div className="inline-flex shrink-0 rounded-lg border border-border bg-muted/40 p-0.5">
          {(["Stock In", "Stock Out"] as StockMovementType[]).map((option) => {
            const active = type === option;
            const Icon = option === "Stock In" ? ArrowDown : ArrowUp;

            return (
              <button
                key={option}
                type="button"
                onClick={() => changeType(option)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
                  active
                    ? "bg-card text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                <Icon className="h-3.5 w-3.5" />
                {option}
              </button>
            );
          })}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="p-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <label
              htmlFor="product"
              className="mb-1 block text-xs font-medium text-muted-foreground"
            >
              Product
            </label>
            <Select
              items={productOptions}
              value={productId}
              onValueChange={(value) => setProductId(value)}
              disabled={!hasProducts}
            >
              <SelectTrigger id="product" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {productOptions.map((product) => (
                    <SelectItem key={product.value} value={product.value}>
                      {product.label}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>

          <div className="lg:col-span-2">
            <label
              htmlFor="quantity"
              className="mb-1 block text-xs font-medium text-muted-foreground"
            >
              Quantity
            </label>
            <Input
              id="quantity"
              type="number"
              min={1}
              inputMode="numeric"
              value={quantity}
              onChange={(event) => setQuantity(event.target.value)}
              placeholder="0"
            />
          </div>

          <div className="lg:col-span-3">
            <label
              htmlFor="reason"
              className="mb-1 block text-xs font-medium text-muted-foreground"
            >
              Reason
            </label>
            <Select
              items={reasonOptions}
              value={reason}
              onValueChange={(value) => {
                if (value) setReason(value);
              }}
            >
              <SelectTrigger id="reason" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {reasonOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>

          <div className="lg:col-span-3">
            <label
              htmlFor="note"
              className="mb-1 block text-xs font-medium text-muted-foreground"
            >
              Notes
            </label>
            <Input
              id="note"
              value={note}
              onChange={(event) => setNote(event.target.value)}
              placeholder="Optional note"
            />
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          {state === "success" ? (
            <p className="inline-flex items-center gap-1 text-[11px] text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Movement recorded successfully.
            </p>
          ) : state === "saving" ? (
            <p className="text-[11px] text-muted-foreground">Saving movement…</p>
          ) : state === "error" ? (
            <p className="text-[11px] text-rose-600 dark:text-rose-400">
              Select a product and enter a quantity greater than 0.
            </p>
          ) : !hasProducts ? (
            <p className="text-[11px] text-rose-600 dark:text-rose-400">
              Add a product before recording stock movements.
            </p>
          ) : (
            <p className="text-[11px] text-muted-foreground">
              Quantities are stored as positive amounts; the type sets the
              direction.
            </p>
          )}

          <button
            type="submit"
            disabled={!hasProducts || state === "saving"}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 disabled:pointer-events-none disabled:opacity-50"
          >
            <Save className="h-3.5 w-3.5" />
            {state === "saving" ? "Saving…" : "Record movement"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default StockMovementForm;
