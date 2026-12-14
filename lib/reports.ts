import { getSaleTotal } from "@/lib/sales";
import type { Sale } from "@/lib/types";

export type ReportRange = "today" | "7d" | "30d" | "custom";

export interface RangeBounds {
  start: string;
  end: string;
}

export interface DailyPoint {
  date: string;
  revenue: number;
  transactions: number;
}

const toISO = (date: Date) => date.toISOString().slice(0, 10);
const parseISO = (iso: string) => new Date(`${iso}T00:00:00Z`);

export const addDays = (iso: string, days: number) => {
  const date = parseISO(iso);
  date.setUTCDate(date.getUTCDate() + days);
  return toISO(date);
};

export const daysBetween = (start: string, end: string) =>
  Math.round(
    (parseISO(end).getTime() - parseISO(start).getTime()) / 86_400_000,
  ) + 1;

export const getRangeBounds = (
  range: ReportRange,
  today: string,
  customStart: string,
  customEnd: string,
): RangeBounds => {
  if (range === "today") return { start: today, end: today };
  if (range === "7d") return { start: addDays(today, -6), end: today };
  if (range === "30d") return { start: addDays(today, -29), end: today };

  const start = customStart || addDays(today, -6);
  const end = customEnd || today;

  return start <= end ? { start, end } : { start: end, end: start };
};

export const getPreviousBounds = (bounds: RangeBounds): RangeBounds => {
  const length = Math.max(daysBetween(bounds.start, bounds.end), 1);
  const end = addDays(bounds.start, -1);

  return { start: addDays(end, -(length - 1)), end };
};

export const filterSales = (sales: Sale[], bounds: RangeBounds) =>
  sales.filter((sale) => sale.date >= bounds.start && sale.date <= bounds.end);

export const getCompletedRevenue = (sales: Sale[]) =>
  sales
    .filter((sale) => sale.status === "Completed")
    .reduce((sum, sale) => sum + getSaleTotal(sale), 0);

export const getRevenueGrowth = (current: Sale[], previous: Sale[]) => {
  const currentRevenue = getCompletedRevenue(current);
  const previousRevenue = getCompletedRevenue(previous);

  if (previousRevenue === 0) return currentRevenue > 0 ? 100 : 0;

  return (
    Math.round(((currentRevenue - previousRevenue) / previousRevenue) * 1000) /
    10
  );
};

export const getDailySeries = (
  sales: Sale[],
  bounds: RangeBounds,
): DailyPoint[] => {
  const length = Math.max(daysBetween(bounds.start, bounds.end), 1);
  const points = new Map<string, DailyPoint>();

  for (let index = 0; index < length; index += 1) {
    const date = addDays(bounds.start, index);
    points.set(date, { date, revenue: 0, transactions: 0 });
  }

  sales.forEach((sale) => {
    const point = points.get(sale.date);
    if (!point) return;

    point.transactions += 1;

    if (sale.status === "Completed") {
      point.revenue += getSaleTotal(sale);
    }
  });

  return [...points.values()];
};
