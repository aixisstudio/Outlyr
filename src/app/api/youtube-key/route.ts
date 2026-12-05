import { NextResponse } from "next/server";
import { z } from "zod";
import {
  hasServerYouTubeKey,
  validateYouTubeApiKey,
} from "@/lib/server/youtube-key";

const validationRequestSchema = z.object({
  apiKey: z.string().trim().min(1).max(160),
});

export async function GET() {
  return NextResponse.json({
    serverConfigured: hasServerYouTubeKey(),
  });
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    body = null;
  }

  const parsed = validationRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        status: "invalid-format",
        title: "Missing key",
        message: "Provide a YouTube Data API key to validate.",
        hint: "Paste the complete key, then run validation again.",
      },
      { status: 400 },
    );
  }

  return NextResponse.json(await validateYouTubeApiKey(parsed.data.apiKey));
}
