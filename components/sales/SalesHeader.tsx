import { ShoppingCart } from "lucide-react";

const SalesHeader = () => {
  return (
    <div className="flex flex-col gap-3">
      <div className="space-y-1">
        <div className="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-card px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground shadow-sm">
          <ShoppingCart className="h-3 w-3 text-primary" />
          Sales
        </div>
        <h1 className="font-heading text-xl font-bold tracking-tight text-foreground sm:text-2xl">
          Sales
        </h1>
        <p className="text-xs text-muted-foreground">
          Record sales, capture payments and review transactions.
        </p>
      </div>
    </div>
  );
};

export default SalesHeader;
