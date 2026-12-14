import { Box } from "lucide-react";

const ProductHeader = () => {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div className="space-y-1">
        <div className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground shadow-sm">
          <Box className="h-3 w-3 text-primary" />
          Catalogue
        </div>
        <h1 className="font-heading text-xl font-bold tracking-tight text-foreground sm:text-2xl">
          Products
        </h1>
        <p className="text-xs text-muted-foreground">
          Manage your product catalogue and inventory information.
        </p>
      </div>
    </div>
  );
};

export default ProductHeader;
