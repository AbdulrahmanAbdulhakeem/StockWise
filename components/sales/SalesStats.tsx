import {
  Banknote,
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
}

interface SalesStatsProps {
  summary: SalesSummary;
}

const SalesStats = ({ summary }: SalesStatsProps) => {
  const stats: Stat[] = [
    {
      title: "Total Revenue",
      value: summary.revenue,
      description: "From completed sales",
      icon: TrendingUp,
      accent: "emerald",
      money: true,
    },
    {
      title: "Transactions",
      value: summary.transactions,
      description: "All recorded orders",
      icon: ReceiptText,
      accent: "violet",
    },
    {
      title: "Avg Order Value",
      value: summary.averageOrderValue,
      description: "Per completed order",
      icon: ShoppingBag,
      accent: "sky",
      money: true,
    },
    {
      title: "Today's Sales",
      value: summary.todaySales,
      description: "Revenue today",
      icon: Banknote,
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

export default SalesStats;
