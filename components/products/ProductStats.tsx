import {
  Box,
  ChartNoAxesColumn,
  PackageCheck,
  type LucideIcon,
} from "lucide-react";
import StatCard from "@/components/dashboard/StatCard";

interface ProductStat {
  title: string;
  value: number;
  description: string;
  icon: LucideIcon;
  accent: "violet" | "sky" | "emerald";
}

const productStats: ProductStat[] = [
  {
    title: "Total Products",
    value: 248,
    description: "Across all categories",
    icon: Box,
    accent: "violet",
  },
  {
    title: "Categories",
    value: 12,
    description: "Distinct product types",
    icon: ChartNoAxesColumn,
    accent: "sky",
  },
  {
    title: "Active Products",
    value: 231,
    description: "Currently available",
    icon: PackageCheck,
    accent: "emerald",
  },
];

const ProductStats = () => {
  return (
    <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {productStats.map((stat, index) => (
        <StatCard key={stat.title} {...stat} delay={index * 70} />
      ))}
    </section>
  );
};

export default ProductStats;
