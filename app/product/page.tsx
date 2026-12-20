import { Suspense } from "react";
import ProductHeader from "@/components/products/ProductHeader";
import ProductsWorkspace from "@/components/products/ProductsWorkspace";

const Product = () => {
  return (
    <div className="flex w-full flex-col gap-4">
      <ProductHeader />

      <Suspense
        fallback={
          <div className="h-64 animate-pulse rounded-xl border border-border/70 bg-card" />
        }
      >
        <ProductsWorkspace />
      </Suspense>
    </div>
  );
};

export default Product;
