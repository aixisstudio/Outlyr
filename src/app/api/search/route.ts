import { NextResponse } from "next/server";
import {
  getDemoSearchResponse,
  getLiveSearchResponse,
  searchRequestSchema,
  YouTubeApiError,
} from "@/lib/server/youtube";

const API_KEY_PATTERN = /^[A-Za-z0-9_\-]{20,120}$/;

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = searchRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Invalid search request",
          issues: parsed.error.issues.map((issue) => ({
            path: issue.path.join("."),
            message: issue.message,
          })),
        },
        { status: 400 },
      );
    }

    const serverKey = process.env.YOUTUBE_API_KEY ?? process.env.GOOGLE_API_KEY;
    const headerKey = request.headers.get("x-youtube-api-key")?.trim();
    const apiKey = serverKey ?? (headerKey && API_KEY_PATTERN.test(headerKey) ? headerKey : undefined);

    if (!apiKey) {
      return NextResponse.json(getDemoSearchResponse(parsed.data.filters));
    }

    const response = await getLiveSearchResponse(parsed.data.filters, apiKey);
    return NextResponse.json(response);
  } catch (error) {
    if (error instanceof YouTubeApiError) {
      const status = error.status === 403 || error.status === 400 ? error.status : 502;
      return NextResponse.json(
        {
          error: error.message,
          reason: error.reason,
          hint:
            error.status === 403
              ? "Check that the YouTube Data API v3 is enabled and that the key has quota available."
              : "Try a narrower query or a fast scan.",
        },
        { status },
      );
    }
    return NextResponse.json(
      { error: "Outlyr could not complete this search" },
      { status: 500 },
    );
  }
}
