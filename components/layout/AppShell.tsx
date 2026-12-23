"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import type { AppIdentity } from "@/lib/app-data";
import SideBar from "@/components/layout/Sidebar";
import Navbar from "@/components/layout/Navbar";

export default function AppShell({
  children,
  identity,
}: {
  children: React.ReactNode;
  identity: AppIdentity;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex h-screen overflow-hidden">
      <div className="hidden lg:flex">
        <SideBar identity={identity} />
      </div>

      <div
        className={cn(
          "fixed inset-0 z-50 lg:hidden",
          mobileOpen ? "pointer-events-auto" : "pointer-events-none",
        )}
        inert={!mobileOpen}
      >
        <div
          onClick={() => setMobileOpen(false)}
          className={cn(
            "absolute inset-0 bg-black/40 backdrop-blur-sm transition-opacity duration-300",
            mobileOpen ? "opacity-100" : "opacity-0",
          )}
        />
        <div
          className={cn(
            "absolute inset-y-0 left-0 shadow-2xl transition-transform duration-300",
            mobileOpen ? "translate-x-0" : "-translate-x-full",
          )}
        >
          <SideBar
            identity={identity}
            onNavigate={() => setMobileOpen(false)}
          />
        </div>
      </div>

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <Navbar
          identity={identity}
          onMenuClick={() => setMobileOpen(true)}
        />
        <main className="bg-mesh flex min-h-0 flex-1 flex-col overflow-y-auto">
          <div className="mx-auto flex h-full w-full max-w-[1600px] flex-col px-4 py-3 sm:px-5 sm:py-4 lg:px-6 lg:py-5">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
