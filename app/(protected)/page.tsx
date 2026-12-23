import {
  Box,
  Layers,
  ReceiptText,
  ShoppingCart,
  TriangleAlert,
  TrendingUp,
  type LucideIcon,
} from "lucide-react";
import DashboardOverview from "@/components/dashboard/DashboardOverview";
import LowStockProducts from "@/components/dashboard/LowStockProducts";
import RecentSales from "@/components/dashboard/RecentSales";
import RecentInventoryMovements from "@/components/dashboard/RecentInventoryMovements";
import StatCard from "@/components/dashboard/StatCard";
import RevenueChart from "@/components/reports/RevenueChart";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { getDashboardData } from "@/lib/dashboard";
import { requirePageAuth } from "@/lib/page-auth";

export const instant = false;

export default async function Home() {
  await connection();

  const { businessId } = await requirePageAuth();

  if (!businessId) {
    notFound();
  }

  const data = await getDashboardData(businessId);
  const { stats } = data;

  const statCards: {
    title: string;
    value: number;
    description: string;
    icon: LucideIcon;
    trend?: number;
    positive?: boolean;
    money?: boolean;
    accent: "violet" | "sky" | "emerald" | "amber";
  }[] = [
    {
      title: "Total Products",
      value: stats.totalProducts,
      description: `${stats.totalUnits} units in stock`,
      icon: Box,
      accent: "violet",
    },
    {
      title: "Inventory Value",
      value: stats.inventoryValue,
      description: "Valuation at selling prices",
      icon: Layers,
      accent: "sky",
      money: true,
    },
    {
      title: "Total Revenue",
      value: stats.totalRevenue,
      description: `${stats.completedSalesCount} completed sales`,
      icon: TrendingUp,
      accent: "emerald",
      money: true,
    },
    {
      title: "Total Sales",
      value: stats.totalSalesCount,
      description: "All-time transactions",
      icon: ReceiptText,
      accent: "violet",
    },
    {
      title: "Today Sales",
      value: stats.todayRevenue,
      description: `${stats.todaySalesCount} completed today`,
      icon: ShoppingCart,
      accent: "emerald",
      money: true,
      trend: stats.todayRevenueGrowthPercent ?? undefined,
    },
    {
      title: "Low Stock Items",
      value: stats.lowStockCount,
      description: `${stats.outOfStockCount} out of stock`,
      icon: TriangleAlert,
      accent: "amber",
    },
  ];

  return (
    <div className="flex h-full w-full flex-col gap-4">
      <DashboardOverview userName={data.user?.name ?? data.user?.email ?? null} />

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {statCards.map((stat, index) => (
          <StatCard key={stat.title} {...stat} delay={index * 70} />
        ))}
      </section>

      <section className="grid grid-cols-1 gap-4 xl:grid-cols-5">
        <div className="xl:col-span-3">
          <RecentSales sales={data.recentSales} />
        </div>
        <div className="xl:col-span-2">
          <LowStockProducts products={data.lowStockProducts} />
        </div>
      </section>

      <section className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <RevenueChart series={data.salesTrend} />
        <RecentInventoryMovements movements={data.recentMovements} />
      </section>
    </div>
  );
}
