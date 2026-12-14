import ReportsHeader from "@/components/reports/ReportsHeader";
import ReportsWorkspace from "@/components/reports/ReportsWorkspace";
import { products } from "@/lib/inventory-data";
import { SALES_TODAY, salesSample } from "@/lib/sales-data";

const Reports = () => {
  return (
    <div className="flex w-full flex-col gap-4">
      <ReportsHeader />
      <ReportsWorkspace
        sales={salesSample}
        products={products}
        today={SALES_TODAY}
      />
    </div>
  );
};

export default Reports;
