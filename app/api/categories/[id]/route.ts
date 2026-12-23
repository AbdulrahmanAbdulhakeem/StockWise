import { Prisma } from "@/generated/prisma/client";
import prisma from "@/lib/prisma";
import { updateCategorySchema } from "@/lib/validations/category";
import { NextResponse } from "next/server";
import { getAuthenticatedBusiness, authError } from "@/lib/auth-guard";

type RouteContext = {
  params: Promise<{ id: string }>;
};

const categoryInclude = {
  _count: {
    select: { products: true },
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

    const category = await prisma.category.findFirst({
      where: { id, businessId },
      include: categoryInclude,
    });

    if (!category) {
      return NextResponse.json(
        { message: "Category not found" },
        { status: 404 },
      );
    }

    return NextResponse.json({ data: category }, { status: 200 });
  } catch (error) {
    console.error("GET /api/categories/[id]:", error);

    return NextResponse.json(
      { message: "Unable to retrieve category" },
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

    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { message: "Invalid JSON body" },
        { status: 400 },
      );
    }

    const result = updateCategorySchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { message: "Validation failed", errors: result.error.issues },
        { status: 400 },
      );
    }

    const updatedCategory = await prisma.category.updateMany({
      where: { id, businessId },
      data: result.data,
    });

    if (updatedCategory.count === 0) {
      return NextResponse.json(
        { message: "Category not found" },
        { status: 404 },
      );
    }

    const category = await prisma.category.findFirst({
      where: { id, businessId },
      include: categoryInclude,
    });

    return NextResponse.json({ data: category }, { status: 200 });
  } catch (error) {
    console.error("PATCH /api/categories/[id]:", error);

    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return NextResponse.json(
        { message: "A category with this name already exists" },
        { status: 409 },
      );
    }

    return NextResponse.json(
      { message: "Unable to update category" },
      { status: 500 },
    );
  }
}

export async function DELETE(request: Request, { params }: RouteContext) {
  try {
    const context = await getAuthenticatedBusiness(request.headers);

    if ("error" in context && context.error) {
      return authError(context.error);
    }

    const businessId = context.businessId;

    const { id } = await params;

    const deletedCategory = await prisma.category.deleteMany({
      where: { id, businessId },
    });

    if (deletedCategory.count === 0) {
      return NextResponse.json(
        { message: "Category not found" },
        { status: 404 },
      );
    }

    return NextResponse.json(
      { message: "Category has been removed" },
      { status: 200 },
    );
  } catch (error) {
    console.error("DELETE /api/categories/[id]:", error);

    return NextResponse.json(
      { message: "Unable to remove category" },
      { status: 500 },
    );
  }
}
