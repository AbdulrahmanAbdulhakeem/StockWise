
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthenticatedBusiness, authError } from "@/lib/auth-guard";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(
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

    const sale = await prisma.sale.findFirst({
      where: {
        id,
        businessId,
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
        inventoryMovements: {
          select: {
            id: true,
            type: true,
            reason: true,
            quantity: true,
            note: true,
            createdAt: true,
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

    if (!sale) {
      return NextResponse.json(
        { message: "Sale not found" },
        { status: 404 },
      );
    }

    return NextResponse.json({ data: sale }, { status: 200 });
  } catch (error) {
    console.error("GET /api/sales/[id]:", error);

    return NextResponse.json(
      { message: "Unable to retrieve sale details" },
      { status: 500 },
    );
  }
}
