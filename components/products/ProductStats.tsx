import {
  Box,
  ChartNoAxesColumn,
  PackageCheck,
  type LucideIcon,
} from "lucide-react";
import StatCard from "@/components/dashboard/StatCard";

interface ProductStatsProps {
  totalProducts: number;
  totalCategories: number;
  activeProducts: number;
  categoriesLoading: boolean;
  categoriesError: string | null;
}

interface ProductStat {
  title: string;
  value: number | string;
  description: string;
  icon: LucideIcon;
  accent: "violet" | "sky" | "emerald";
}

const ProductStats = ({
  totalProducts,
  totalCategories,
  activeProducts,
  categoriesLoading,
  categoriesError,
}: ProductStatsProps) => {
  const productStats: ProductStat[] = [
    {
      title: "Total Products",
      value: totalProducts,
      description: "Across all categories",
      icon: Box,
      accent: "violet",
    },
    {
      title: "Categories",
      value: categoriesLoading ? "…" : totalCategories,
      description: categoriesError ?? "Distinct product types",
      icon: ChartNoAxesColumn,
      accent: "sky",
    },
    {
      title: "Active Products",
      value: activeProducts,
      description: "Currently in stock",
      icon: PackageCheck,
      accent: "emerald",
    },
  ];

  return (
    <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {productStats.map((stat, index) => (
        <StatCard key={stat.title} {...stat} delay={index * 70} />
      ))}
    </section>
  );
};

export default ProductStats;
