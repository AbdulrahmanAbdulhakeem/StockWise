import { Prisma } from "@/generated/prisma/client";
import prisma from "@/lib/prisma";
import {
  addDaysISO,
  calculateGrowthPercent,
  roundMoney,
  toNumber,
} from "@/lib/api";
import type { DailyPoint } from "@/lib/report-service";

type InventorySummaryRow = {
  totalProducts: number;
  totalUnits: number;
  sellingPriceValue: string;
  lowStockCount: number;
  lowStockExcludingOutOfStockCount: number;
  outOfStockCount: number;
};

type LowStockRow = {
  id: string;
  name: string;
  sku: string;
  price: string;
  quantity: number;
  lowStockThreshold: number;
};

type DailyRow = {
  date: string;
  transactions: number;
  revenue: string;
};

export interface DashboardData {
  business: { name: string; currency: string } | null;
  user: { name: string | null; email: string } | null;
  stats: {
    totalProducts: number;
    totalUnits: number;
    inventoryValue: number;
    stockValueBasis: "selling_price";
    totalSalesCount: number;
    completedSalesCount: number;
    totalRevenue: number;
    todayRevenue: number;
    todaySalesCount: number;
    yesterdayRevenue: number;
    todayRevenueGrowthPercent: number | null;
    lowStockCount: number;
    lowStockExcludingOutOfStockCount: number;
    outOfStockCount: number;
  };
  lowStockProducts: Array<{
    id: string;
    name: string;
    sku: string;
    price: string;
    quantity: number;
    lowStockThreshold: number;
  }>;
  recentSales: Array<{
    id: string;
    customerName: string;
    createdAt: string;
    itemCount: number;
    totalAmount: number;
    status: "COMPLETED" | "PENDING" | "REFUNDED";
  }>;
  recentMovements: Array<{
    id: string;
    createdAt: string;
    productName: string;
    productSku: string;
    type: "IN" | "OUT";
    reason: string;
    quantity: number;
    note: string | null;
  }>;
  salesTrend: DailyPoint[];
}

export const getDashboardData = async (
  businessId: string,
): Promise<DashboardData> => {
  const now = new Date();
  const todayStart = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()),
  );
  const todayEnd = new Date(todayStart.getTime() + 86_400_000 - 1);
  const yesterdayStart = new Date(todayStart.getTime() - 86_400_000);
  const yesterdayEnd = new Date(todayStart.getTime() - 1);
  const trendStart = new Date(todayStart.getTime() - 6 * 86_400_000);

  const [
    business,
    summaryRows,
    lowStockRows,
    lifetimeGroups,
    todayAggregate,
    yesterdayAggregate,
    recentSales,
    recentMovements,
    dailyRows,
  ] = await Promise.all([
    prisma.business.findUnique({
      where: { id: businessId },
      select: {
        name: true,
        currency: true,
        user: {
          select: {
            name: true,
            email: true,
          },
        },
      },
    }),
    prisma.$queryRaw<InventorySummaryRow[]>(Prisma.sql`
      SELECT
        COUNT(*)::int AS "totalProducts",
        COALESCE(SUM("quantity"), 0)::int AS "totalUnits",
        COALESCE(SUM("price" * "quantity"), 0)::text AS "sellingPriceValue",
        COUNT(*) FILTER (
          WHERE "quantity" <= "lowStockThreshold"
        )::int AS "lowStockCount",
        COUNT(*) FILTER (
          WHERE "quantity" > 0 AND "quantity" <= "lowStockThreshold"
        )::int AS "lowStockExcludingOutOfStockCount",
        COUNT(*) FILTER (
          WHERE "quantity" = 0
        )::int AS "outOfStockCount"
      FROM "Product"
      WHERE "businessId" = ${businessId}
        AND "isArchived" = false
    `),
    prisma.$queryRaw<LowStockRow[]>(Prisma.sql`
      SELECT
        "id",
        "name",
        "sku",
        "price"::text AS "price",
        "quantity",
        "lowStockThreshold"
      FROM "Product"
      WHERE "businessId" = ${businessId}
        AND "isArchived" = false
        AND "quantity" <= "lowStockThreshold"
      ORDER BY "quantity" ASC, "name" ASC
      LIMIT 5
    `),
    prisma.sale.groupBy({
      by: ["status"],
      where: { businessId },
      _count: { _all: true },
      _sum: { totalAmount: true },
    }),
    prisma.sale.aggregate({
      where: {
        businessId,
        status: "COMPLETED",
        createdAt: { gte: todayStart, lte: todayEnd },
      },
      _count: { _all: true },
      _sum: { totalAmount: true },
    }),
    prisma.sale.aggregate({
      where: {
        businessId,
        status: "COMPLETED",
        createdAt: { gte: yesterdayStart, lte: yesterdayEnd },
      },
      _sum: { totalAmount: true },
    }),
    prisma.sale.findMany({
      where: { businessId },
      orderBy: { createdAt: "desc" },
      take: 5,
      select: {
        id: true,
        customerName: true,
        totalAmount: true,
        status: true,
        createdAt: true,
        items: {
          select: { quantity: true },
        },
      },
    }),
    prisma.inventoryMovement.findMany({
      where: { businessId },
      orderBy: { createdAt: "desc" },
      take: 5,
      select: {
        id: true,
        createdAt: true,
        type: true,
        reason: true,
        quantity: true,
        note: true,
        product: {
          select: { name: true, sku: true },
        },
      },
    }),
    prisma.$queryRaw<DailyRow[]>(Prisma.sql`
      SELECT
        TO_CHAR("createdAt", 'YYYY-MM-DD') AS "date",
        COUNT(*)::int AS "transactions",
        COALESCE(
          SUM(
            CASE WHEN "status" = 'COMPLETED' THEN "totalAmount" ELSE 0 END
          ),
          0
        )::text AS "revenue"
      FROM "Sale"
      WHERE "businessId" = ${businessId}
        AND "createdAt" >= ${trendStart}
        AND "createdAt" <= ${todayEnd}
      GROUP BY 1
      ORDER BY 1
    `),
  ]);

  const summary = summaryRows[0];

  let totalSalesCount = 0;
  let completedSalesCount = 0;
  let totalRevenue = 0;

  for (const group of lifetimeGroups) {
    totalSalesCount += group._count._all;

    if (group.status === "COMPLETED") {
      completedSalesCount = group._count._all;
      totalRevenue = roundMoney(toNumber(group._sum.totalAmount));
    }
  }

  const todayRevenue = roundMoney(toNumber(todayAggregate._sum.totalAmount));
  const yesterdayRevenue = roundMoney(
    toNumber(yesterdayAggregate._sum.totalAmount),
  );

  const trendStartDate = addDaysISO(todayStart.toISOString().slice(0, 10), 0);
  const dailyMap = new Map(
    dailyRows.map((row) => [
      row.date,
      {
        date: row.date,
        revenue: roundMoney(toNumber(row.revenue)),
        transactions: Number(row.transactions),
      },
    ]),
  );

  const salesTrend: DailyPoint[] = [];

  for (let index = 0; index < 7; index += 1) {
    const date = addDaysISO(trendStartDate, index);
    salesTrend.push(
      dailyMap.get(date) ?? {
        date,
        revenue: 0,
        transactions: 0,
      },
    );
  }

  return {
    business: business
      ? { name: business.name, currency: business.currency }
      : null,
    user: business?.user ?? null,
    stats: {
      totalProducts: Number(summary?.totalProducts ?? 0),
      totalUnits: Number(summary?.totalUnits ?? 0),
      inventoryValue: roundMoney(toNumber(summary?.sellingPriceValue)),
      stockValueBasis: "selling_price",
      totalSalesCount,
      completedSalesCount,
      totalRevenue,
      todayRevenue,
      todaySalesCount: todayAggregate._count._all,
      yesterdayRevenue,
      todayRevenueGrowthPercent: calculateGrowthPercent(
        todayRevenue,
        yesterdayRevenue,
      ),
      lowStockCount: Number(summary?.lowStockCount ?? 0),
      lowStockExcludingOutOfStockCount: Number(
        summary?.lowStockExcludingOutOfStockCount ?? 0,
      ),
      outOfStockCount: Number(summary?.outOfStockCount ?? 0),
    },
    lowStockProducts: lowStockRows.map((row) => ({
      id: row.id,
      name: row.name,
      sku: row.sku,
      price: row.price,
      quantity: row.quantity,
      lowStockThreshold: row.lowStockThreshold,
    })),
    recentSales: recentSales.map((sale) => ({
      id: sale.id,
      customerName: sale.customerName,
      createdAt: sale.createdAt.toISOString(),
      itemCount: sale.items.reduce((sum, item) => sum + item.quantity, 0),
      totalAmount: roundMoney(toNumber(sale.totalAmount)),
      status: sale.status,
    })),
    recentMovements: recentMovements.map((movement) => ({
      id: movement.id,
      createdAt: movement.createdAt.toISOString(),
      productName: movement.product.name,
      productSku: movement.product.sku,
      type: movement.type,
      reason: movement.reason,
      quantity: movement.quantity,
      note: movement.note,
    })),
    salesTrend,
  };
};
