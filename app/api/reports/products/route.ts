import { NextResponse } from "next/server";
import { parseReportRange } from "@/lib/api";
import { getProductsReport } from "@/lib/report-service";

export async function GET(request: Request) {
  try {
    const businessId = process.env.DEV_BUSINESS_ID;

    if (!businessId) {
      return NextResponse.json(
        { message: "Business ID is not configured" },
        { status: 500 },
      );
    }

    const { searchParams } = new URL(request.url);
    const parsed = parseReportRange(searchParams);

    if (!parsed.ok) {
      return NextResponse.json({ message: parsed.message }, { status: 400 });
    }

    const limit = Math.min(
      50,
      Math.max(1, Number(searchParams.get("limit")) || 10),
    );

    const report = await getProductsReport(businessId, parsed.range, limit);

    return NextResponse.json({ data: report }, { status: 200 });
  } catch (error) {
    console.error("GET /api/reports/products:", error);

    return NextResponse.json(
      { message: "Unable to retrieve products report" },
      { status: 500 },
    );
  }
}
