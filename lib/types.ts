export type StockMovementType = "Stock In" | "Stock Out";

export type StockMovementReason =
  | "Restock"
  | "Sale"
  | "Faulty"
  | "Missing"
  | "Return"
  | "Adjustment";

export interface InventoryProduct {
  id: string;
  name: string;
  sku: string;
  category: string;
  stock: number;
  price: number;
  reorderLevel: number;
}

export interface StockMovement {
  id: string;
  date: string;
  productId: string;
  productName: string;
  quantity: number;
  note: string;
  reason: StockMovementReason;
  type: StockMovementType;
}

export interface InventorySummary {
  totalProducts: number;
  totalStockValue: number;
  lowStockCount: number;
  movementCount: number;
}

export type SaleStatus = "Completed" | "Pending" | "Refunded";

export type PaymentMethod = "Card" | "Cash" | "Transfer";

export interface SaleLine {
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
}

export interface Sale {
  id: string;
  date: string;
  customer: string;
  lines: SaleLine[];
  paymentMethod: PaymentMethod;
  amountPaid?: number;
  status: SaleStatus;
}

export interface NewSale {
  customer: string;
  lines: SaleLine[];
  paymentMethod: PaymentMethod;
  amountPaid: number;
}

export interface SalesSummary {
  revenue: number;
  transactions: number;
  averageOrderValue: number;
  todaySales: number;
}

export interface TopProduct {
  productName: string;
  quantity: number;
  revenue: number;
}

export interface PaymentBreakdown {
  method: PaymentMethod;
  orders: number;
  amount: number;
}
