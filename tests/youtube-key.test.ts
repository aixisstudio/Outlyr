import { describe, expect, it } from "vitest";
import {
  classifyYouTubeKeyError,
  hasValidApiKeyShape,
} from "@/lib/server/youtube-key";

describe("YouTube API key validation helpers", () => {
  it("accepts realistic API key shapes", () => {
    expect(hasValidApiKeyShape("AIzaSyA1234567890_bcdefgh")).toBe(true);
    expect(hasValidApiKeyShape("short")).toBe(false);
    expect(hasValidApiKeyShape("key with spaces is invalid")).toBe(false);
  });

  it("classifies disabled YouTube Data API errors", () => {
    const result = classifyYouTubeKeyError(403, "accessNotConfigured");
    expect(result.status).toBe("api-disabled");
    expect(result.hint).toContain("enable YouTube Data API v3");
  });

  it("classifies quota errors before generic forbidden errors", () => {
    const result = classifyYouTubeKeyError(403, "quotaExceeded");
    expect(result.status).toBe("quota-exceeded");
    expect(result.ok).toBe(false);
  });

  it("classifies application restriction errors", () => {
    const result = classifyYouTubeKeyError(403, "requestsFromRefererBlocked");
    expect(result.status).toBe("restricted");
  });

  it("classifies rejected keys as invalid", () => {
    const result = classifyYouTubeKeyError(400, "keyInvalid");
    expect(result.status).toBe("invalid-key");
  });

  it("keeps unexpected upstream responses explicit", () => {
    const result = classifyYouTubeKeyError(503, "backendError");
    expect(result.status).toBe("upstream-error");
    expect(result.message).toContain("503");
  });
});
