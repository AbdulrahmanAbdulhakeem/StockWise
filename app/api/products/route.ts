
import prisma from "@/lib/prisma";
import { productSchema } from "@/lib/validations/product";
import { Prisma } from "@/generated/prisma/client";
import { NextResponse } from "next/server";
import { getAuthenticatedBusiness, authError } from "@/lib/auth-guard";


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
      Math.max(1, Number(searchParams.get("limit") || 10)),
    );

    const skip = (page - 1) * limit;

    const [products, totalProducts] = await prisma.$transaction([
      prisma.product.findMany({
        where: {
          businessId,
          isArchived: false,
        },
        include: {
          category: {
            select: { id: true, name: true },
          },
        },
        skip,
        take: limit,
        orderBy: {
          createdAt: "desc",
        },
      }),
      prisma.product.count({
        where: { businessId, isArchived: false },
      }),
    ]);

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
    console.error("GET /api/products:", error);

    return NextResponse.json(
      { message: "Unable to retrieve products" },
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

    const result = productSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { message: "Validation failed", errors: result.error.issues },
        { status: 400 },
      );
    }

    if (result.data.categoryId) {
      const category = await prisma.category.findFirst({
        where: {
          id: result.data.categoryId,
          businessId,
        },
        select: { id: true },
      });

      if (!category) {
        return NextResponse.json(
          { message: "Category not found" },
          { status: 400 },
        );
      }
    }

    const product = await prisma.product.create({
      data: {
        ...result.data,
        businessId,
      },
      include: {
        category: {
          select: { id: true, name: true },
        },
      },
    });

    if (result.data.quantity > 0) {
      await prisma.inventoryMovement.create({
        data: {
          businessId,
          productId: product.id,
          type: "IN",
          reason: "RESTOCK",
          quantity: result.data.quantity,
          note: "Initial stock recorded when product was added.",
        },
      });
    }

    return NextResponse.json({ data: product }, { status: 201 });
  } catch (error) {
    console.error("POST /api/products:", error);

    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return NextResponse.json(
        { message: "A product with this SKU already exists." },
        { status: 409 },
      );
    }

    return NextResponse.json(
      { message: "Unable to create product" },
      { status: 500 },
    );
  }
}
