import { Suspense } from "react";
import ProductFilter from "@/components/products/ProductFilters";
import ProductHeader from "@/components/products/ProductHeader";
import ProductStats from "@/components/products/ProductStats";
import ProductTable from "@/components/products/ProductTable";

const Product = () => {
  return (
    <div className="flex w-full flex-col gap-4">
      <ProductHeader />
      <ProductStats />

      <Suspense fallback={<div className="h-[74px]" />}>
        <ProductFilter />
      </Suspense>

      <Suspense
        fallback={
          <div className="h-64 animate-pulse rounded-xl border border-border/70 bg-card" />
        }
      >
        <ProductTable />
      </Suspense>
    </div>
  );
};

export default Product;
