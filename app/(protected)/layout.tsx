import AppShell from "@/components/layout/AppShell";
import { requirePageAuth } from "@/lib/page-auth";

export const instant = false;

export default async function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Authoritative server-side session validation; proxy.ts is only optimistic.
  const { identity } = await requirePageAuth();

  return <AppShell identity={identity}>{children}</AppShell>;
}
