"use client";

import { useRouter } from "next/navigation";
import { PackageSearch } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatCurrency, initials } from "@/lib/format";

export type Product = {
  id: string;
  name: string;
  sku: string;
  description: string | null;
  price: string | number;
  quantity: number;
  lowStockThreshold: number;
  categoryId: string | null;
  category: {
    id: string;
    name: string;
  } | null;
  isArchived: boolean;
  createdAt: string;
  updatedAt: string;
};

interface ProductTableProps {
  products: Product[];
  totalProducts: number;
  loading: boolean;
  error: string | null;
}

const avatarGradients = [
  "from-violet-500 to-indigo-500",
  "from-sky-500 to-cyan-500",
  "from-emerald-500 to-teal-500",
  "from-amber-500 to-orange-500",
  "from-rose-500 to-pink-500",
];

const getStatus = (product: Product) => {
  if (product.quantity === 0) {
    return {
      label: "Out of stock",
      className:
        "bg-rose-500/10 text-rose-600 ring-rose-500/15 dark:text-rose-400",
    };
  }

  if (product.quantity <= product.lowStockThreshold) {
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

const formatPrice = (price: Product["price"]) => {
  const value = typeof price === "string" ? Number(price) : price;
  if (Number.isNaN(value)) return "—";
  return formatCurrency(value);
};

const ProductTable = ({
  products,
  totalProducts,
  loading,
  error,
}: ProductTableProps) => {
  const router = useRouter();

  return (
    <div className="animate-fade-up rounded-xl border border-border/70 bg-card shadow-sm">
      <div className="flex items-center justify-between border-b border-border/70 px-4 py-3">
        <div>
          <h2 className="font-heading text-sm font-semibold text-foreground">
            Product catalogue
          </h2>
          <p className="text-[11px] text-muted-foreground">
            Showing {products.length} of {totalProducts} products
          </p>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-border/70 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              <th className="px-4 py-2.5 text-left font-semibold">Product</th>
              <th className="px-4 py-2.5 text-left font-semibold">SKU</th>
              <th className="px-4 py-2.5 text-right font-semibold">Price</th>
              <th className="px-4 py-2.5 text-center font-semibold">Stock</th>
              <th className="px-4 py-2.5 text-right font-semibold">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/60">
            {loading ? (
              Array.from({ length: 5 }).map((_, index) => (
                <tr key={index} className="animate-pulse">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <div className="h-8 w-8 rounded-lg bg-muted" />
                      <div className="space-y-1.5">
                        <div className="h-3 w-28 rounded bg-muted" />
                        <div className="h-2.5 w-16 rounded bg-muted" />
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="h-3 w-16 rounded bg-muted" />
                  </td>
                  <td className="px-4 py-3">
                    <div className="ml-auto h-3 w-16 rounded bg-muted" />
                  </td>
                  <td className="px-4 py-3">
                    <div className="mx-auto h-3 w-8 rounded bg-muted" />
                  </td>
                  <td className="px-4 py-3">
                    <div className="ml-auto h-5 w-16 rounded-full bg-muted" />
                  </td>
                </tr>
              ))
            ) : error ? (
              <tr>
                <td colSpan={5} className="px-4 py-12 text-center">
                  <div className="flex flex-col items-center gap-2 text-muted-foreground">
                    <PackageSearch className="h-6 w-6" />
                    <p className="text-sm font-medium text-foreground">
                      {error}
                    </p>
                    <p className="text-xs">Check the server and try again.</p>
                  </div>
                </td>
              </tr>
            ) : products.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-12 text-center">
                  <div className="flex flex-col items-center gap-2 text-muted-foreground">
                    <PackageSearch className="h-6 w-6" />
                    <p className="text-sm font-medium">No products found</p>
                    <p className="text-xs">
                      Try a different search term or filter.
                    </p>
                  </div>
                </td>
              </tr>
            ) : (
              products.map((product, index) => {
                const status = getStatus(product);
                const categoryName = product.category?.name ?? "Uncategorized";

                return (
                  <tr
                    key={product.id}
                    role="link"
                    tabIndex={0}
                    aria-label={`View ${product.name}`}
                    onClick={() => router.push(`/product/${product.id}`)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault();
                        router.push(`/product/${product.id}`);
                      }
                    }}
                    className="cursor-pointer transition-colors hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring/40"
                  >
                    <td className="px-4 py-2.5">
                      <div className="flex items-center gap-2.5">
                        <span
                          className={cn(
                            "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br text-[10px] font-bold text-white shadow-sm",
                            avatarGradients[index % avatarGradients.length],
                          )}
                        >
                          {initials(product.name)}
                        </span>
                        <div className="min-w-0 leading-tight">
                          <p className="truncate text-xs font-medium text-foreground">
                            {product.name}
                          </p>
                          <p className="text-[10px] text-muted-foreground">
                            {categoryName}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-4 py-2.5 text-xs text-muted-foreground tabular-nums">
                      {product.sku}
                    </td>
                    <td className="whitespace-nowrap px-4 py-2.5 text-right text-xs font-semibold text-foreground tabular-nums">
                      {formatPrice(product.price)}
                    </td>
                    <td className="px-4 py-2.5 text-center">
                      <span
                        className={cn(
                          "text-xs font-medium tabular-nums",
                          product.quantity === 0
                            ? "text-rose-600 dark:text-rose-400"
                            : product.quantity <= product.lowStockThreshold
                              ? "text-amber-600 dark:text-amber-400"
                              : "text-muted-foreground",
                        )}
                      >
                        {product.quantity}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-2.5 text-right">
                      <span
                        className={cn(
                          "inline-flex items-center rounded-full px-2.5 py-1 text-[10px] font-medium ring-1 ring-inset",
                          status.className,
                        )}
                      >
                        {status.label}
                      </span>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ProductTable;
