"use client";

import { useMemo, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Archive,
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  CircleDollarSign,
  FileText,
  Hash,
  Layers,
  LoaderCircle,
  Package,
  Pencil,
  Tag,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { formatCurrency, formatDate, initials } from "@/lib/format";
import { cn } from "@/lib/utils";
import { productSchema } from "@/lib/validations/product";

type ProductCategory = {
  id: string;
  name: string;
};

export type ProductDetails = {
  id: string;
  name: string;
  sku: string;
  description: string | null;
  price: string;
  quantity: number;
  lowStockThreshold: number;
  categoryId: string | null;
  category: ProductCategory | null;
  isArchived: boolean;
  createdAt: string;
  updatedAt: string;
};

type ProductDetailsClientProps = {
  product: ProductDetails;
  categories: ProductCategory[];
};

type ProductFormValues = z.input<typeof productSchema>;
type ValidatedProduct = z.output<typeof productSchema>;

type ApiProduct = {
  id: string;
  name: string;
  sku: string;
  description: string | null;
  price: string | number;
  quantity: number;
  lowStockThreshold: number;
  categoryId: string | null;
  isArchived?: boolean;
  createdAt: string;
  updatedAt: string;
};

type ApiResponse = {
  data?: ApiProduct;
  message?: string;
  errors?: Array<{ message?: string }>;
};

type DetailItemProps = {
  icon: LucideIcon;
  label: string;
  value: ReactNode;
  className?: string;
};

const toIsoString = (value: string) => {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toISOString();
};

const displayPrice = (price: string) => {
  const value = Number(price);
  return Number.isFinite(value) ? formatCurrency(value) : "—";
};

const getStockStatus = (quantity: number, threshold: number) => {
  if (quantity === 0) {
    return {
      label: "Out of stock",
      className:
        "bg-rose-500/10 text-rose-600 ring-rose-500/15 dark:text-rose-400",
    };
  }

  if (quantity <= threshold) {
    return {
      label: "Low stock",
      className:
        "bg-amber-500/10 text-amber-600 ring-amber-500/15 dark:text-amber-400",
    };
  }

  return {
    label: "In stock",
    className:
      "bg-emerald-500/10 text-emerald-600 ring-emerald-500/15 dark:text-emerald-400",
  };
};

const DetailItem = ({ icon: Icon, label, value, className }: DetailItemProps) => (
  <div
    className={cn(
      "flex items-start gap-3 rounded-lg border border-border/60 bg-background/40 p-3",
      className,
    )}
  >
    <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary ring-1 ring-inset ring-primary/15">
      <Icon className="h-3.5 w-3.5" />
    </span>
    <div className="min-w-0 space-y-1">
      <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
        {label}
      </p>
      <div className="text-xs font-medium text-foreground">{value}</div>
    </div>
  </div>
);

const ProductDetailsClient = ({ product, categories }: ProductDetailsClientProps) => {
  const router = useRouter();
  const [currentProduct, setCurrentProduct] = useState<ProductDetails>(product);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isArchiveOpen, setIsArchiveOpen] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);
  const [editSuccess, setEditSuccess] = useState(false);
  const [archiveError, setArchiveError] = useState<string | null>(null);
  const [isArchiving, setIsArchiving] = useState(false);

  const formDefaultValues = useMemo<ProductFormValues>(
    () => ({
      name: currentProduct.name,
      sku: currentProduct.sku,
      description: currentProduct.description ?? "",
      price: currentProduct.price,
      quantity: currentProduct.quantity,
      lowStockThreshold: currentProduct.lowStockThreshold,
      categoryId: currentProduct.categoryId ?? "",
    }),
    [currentProduct],
  );

  const categoryOptions = useMemo(
    () => categories.map((category) => ({ label: category.name, value: category.id })),
    [categories],
  );

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ProductFormValues, unknown, ValidatedProduct>({
    resolver: zodResolver(productSchema),
    defaultValues: formDefaultValues,
  });

  const stockStatus = getStockStatus(
    currentProduct.quantity,
    currentProduct.lowStockThreshold,
  );

  const handleOpenEdit = () => {
    reset(formDefaultValues);
    setEditError(null);
    setEditSuccess(false);
    setIsEditOpen(true);
  };

  const handleUpdate = async (values: ValidatedProduct) => {
    setEditError(null);
    setEditSuccess(false);

    try {
      const response = await fetch(`/api/products/${currentProduct.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });

      const result = (await response.json().catch(() => null)) as ApiResponse | null;

      if (!response.ok) {
        setEditError(
          result?.message ?? result?.errors?.[0]?.message ?? "Unable to update product.",
        );
        return;
      }

      const updated = result?.data;
      const nextCategoryId = updated?.categoryId ?? values.categoryId ?? null;

      setCurrentProduct({
        id: currentProduct.id,
        name: updated?.name ?? values.name,
        sku: updated?.sku ?? values.sku,
        description: updated?.description ?? values.description ?? null,
        price: updated ? String(updated.price) : String(values.price),
        quantity: updated?.quantity ?? values.quantity,
        lowStockThreshold: updated?.lowStockThreshold ?? values.lowStockThreshold,
        categoryId: nextCategoryId,
        category: nextCategoryId
          ? categories.find((category) => category.id === nextCategoryId) ??
            currentProduct.category
          : null,
        isArchived: updated?.isArchived ?? currentProduct.isArchived,
        createdAt: toIsoString(updated?.createdAt ?? currentProduct.createdAt),
        updatedAt: toIsoString(updated?.updatedAt ?? currentProduct.updatedAt),
      });
      setEditSuccess(true);
    } catch {
      setEditError("Unable to update product.");
    }
  };

  const handleArchive = async () => {
    setArchiveError(null);
    setIsArchiving(true);

    try {
      const response = await fetch(`/api/products/${currentProduct.id}`, {
        method: "DELETE",
      });

      const result = (await response.json().catch(() => null)) as ApiResponse | null;

      if (!response.ok) {
        setArchiveError(result?.message ?? "Unable to archive product.");
        return;
      }

      setIsArchiveOpen(false);
      router.push("/product");
      router.refresh();
    } catch {
      setArchiveError("Unable to archive product.");
    } finally {
      setIsArchiving(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-5xl space-y-4 p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          aria-label="Back to products"
          onClick={() => router.push("/product")}
        >
          <ArrowLeft />
          <span className="hidden sm:inline">Back to products</span>
        </Button>
        <div className="flex items-center gap-2">
          <Button type="button" variant="outline" size="sm" onClick={handleOpenEdit}>
            <Pencil />
            Edit
          </Button>
          <Button
            type="button"
            variant="destructive"
            size="sm"
            onClick={() => {
              setArchiveError(null);
              setIsArchiveOpen(true);
            }}
          >
            <Archive />
            Archive
          </Button>
        </div>
      </div>

      <section className="animate-fade-up rounded-xl border border-border/70 bg-card shadow-sm">
        <div className="flex flex-col gap-4 border-b border-border/70 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-sky-500 to-cyan-500 text-xs font-bold text-white shadow-sm">
              {initials(currentProduct.name)}
            </span>
            <div className="min-w-0 space-y-1">
              <h1 className="font-heading text-lg font-bold tracking-tight text-foreground sm:text-xl">
                {currentProduct.name}
              </h1>
              <p className="text-xs text-muted-foreground tabular-nums">
                SKU {currentProduct.sku}
              </p>
            </div>
          </div>
          <span
            className={cn(
              "inline-flex w-fit items-center rounded-full px-2.5 py-1 text-[10px] font-medium ring-1 ring-inset",
              stockStatus.className,
            )}
          >
            {stockStatus.label}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 p-4 sm:grid-cols-2">
          <DetailItem
            icon={FileText}
            label="Description"
            value={
              currentProduct.description ?? (
                <span className="text-muted-foreground">No description provided.</span>
              )
            }
            className="sm:col-span-2"
          />
          <DetailItem
            icon={Tag}
            label="Category"
            value={currentProduct.category?.name ?? "Uncategorized"}
          />
          <DetailItem
            icon={CircleDollarSign}
            label="Price"
            value={<span className="tabular-nums">{displayPrice(currentProduct.price)}</span>}
          />
          <DetailItem
            icon={Package}
            label="Current quantity"
            value={<span className="tabular-nums">{currentProduct.quantity} units</span>}
          />
          <DetailItem
            icon={Layers}
            label="Low-stock threshold"
            value={
              <span className="tabular-nums">{currentProduct.lowStockThreshold} units</span>
            }
          />
          <DetailItem
            icon={Hash}
            label="Stock status"
            value={stockStatus.label}
          />
          <DetailItem
            icon={CalendarDays}
            label="Date created"
            value={formatDate(currentProduct.createdAt)}
          />
        </div>
      </section>

      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit product</DialogTitle>
            <DialogDescription>
              Update product details, pricing, stock, and category.
            </DialogDescription>
          </DialogHeader>

          <form className="space-y-5" onSubmit={handleSubmit(handleUpdate)} noValidate>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="edit-name">Product name</Label>
                <Input id="edit-name" {...register("name")} aria-invalid={!!errors.name} />
                {errors.name ? (
                  <p className="text-[11px] text-rose-600 dark:text-rose-400" role="alert">
                    {errors.name.message}
                  </p>
                ) : null}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="edit-sku">SKU</Label>
                <Input id="edit-sku" {...register("sku")} aria-invalid={!!errors.sku} />
                {errors.sku ? (
                  <p className="text-[11px] text-rose-600 dark:text-rose-400" role="alert">
                    {errors.sku.message}
                  </p>
                ) : null}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="edit-categoryId">Category</Label>
                <Controller
                  name="categoryId"
                  control={control}
                  render={({ field }) => (
                    <Select
                      items={categoryOptions}
                      value={field.value || null}
                      onValueChange={(value) => field.onChange(value)}
                      disabled={categoryOptions.length === 0}
                    >
                      <SelectTrigger
                        id="edit-categoryId"
                        className="w-full"
                        onBlur={field.onBlur}
                        aria-invalid={!!errors.categoryId}
                      >
                        <SelectValue
                          placeholder={
                            categoryOptions.length
                              ? "Select a category"
                              : "No categories available"
                          }
                        />
                      </SelectTrigger>
                      <SelectContent alignItemWithTrigger={false}>
                        <SelectGroup>
                          <SelectLabel>Gadget categories</SelectLabel>
                          {categoryOptions.map((option) => (
                            <SelectItem key={option.value} value={option.value}>
                              {option.label}
                            </SelectItem>
                          ))}
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                  )}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="edit-description">Description</Label>
                <Textarea
                  id="edit-description"
                  className="min-h-[76px]"
                  {...register("description")}
                  aria-invalid={!!errors.description}
                />
                {errors.description ? (
                  <p className="text-[11px] text-rose-600 dark:text-rose-400" role="alert">
                    {errors.description.message}
                  </p>
                ) : null}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="space-y-1.5">
                <Label htmlFor="edit-price">Price (NGN)</Label>
                <Input
                  id="edit-price"
                  type="number"
                  min={0}
                  step="0.01"
                  inputMode="decimal"
                  {...register("price")}
                  aria-invalid={!!errors.price}
                />
                {errors.price ? (
                  <p className="text-[11px] text-rose-600 dark:text-rose-400" role="alert">
                    {errors.price.message}
                  </p>
                ) : null}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="edit-quantity">Current quantity</Label>
                <Input
                  id="edit-quantity"
                  type="number"
                  min={0}
                  step="1"
                  inputMode="numeric"
                  {...register("quantity")}
                  aria-invalid={!!errors.quantity}
                />
                {errors.quantity ? (
                  <p className="text-[11px] text-rose-600 dark:text-rose-400" role="alert">
                    {errors.quantity.message}
                  </p>
                ) : null}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="edit-lowStockThreshold">Low-stock threshold</Label>
                <Input
                  id="edit-lowStockThreshold"
                  type="number"
                  min={0}
                  step="1"
                  inputMode="numeric"
                  {...register("lowStockThreshold")}
                  aria-invalid={!!errors.lowStockThreshold}
                />
                {errors.lowStockThreshold ? (
                  <p className="text-[11px] text-rose-600 dark:text-rose-400" role="alert">
                    {errors.lowStockThreshold.message}
                  </p>
                ) : null}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/70 pt-4">
              <div className="min-h-5">
                {editError ? (
                  <p className="text-[11px] font-medium text-rose-600 dark:text-rose-400" role="alert">
                    {editError}
                  </p>
                ) : editSuccess ? (
                  <p
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-600 dark:text-emerald-400"
                    role="status"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Product updated.
                  </p>
                ) : null}
              </div>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsEditOpen(false)}
                  disabled={isSubmitting}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting ? <LoaderCircle className="animate-spin" /> : null}
                  {isSubmitting ? "Saving..." : "Save changes"}
                </Button>
              </div>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={isArchiveOpen} onOpenChange={setIsArchiveOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Archive product</DialogTitle>
            <DialogDescription>
              This removes {currentProduct.name} from the active catalogue.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            {archiveError ? (
              <p className="text-[11px] font-medium text-rose-600 dark:text-rose-400" role="alert">
                {archiveError}
              </p>
            ) : null}
            <div className="flex items-center justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsArchiveOpen(false)}
                disabled={isArchiving}
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="destructive"
                onClick={() => void handleArchive()}
                disabled={isArchiving}
              >
                {isArchiving ? <LoaderCircle className="animate-spin" /> : <Archive />}
                {isArchiving ? "Archiving..." : "Archive product"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ProductDetailsClient;
