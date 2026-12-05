import { NextResponse } from "next/server";
import { recordTelemetryEvent, telemetryCountryFromHeaders, validateTelemetryEvent } from "@/lib/server/telemetry";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    body = null;
  }
  const event = validateTelemetryEvent(body);
  if (!event) {
    return NextResponse.json({ ok: false, error: "Invalid telemetry event" }, { status: 400 });
  }
  await recordTelemetryEvent(event, { country: telemetryCountryFromHeaders(request.headers) });
  return NextResponse.json({ ok: true }, { status: 202 });
}
