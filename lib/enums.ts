import type {
  MovementReason,
  MovementType,
  PaymentMethod,
  SaleStatus,
} from "@/generated/prisma/client";
import type {
  PaymentMethod as AppPaymentMethod,
  SaleStatus as AppSaleStatus,
  StockMovementReason,
  StockMovementType,
} from "@/lib/types";

/** Database enum values are stored uppercase; the UI uses readable labels. */
export const movementTypeLabels: Record<MovementType, StockMovementType> = {
  IN: "Stock In",
  OUT: "Stock Out",
};

export const movementReasonLabels: Record<MovementReason, StockMovementReason> = {
  RESTOCK: "Restock",
  SALE: "Sale",
  FAULTY: "Faulty",
  MISSING: "Missing",
  RETURN: "Return",
  ADJUSTMENT: "Adjustment",
};

export const saleStatusLabels: Record<SaleStatus, AppSaleStatus> = {
  COMPLETED: "Completed",
  PENDING: "Pending",
  REFUNDED: "Refunded",
};

export const paymentMethodLabels: Record<PaymentMethod, AppPaymentMethod> = {
  CARD: "Card",
  CASH: "Cash",
  TRANSFER: "Transfer",
};

const invert = <T extends string, U extends string>(
  labels: Record<T, U>,
): Record<U, T> =>
  Object.fromEntries(
    Object.entries(labels).map(([value, label]) => [label, value]),
  ) as Record<U, T>;

export const movementTypeValues = invert(movementTypeLabels);
export const movementReasonValues = invert(movementReasonLabels);
export const saleStatusValues = invert(saleStatusLabels);
export const paymentMethodValues = invert(paymentMethodLabels);
