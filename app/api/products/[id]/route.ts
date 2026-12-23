import { Prisma } from "@/generated/prisma/client";
import prisma from "@/lib/prisma";
import { updateProductSchema } from "@/lib/validations/product";
import { NextResponse } from "next/server";
import { getAuthenticatedBusiness, authError } from "@/lib/auth-guard";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(request: Request, { params }: RouteContext) {
  try {
    const context = await getAuthenticatedBusiness(request.headers);

    if ("error" in context && context.error) {
      return authError(context.error);
    }

    const businessId = context.businessId;

    const { id } = await params;

    const product = await prisma.product.findFirst({
      where: {
        id,
        businessId,
        isArchived:false
      },
    });

    if (!product) {
      return NextResponse.json(
        { message: "Product not found" },
        { status: 404 },
      );
    }

    return NextResponse.json({ data: product }, { status: 200 });
  } catch (error) {
    console.error("GET /api/products/[id]:", error);

    return NextResponse.json(
      { message: "Unable to retrieve product" },
      { status: 500 },
    );
  }
}


export async function PATCH(request: Request, { params }: RouteContext) {
  try {
    const context = await getAuthenticatedBusiness(request.headers);

    if ("error" in context && context.error) {
      return authError(context.error);
    }

    const businessId = context.businessId;

    const { id } = await params;
    const body = await request.json();

    const result = updateProductSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { message: "Validation Failed", errors: result.error.issues },
        { status: 400 },
      );
    }

    const updatedProduct = await prisma.product.updateMany({
      where: {
        id,
        businessId,
        isArchived:false
      },
      data: {
        ...result.data,
      },
    });

    if (updatedProduct.count === 0) {
      return NextResponse.json(
        { message: "Product not found" },
        { status: 404 },
      );
    }

    const product = await prisma.product.findFirst({
      where: {
        id,
        businessId,
      },
    });

    return NextResponse.json({ data: product }, { status: 200 });

  } catch (error) {
    console.error("PATCH /api/products/[id]:", error);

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
      { message: "Unable to update product" },
      { status: 500 },
    );
  }
}


export async function DELETE(request:Request,{params}:RouteContext) {
   try {
    const context = await getAuthenticatedBusiness(request.headers);

    if ("error" in context && context.error) {
      return authError(context.error);
    }

    const businessId = context.businessId;

    const { id } = await params;

    const updatedProduct = await prisma.product.updateMany({
      where: {
        id,
        businessId,
        isArchived:false
      },
      data: {
        isArchived:true
      },
    });

    if (updatedProduct.count === 0) {
      return NextResponse.json(
        { message: "Product not found" },
        { status: 404 },
      );
    }

    return NextResponse.json(
        {message:"Product has been removed"},
        {status:200}
    )
   } catch (error) {
     console.error("DELETE /api/products/[id]:", error);

    return NextResponse.json(
      { message: "Unable to remove product" },
      { status: 500 },
    );
   }
}