
import { NextResponse } from "next/server";
import { Prisma } from "@/generated/prisma/client";
import prisma from "@/lib/prisma";
import { createSaleSchema } from "@/lib/validations/sale";
import { getAuthenticatedBusiness, authError } from "@/lib/auth-guard";

const VAT_RATE = new Prisma.Decimal("0.075");
const SALE_STATUSES = ["COMPLETED", "PENDING", "REFUNDED"] as const;
const PAYMENT_METHODS = ["CARD", "CASH", "TRANSFER"] as const;

const saleInclude = {
  items: {
    include: {
      product: {
        select: {
          id: true,
          name: true,
          sku: true,
        },
      },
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

    const page = Math.max(1, Number(searchParams.get("page")) || 1);
    const limit = Math.min(
      100,
      Math.max(1, Number(searchParams.get("limit")) || 10),
    );
    const skip = (page - 1) * limit;

    const statusParam = searchParams.get("status");
    const paymentMethodParam = searchParams.get("paymentMethod");
    const search = searchParams.get("search")?.trim();
    const startDateParam = searchParams.get("startDate");
    const endDateParam = searchParams.get("endDate");

    if (statusParam && !SALE_STATUSES.includes(statusParam as (typeof SALE_STATUSES)[number])) {
      return NextResponse.json(
        { message: "Invalid status filter" },
        { status: 400 },
      );
    }

    if (
      paymentMethodParam &&
      !PAYMENT_METHODS.includes(paymentMethodParam as (typeof PAYMENT_METHODS)[number])
    ) {
      return NextResponse.json(
        { message: "Invalid paymentMethod filter" },
        { status: 400 },
      );
    }

    const createdAt: Prisma.DateTimeFilter = {};

    if (startDateParam) {
      const startDate = new Date(startDateParam);
      if (Number.isNaN(startDate.getTime())) {
        return NextResponse.json(
          { message: "Invalid startDate" },
          { status: 400 },
        );
      }
      createdAt.gte = startDate;
    }

    if (endDateParam) {
      const endDate = new Date(endDateParam);
      if (Number.isNaN(endDate.getTime())) {
        return NextResponse.json(
          { message: "Invalid endDate" },
          { status: 400 },
        );
      }
      const isDateOnly = /^\d{4}-\d{2}-\d{2}$/.test(endDateParam);
      if (isDateOnly) {
        endDate.setUTCHours(23, 59, 59, 999);
      }
      createdAt.lte = endDate;
    }

    const where: Prisma.SaleWhereInput = {
      businessId,
      ...(statusParam ? { status: statusParam as (typeof SALE_STATUSES)[number] } : {}),
      ...(paymentMethodParam
        ? { paymentMethod: paymentMethodParam as (typeof PAYMENT_METHODS)[number] }
        : {}),
      ...(search ? { customerName: { contains: search, mode: "insensitive" } } : {}),
      ...(Object.keys(createdAt).length > 0 ? { createdAt } : {}),
    };

    const [sales, totalSales] = await prisma.$transaction([
      prisma.sale.findMany({
        where,
        include: saleInclude,
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
      }),
      prisma.sale.count({ where }),
    ]);

    return NextResponse.json({
      data: sales,
      pagination: {
        currentPage: page,
        pageSize: limit,
        totalSales,
        totalPages: Math.ceil(totalSales / limit),
      },
    });
  } catch (error) {
    console.error("GET /api/sales:", error);

    return NextResponse.json(
      { message: "Unable to retrieve sales" },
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

    const result = createSaleSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { message: "Validation failed", errors: result.error.issues },
        { status: 400 },
      );
    }

    const { customerName, items, paymentMethod, amountPaid } = result.data;

    // Combine duplicate product IDs into a single sale line.
    const quantities = new Map<string, number>();

    for (const item of items) {
      quantities.set(
        item.productId,
        (quantities.get(item.productId) ?? 0) + item.quantity,
      );
    }

    const saleItems = Array.from(quantities, ([productId, quantity]) => ({
      productId,
      quantity,
    }));

    const sale = await prisma.$transaction(
      async (tx) => {
        const products = await tx.product.findMany({
          where: {
            id: { in: saleItems.map((item) => item.productId) },
            businessId,
            isArchived: false,
          },
          select: {
            id: true,
            name: true,
            price: true,
            quantity: true,
          },
        });

        if (products.length !== saleItems.length) {
          throw new Error("PRODUCTS_UNAVAILABLE");
        }

        const productMap = new Map(
          products.map((product) => [product.id, product]),
        );

        // Check stock and calculate the subtotal using database prices.
        let subtotal = new Prisma.Decimal(0);

        const calculatedItems = saleItems.map((item) => {
          const product = productMap.get(item.productId)!;

          if (product.quantity < item.quantity) {
            throw new Error(`INSUFFICIENT_STOCK:${product.name}`);
          }

          const lineSubtotal = product.price.mul(item.quantity);
          subtotal = subtotal.plus(lineSubtotal);

          return {
            productId: product.id,
            productName: product.name,
            quantity: item.quantity,
            unitPrice: product.price,
            subtotal: lineSubtotal,
          };
        });

        const vatAmount = subtotal.mul(VAT_RATE).toDecimalPlaces(2);
        const totalAmount = subtotal.plus(vatAmount);

        const paid = amountPaid === undefined
          ? totalAmount
          : new Prisma.Decimal(amountPaid).toDecimalPlaces(2);

        const status =
          paid.greaterThanOrEqualTo(totalAmount)
            ? "COMPLETED"
            : "PENDING";

        // Create the sale and its item records.
        const createdSale = await tx.sale.create({
          data: {
            businessId,
            customerName: customerName?.trim() || "Walk-in customer",
            subtotal,
            vatAmount,
            totalAmount,
            amountPaid: paid,
            paymentMethod,
            status,
            items: {
              create: calculatedItems.map((item) => ({
                productId: item.productId,
                quantity: item.quantity,
                unitPrice: item.unitPrice,
                subtotal: item.subtotal,
              })),
            },
          },
          include: {
            items: {
              include: {
                product: {
                  select: {
                    id: true,
                    name: true,
                    sku: true,
                  },
                },
              },
            },
          },
        });

        // Deduct stock. The quantity condition makes each deduction atomic.
        for (const item of calculatedItems) {
          const updated = await tx.product.updateMany({
            where: {
              id: item.productId,
              businessId,
              isArchived: false,
              quantity: { gte: item.quantity },
            },
            data: {
              quantity: { decrement: item.quantity },
            },
          });

          if (updated.count !== 1) {
            throw new Error(`INSUFFICIENT_STOCK:${item.productName}`);
          }
        }

        // Record the stock deductions in the inventory ledger.
        await tx.inventoryMovement.createMany({
          data: calculatedItems.map((item) => ({
            businessId,
            productId: item.productId,
            saleId: createdSale.id,
            type: "OUT",
            reason: "SALE",
            quantity: item.quantity,
            note: `Sale ${createdSale.id}`,
          })),
        });

        return createdSale;
      },
      {
        isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
      },
    );

    return NextResponse.json({ data: sale }, { status: 201 });
  } catch (error) {
    console.error("POST /api/sales:", error);

    if (error instanceof Error) {
      if (error.message === "PRODUCTS_UNAVAILABLE") {
        return NextResponse.json(
          { message: "One or more products are unavailable." },
          { status: 400 },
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
      (error.code === "P2034")
    ) {
      return NextResponse.json(
        { message: "The sale conflicted with another transaction. Please retry." },
        { status: 409 },
      );
    }

    return NextResponse.json(
      { message: "Unable to record sale" },
      { status: 500 },
    );
  }
}
