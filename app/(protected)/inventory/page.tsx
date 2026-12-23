import InventoryOverview from "@/components/inventory/InventoryOverview";
import InventoryStat from "@/components/inventory/InventoryStat";
import LowStockAlert from "@/components/inventory/LowStockAlert";
import RecentStockMovement from "@/components/inventory/RecentStockMovement";
import StockMovementForm from "@/components/inventory/StockMovementForm";
import { getAppMovements, getAppProducts } from "@/lib/app-data";
import { getInventorySummary, getLowStockProducts } from "@/lib/inventory";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { requirePageAuth } from "@/lib/page-auth";

export const instant = false;

const Inventory = async () => {
  await connection();

  const { businessId } = await requirePageAuth();

  if (!businessId) {
    notFound();
  }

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
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[2fr_1fr]">
        <RecentStockMovement movements={stockMovements} />
        <LowStockAlert products={lowStockProducts} />
      </div>
    </div>
  );
};

export default Inventory;
