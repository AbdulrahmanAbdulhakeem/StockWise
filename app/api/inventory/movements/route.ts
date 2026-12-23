import { NextResponse } from "next/server";
import { Prisma } from "@/generated/prisma/client";
import prisma from "@/lib/prisma";
import { parseOptionalDateRange, parsePagination } from "@/lib/api";
import { createStockMovementSchema } from "@/lib/validations/inventory";
import { getAuthenticatedBusiness, authError } from "@/lib/auth-guard";

const MOVEMENT_TYPES = ["IN", "OUT"] as const;
const MOVEMENT_REASONS = [
  "RESTOCK",
  "SALE",
  "FAULTY",
  "MISSING",
  "RETURN",
  "ADJUSTMENT",
] as const;

const movementInclude = {
  product: {
    select: {
      id: true,
      name: true,
      sku: true,
      isArchived: true,
      quantity: true,
    },
  },
  sale: {
    select: {
      id: true,
      customerName: true,
      status: true,
    },
  },
} as const;

export async function GET(request: Request) {
  try {
    const context = await getAuthenticatedBusiness(request.headers);

    if ("error" in context && context.error) {
      return authError(context.error);
    }

    const businessId = context.businessId;

    const { searchParams } = new URL(request.url);
    const { page, limit, skip } = parsePagination(searchParams, 10);

    const productId = searchParams.get("productId")?.trim() || undefined;
    const typeParam = searchParams.get("type");
    const reasonParam = searchParams.get("reason");
    const startDateParam = searchParams.get("startDate");
    const endDateParam = searchParams.get("endDate");

    if (
      typeParam &&
      !MOVEMENT_TYPES.includes(typeParam as (typeof MOVEMENT_TYPES)[number])
    ) {
      return NextResponse.json(
        { message: "Invalid type filter" },
        { status: 400 },
      );
    }

    if (
      reasonParam &&
      !MOVEMENT_REASONS.includes(
        reasonParam as (typeof MOVEMENT_REASONS)[number],
      )
    ) {
      return NextResponse.json(
        { message: "Invalid reason filter" },
        { status: 400 },
      );
    }

    const dateRange = parseOptionalDateRange(startDateParam, endDateParam);

    if (!dateRange.ok) {
      return NextResponse.json(
        { message: dateRange.message },
        { status: 400 },
      );
    }

    const createdAt: Prisma.DateTimeFilter = {};

    if (dateRange.start) {
      createdAt.gte = dateRange.start;
    }

    if (dateRange.end) {
      createdAt.lte = dateRange.end;
    }

    const where: Prisma.InventoryMovementWhereInput = {
      businessId,
      ...(productId ? { productId } : {}),
      ...(typeParam
        ? { type: typeParam as (typeof MOVEMENT_TYPES)[number] }
        : {}),
      ...(reasonParam
        ? { reason: reasonParam as (typeof MOVEMENT_REASONS)[number] }
        : {}),
      ...(Object.keys(createdAt).length > 0 ? { createdAt } : {}),
    };

    const [movements, totalMovements] = await prisma.$transaction([
      prisma.inventoryMovement.findMany({
        where,
        include: movementInclude,
        skip,
        take: limit,
        orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      }),
      prisma.inventoryMovement.count({ where }),
    ]);

    return NextResponse.json({
      data: movements,
      pagination: {
        currentPage: page,
        pageSize: limit,
        totalMovements,
        totalPages: Math.ceil(totalMovements / limit),
      },
    });
  } catch (error) {
    console.error("GET /api/inventory/movements:", error);

    return NextResponse.json(
      { message: "Unable to retrieve inventory movements" },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    const context = await getAuthenticatedBusiness(request.headers);

    if ("error" in context && context.error) {
      return authError(context.error);
    }

    const businessId = context.businessId;

    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { message: "Invalid JSON body" },
        { status: 400 },
      );
    }

    const result = createStockMovementSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { message: "Validation failed", errors: result.error.issues },
        { status: 400 },
      );
    }

    const { productId, type, reason, quantity, note } = result.data;

    const movement = await prisma.$transaction(
      async (tx) => {
        const product = await tx.product.findFirst({
          where: {
            id: productId,
            businessId,
          },
          select: {
            id: true,
            name: true,
            isArchived: true,
          },
        });

        if (!product) {
          throw new Error("PRODUCT_NOT_FOUND");
        }

        if (product.isArchived) {
          throw new Error("PRODUCT_ARCHIVED");
        }

        if (type === "OUT") {
          const updated = await tx.product.updateMany({
            where: {
              id: product.id,
              businessId,
              isArchived: false,
              quantity: { gte: quantity },
            },
            data: {
              quantity: { decrement: quantity },
            },
          });

          if (updated.count !== 1) {
            throw new Error(`INSUFFICIENT_STOCK:${product.name}`);
          }
        } else {
          const updated = await tx.product.updateMany({
            where: {
              id: product.id,
              businessId,
              isArchived: false,
            },
            data: {
              quantity: { increment: quantity },
            },
          });

          if (updated.count !== 1) {
            throw new Error("PRODUCT_ARCHIVED");
          }
        }

        return tx.inventoryMovement.create({
          data: {
            businessId,
            productId: product.id,
            saleId: null,
            type,
            reason,
            quantity,
            note: note ?? null,
          },
          include: movementInclude,
        });
      },
      {
        isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
      },
    );

    return NextResponse.json({ data: movement }, { status: 201 });
  } catch (error) {
    console.error("POST /api/inventory/movements:", error);

    if (error instanceof Error) {
      if (error.message === "PRODUCT_NOT_FOUND") {
        return NextResponse.json(
          { message: "Product not found" },
          { status: 404 },
        );
      }

      if (error.message === "PRODUCT_ARCHIVED") {
        return NextResponse.json(
          { message: "Archived products cannot receive stock movements." },
          { status: 409 },
        );
      }

      if (error.message.startsWith("INSUFFICIENT_STOCK:")) {
        const productName = error.message.split(":")[1];

        return NextResponse.json(
          { message: `Insufficient stock for ${productName}.` },
          { status: 409 },
        );
      }
    }

    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2034"
    ) {
      return NextResponse.json(
        {
          message:
            "The movement conflicted with another transaction. Please retry.",
        },
        { status: 409 },
      );
    }

    return NextResponse.json(
      { message: "Unable to record stock movement" },
      { status: 500 },
    );
  }
}
