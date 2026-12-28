import { NextResponse, connection } from "next/server";
import { Prisma } from "@/generated/prisma/client";
import prisma from "@/lib/prisma";
import { parsePagination } from "@/lib/api";
import { getAuthenticatedBusiness, authError } from "@/lib/auth-guard";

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

    const { searchParams } = new URL(request.url);
    const { page, limit, skip } = parsePagination(searchParams, 50);

    const [rows, countRows] = await prisma.$transaction([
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
        LIMIT ${limit} OFFSET ${skip}
      `),
      prisma.$queryRaw<Array<{ total: number }>>(Prisma.sql`
        SELECT COUNT(*)::int AS "total"
        FROM "Product" p
        WHERE p."businessId" = ${businessId}
          AND p."isArchived" = false
          AND p."quantity" <= p."lowStockThreshold"
      `),
    ]);

    const totalProducts = Number(countRows[0]?.total ?? 0);

    const products = rows.map((row) => ({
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
    }));

    return NextResponse.json({
      data: products,
      pagination: {
        currentPage: page,
        pageSize: limit,
        totalProducts,
        totalPages: Math.ceil(totalProducts / limit),
      },
    });
  } catch (error) {
    console.error("GET /api/inventory/low-stock:", error);

    return NextResponse.json(
      { message: "Unable to retrieve low-stock products" },
      { status: 500 },
    );
  }
}
