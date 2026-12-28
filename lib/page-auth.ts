import { cache } from "react";
import { headers } from "next/headers";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import type { AppIdentity } from "@/lib/app-data";

export interface PageAuth {
  userId: string;
  businessId: string;
  identity: AppIdentity;
}

/**
 * Authoritative server-side session check for protected App Router pages.
 * Cached per request so the layout and the page share one session lookup.
 * Never trusts client-provided auth state.
 */
export const requirePageAuth = cache(async (): Promise<PageAuth> => {
  // Stop prerendering so auth checks and redirects happen before streaming.
  await connection();

  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/login");
  }

  // Self-heal: ensure the authenticated user always owns a business workspace.
  // This covers legacy accounts created before auto-business creation existed.
  const fallbackName =
    session.user.name?.trim() ? `${session.user.name.trim()}'s Business` : "My Business";

  const business = await prisma.business.upsert({
    where: { userId: session.user.id },
    create: {
      userId: session.user.id,
      name: fallbackName,
    },
    update: {},
    select: {
      id: true,
      name: true,
      user: { select: { name: true } },
    },
  });

  return {
    userId: session.user.id,
    businessId: business.id,
    identity: {
      userName: business.user.name ?? session.user.name ?? null,
      userEmail: session.user.email,
      businessName: business.name,
    },
  };
});

/**
 * Session check for guest-only pages (/login, /register).
 * Returns the authenticated user ID, or null when logged out.
 */
export const getOptionalPageSession = cache(async () => {
  await connection();

  const session = await auth.api.getSession({
    headers: await headers(),
  });

  return session ? { userId: session.user.id } : null;
});
