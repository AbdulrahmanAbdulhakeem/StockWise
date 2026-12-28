import InventoryOverview from "@/components/inventory/InventoryOverview";
import InventoryStat from "@/components/inventory/InventoryStat";
import LowStockAlert from "@/components/inventory/LowStockAlert";
import RecentStockMovement from "@/components/inventory/RecentStockMovement";
import StockMovementForm from "@/components/inventory/StockMovementForm";
import { getAppMovements, getAppProducts } from "@/lib/app-data";
import { getInventorySummary, getLowStockProducts } from "@/lib/inventory";
import { connection } from "next/server";
import { requirePageAuth } from "@/lib/page-auth";

export const instant = false;

const Inventory = async () => {
  await connection();

  const { businessId } = await requirePageAuth();

  const [products, stockMovements] = await Promise.all([
    getAppProducts(businessId),
    getAppMovements(businessId),
  ]);

  const summary = getInventorySummary(products, stockMovements);
  const lowStockProducts = getLowStockProducts(products);

  return (
    <div className="flex w-full flex-col gap-4">
      <InventoryOverview
        productCount={summary.totalProducts}
        lowStockCount={summary.lowStockCount}
      />
      <InventoryStat summary={summary} />
      <StockMovementForm products={products} />
      <section className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <RecentStockMovement movements={stockMovements} />
        <LowStockAlert products={lowStockProducts} />
      </section>
    </div>
  );
};

export default Inventory;
