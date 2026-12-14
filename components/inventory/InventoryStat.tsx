import {
  Box,
  Handbag,
  Repeat,
  TriangleAlert,
  type LucideIcon,
} from "lucide-react";
import StatCard from "@/components/dashboard/StatCard";
import type { InventorySummary } from "@/lib/types";

interface Stat {
  title: string;
  value: number;
  description: string;
  icon: LucideIcon;
  accent: "violet" | "sky" | "emerald" | "amber";
  money?: boolean;
}

interface InventoryStatProps {
  summary: InventorySummary;
}

const InventoryStat = ({ summary }: InventoryStatProps) => {
  const stats: Stat[] = [
    {
      title: "Total Stock Value",
      value: summary.totalStockValue,
      description: "Current valuation",
      icon: Box,
      accent: "sky",
      money: true,
    },
    {
      title: "Total Products",
      value: summary.totalProducts,
      description: "In catalogue",
      icon: Handbag,
      accent: "violet",
    },
    {
      title: "Low Stock Items",
      value: summary.lowStockCount,
      description: "Needs restocking",
      icon: TriangleAlert,
      accent: "amber",
    },
    {
      title: "Stock Movements",
      value: summary.movementCount,
      description: "Recorded activity",
      icon: Repeat,
      accent: "emerald",
    },
  ];

  return (
    <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat, index) => (
        <StatCard key={stat.title} {...stat} delay={index * 70} />
      ))}
    </section>
  );
};

export default InventoryStat;
