"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import ProductFilters from "@/components/products/ProductFilters";
import ProductStats from "@/components/products/ProductStats";
import ProductTable, { type Product } from "@/components/products/ProductTable";
import AddProductForm, { type Category } from "@/components/products/AddProductForm";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

type ProductsResponse = {
  data: Product[];
  pagination: {
    currentPage: number;
    pageSize: number;
    totalProducts: number;
    totalPages: number;
  };
};

type CategoriesResponse = {
  data: Category[];
};

const ProductsWorkspace = () => {
  const searchParams = useSearchParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [categoriesError, setCategoriesError] = useState<string | null>(null);
  const [isAddProductOpen, setIsAddProductOpen] = useState(false);

  const fetchProducts = useCallback(async (signal?: AbortSignal) => {
    try {
      setError(null);

      const response = await fetch("/api/products?limit=100", { signal });

      if (!response.ok) {
        throw new Error("Failed to fetch products");
      }

      const result = (await response.json()) as ProductsResponse;
      setProducts(result.data);
    } catch (fetchError) {
      if (
        fetchError instanceof DOMException &&
        fetchError.name === "AbortError"
      ) {
        return;
      }

      setError("Unable to load products.");
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, []);

  const fetchCategories = useCallback(async (signal?: AbortSignal) => {
    try {
      setCategoriesError(null);

      const response = await fetch("/api/categories", { signal });

      if (!response.ok) {
        throw new Error("Failed to fetch categories");
      }

      const result = (await response.json()) as CategoriesResponse;
      setCategories(result.data);
    } catch (fetchError) {
      if (
        fetchError instanceof DOMException &&
        fetchError.name === "AbortError"
      ) {
        return;
      }

      setCategoriesError("Unable to load categories.");
    } finally {
      if (!signal?.aborted) {
        setCategoriesLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => {
      void fetchProducts(controller.signal);
      void fetchCategories(controller.signal);
    }, 0);

    return () => {
      window.clearTimeout(timeoutId);
      controller.abort();
    };
  }, [fetchProducts, fetchCategories]);

  const handleProductCreated = useCallback(() => {
    setIsAddProductOpen(false);
    setLoading(true);
    void fetchProducts();
  }, [fetchProducts]);

  const activeFilter = searchParams.get("filter") ?? "All";
  const query = (searchParams.get("q") ?? "").trim().toLowerCase();

  const categoryNames = useMemo(() => {
    return ["All", ...categories.map((category) => category.name)];
  }, [categories]);

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const categoryName = product.category?.name ?? "Uncategorized";
      const matchesFilter =
        activeFilter === "All" || categoryName === activeFilter;
      const haystack = [product.name, product.sku, categoryName]
        .join(" ")
        .toLowerCase();
      const matchesQuery = !query || haystack.includes(query);

      return matchesFilter && matchesQuery;
    });
  }, [products, activeFilter, query]);

  const totalProducts = products.length;
  const activeProducts = products.filter((product) => product.quantity > 0).length;

  return (
    <>
      <ProductStats
        totalProducts={totalProducts}
        totalCategories={categories.length}
        activeProducts={activeProducts}
        categoriesLoading={categoriesLoading}
        categoriesError={categoriesError}
      />
      <ProductFilters
        categories={categoryNames}
        loading={categoriesLoading}
        error={categoriesError}
        onAddProduct={() => setIsAddProductOpen(true)}
      />
      <ProductTable
        products={filteredProducts}
        totalProducts={totalProducts}
        loading={loading}
        error={error}
      />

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

export default ProductsWorkspace;
