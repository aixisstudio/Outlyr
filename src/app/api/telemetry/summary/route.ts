import { NextResponse } from "next/server";
import { readTelemetrySummary, telemetryAdminAuthorized } from "@/lib/server/telemetry";

export async function GET(request: Request) {
  const authorization = request.headers.get("authorization");
  const token = authorization?.startsWith("Bearer ") ? authorization.slice(7) : request.headers.get("x-telemetry-admin-token");
  if (!telemetryAdminAuthorized(token)) {
    return NextResponse.json({ ok: false, error: "Telemetry admin token required" }, { status: 401 });
  }
  return NextResponse.json(await readTelemetrySummary(), {
    headers: { "cache-control": "no-store" },
  });
}
