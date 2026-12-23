import SalesHeader from "@/components/sales/SalesHeader";
import SalesWorkspace from "@/components/sales/SalesWorkspace";
import { getAppProducts, getAppSales } from "@/lib/app-data";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { requirePageAuth } from "@/lib/page-auth";

export const instant = false;

const Sales = async () => {
  await connection();

  const { businessId } = await requirePageAuth();

  if (!businessId) {
    notFound();
  }

  const [initialSales, products] = await Promise.all([
    getAppSales(businessId),
    getAppProducts(businessId),
  ]);

  return (
    <div className="flex w-full flex-col gap-4">
      <SalesHeader />
      <SalesWorkspace
        initialSales={initialSales}
        products={products}
        today={new Date().toISOString().slice(0, 10)}
      />
    </div>
  );
};

export default Sales;
