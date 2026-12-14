"use client";

import { useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Minus,
  Plus,
  ReceiptText,
  ShoppingCart,
  Trash2,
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
import { cn } from "@/lib/utils";
import { formatCurrency } from "@/lib/format";
import { getOrderTotal, getSubtotal, getVat } from "@/lib/sales";
import type {
  InventoryProduct,
  NewSale,
  PaymentMethod,
  SaleLine,
  SaleStatus,
} from "@/lib/types";

const paymentOptions: { label: PaymentMethod; value: PaymentMethod }[] = [
  { label: "Card", value: "Card" },
  { label: "Cash", value: "Cash" },
  { label: "Transfer", value: "Transfer" },
];

const statusOptions: { label: string; value: SaleStatus }[] = [
  { label: "Completed", value: "Completed" },
  { label: "Pending", value: "Pending" },
];

interface RecordSaleProps {
  products: InventoryProduct[];
  onRecord: (sale: NewSale) => void;
}

const RecordSale = ({ products, onRecord }: RecordSaleProps) => {
  const availableProducts = products.filter((product) => product.stock > 0);

  const [productId, setProductId] = useState<number | null>(
    availableProducts[0]?.id ?? null,
  );
  const [quantity, setQuantity] = useState("1");
  const [lines, setLines] = useState<SaleLine[]>([]);
  const [customer, setCustomer] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("Card");
  const [paymentStatus, setPaymentStatus] = useState<SaleStatus>("Completed");
  const [amountPaid, setAmountPaid] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const productOptions = availableProducts.map((product) => ({
    label: `${product.name} · ${formatCurrency(product.price)}`,
    value: product.id,
  }));

  const subtotal = getSubtotal(lines);
  const vat = getVat(lines);
  const total = getOrderTotal(lines);
  const itemCount = lines.reduce((sum, line) => sum + line.quantity, 0);

  const parsedPaid = amountPaid.trim() === "" ? total : Number(amountPaid);
  const safePaid = Number.isFinite(parsedPaid) ? Math.max(parsedPaid, 0) : 0;
  const balance = safePaid - total;

  const handleAdd = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const product = availableProducts.find((item) => item.id === productId);
    const nextQuantity = Math.floor(Number(quantity));

    if (!product) {
      setError("Select a product to add.");
      return;
    }

    if (!Number.isFinite(nextQuantity) || nextQuantity <= 0) {
      setError("Enter a quantity greater than 0.");
      return;
    }

    const inCart = lines.find((line) => line.productId === product.id)?.quantity ?? 0;

    if (inCart + nextQuantity > product.stock) {
      setError(`Only ${product.stock} units of ${product.name} available.`);
      return;
    }

    setLines((current) => {
      const existing = current.find((line) => line.productId === product.id);

      if (existing) {
        return current.map((line) =>
          line.productId === product.id
            ? { ...line, quantity: line.quantity + nextQuantity }
            : line,
        );
      }

      return [
        ...current,
        {
          productId: product.id,
          productName: product.name,
          quantity: nextQuantity,
          unitPrice: product.price,
        },
      ];
    });

    setQuantity("1");
    setError("");
    setSuccess(false);
  };

  const changeQuantity = (lineId: number, delta: number) => {
    setLines((current) =>
      current.flatMap((line) => {
        if (line.productId !== lineId) return [line];

        const stock =
          availableProducts.find((product) => product.id === lineId)?.stock ??
          line.quantity;
        const next = Math.min(line.quantity + delta, stock);

        return next > 0 ? [{ ...line, quantity: next }] : [];
      }),
    );
    setSuccess(false);
  };

  const removeLine = (lineId: number) => {
    setLines((current) =>
      current.filter((line) => line.productId !== lineId),
    );
    setSuccess(false);
  };

  const handleRecord = () => {
    if (lines.length === 0) {
      setError("Add at least one product to the cart.");
      return;
    }

    onRecord({
      customer: customer.trim() || "Walk-in customer",
      lines,
      paymentMethod,
      amountPaid: safePaid,
      status: paymentStatus,
    });

    setLines([]);
    setCustomer("");
    setAmountPaid("");
    setPaymentMethod("Card");
    setPaymentStatus("Completed");
    setQuantity("1");
    setError("");
    setSuccess(true);
  };

  const hasProducts = availableProducts.length > 0;

  return (
    <div className="animate-fade-up rounded-xl border border-border/70 bg-card shadow-sm">
      <div className="flex items-center gap-2.5 border-b border-border/70 px-4 py-3">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary ring-1 ring-inset ring-primary/15">
          <ReceiptText className="h-4 w-4" />
        </div>
        <div>
          <h2 className="font-heading text-sm font-semibold text-foreground">
            Record a Sale
          </h2>
          <p className="text-[11px] text-muted-foreground">
            Build a cart, then capture payment details.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 p-4 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <form
            onSubmit={handleAdd}
            className="flex flex-col gap-2 sm:flex-row sm:items-end"
          >
            <div className="min-w-0 flex-1">
              <label
                htmlFor="sale-product"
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
                <SelectTrigger id="sale-product" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {productOptions.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>

            <div className="w-full sm:w-24">
              <label
                htmlFor="sale-quantity"
                className="mb-1 block text-xs font-medium text-muted-foreground"
              >
                Quantity
              </label>
              <Input
                id="sale-quantity"
                type="number"
                min={1}
                inputMode="numeric"
                value={quantity}
                onChange={(event) => setQuantity(event.target.value)}
              />
            </div>

            <button
              type="submit"
              disabled={!hasProducts}
              className="inline-flex h-8 items-center justify-center gap-1 rounded-lg bg-primary px-3 text-xs font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 disabled:pointer-events-none disabled:opacity-50"
            >
              <Plus className="h-3.5 w-3.5" />
              Add
            </button>
          </form>

          <div className="mt-3 overflow-hidden rounded-lg border border-border/70 bg-muted/20">
            <div className="flex items-center justify-between border-b border-border/60 px-3 py-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-foreground">
                <ShoppingCart className="h-3.5 w-3.5 text-muted-foreground" />
                Cart
              </span>
              <span className="text-[11px] text-muted-foreground tabular-nums">
                {itemCount} {itemCount === 1 ? "item" : "items"}
              </span>
            </div>

            {lines.length === 0 ? (
              <div className="flex flex-col items-center gap-1 px-3 py-8 text-center">
                <ShoppingCart className="h-5 w-5 text-muted-foreground/50" />
                <p className="text-xs font-medium text-muted-foreground">
                  Cart is empty
                </p>
                <p className="text-[11px] text-muted-foreground/80">
                  Add a product to start a sale.
                </p>
              </div>
            ) : (
              <div className="max-h-56 divide-y divide-border/60 overflow-y-auto">
                {lines.map((line) => (
                  <div
                    key={line.productId}
                    className="flex items-center gap-2 px-3 py-2"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-medium text-foreground">
                        {line.productName}
                      </p>
                      <p className="text-[10px] text-muted-foreground">
                        {formatCurrency(line.unitPrice)} each
                      </p>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => changeQuantity(line.productId, -1)}
                        aria-label={`Decrease ${line.productName}`}
                        className="flex h-6 w-6 items-center justify-center rounded-md border border-border bg-card text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="w-6 text-center text-xs font-semibold tabular-nums">
                        {line.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => changeQuantity(line.productId, 1)}
                        aria-label={`Increase ${line.productName}`}
                        className="flex h-6 w-6 items-center justify-center rounded-md border border-border bg-card text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>

                    <span className="w-20 text-right text-xs font-semibold tabular-nums text-foreground">
                      {formatCurrency(line.quantity * line.unitPrice)}
                    </span>

                    <button
                      type="button"
                      onClick={() => removeLine(line.productId)}
                      aria-label={`Remove ${line.productName}`}
                      className="text-muted-foreground transition-colors hover:text-rose-600 dark:hover:text-rose-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="rounded-lg border border-border/70 bg-card p-3">
            <h3 className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              Payment details
            </h3>

            <div className="mt-2 space-y-2.5">
              <div>
                <label
                  htmlFor="sale-customer"
                  className="mb-1 block text-xs font-medium text-muted-foreground"
                >
                  Customer
                </label>
                <Input
                  id="sale-customer"
                  value={customer}
                  onChange={(event) => setCustomer(event.target.value)}
                  placeholder="Walk-in customer"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-muted-foreground">
                    Payment method
                  </label>
                  <Select
                    items={paymentOptions}
                    value={paymentMethod}
                    onValueChange={(value) => {
                      if (value) setPaymentMethod(value);
                    }}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        {paymentOptions.map((option) => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-muted-foreground">
                    Status
                  </label>
                  <Select
                    items={statusOptions}
                    value={paymentStatus}
                    onValueChange={(value) => {
                      if (value) setPaymentStatus(value);
                    }}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        {statusOptions.map((option) => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="sale-amount"
                  className="mb-1 block text-xs font-medium text-muted-foreground"
                >
                  Amount paid
                </label>
                <Input
                  id="sale-amount"
                  type="number"
                  min={0}
                  inputMode="numeric"
                  value={amountPaid}
                  onChange={(event) => setAmountPaid(event.target.value)}
                  placeholder={formatCurrency(total)}
                />
              </div>
            </div>

            <div className="mt-3 space-y-1.5 border-t border-border/60 pt-3 text-xs">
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
                  {formatCurrency(safePaid)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">
                  {balance === 0
                    ? "Balance"
                    : balance > 0
                      ? "Change due"
                      : "Balance"}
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

            {error && (
              <p className="mt-2 inline-flex items-center gap-1 text-[11px] text-rose-600 dark:text-rose-400">
                <AlertCircle className="h-3.5 w-3.5" />
                {error}
              </p>
            )}

            {success && (
              <p className="mt-2 inline-flex items-center gap-1 text-[11px] text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Sale recorded successfully.
              </p>
            )}

            <button
              type="button"
              onClick={handleRecord}
              disabled={lines.length === 0}
              className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 disabled:pointer-events-none disabled:opacity-50"
            >
              <ReceiptText className="h-3.5 w-3.5" />
              Record sale
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RecordSale;
