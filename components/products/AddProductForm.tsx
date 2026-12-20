"use client";

import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { CheckCircle2, LoaderCircle, PackagePlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { productSchema } from "@/lib/validations/product";

export type Category = {
  id: string;
  name: string;
};

type ProductFormValues = z.input<typeof productSchema>;
type ValidatedProduct = z.output<typeof productSchema>;

type AddProductFormProps = {
  categories: Category[];
  categoriesLoading: boolean;
  categoriesError: string | null;
  onProductCreated: () => void;
  onCancel: () => void;
};

const defaultValues: ProductFormValues = {
  name: "",
  sku: "",
  description: "",
  price: "",
  quantity: "",
  lowStockThreshold: "",
  categoryId: "",
};

const AddProductForm = ({
  categories,
  categoriesLoading,
  categoriesError,
  onProductCreated,
  onCancel,
}: AddProductFormProps) => {
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ProductFormValues, unknown, ValidatedProduct>({
    resolver: zodResolver(productSchema),
    defaultValues,
  });

  const onSubmit = async (values: ValidatedProduct) => {
    setSubmitError(null);
    setSubmitSuccess(false);

    try {
      const response = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });

      const result = (await response.json().catch(() => null)) as
        | { message?: string }
        | null;

      if (!response.ok) {
        setSubmitError(result?.message ?? "Unable to create product.");
        return;
      }

      reset(defaultValues);
      setSubmitSuccess(true);
      onProductCreated();
    } catch {
      setSubmitError("Unable to create product.");
    }
  };

  return (
    <form className="space-y-5" onSubmit={handleSubmit(onSubmit)} noValidate>
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary/10 text-primary ring-1 ring-inset ring-primary/15">
            <PackagePlus className="h-3.5 w-3.5" />
          </div>
          <div>
            <p className="text-xs font-semibold text-foreground">Product details</p>
            <p className="text-[11px] text-muted-foreground">
              Basic information shown in your catalogue.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="name">
              Product name <span className="text-rose-500">*</span>
            </Label>
            <Input
              id="name"
              placeholder="e.g. Wireless Earbuds Pro"
              aria-invalid={!!errors.name}
              {...register("name")}
            />
            {errors.name ? (
              <p className="text-[11px] text-rose-600 dark:text-rose-400" role="alert">
                {errors.name.message}
              </p>
            ) : null}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="sku">
              SKU <span className="text-rose-500">*</span>
            </Label>
            <Input
              id="sku"
              placeholder="e.g. AUD-001"
              aria-invalid={!!errors.sku}
              {...register("sku")}
            />
            {errors.sku ? (
              <p className="text-[11px] text-rose-600 dark:text-rose-400" role="alert">
                {errors.sku.message}
              </p>
            ) : (
              <p className="text-[11px] text-muted-foreground">
                A unique code for this product.
              </p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="categoryId">Category</Label>
            <Controller
              name="categoryId"
              control={control}
              render={({ field }) => {
                const categoryOptions = categories.map((category) => ({
                  label: category.name,
                  value: category.id,
                }));

                return (
                  <Select
                    items={categoryOptions}
                    value={field.value || null}
                    onValueChange={(value) => field.onChange(value ?? "")}
                    disabled={categoriesLoading || !!categoriesError}
                  >
                    <SelectTrigger
                      id="categoryId"
                      className="w-full"
                      aria-invalid={!!errors.categoryId}
                      onBlur={field.onBlur}
                    >
                      <SelectValue
                        placeholder={
                          categoriesLoading
                            ? "Loading categories..."
                            : categoriesError
                              ? "Categories unavailable"
                              : "Select a category"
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
                );
              }}
            />
            {categoriesError ? (
              <p className="text-[11px] text-rose-600 dark:text-rose-400" role="alert">
                {categoriesError}
              </p>
            ) : errors.categoryId ? (
              <p className="text-[11px] text-rose-600 dark:text-rose-400" role="alert">
                {errors.categoryId.message}
              </p>
            ) : (
              <p className="text-[11px] text-muted-foreground">
                Helps organize products and filters.
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              placeholder="Short product description (optional)"
              className="min-h-[76px]"
              rows={3}
              aria-invalid={!!errors.description}
              {...register("description")}
            />
            {errors.description ? (
              <p className="text-[11px] text-rose-600 dark:text-rose-400" role="alert">
                {errors.description.message}
              </p>
            ) : null}
          </div>
        </div>
      </div>

      <div className="space-y-4 border-t border-border/70 pt-4">
        <div>
          <p className="text-xs font-semibold text-foreground">Pricing & stock</p>
          <p className="text-[11px] text-muted-foreground">
            Set the selling price and inventory levels.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="space-y-1.5">
            <Label htmlFor="price">
              Price (NGN) <span className="text-rose-500">*</span>
            </Label>
            <Input
              id="price"
              type="number"
              min={0}
              step="0.01"
              inputMode="decimal"
              placeholder="0.00"
              aria-invalid={!!errors.price}
              {...register("price")}
            />
            {errors.price ? (
              <p className="text-[11px] text-rose-600 dark:text-rose-400" role="alert">
                {errors.price.message}
              </p>
            ) : null}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="quantity">
              Quantity in stock <span className="text-rose-500">*</span>
            </Label>
            <Input
              id="quantity"
              type="number"
              min={0}
              step="1"
              inputMode="numeric"
              placeholder="0"
              aria-invalid={!!errors.quantity}
              {...register("quantity")}
            />
            {errors.quantity ? (
              <p className="text-[11px] text-rose-600 dark:text-rose-400" role="alert">
                {errors.quantity.message}
              </p>
            ) : null}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="lowStockThreshold">
              Low stock alert <span className="text-rose-500">*</span>
            </Label>
            <Input
              id="lowStockThreshold"
              type="number"
              min={0}
              step="1"
              inputMode="numeric"
              placeholder="5"
              aria-invalid={!!errors.lowStockThreshold}
              {...register("lowStockThreshold")}
            />
            {errors.lowStockThreshold ? (
              <p className="text-[11px] text-rose-600 dark:text-rose-400" role="alert">
                {errors.lowStockThreshold.message}
              </p>
            ) : (
              <p className="text-[11px] text-muted-foreground">
                Warn when stock reaches this level.
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/70 pt-4">
        <div className="min-h-5">
          {submitError ? (
            <p className="text-[11px] font-medium text-rose-600 dark:text-rose-400" role="alert">
              {submitError}
            </p>
          ) : submitSuccess ? (
            <p className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Product created.
            </p>
          ) : (
            <p className="text-[11px] text-muted-foreground">
              <span className="text-rose-500">*</span> Required fields
            </p>
          )}
        </div>

        <div className="flex items-center gap-2">
          <Button type="button" variant="outline" onClick={onCancel} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? <LoaderCircle className="animate-spin" /> : null}
            {isSubmitting ? "Adding product..." : "Add product"}
          </Button>
        </div>
      </div>
    </form>
  );
};

export default AddProductForm;
