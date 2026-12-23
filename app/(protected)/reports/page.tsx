import ReportsHeader from "@/components/reports/ReportsHeader";
import ReportsWorkspace from "@/components/reports/ReportsWorkspace";
import { getAppProducts, getAppSales } from "@/lib/app-data";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { requirePageAuth } from "@/lib/page-auth";

export const instant = false;

const Reports = async () => {
  await connection();

  const { businessId } = await requirePageAuth();

  if (!businessId) {
    notFound();
  }

  const [sales, products] = await Promise.all([
    getAppSales(businessId),
    getAppProducts(businessId),
  ]);

  return (
    <div className="flex w-full flex-col gap-4">
      <ReportsHeader />
      <ReportsWorkspace
        sales={sales}
        products={products}
        today={new Date().toISOString().slice(0, 10)}
      />
    </div>
  );
};

export default Reports;
