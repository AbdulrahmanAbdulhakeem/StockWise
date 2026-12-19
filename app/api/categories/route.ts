import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { categorySchema } from "@/lib/validations/category";

export async function GET() {
  try {
    const businessId = process.env.DEV_BUSINESS_ID;

    if (!businessId) {
      return NextResponse.json(
        { message: "Business ID not configures" },
        { status: 500 },
      );
    }

    const categories = await prisma.category.findMany({
      where: {
        businessId,
      },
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
    const businessId = process.env.DEV_BUSINESS_ID;

    if (!businessId) {
      return NextResponse.json(
        { message: "Business ID not configures" },
        { status: 500 },
      );
    }

    const body = await request.json();
    const result = categorySchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { message: "Validation Failed", error: result.error.issues },
        { status: 400 },
      );
    }

    const category = await prisma.category.create({
      data: {
        ...result.data,
        businessId,
      },
    });

    return NextResponse.json({ data: category }, { status: 201 });
  } catch (error) {
     console.error("POST /api/categories:", error);
    
       
    
        return NextResponse.json(
          { message: "Unable to create category" },
          { status: 500 },
        );
  }
}
