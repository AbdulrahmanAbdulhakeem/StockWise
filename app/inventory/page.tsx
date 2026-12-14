import InventoryOverview from "@/components/inventory/InventoryOverview";
import InventoryStat from "@/components/inventory/InventoryStat";
import LowStockAlert from "@/components/inventory/LowStockAlert";
import RecentStockMovement from "@/components/inventory/RecentStockMovement";
import StockMovementForm from "@/components/inventory/StockMovementForm";
import { getInventorySummary, getLowStockProducts } from "@/lib/inventory";
import { products, stockMovements } from "@/lib/inventory-data";

const Inventory = () => {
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
