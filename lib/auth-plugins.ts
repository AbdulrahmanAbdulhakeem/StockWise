import { createAuthMiddleware } from "better-auth/api";
import type { BetterAuthPlugin } from "better-auth";
import prisma from "@/lib/prisma";

type RegisteredUser = {
  id?: string;
  name?: string | null;
  email?: string | null;
};

const titleCase = (value: string) =>
  value
    .split(/\s+/)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");

/** A readable default that can be renamed later in Settings. */
const deriveBusinessName = (user: RegisteredUser) => {
  const name = user.name?.trim();
  if (name) return `${name}'s Business`;

  const emailLocalPart = user.email?.split("@")[0];
  if (emailLocalPart) {
    const fromEmail = titleCase(
      emailLocalPart.replace(/[._+-]+/g, " ").trim(),
    );
    if (fromEmail) return `${fromEmail}'s Business`;
  }

  return "My Business";
};

/**
 * Give every newly registered user their own business.
 *
 * This is an endpoint-level after hook: it only runs for successful email
 * sign-ups and reads the user from Better Auth's authenticated context, never
 * from client-supplied `userId` / `businessId` fields.
 */
export const createBusinessOnSignUp = {
  id: "create-business-on-sign-up",
  hooks: {
    after: [
      {
        matcher(ctx) {
          return ctx.path === "/sign-up/email";
        },
        handler: createAuthMiddleware(async (ctx) => {
          const sessionUser = ctx.context.newSession?.user as
            | RegisteredUser
            | undefined;
          const returned = ctx.context.returned as
            | { user?: RegisteredUser }
            | undefined;
          const user = sessionUser ?? returned?.user;

          if (!user?.id) return;

          await prisma.business.upsert({
            where: { userId: user.id },
            create: {
              userId: user.id,
              name: deriveBusinessName(user),
            },
            // Preserve the one-to-one relationship and any name already
            // configured in Settings: an existing business is left untouched.
            update: {},
          });
        }),
      },
    ],
  },
} satisfies BetterAuthPlugin;
