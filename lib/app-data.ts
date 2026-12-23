import prisma from "@/lib/prisma";
import {
  movementReasonLabels,
  movementTypeLabels,
  paymentMethodLabels,
  saleStatusLabels,
} from "@/lib/enums";
import type { InventoryProduct, Sale, StockMovement } from "@/lib/types";

/**
 * Server-side loaders for the pages that render application data.
 * Records stay in the database; these functions only serialize them into the
 * shapes used by the existing UI components.
 */

export interface AppIdentity {
  userName: string | null;
  userEmail: string | null;
  businessName: string | null;
}

export const getAppIdentity = async (
  businessId: string,
): Promise<AppIdentity> => {
  const business = await prisma.business.findUnique({
    where: { id: businessId },
    select: {
      name: true,
      user: { select: { name: true, email: true } },
    },
  });

  return {
    userName: business?.user.name ?? null,
    userEmail: business?.user.email ?? null,
    businessName: business?.name ?? null,
  };
};

export const getAppProducts = async (
  businessId: string,
): Promise<InventoryProduct[]> => {
  const products = await prisma.product.findMany({
    where: { businessId, isArchived: false },
    include: { category: { select: { name: true } } },
    orderBy: { name: "asc" },
  });

  return products.map((product) => ({
    id: product.id,
    name: product.name,
    sku: product.sku,
    category: product.category?.name ?? "Uncategorized",
    stock: product.quantity,
    price: product.price.toNumber(),
    reorderLevel: product.lowStockThreshold,
  }));
};

export const getAppMovements = async (
  businessId: string,
): Promise<StockMovement[]> => {
  const movements = await prisma.inventoryMovement.findMany({
    where: { businessId },
    include: { product: { select: { name: true } } },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
  });

  return movements.map((movement) => ({
    id: movement.id,
    date: movement.createdAt.toISOString().slice(0, 10),
    productId: movement.productId,
    productName: movement.product.name,
    quantity: movement.quantity,
    note: movement.note ?? "",
    reason: movementReasonLabels[movement.reason],
    type: movementTypeLabels[movement.type],
  }));
};

export const getAppSales = async (businessId: string): Promise<Sale[]> => {
  const sales = await prisma.sale.findMany({
    where: { businessId },
    include: {
      items: {
        include: { product: { select: { name: true } } },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return sales.map((sale) => ({
    id: sale.id,
    date: sale.createdAt.toISOString().slice(0, 10),
    customer: sale.customerName,
    lines: sale.items.map((item) => ({
      productId: item.productId,
      productName: item.product.name,
      quantity: item.quantity,
      unitPrice: item.unitPrice.toNumber(),
    })),
    paymentMethod: paymentMethodLabels[sale.paymentMethod],
    amountPaid: sale.amountPaid.toNumber(),
    status: saleStatusLabels[sale.status],
  }));
};
