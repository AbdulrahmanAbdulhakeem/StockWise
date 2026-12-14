import SalesHeader from "@/components/sales/SalesHeader";
import SalesWorkspace from "@/components/sales/SalesWorkspace";
import { products } from "@/lib/inventory-data";
import { SALES_TODAY, salesSample } from "@/lib/sales-data";

const Sales = () => {
  return (
    <div className="flex w-full flex-col gap-4">
      <SalesHeader />
      <SalesWorkspace
        initialSales={salesSample}
        products={products}
        today={SALES_TODAY}
      />
    </div>
  );
};

export default Sales;
