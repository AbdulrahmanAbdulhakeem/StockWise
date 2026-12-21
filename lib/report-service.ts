import { Prisma } from "@/generated/prisma/client";
import prisma from "@/lib/prisma";
import {
  addDaysISO,
  calculateGrowthPercent,
  roundMoney,
  toNumber,
  type ReportRangeResult,
} from "@/lib/api";

const SALE_STATUSES = ["COMPLETED", "PENDING", "REFUNDED"] as const;
const PAYMENT_METHODS = ["CARD", "CASH", "TRANSFER"] as const;

type SaleStatusValue = (typeof SALE_STATUSES)[number];
type PaymentMethodValue = (typeof PAYMENT_METHODS)[number];

type DailyRow = {
  date: string;
  transactions: number;
  revenue: string;
};

type LowStockRow = {
  id: string;
  name: string;
  sku: string;
  price: string;
  quantity: number;
  lowStockThreshold: number;
  categoryId: string | null;
  categoryName: string | null;
};

type CategoryInventoryRow = {
  categoryId: string | null;
  categoryName: string | null;
  productCount: number;
  units: number;
  sellingPriceValue: string;
};

type InventorySummaryRow = {
  totalProducts: number;
  totalUnits: number;
  sellingPriceValue: string;
  lowStockCount: number;
  lowStockExcludingOutOfStockCount: number;
  outOfStockCount: number;
};

export interface DailyPoint {
  date: string;
  revenue: number;
  transactions: number;
}

export interface StatusBreakdownItem {
  status: SaleStatusValue;
  count: number;
  amount: number;
}

export interface PaymentBreakdownItem {
  method: PaymentMethodValue;
  orders: number;
  completedOrders: number;
  revenue: number;
}

export interface SalesReportData {
  period: ReportRangeResult;
  revenue: number;
  salesCount: number;
  completedSalesCount: number;
  pendingSalesCount: number;
  refundedSalesCount: number;
  averageOrderValue: number;
  previousRevenue: number;
  revenueGrowthPercent: number | null;
  revenueBasis: "completed_sales_total_including_vat";
  statusBreakdown: StatusBreakdownItem[];
  paymentBreakdown: PaymentBreakdownItem[];
  daily: DailyPoint[];
}

export interface ProductReportItem {
  productId: string;
  productName: string;
  sku: string;
  category: { id: string; name: string } | null;
  isArchived: boolean;
  quantitySold: number;
  revenue: number;
}

export interface ProductsReportData {
  period: ReportRangeResult;
  revenueBasis: "sale_item_subtotal_excluding_vat";
  items: ProductReportItem[];
  totals: {
    quantitySold: number;
    revenue: number;
  };
}

export interface InventoryReportData {
  currency: string | null;
  totalProducts: number;
  totalUnits: number;
  lowStockCount: number;
  lowStockExcludingOutOfStockCount: number;
  outOfStockCount: number;
  valuation: {
    method: "selling_price";
    sellingPriceValue: number;
    acquisitionCostValue: null;
    acquisitionCostNote: string;
  };
  lowStockProducts: Array<{
    id: string;
    name: string;
    sku: string;
    price: string;
    quantity: number;
    lowStockThreshold: number;
    isOutOfStock: boolean;
    categoryId: string | null;
    category: { id: string; name: string } | null;
  }>;
  byCategory: Array<{
    categoryId: string | null;
    categoryName: string | null;
    productCount: number;
    units: number;
    sellingPriceValue: number;
  }>;
}

const dateRangeFilter = (range: ReportRangeResult): Prisma.DateTimeFilter => ({
  gte: range.start,
  lte: range.end,
});

export const getSalesReport = async (
  businessId: string,
  range: ReportRangeResult,
): Promise<SalesReportData> => {
  const currentWhere: Prisma.SaleWhereInput = {
    businessId,
    createdAt: dateRangeFilter(range),
  };

  const [statusGroups, paymentGroups, dailyRows, previousAggregate] =
    await Promise.all([
      prisma.sale.groupBy({
        by: ["status"],
        where: currentWhere,
        _count: { _all: true },
        _sum: { totalAmount: true },
      }),
      prisma.sale.groupBy({
        by: ["paymentMethod", "status"],
        where: currentWhere,
        _count: { _all: true },
        _sum: { totalAmount: true },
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
          AND "createdAt" >= ${range.start}
          AND "createdAt" <= ${range.end}
        GROUP BY 1
        ORDER BY 1
      `),
      prisma.sale.aggregate({
        where: {
          businessId,
          status: "COMPLETED",
          createdAt: {
            gte: range.previousStart,
            lte: range.previousEnd,
          },
        },
        _sum: { totalAmount: true },
      }),
    ]);

  let revenue = 0;
  let salesCount = 0;
  const statusCounts: Record<SaleStatusValue, number> = {
    COMPLETED: 0,
    PENDING: 0,
    REFUNDED: 0,
  };
  const statusAmounts: Record<SaleStatusValue, number> = {
    COMPLETED: 0,
    PENDING: 0,
    REFUNDED: 0,
  };

  for (const group of statusGroups) {
    const status = group.status as SaleStatusValue;
    const count = group._count._all;
    const amount = toNumber(group._sum.totalAmount);

    statusCounts[status] = count;
    statusAmounts[status] = roundMoney(amount);
    salesCount += count;
  }

  revenue = statusAmounts.COMPLETED;
  const completedSalesCount = statusCounts.COMPLETED;

  const statusBreakdown: StatusBreakdownItem[] = SALE_STATUSES.map(
    (status) => ({
      status,
      count: statusCounts[status],
      amount: statusAmounts[status],
    }),
  );

  const paymentAccumulator = new Map<
    PaymentMethodValue,
    { orders: number; completedOrders: number; revenue: number }
  >();

  for (const method of PAYMENT_METHODS) {
    paymentAccumulator.set(method, {
      orders: 0,
      completedOrders: 0,
      revenue: 0,
    });
  }

  for (const group of paymentGroups) {
    const method = group.paymentMethod as PaymentMethodValue;
    const status = group.status as SaleStatusValue;
    const entry = paymentAccumulator.get(method)!;
    const count = group._count._all;

    entry.orders += count;

    if (status === "COMPLETED") {
      entry.completedOrders += count;
      entry.revenue = roundMoney(
        entry.revenue + toNumber(group._sum.totalAmount),
      );
    }
  }

  const paymentBreakdown: PaymentBreakdownItem[] = PAYMENT_METHODS.map(
    (method) => {
      const entry = paymentAccumulator.get(method)!;

      return {
        method,
        orders: entry.orders,
        completedOrders: entry.completedOrders,
        revenue: entry.revenue,
      };
    },
  );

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

  const startDate = range.start.toISOString().slice(0, 10);
  const endDate = range.end.toISOString().slice(0, 10);
  const dayCount =
    Math.floor(
      (new Date(`${endDate}T00:00:00.000Z`).getTime() -
        new Date(`${startDate}T00:00:00.000Z`).getTime()) /
        86_400_000,
    ) + 1;

  const daily: DailyPoint[] = [];

  for (let index = 0; index < dayCount; index += 1) {
    const date = addDaysISO(startDate, index);
    daily.push(
      dailyMap.get(date) ?? {
        date,
        revenue: 0,
        transactions: 0,
      },
    );
  }

  const previousRevenue = roundMoney(
    toNumber(previousAggregate._sum.totalAmount),
  );

  return {
    period: range,
    revenue,
    salesCount,
    completedSalesCount,
    pendingSalesCount: statusCounts.PENDING,
    refundedSalesCount: statusCounts.REFUNDED,
    averageOrderValue:
      completedSalesCount > 0
        ? roundMoney(revenue / completedSalesCount)
        : 0,
    previousRevenue,
    revenueGrowthPercent: calculateGrowthPercent(revenue, previousRevenue),
    revenueBasis: "completed_sales_total_including_vat",
    statusBreakdown,
    paymentBreakdown,
    daily,
  };
};

export const getProductsReport = async (
  businessId: string,
  range: ReportRangeResult,
  limit = 10,
): Promise<ProductsReportData> => {
  const saleItemWhere: Prisma.SaleItemWhereInput = {
    sale: {
      businessId,
      status: "COMPLETED",
      createdAt: dateRangeFilter(range),
    },
  };

  const [grouped, totals] = await Promise.all([
    prisma.saleItem.groupBy({
      by: ["productId"],
      where: saleItemWhere,
      _sum: {
        quantity: true,
        subtotal: true,
      },
      orderBy: {
        _sum: {
          subtotal: "desc",
        },
      },
      take: limit,
    }),
    prisma.saleItem.aggregate({
      where: saleItemWhere,
      _sum: {
        quantity: true,
        subtotal: true,
      },
    }),
  ]);

  const productIds = grouped.map((group) => group.productId);
  const products = productIds.length
    ? await prisma.product.findMany({
        where: {
          id: { in: productIds },
          businessId,
        },
        select: {
          id: true,
          name: true,
          sku: true,
          isArchived: true,
          category: {
            select: { id: true, name: true },
          },
        },
      })
    : [];

  const productMap = new Map(products.map((product) => [product.id, product]));

  const items: ProductReportItem[] = grouped.map((group) => {
    const product = productMap.get(group.productId);

    return {
      productId: group.productId,
      productName: product?.name ?? "Unknown product",
      sku: product?.sku ?? "",
      category: product?.category ?? null,
      isArchived: product?.isArchived ?? false,
      quantitySold: group._sum.quantity ?? 0,
      revenue: roundMoney(toNumber(group._sum.subtotal)),
    };
  });

  return {
    period: range,
    revenueBasis: "sale_item_subtotal_excluding_vat",
    items,
    totals: {
      quantitySold: totals._sum.quantity ?? 0,
      revenue: roundMoney(toNumber(totals._sum.subtotal)),
    },
  };
};

export const getInventoryReport = async (
  businessId: string,
  lowStockLimit = 100,
): Promise<InventoryReportData> => {
  const [summaryRows, lowStockRows, categoryRows, business] = await Promise.all(
    [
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
          p."id",
          p."name",
          p."sku",
          p."price"::text AS "price",
          p."quantity",
          p."lowStockThreshold",
          p."categoryId",
          c."name" AS "categoryName"
        FROM "Product" p
        LEFT JOIN "Category" c
          ON c."id" = p."categoryId"
          AND c."businessId" = p."businessId"
        WHERE p."businessId" = ${businessId}
          AND p."isArchived" = false
          AND p."quantity" <= p."lowStockThreshold"
        ORDER BY p."quantity" ASC, p."name" ASC
        LIMIT ${lowStockLimit}
      `),
      prisma.$queryRaw<CategoryInventoryRow[]>(Prisma.sql`
        SELECT
          p."categoryId" AS "categoryId",
          c."name" AS "categoryName",
          COUNT(*)::int AS "productCount",
          COALESCE(SUM(p."quantity"), 0)::int AS "units",
          COALESCE(
            SUM(p."price" * p."quantity"),
            0
          )::text AS "sellingPriceValue"
        FROM "Product" p
        LEFT JOIN "Category" c
          ON c."id" = p."categoryId"
          AND c."businessId" = p."businessId"
        WHERE p."businessId" = ${businessId}
          AND p."isArchived" = false
        GROUP BY p."categoryId", c."name"
        ORDER BY "sellingPriceValue" DESC
      `),
      prisma.business.findUnique({
        where: { id: businessId },
        select: { currency: true },
      }),
    ],
  );

  const summary = summaryRows[0];

  return {
    currency: business?.currency ?? null,
    totalProducts: Number(summary?.totalProducts ?? 0),
    totalUnits: Number(summary?.totalUnits ?? 0),
    lowStockCount: Number(summary?.lowStockCount ?? 0),
    lowStockExcludingOutOfStockCount: Number(
      summary?.lowStockExcludingOutOfStockCount ?? 0,
    ),
    outOfStockCount: Number(summary?.outOfStockCount ?? 0),
    valuation: {
      method: "selling_price",
      sellingPriceValue: roundMoney(toNumber(summary?.sellingPriceValue)),
      acquisitionCostValue: null,
      acquisitionCostNote:
        "Product records do not store a cost price, so acquisition-cost valuation is unavailable.",
    },
    lowStockProducts: lowStockRows.map((row) => ({
      id: row.id,
      name: row.name,
      sku: row.sku,
      price: row.price,
      quantity: row.quantity,
      lowStockThreshold: row.lowStockThreshold,
      isOutOfStock: row.quantity === 0,
      categoryId: row.categoryId,
      category:
        row.categoryId && row.categoryName
          ? { id: row.categoryId, name: row.categoryName }
          : null,
    })),
    byCategory: categoryRows.map((row) => ({
      categoryId: row.categoryId,
      categoryName: row.categoryName,
      productCount: Number(row.productCount),
      units: Number(row.units),
      sellingPriceValue: roundMoney(toNumber(row.sellingPriceValue)),
    })),
  };
};

export const getOverviewReport = async (
  businessId: string,
  range: ReportRangeResult,
) => {
  const [sales, products, inventory] = await Promise.all([
    getSalesReport(businessId, range),
    getProductsReport(businessId, range, 5),
    getInventoryReport(businessId, 10),
  ]);

  return {
    period: range,
    sales: {
      revenue: sales.revenue,
      salesCount: sales.salesCount,
      completedSalesCount: sales.completedSalesCount,
      pendingSalesCount: sales.pendingSalesCount,
      refundedSalesCount: sales.refundedSalesCount,
      averageOrderValue: sales.averageOrderValue,
      previousRevenue: sales.previousRevenue,
      revenueGrowthPercent: sales.revenueGrowthPercent,
      revenueBasis: sales.revenueBasis,
      statusBreakdown: sales.statusBreakdown,
      paymentBreakdown: sales.paymentBreakdown,
      daily: sales.daily,
    },
    topProducts: products.items,
    inventory,
  };
};
