
import { NextResponse } from "next/server";
import { Prisma } from "@/generated/prisma/client";
import prisma from "@/lib/prisma";
import { getAuthenticatedBusiness, authError } from "@/lib/auth-guard";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function POST(
  request: Request,
  { params }: RouteContext,
) {
  try {
    const context = await getAuthenticatedBusiness(request.headers);

    if ("error" in context && context.error) {
      return authError(context.error);
    }

    const businessId = context.businessId;

    const { id } = await params;

    const refundedSale = await prisma.$transaction(
      async (tx) => {
        const sale = await tx.sale.findFirst({
          where: {
            id,
            businessId,
          },
          include: {
            items: true,
          },
        });

        if (!sale) {
          throw new Error("SALE_NOT_FOUND");
        }

        if (sale.status === "REFUNDED") {
          throw new Error("SALE_ALREADY_REFUNDED");
        }

        // Only allow a sale to be refunded once.
        const updated = await tx.sale.updateMany({
          where: {
            id,
            businessId,
            status: {
              in: ["COMPLETED", "PENDING"],
            },
          },
          data: {
            status: "REFUNDED",
          },
        });

        if (updated.count !== 1) {
          throw new Error("SALE_ALREADY_REFUNDED");
        }

        // Restore the quantities sold.
        for (const item of sale.items) {
          const restored = await tx.product.updateMany({
            where: {
              id: item.productId,
              businessId,
            },
            data: {
              quantity: {
                increment: item.quantity,
              },
            },
          });

          if (restored.count !== 1) {
            throw new Error("PRODUCT_RESTORE_FAILED");
          }
        }

        // Record stock returns in the inventory ledger.
        await tx.inventoryMovement.createMany({
          data: sale.items.map((item) => ({
            businessId,
            productId: item.productId,
            saleId: sale.id,
            type: "IN",
            reason: "RETURN",
            quantity: item.quantity,
            note: `Refund for sale ${sale.id}`,
          })),
        });

        return tx.sale.findUniqueOrThrow({
          where: { id: sale.id },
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
      },
      {
        isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
      },
    );

    return NextResponse.json(
      {
        message: "Sale refunded successfully",
        data: refundedSale,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("POST /api/sales/[id]/refund:", error);

    if (error instanceof Error) {
      if (error.message === "SALE_NOT_FOUND") {
        return NextResponse.json(
          { message: "Sale not found" },
          { status: 404 },
        );
      }

      if (error.message === "SALE_ALREADY_REFUNDED") {
        return NextResponse.json(
          { message: "This sale has already been refunded." },
          { status: 409 },
        );
      }

      if (error.message === "PRODUCT_RESTORE_FAILED") {
        return NextResponse.json(
          { message: "Unable to restore product inventory." },
          { status: 409 },
        );
      }
    }

    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2034"
    ) {
      return NextResponse.json(
        { message: "A conflicting transaction occurred. Please retry." },
        { status: 409 },
      );
    }

    return NextResponse.json(
      { message: "Unable to refund sale" },
      { status: 500 },
    );
  }
}
