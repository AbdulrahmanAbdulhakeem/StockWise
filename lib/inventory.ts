import type {
  InventoryProduct,
  InventorySummary,
  StockMovement,
} from "@/lib/types";

export const signedQuantity = (movement: StockMovement) =>
  movement.type === "Stock Out"
    ? -Math.abs(movement.quantity)
    : Math.abs(movement.quantity);

export const getStockValue = (products: InventoryProduct[]) =>
  products.reduce((sum, product) => sum + product.price * product.stock, 0);

export const getLowStockProducts = (products: InventoryProduct[]) =>
  products.filter((product) => product.stock <= product.reorderLevel);

export const getNetChange = (movements: StockMovement[]) =>
  movements.reduce((sum, movement) => sum + signedQuantity(movement), 0);

export const getInventorySummary = (
  products: InventoryProduct[],
  movements: StockMovement[],
): InventorySummary => ({
  totalProducts: products.length,
  totalStockValue: getStockValue(products),
  lowStockCount: getLowStockProducts(products).length,
  movementCount: movements.length,
});
