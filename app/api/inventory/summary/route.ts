import { NextResponse, connection } from "next/server";
import { Prisma } from "@/generated/prisma/client";
import prisma from "@/lib/prisma";
import { roundMoney, toNumber } from "@/lib/api";
import { getAuthenticatedBusiness, authError } from "@/lib/auth-guard";

type InventorySummaryRow = {
  totalProducts: number;
  totalUnits: number;
  totalStockValue: string;
  lowStockCount: number;
  outOfStockCount: number;
};

export async function GET(request: Request) {
  // Opt out of build-time prerendering before entering try/catch so Next.js
  // handles connection()'s prerender bail-out rather than logging it as a 500.
  await connection();

  try {
    const context = await getAuthenticatedBusiness(request.headers);

    if ("error" in context && context.error) {
      return authError(context.error);
    }

    const businessId = context.businessId;

    const [summaryRows, movementStats] = await Promise.all([
      prisma.$queryRaw<InventorySummaryRow[]>(Prisma.sql`
        SELECT
          COUNT(*)::int AS "totalProducts",
          COALESCE(SUM("quantity"), 0)::int AS "totalUnits",
          COALESCE(SUM("price" * "quantity"), 0)::text AS "totalStockValue",
          COUNT(*) FILTER (
            WHERE "quantity" <= "lowStockThreshold"
          )::int AS "lowStockCount",
          COUNT(*) FILTER (
            WHERE "quantity" = 0
          )::int AS "outOfStockCount"
        FROM "Product"
        WHERE "businessId" = ${businessId}
          AND "isArchived" = false
      `),
      prisma.inventoryMovement.groupBy({
        by: ["type"],
        where: { businessId },
        _count: { _all: true },
        _sum: { quantity: true },
      }),
    ]);

    const summary = summaryRows[0];

    let movementCount = 0;
    let stockInCount = 0;
    let stockOutCount = 0;
    let stockInUnits = 0;
    let stockOutUnits = 0;

    for (const stat of movementStats) {
      const count = stat._count._all;
      const units = stat._sum.quantity ?? 0;
      movementCount += count;

      if (stat.type === "IN") {
        stockInCount = count;
        stockInUnits = units;
      } else {
        stockOutCount = count;
        stockOutUnits = units;
      }
    }

    return NextResponse.json({
      data: {
        totalProducts: Number(summary?.totalProducts ?? 0),
        totalUnits: Number(summary?.totalUnits ?? 0),
        totalStockValue: roundMoney(toNumber(summary?.totalStockValue)),
        stockValueBasis: "selling_price",
        lowStockCount: Number(summary?.lowStockCount ?? 0),
        outOfStockCount: Number(summary?.outOfStockCount ?? 0),
        movementCount,
        stockInCount,
        stockOutCount,
        stockInUnits,
        stockOutUnits,
      },
    });
  } catch (error) {
    console.error("GET /api/inventory/summary:", error);

    return NextResponse.json(
      { message: "Unable to retrieve inventory summary" },
      { status: 500 },
    );
  }
}
