import { NextResponse } from "next/server";
import { getInventoryReport } from "@/lib/report-service";

export async function GET() {
  try {
    const businessId = process.env.DEV_BUSINESS_ID;

    if (!businessId) {
      return NextResponse.json(
        { message: "Business ID is not configured" },
        { status: 500 },
      );
    }

    const report = await getInventoryReport(businessId);

    return NextResponse.json({ data: report }, { status: 200 });
  } catch (error) {
    console.error("GET /api/reports/inventory:", error);

    return NextResponse.json(
      { message: "Unable to retrieve inventory report" },
      { status: 500 },
    );
  }
}
