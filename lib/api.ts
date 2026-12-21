const DATE_ONLY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const MAX_REPORT_RANGE_DAYS = 366;

export interface Pagination {
  page: number;
  limit: number;
  skip: number;
}

export const parsePagination = (
  searchParams: URLSearchParams,
  defaultLimit = 10,
): Pagination => {
  const page = Math.max(1, Number(searchParams.get("page")) || 1);
  const limit = Math.min(
    100,
    Math.max(1, Number(searchParams.get("limit")) || defaultLimit),
  );

  return { page, limit, skip: (page - 1) * limit };
};

export const parseDateParam = (
  value: string,
  endOfDay: boolean,
): Date | null => {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return null;
  }

  if (DATE_ONLY_PATTERN.test(value)) {
    if (endOfDay) {
      date.setUTCHours(23, 59, 59, 999);
    } else {
      date.setUTCHours(0, 0, 0, 0);
    }
  }

  return date;
};

export type OptionalDateRangeResult =
  | { ok: true; start?: Date; end?: Date }
  | { ok: false; message: string };

export const parseOptionalDateRange = (
  startDateParam: string | null,
  endDateParam: string | null,
): OptionalDateRangeResult => {
  let start: Date | undefined;
  let end: Date | undefined;

  if (startDateParam) {
    const parsed = parseDateParam(startDateParam, false);

    if (!parsed) {
      return { ok: false, message: "Invalid startDate" };
    }

    start = parsed;
  }

  if (endDateParam) {
    const parsed = parseDateParam(endDateParam, true);

    if (!parsed) {
      return { ok: false, message: "Invalid endDate" };
    }

    end = parsed;
  }

  if (start && end && start.getTime() > end.getTime()) {
    return { ok: false, message: "startDate must be before or equal to endDate" };
  }

  return { ok: true, start, end };
};

export interface ReportRangeResult {
  start: Date;
  end: Date;
  previousStart: Date;
  previousEnd: Date;
  startDate: string;
  endDate: string;
  previousStartDate: string;
  previousEndDate: string;
}

export type ParsedReportRange =
  | { ok: true; range: ReportRangeResult }
  | { ok: false; message: string };

const toISODate = (date: Date) => date.toISOString().slice(0, 10);

export const parseReportRange = (
  searchParams: URLSearchParams,
): ParsedReportRange => {
  const startParam = searchParams.get("startDate");
  const endParam = searchParams.get("endDate");

  const today = new Date();
  const defaultEnd = new Date(
    Date.UTC(
      today.getUTCFullYear(),
      today.getUTCMonth(),
      today.getUTCDate(),
      23,
      59,
      59,
      999,
    ),
  );
  const defaultStart = new Date(defaultEnd.getTime() - 29 * 86_400_000);
  defaultStart.setUTCHours(0, 0, 0, 0);

  let start = defaultStart;
  let end = defaultEnd;

  if (startParam) {
    const parsed = parseDateParam(startParam, false);
    if (!parsed) {
      return { ok: false, message: "Invalid startDate" };
    }
    start = parsed;
  }

  if (endParam) {
    const parsed = parseDateParam(endParam, true);
    if (!parsed) {
      return { ok: false, message: "Invalid endDate" };
    }
    end = parsed;
  }

  if (start.getTime() > end.getTime()) {
    return {
      ok: false,
      message: "startDate must be before or equal to endDate",
    };
  }

  const durationDays =
    Math.floor((end.getTime() - start.getTime()) / 86_400_000) + 1;

  if (durationDays > MAX_REPORT_RANGE_DAYS) {
    return {
      ok: false,
      message: `Date range cannot exceed ${MAX_REPORT_RANGE_DAYS} days`,
    };
  }

  const previousEnd = new Date(start.getTime() - 1);
  const previousStart = new Date(
    previousEnd.getTime() - (end.getTime() - start.getTime()),
  );

  return {
    ok: true,
    range: {
      start,
      end,
      previousStart,
      previousEnd,
      startDate: start.toISOString(),
      endDate: end.toISOString(),
      previousStartDate: toISODate(previousStart),
      previousEndDate: toISODate(previousEnd),
    },
  };
};

export const roundMoney = (value: number) =>
  Math.round((value + Number.EPSILON) * 100) / 100;

export const toNumber = (value: unknown): number => {
  if (typeof value === "number") return value;
  if (typeof value === "bigint") return Number(value);
  if (typeof value === "string") {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : 0;
  }
  if (value && typeof value === "object" && "toString" in value) {
    const parsed = Number(String(value));
    return Number.isFinite(parsed) ? parsed : 0;
  }
  return 0;
};

export const addDaysISO = (isoDate: string, days: number) => {
  const date = new Date(`${isoDate}T00:00:00.000Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
};

export const calculateGrowthPercent = (
  current: number,
  previous: number,
): number | null => {
  if (previous === 0) {
    return current === 0 ? 0 : null;
  }

  return Math.round(((current - previous) / previous) * 1000) / 10;
};
