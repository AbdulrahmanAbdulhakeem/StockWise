import { NextResponse } from "next/server";
import { Prisma } from "@/generated/prisma/client";
import prisma from "@/lib/prisma";
import { updateBusinessSchema } from "@/lib/validations/settings";

const businessSelect = {
  id: true,
  name: true,
  currency: true,
  address: true,
  phone: true,
  taxId: true,
  createdAt: true,
  updatedAt: true,
} as const;

export async function GET() {
  try {
    const businessId = process.env.DEV_BUSINESS_ID;

    if (!businessId) {
      return NextResponse.json(
        { message: "Business ID is not configured" },
        { status: 500 },
      );
    }

    const business = await prisma.business.findUnique({
      where: { id: businessId },
      select: businessSelect,
    });

    if (!business) {
      return NextResponse.json(
        { message: "Business not found" },
        { status: 404 },
      );
    }

    return NextResponse.json({ data: business }, { status: 200 });
  } catch (error) {
    console.error("GET /api/settings/business:", error);

    return NextResponse.json(
      { message: "Unable to retrieve business settings" },
      { status: 500 },
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const businessId = process.env.DEV_BUSINESS_ID;

    if (!businessId) {
      return NextResponse.json(
        { message: "Business ID is not configured" },
        { status: 500 },
      );
    }

    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { message: "Invalid JSON body" },
        { status: 400 },
      );
    }

    const result = updateBusinessSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { message: "Validation failed", errors: result.error.issues },
        { status: 400 },
      );
    }

    const updated = await prisma.business.updateMany({
      where: { id: businessId },
      data: result.data,
    });

    if (updated.count === 0) {
      return NextResponse.json(
        { message: "Business not found" },
        { status: 404 },
      );
    }

    const business = await prisma.business.findUnique({
      where: { id: businessId },
      select: businessSelect,
    });

    return NextResponse.json({ data: business }, { status: 200 });
  } catch (error) {
    console.error("PATCH /api/settings/business:", error);

    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2025"
    ) {
      return NextResponse.json(
        { message: "Business not found" },
        { status: 404 },
      );
    }

    return NextResponse.json(
      { message: "Unable to update business settings" },
      { status: 500 },
    );
  }
}
