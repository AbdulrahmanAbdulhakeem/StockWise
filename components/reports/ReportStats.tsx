import {
  Boxes,
  ReceiptText,
  ShoppingBag,
  TrendingUp,
  type LucideIcon,
} from "lucide-react";
import StatCard from "@/components/dashboard/StatCard";
import type { SalesSummary } from "@/lib/types";

interface Stat {
  title: string;
  value: number;
  description: string;
  icon: LucideIcon;
  accent: "violet" | "sky" | "emerald" | "amber";
  money?: boolean;
  trend?: number;
  positive?: boolean;
}

interface ReportStatsProps {
  summary: SalesSummary;
  growth: number;
  inventoryValue: number;
}

const ReportStats = ({
  summary,
  growth,
  inventoryValue,
}: ReportStatsProps) => {
  const stats: Stat[] = [
    {
      title: "Revenue",
      value: summary.revenue,
      description: "vs previous period",
      trend: growth,
      positive: growth >= 0,
      icon: TrendingUp,
      accent: "emerald",
      money: true,
    },
    {
      title: "Sales Volume",
      value: summary.transactions,
      description: "Transactions in range",
      icon: ReceiptText,
      accent: "violet",
    },
    {
      title: "Avg Transaction",
      value: summary.averageOrderValue,
      description: "Per completed sale",
      icon: ShoppingBag,
      accent: "sky",
      money: true,
    },
    {
      title: "Inventory Value",
      value: inventoryValue,
      description: "Current stock on hand",
      icon: Boxes,
      accent: "amber",
      money: true,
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

export default ReportStats;
