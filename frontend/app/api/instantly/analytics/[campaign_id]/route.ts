import { NextRequest, NextResponse } from "next/server";

/**
 * @deprecated This route is deprecated. Use /api/instantly/analytics/overview?id=<campaign_id>&start_date=<...>&end_date=<...> instead.
 * 
 * This route is kept for backward compatibility but will redirect to the new endpoint.
 */
export async function GET(
  request: NextRequest,
  { params }: { params: { campaign_id: string } }
) {
  // Redirect to new endpoint
  const { searchParams } = new URL(request.url);
  const start_date = searchParams.get("start_date");
  const end_date = searchParams.get("end_date");
  
  const newUrl = new URL("/api/instantly/analytics/overview", request.url);
  newUrl.searchParams.set("id", params.campaign_id);
  if (start_date) newUrl.searchParams.set("start_date", start_date);
  if (end_date) newUrl.searchParams.set("end_date", end_date);
  
  return NextResponse.redirect(newUrl.toString());
}
