"use client";

import { useCallback, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Download, Plus } from "lucide-react";
import AddProductForm, {
  type Category,
} from "@/components/products/AddProductForm";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface DashboardOverviewProps {
  userName?: string | null;
}

interface CategoriesResponse {
  data: Category[];
}

const DashboardOverview = ({ userName }: DashboardOverviewProps) => {
  const router = useRouter();
  const [isAddProductOpen, setIsAddProductOpen] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [categoriesLoading, setCategoriesLoading] = useState(false);
  const [categoriesError, setCategoriesError] = useState<string | null>(null);
  const categoriesController = useRef<AbortController | null>(null);

  const fetchCategories = useCallback(async (signal?: AbortSignal) => {
    setCategoriesLoading(true);
    setCategoriesError(null);

    try {
      const response = await fetch("/api/categories", { signal });

      if (!response.ok) {
        throw new Error("Failed to fetch categories");
      }

      const result = (await response.json()) as CategoriesResponse;
      setCategories(result.data);
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") {
        return;
      }

      setCategoriesError("Unable to load categories.");
    } finally {
      if (!signal?.aborted) {
        setCategoriesLoading(false);
      }
    }
  }, []);

  const handleOpenAddProduct = useCallback(() => {
    categoriesController.current?.abort();
    const controller = new AbortController();
    categoriesController.current = controller;
    setIsAddProductOpen(true);
    void fetchCategories(controller.signal);
  }, [fetchCategories]);

  const handleProductCreated = useCallback(() => {
    setIsAddProductOpen(false);
    router.refresh();
  }, [router]);

  return (
    <>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground shadow-sm">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success opacity-75" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-success" />
            </span>
            Live overview
          </div>
          <h1 className="font-heading text-xl font-bold tracking-tight text-foreground sm:text-2xl">
            Welcome back{userName ? `, ${userName}` : ""}
          </h1>
          <p className="text-xs text-muted-foreground">
            Here&apos;s what&apos;s happening with your inventory today.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-1.5 text-xs font-medium text-foreground shadow-sm transition-colors hover:bg-muted"
          >
            <Download className="h-3.5 w-3.5" />
            Export
          </button>
          <button
            type="button"
            onClick={handleOpenAddProduct}
            className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground shadow-lg shadow-primary/25 transition-colors hover:bg-primary/90"
          >
            <Plus className="h-3.5 w-3.5" />
            Add product
          </button>
        </div>
      </div>

      <Dialog open={isAddProductOpen} onOpenChange={setIsAddProductOpen}>
        <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Add product</DialogTitle>
            <DialogDescription>
              Create a new product for your inventory.
            </DialogDescription>
          </DialogHeader>
          <AddProductForm
            categories={categories}
            categoriesLoading={categoriesLoading}
            categoriesError={categoriesError}
            onProductCreated={handleProductCreated}
            onCancel={() => setIsAddProductOpen(false)}
          />
        </DialogContent>
      </Dialog>
    </>
  );
};

export default DashboardOverview;
