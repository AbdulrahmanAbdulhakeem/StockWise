import { BarChart3 } from "lucide-react";

const ReportsHeader = () => {
  return (
    <div className="space-y-1">
      <div className="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-card px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground shadow-sm">
        <BarChart3 className="h-3 w-3 text-primary" />
        Analytics
      </div>
      <h1 className="font-heading text-xl font-bold tracking-tight text-foreground sm:text-2xl">
        Reports
      </h1>
      <p className="text-xs text-muted-foreground">
        Revenue, sales and inventory performance at a glance.
      </p>
    </div>
  );
};

export default ReportsHeader;
