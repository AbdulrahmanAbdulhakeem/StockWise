import DashboardOverview from "@/components/dashboard/DashboardOverview";
import LowStockProducts from "@/components/dashboard/LowStockProducts";
import RecentSales from "@/components/dashboard/RecentSales";
import StatCard from "@/components/dashboard/StatCard";
import {
  Box,
  Layers,
  ShoppingCart,
  TriangleAlert,
  type LucideIcon,
} from "lucide-react";

interface Stat {
  title: string;
  value: number;
  description: string;
  icon: LucideIcon;
  trend: number;
  positive?: boolean;
  money?: boolean;
  accent: "violet" | "sky" | "emerald" | "amber";
}

const stats: Stat[] = [
  {
    title: "Total Products",
    value: 128,
    trend: 12,
    description: "vs last month",
    icon: Box,
    accent: "violet",
  },
  {
    title: "Inventory Value",
    value: 2450000,
    trend: 8,
    description: "vs last month",
    icon: Layers,
    accent: "sky",
    money: true,
  },
  {
    title: "Today Sales",
    value: 120500,
    trend: 15,
    description: "vs yesterday",
    icon: ShoppingCart,
    accent: "emerald",
    money: true,
  },
  {
    title: "Low Stock Items",
    value: 7,
    trend: 22,
    positive: false,
    description: "vs last week",
    icon: TriangleAlert,
    accent: "amber",
  },
];

export default function Home() {
  return (
    <div className="flex h-full w-full flex-col gap-4">
      <DashboardOverview />

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat, index) => (
          <StatCard key={stat.title} {...stat} delay={index * 70} />
        ))}
      </section>

      <section className="grid grid-cols-1 gap-4 xl:grid-cols-5">
        <div className="xl:col-span-3">
          <RecentSales />
        </div>
        <div className="xl:col-span-2">
          <LowStockProducts />
        </div>
      </section>
    </div>
  );
}
