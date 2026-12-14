"use client";

import { useSearchParams } from "next/navigation";
import { PackageSearch } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatCurrency, initials } from "@/lib/format";

type Product = {
  id: number;
  name: string;
  category: string;
  stock: number;
  price: number;
  status: "Active" | "Out of stock";
};

const products: Product[] = [
  {
    id: 1,
    name: "Wireless Earbuds",
    category: "Electronics",
    stock: 2,
    price: 25000,
    status: "Active",
  },
  {
    id: 2,
    name: "USB-C Cable",
    category: "Accessories",
    stock: 5,
    price: 5000,
    status: "Active",
  },
  {
    id: 3,
    name: "Phone Stand",
    category: "Accessories",
    stock: 0,
    price: 8500,
    status: "Out of stock",
  },
  {
    id: 4,
    name: "Bluetooth Speaker",
    category: "Electronics",
    stock: 10,
    price: 10000,
    status: "Active",
  },
  {
    id: 5,
    name: "Power Bank",
    category: "Electronics",
    stock: 12,
    price: 15000,
    status: "Active",
  },
  {
    id: 6,
    name: "Leather Wallet",
    category: "Fashion",
    stock: 4,
    price: 12000,
    status: "Active",
  },
  {
    id: 7,
    name: "Sunglasses",
    category: "Fashion",
    stock: 0,
    price: 18000,
    status: "Out of stock",
  },
];

const statusStyles: Record<Product["status"], string> = {
  Active:
    "bg-emerald-500/10 text-emerald-600 ring-emerald-500/15 dark:text-emerald-400",
  "Out of stock":
    "bg-rose-500/10 text-rose-600 ring-rose-500/15 dark:text-rose-400",
};

const avatarGradients = [
  "from-violet-500 to-indigo-500",
  "from-sky-500 to-cyan-500",
  "from-emerald-500 to-teal-500",
  "from-amber-500 to-orange-500",
  "from-rose-500 to-pink-500",
];

const ProductTable = () => {
  const searchParams = useSearchParams();

  const activeFilter = searchParams.get("filter") ?? "All";
  const query = (searchParams.get("q") ?? "").trim().toLowerCase();

  const filtered = products.filter((product) => {
    const matchesFilter =
      activeFilter === "All" || product.category === activeFilter;
    const matchesQuery =
      !query ||
      product.name.toLowerCase().includes(query) ||
      product.category.toLowerCase().includes(query);

    return matchesFilter && matchesQuery;
  });

  return (
    <div className="animate-fade-up rounded-xl border border-border/70 bg-card shadow-sm">
      <div className="flex items-center justify-between border-b border-border/70 px-4 py-3">
        <div>
          <h2 className="font-heading text-sm font-semibold text-foreground">
            Product catalogue
          </h2>
          <p className="text-[11px] text-muted-foreground">
            Showing {filtered.length} of {products.length} products
          </p>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-border/70 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              <th className="px-4 py-2.5 text-left font-semibold">Product</th>
              <th className="px-4 py-2.5 text-right font-semibold">Price</th>
              <th className="px-4 py-2.5 text-center font-semibold">Stock</th>
              <th className="px-4 py-2.5 text-right font-semibold">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/60">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-4 py-12 text-center">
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
              filtered.map((product) => (
                <tr
                  key={product.id}
                  className="transition-colors hover:bg-muted/40"
                >
                  <td className="px-4 py-2.5">
                    <div className="flex items-center gap-2.5">
                      <span
                        className={cn(
                          "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br text-[10px] font-bold text-white shadow-sm",
                          avatarGradients[product.id % avatarGradients.length],
                        )}
                      >
                        {initials(product.name)}
                      </span>
                      <div className="min-w-0 leading-tight">
                        <p className="truncate text-xs font-medium text-foreground">
                          {product.name}
                        </p>
                        <p className="text-[10px] text-muted-foreground">
                          {product.category}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="whitespace-nowrap px-4 py-2.5 text-right text-xs font-semibold text-foreground tabular-nums">
                    {formatCurrency(product.price)}
                  </td>
                  <td className="px-4 py-2.5 text-center">
                    <span
                      className={cn(
                        "text-xs font-medium tabular-nums",
                        product.stock === 0
                          ? "text-rose-600 dark:text-rose-400"
                          : product.stock <= 3
                            ? "text-amber-600 dark:text-amber-400"
                            : "text-muted-foreground",
                      )}
                    >
                      {product.stock}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-4 py-2.5 text-right">
                    <span
                      className={cn(
                        "inline-flex items-center rounded-full px-2.5 py-1 text-[10px] font-medium ring-1 ring-inset",
                        statusStyles[product.status],
                      )}
                    >
                      {product.status}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ProductTable;
