"use client";

import { useState } from "react";
import { Box, CalendarDays, TriangleAlert } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const ranges = [
  { label: "Today", value: "today" },
  { label: "Last 7 days", value: "7d" },
  { label: "Last 30 days", value: "30d" },
  { label: "Last 90 days", value: "90d" },
];

interface InventoryOverviewProps {
  productCount: number;
  lowStockCount: number;
}

const InventoryOverview = ({
  productCount,
  lowStockCount,
}: InventoryOverviewProps) => {
  const [range, setRange] = useState("7d");

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div className="space-y-1">
        <div className="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-card px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground shadow-sm">
          <span className="relative flex h-1.5 w-1.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-75" />
            <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-500" />
          </span>
          Live inventory
        </div>
        <h1 className="font-heading text-xl font-bold tracking-tight text-foreground sm:text-2xl">
          Inventory
        </h1>
        <p className="text-xs text-muted-foreground">
          Track stock movement and manage your inventory.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div className="inline-flex items-center gap-1.5 rounded-lg border border-border/70 bg-card px-3 py-1.5 text-xs font-medium text-muted-foreground shadow-sm">
          <Box className="h-3.5 w-3.5 text-primary" />
          <span className="tabular-nums">{productCount}</span> products
        </div>

        {lowStockCount > 0 && (
          <div className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/20 bg-amber-500/10 px-3 py-1.5 text-xs font-medium text-amber-600 dark:text-amber-400">
            <TriangleAlert className="h-3.5 w-3.5" />
            <span className="tabular-nums">{lowStockCount}</span> low stock
          </div>
        )}

        <Select
          items={ranges}
          value={range}
          onValueChange={(value) => setRange(String(value))}
        >
          <SelectTrigger className="w-40">
            <CalendarDays className="h-3.5 w-3.5 text-muted-foreground" />
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              {ranges.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      </div>
    </div>
  );
};

export default InventoryOverview;
