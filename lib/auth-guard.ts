import { NextResponse } from "next/server";
import { auth } from "./auth";
import prisma from "./prisma";

export async function getBusinessContexts(headers: Headers) {
  const session = await auth.api.getSession({
    headers,
  });

  if (!session) {
    return {
      error: "UNAUTHENTICATED" as const,
    };
  }

  const business = await prisma.business.findUnique({
    where: {
      id: session.user.id,
    },
    select: {
      id: true,
      userId: true,
    },
  });

  if (!business) {
    return {
      error: "BUSINESS_NOT_FOUND" as const,
    };
  }

  return {
    session,
    business,
  };
}

export function authError(
  error: "unauthorized" | "no_business",
) {
  return NextResponse.json(
    {
      message:
        error === "unauthorized"
          ? "Authentication required"
          : "No business associated with this account",
    },
    {
      status: error === "unauthorized" ? 401 : 403,
    },
  );
}

export async function getAuthenticatedBusiness(headers: Headers) {
  const session = await auth.api.getSession({ headers });

  if (!session) {
    return {
      error: "unauthorized" as const,
    };
  }

  const business = await prisma.business.findUnique({
    where: {
      userId: session.user.id,
    },
    select: {
      id: true,
    },
  });

  if (!business) {
    return {
      error: "no_business" as const,
    };
  }

  return {
    businessId: business.id,
  };
}