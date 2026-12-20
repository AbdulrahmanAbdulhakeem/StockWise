"use client";

import { Button } from "@base-ui/react";
import { Plus, Search } from "lucide-react";
import {
  usePathname,
  useRouter,
  useSearchParams,
} from "next/navigation";
import { useState } from "react";
import { cn } from "@/lib/utils";

interface ProductFiltersProps {
  categories: string[];
  loading: boolean;
  error: string | null;
  onAddProduct: () => void;
}

const ProductFilters = ({
  categories,
  loading,
  error,
  onAddProduct,
}: ProductFiltersProps) => {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();

  const activeFilter = searchParams.get("filter") ?? "All";

  const urlQuery = searchParams.get("q") ?? "";
  const [query, setQuery] = useState(urlQuery);
  const [prevUrlQuery, setPrevUrlQuery] = useState(urlQuery);

  if (urlQuery !== prevUrlQuery) {
    setPrevUrlQuery(urlQuery);
    setQuery(urlQuery);
  }

  const availableFilters = categories.includes(activeFilter)
    ? categories
    : ["All", activeFilter, ...categories.filter((category) => category !== "All")];

  const replaceParams = (params: URLSearchParams) => {
    const queryString = params.toString();

    router.replace(queryString ? `${pathname}?${queryString}` : pathname, {
      scroll: false,
    });
  };

  const toggleFilter = (filter: string) => {
    const params = new URLSearchParams(searchParams.toString());

    if (filter === "All" || activeFilter === filter) {
      params.delete("filter");
    } else {
      params.set("filter", filter);
    }

    replaceParams(params);
  };

  const onSearch = (value: string) => {
    setQuery(value);

    const params = new URLSearchParams(searchParams.toString());

    if (value.trim()) {
      params.set("q", value.trim());
    } else {
      params.delete("q");
    }

    replaceParams(params);
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-2">
        <div className="group relative flex min-w-0 flex-1 items-center gap-2 rounded-xl border border-border/80 bg-card px-3 py-1.5 text-sm shadow-sm transition-colors focus-within:border-ring/60 focus-within:ring-2 focus-within:ring-ring/15 sm:py-2">
          <Search className="h-4 w-4 shrink-0 text-muted-foreground" />

          <input
            type="text"
            value={query}
            onChange={(event) => onSearch(event.target.value)}
            placeholder="Search by name, SKU, or category"
            aria-label="Search products"
            className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground/80"
          />

          <kbd className="hidden shrink-0 items-center gap-0.5 rounded-md border border-border bg-muted px-1.5 py-0.5 font-mono text-[10px] font-medium text-muted-foreground md:inline-flex">
            ⌘ K
          </kbd>
        </div>

        <Button
          type="button"
          onClick={onAddProduct}
          className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
        >
          <Plus className="h-4 w-4" />
          Add Product
        </Button>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {loading && categories.length <= 1 ? (
          <span className="text-[11px] text-muted-foreground">
            Loading categories...
          </span>
        ) : null}
        {error ? (
          <span className="text-[11px] text-rose-600 dark:text-rose-400">
            {error}
          </span>
        ) : null}
        {availableFilters.map((filter) => {
          const isActive = activeFilter === filter;

          return (
            <Button
              key={filter}
              type="button"
              aria-pressed={isActive}
              onClick={() => toggleFilter(filter)}
              className={cn(
                "rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40",
                isActive
                  ? "border-transparent bg-primary text-primary-foreground shadow-sm"
                  : "border-border/70 bg-card text-muted-foreground hover:bg-muted hover:text-foreground",
              )}
            >
              {filter}
            </Button>
          );
        })}
      </div>
    </div>
  );
};

export default ProductFilters;
