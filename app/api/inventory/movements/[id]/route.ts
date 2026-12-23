import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthenticatedBusiness, authError } from "@/lib/auth-guard";

type RouteContext = {
  params: Promise<{ id: string }>;
};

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

export async function GET(request: Request, { params }: RouteContext) {
  try {
    const context = await getAuthenticatedBusiness(request.headers);

    if ("error" in context && context.error) {
      return authError(context.error);
    }

    const businessId = context.businessId;

    const { id } = await params;

    const movement = await prisma.inventoryMovement.findFirst({
      where: {
        id,
        businessId,
      },
      include: movementInclude,
    });

    if (!movement) {
      return NextResponse.json(
        { message: "Inventory movement not found" },
        { status: 404 },
      );
    }

    return NextResponse.json({ data: movement }, { status: 200 });
  } catch (error) {
    console.error("GET /api/inventory/movements/[id]:", error);

    return NextResponse.json(
      { message: "Unable to retrieve inventory movement" },
      { status: 500 },
    );
  }
}

export async function PATCH() {
  return NextResponse.json(
    {
      message:
        "Historical inventory movements cannot be edited. Record a new adjustment movement instead.",
    },
    { status: 405 },
  );
}

export async function DELETE() {
  return NextResponse.json(
    {
      message:
        "Historical inventory movements cannot be deleted. Record a reversing adjustment movement instead.",
    },
    { status: 405 },
  );
}
