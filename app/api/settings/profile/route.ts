import { NextResponse } from "next/server";
import { Prisma } from "@/generated/prisma/client";
import prisma from "@/lib/prisma";
import { updateProfileSchema } from "@/lib/validations/settings";
import { getAuthenticatedBusiness, authError } from "@/lib/auth-guard";

const profileSelect = {
  id: true,
  name: true,
  email: true,
  createdAt: true,
  updatedAt: true,
} as const;

const getBusinessUserId = async (businessId: string) => {
  const business = await prisma.business.findUnique({
    where: { id: businessId },
    select: { userId: true },
  });

  return business?.userId ?? null;
};

export async function GET(request: Request) {
  try {
    const context = await getAuthenticatedBusiness(request.headers);

    if ("error" in context && context.error) {
      return authError(context.error);
    }

    const businessId = context.businessId;

    const userId = await getBusinessUserId(businessId);

    if (!userId) {
      return NextResponse.json(
        { message: "Business not found" },
        { status: 404 },
      );
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: profileSelect,
    });

    if (!user) {
      return NextResponse.json({ message: "User not found" }, { status: 404 });
    }

    return NextResponse.json({ data: user }, { status: 200 });
  } catch (error) {
    console.error("GET /api/settings/profile:", error);

    return NextResponse.json(
      { message: "Unable to retrieve profile" },
      { status: 500 },
    );
  }
}

export async function PATCH(request: Request) {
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

    const result = updateProfileSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { message: "Validation failed", errors: result.error.issues },
        { status: 400 },
      );
    }

    const userId = await getBusinessUserId(businessId);

    if (!userId) {
      return NextResponse.json(
        { message: "Business not found" },
        { status: 404 },
      );
    }

    const user = await prisma.user.update({
      where: { id: userId },
      data: result.data,
      select: profileSelect,
    });

    return NextResponse.json({ data: user }, { status: 200 });
  } catch (error) {
    console.error("PATCH /api/settings/profile:", error);

    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return NextResponse.json(
        { message: "A user with this email already exists." },
        { status: 409 },
      );
    }

    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2025"
    ) {
      return NextResponse.json({ message: "User not found" }, { status: 404 });
    }

    return NextResponse.json(
      { message: "Unable to update profile" },
      { status: 500 },
    );
  }
}
