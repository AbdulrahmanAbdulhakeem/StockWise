import { NextResponse } from "next/server";
import { parseReportRange } from "@/lib/api";
import { getSalesReport } from "@/lib/report-service";

export async function GET(request: Request) {
  try {
    const businessId = process.env.DEV_BUSINESS_ID;

    if (!businessId) {
      return NextResponse.json(
        { message: "Business ID is not configured" },
        { status: 500 },
      );
    }

    const parsed = parseReportRange(new URL(request.url).searchParams);

    if (!parsed.ok) {
      return NextResponse.json({ message: parsed.message }, { status: 400 });
    }

    const report = await getSalesReport(businessId, parsed.range);

    return NextResponse.json({ data: report }, { status: 200 });
  } catch (error) {
    console.error("GET /api/reports/sales:", error);

    return NextResponse.json(
      { message: "Unable to retrieve sales report" },
      { status: 500 },
    );
  }
}
