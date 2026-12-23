import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { categorySchema } from "@/lib/validations/category";
import { Prisma } from "@/generated/prisma/client";
import { getAuthenticatedBusiness, authError } from "@/lib/auth-guard";

const categoryInclude = {
  _count: {
    select: { products: true },
  },
} as const;

export async function GET(request: Request) {
  try {
    const context = await getAuthenticatedBusiness(request.headers);

    if ("error" in context && context.error) {
      return authError(context.error);
    }

    const businessId = context.businessId;

    const search = new URL(request.url).searchParams.get("search")?.trim();

    const where: Prisma.CategoryWhereInput = {
      businessId,
      ...(search
        ? { name: { contains: search, mode: "insensitive" as const } }
        : {}),
    };

    const categories = await prisma.category.findMany({
      where,
      include: categoryInclude,
      orderBy: { name: "asc" },
    });

    return NextResponse.json({ data: categories }, { status: 200 });
  } catch (error) {
    console.error("GET /api/categories:", error);

    return NextResponse.json(
      { message: "Unable to retrieve categories" },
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

    const result = categorySchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { message: "Validation failed", errors: result.error.issues },
        { status: 400 },
      );
    }

    const category = await prisma.category.create({
      data: {
        ...result.data,
        businessId,
      },
      include: categoryInclude,
    });

    return NextResponse.json({ data: category }, { status: 201 });
  } catch (error) {
    console.error("POST /api/categories:", error);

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
      { message: "Unable to create category" },
      { status: 500 },
    );
  }
}
