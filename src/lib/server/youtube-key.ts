export type YouTubeKeyDiagnosticStatus =
  | "valid"
  | "invalid-format"
  | "invalid-key"
  | "api-disabled"
  | "restricted"
  | "quota-exceeded"
  | "upstream-error"
  | "network-error";

export interface YouTubeKeyDiagnostic {
  ok: boolean;
  status: YouTubeKeyDiagnosticStatus;
  title: string;
  message: string;
  hint: string;
  reason?: string;
}

const API_KEY_PATTERN = /^[A-Za-z0-9_-]{20,120}$/;
const VALIDATION_URL = "https://www.googleapis.com/youtube/v3/videos";

export function hasServerYouTubeKey(): boolean {
  return Boolean(process.env.YOUTUBE_API_KEY?.trim() || process.env.GOOGLE_API_KEY?.trim());
}

export function hasValidApiKeyShape(apiKey: string): boolean {
  return API_KEY_PATTERN.test(apiKey.trim());
}

export function classifyYouTubeKeyError(status: number, reason?: string): YouTubeKeyDiagnostic {
  const normalizedReason = reason?.toLowerCase() ?? "";

  if (normalizedReason.includes("quota") || normalizedReason.includes("dailylimit")) {
    return {
      ok: false,
      status: "quota-exceeded",
      title: "Quota exhausted",
      message: "The key is recognized, but its YouTube Data API quota is currently exhausted.",
      hint: "Wait for the daily quota reset or use another Google Cloud project. Outlyr caching reduces repeated scan costs.",
      reason,
    };
  }

  if (
    normalizedReason.includes("accessnotconfigured")
    || normalizedReason.includes("apinotenabled")
    || normalizedReason.includes("enable")
  ) {
    return {
      ok: false,
      status: "api-disabled",
      title: "YouTube API not enabled",
      message: "The key exists, but YouTube Data API v3 is not enabled for its Google Cloud project.",
      hint: "Open the API library in Google Cloud, enable YouTube Data API v3, then validate the key again.",
      reason,
    };
  }

  if (
    normalizedReason.includes("referer")
    || normalizedReason.includes("referrer")
    || normalizedReason.includes("origin")
    || normalizedReason.includes("ip")
    || normalizedReason.includes("blocked")
  ) {
    return {
      ok: false,
      status: "restricted",
      title: "Key restriction blocks validation",
      message: "Google Cloud recognized the key, but its application restrictions block this server-side validation call.",
      hint: "For a server key, remove browser referrer restrictions or add an IP restriction that includes your deployment. Keep the API restriction limited to YouTube Data API v3.",
      reason,
    };
  }

  if (status === 400 || status === 403) {
    return {
      ok: false,
      status: "invalid-key",
      title: "Key rejected",
      message: "Google Cloud rejected this API key.",
      hint: "Check for missing characters, confirm the key still exists and verify that it is restricted only as intended.",
      reason,
    };
  }

  return {
    ok: false,
    status: "upstream-error",
    title: "YouTube validation failed",
    message: `YouTube returned an unexpected ${status} response during validation.`,
    hint: "Try again in a moment. If the problem persists, inspect the key restrictions and API status in Google Cloud.",
    reason,
  };
}

function invalidFormatDiagnostic(): YouTubeKeyDiagnostic {
  return {
    ok: false,
    status: "invalid-format",
    title: "Key format incomplete",
    message: "This does not look like a complete YouTube Data API key.",
    hint: "Paste the full key without spaces. YouTube API keys are usually long alphanumeric strings with underscores or hyphens.",
  };
}

export async function validateYouTubeApiKey(apiKey: string): Promise<YouTubeKeyDiagnostic> {
  const trimmedKey = apiKey.trim();
  if (!hasValidApiKeyShape(trimmedKey)) return invalidFormatDiagnostic();

  const url = new URL(VALIDATION_URL);
  url.searchParams.set("part", "id");
  url.searchParams.set("chart", "mostPopular");
  url.searchParams.set("maxResults", "1");
  url.searchParams.set("regionCode", "US");
  url.searchParams.set("key", trimmedKey);

  try {
    const response = await fetch(url, {
      signal: AbortSignal.timeout(8_000),
      cache: "no-store",
    });

    if (response.ok) {
      return {
        ok: true,
        status: "valid",
        title: "Key validated",
        message: "YouTube Data API v3 accepted this key. The validation used a lightweight videos.list call.",
        hint: "Apply the key to start a live scan. Keep it private and restricted in Google Cloud.",
      };
    }

    let reason: string | undefined;
    try {
      const payload = await response.json() as {
        error?: { errors?: Array<{ reason?: string }>; message?: string };
      };
      reason = payload.error?.errors?.[0]?.reason;
    } catch {
      reason = undefined;
    }
    return classifyYouTubeKeyError(response.status, reason);
  } catch {
    return {
      ok: false,
      status: "network-error",
      title: "Validation unreachable",
      message: "Outlyr could not reach the YouTube validation endpoint.",
      hint: "Check the network connection or deployment egress rules, then try again.",
    };
  }
}
