import { ArrowDownRight, ArrowUpRight, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatCompactCurrency } from "@/lib/format";

type Accent = "violet" | "sky" | "emerald" | "amber";

interface StatCardProps {
  title: string;
  value: number | string;
  description?: string;
  icon: LucideIcon;
  trend?: number;
  positive?: boolean;
  money?: boolean;
  accent?: Accent;
  delay?: number;
}

const accents: Record<Accent, { icon: string; glow: string }> = {
  violet: {
    icon: "bg-primary/10 text-primary ring-primary/15",
    glow: "bg-primary/25",
  },
  sky: {
    icon: "bg-sky-500/10 text-sky-600 ring-sky-500/15 dark:text-sky-400",
    glow: "bg-sky-500/25",
  },
  emerald: {
    icon: "bg-emerald-500/10 text-emerald-600 ring-emerald-500/15 dark:text-emerald-400",
    glow: "bg-emerald-500/25",
  },
  amber: {
    icon: "bg-amber-500/10 text-amber-600 ring-amber-500/15 dark:text-amber-400",
    glow: "bg-amber-500/25",
  },
};

const StatCard = ({
  title,
  value,
  description,
  icon: Icon,
  trend,
  positive,
  money = false,
  accent = "violet",
  delay = 0,
}: StatCardProps) => {
  const display =
    typeof value === "number"
      ? money
        ? formatCompactCurrency(value)
        : new Intl.NumberFormat("en-US").format(value)
      : value;

  const isFavorable =
    positive ?? (typeof trend === "number" ? trend >= 0 : true);
  const accentStyles = accents[accent];

  return (
    <div
      style={{ animationDelay: `${delay}ms` }}
      className="animate-fade-up group relative overflow-hidden rounded-xl border border-border/70 bg-card p-4 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-primary/5"
    >
      <div
        className={cn(
          "pointer-events-none absolute -right-8 -top-8 h-20 w-20 rounded-full opacity-0 blur-2xl transition-opacity duration-300 group-hover:opacity-100",
          accentStyles.glow,
        )}
      />

      <div className="flex items-start justify-between">
        <div
          className={cn(
            "flex h-9 w-9 items-center justify-center rounded-lg ring-1 ring-inset",
            accentStyles.icon,
          )}
        >
          <Icon className="h-[18px] w-[18px]" />
        </div>

        {typeof trend === "number" && (
          <span
            className={cn(
              "inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[11px] font-semibold",
              isFavorable
                ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                : "bg-rose-500/10 text-rose-600 dark:text-rose-400",
            )}
          >
            {isFavorable ? (
              <ArrowUpRight className="h-3 w-3" />
            ) : (
              <ArrowDownRight className="h-3 w-3" />
            )}
            {Math.abs(trend)}%
          </span>
        )}
      </div>

      <div className="mt-3">
        <p className="text-xs font-medium text-muted-foreground">{title}</p>
        <p className="mt-0.5 font-heading text-2xl font-bold tracking-tight text-foreground tabular-nums">
          {display}
        </p>
      </div>

      {description && (
        <p className="mt-1 text-[11px] text-muted-foreground">{description}</p>
      )}
    </div>
  );
};

export default StatCard;
