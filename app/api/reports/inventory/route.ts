import { NextResponse, connection } from "next/server";
import { getInventoryReport } from "@/lib/report-service";
import { getAuthenticatedBusiness, authError } from "@/lib/auth-guard";

export async function GET(request: Request) {
  try {
    // Opt out of build-time prerendering before accessing request headers.
    await connection();
    const context = await getAuthenticatedBusiness(request.headers);

    if ("error" in context && context.error) {
      return authError(context.error);
    }

    const businessId = context.businessId;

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
