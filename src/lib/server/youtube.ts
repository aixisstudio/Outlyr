import { z } from "zod";
import {
  analyzeVideos,
  buildChannelBaseline,
  classifyFormat,
  estimateBaseline,
  parseISO8601Duration,
} from "@/lib/scoring";
import { DEMO_RAW_VIDEOS } from "@/lib/demo-data";
import { applyFilters, sortVideos } from "@/lib/filters";
import type {
  RawVideo,
  SearchFilters,
  SearchMeta,
  SearchResponse,
  UploadReference,
} from "@/lib/types";
import { getCached, setCached } from "@/lib/server/cache";

const API_BASE = "https://www.googleapis.com/youtube/v3";
const SEARCH_TTL_MS = 12 * 60 * 1000;
const UPLOADS_TTL_MS = 6 * 60 * 60 * 1000;

export const searchRequestSchema = z.object({
  filters: z.object({
    query: z.string().trim().min(1).max(140),
    format: z.enum(["all", "short", "long"]),
    subscriberMin: z.number().min(0).max(1_000_000_000),
    subscriberMax: z.number().min(0).max(1_000_000_000),
    minViews: z.number().min(0).max(1_000_000_000),
    minMultiplier: z.number().min(0).max(100),
    minEngagementRate: z.number().min(0).max(100),
    maxAgeDays: z.number().min(0).max(3650),
    durationMinSeconds: z.number().min(0).max(24 * 3600),
    durationMaxSeconds: z.number().min(0).max(24 * 3600),
    language: z.string().max(12),
    region: z.string().max(8),
    exactOnly: z.boolean(),
    scanDepth: z.enum(["fast", "deep"]),
    sort: z.enum([
      "outlyrScore",
      "multiplier",
      "viewsPerHour",
      "engagementRate",
      "views",
      "publishedAt",
      "confidence",
    ]),
  }),
});

export class YouTubeApiError extends Error {
  status: number;
  reason?: string;

  constructor(message: string, status = 502, reason?: string) {
    super(message);
    this.name = "YouTubeApiError";
    this.status = status;
    this.reason = reason;
  }
}

type QuotaCounter = SearchMeta["quota"];

type YouTubeListResponse<T> = {
  items?: T[];
  nextPageToken?: string;
  error?: {
    code?: number;
    message?: string;
    errors?: Array<{ reason?: string; message?: string }>;
  };
};

type SearchItem = {
  id?: { videoId?: string };
};

type VideoItem = {
  id?: string;
  snippet?: {
    title?: string;
    description?: string;
    publishedAt?: string;
    channelId?: string;
    channelTitle?: string;
    thumbnails?: Record<string, { url?: string }>;
    defaultLanguage?: string;
    tags?: string[];
  };
  statistics?: {
    viewCount?: string;
    likeCount?: string;
    commentCount?: string;
  };
  contentDetails?: {
    duration?: string;
  };
};

type ChannelItem = {
  id?: string;
  snippet?: {
    title?: string;
    thumbnails?: Record<string, { url?: string }>;
  };
  statistics?: {
    subscriberCount?: string;
  };
  contentDetails?: {
    relatedPlaylists?: {
      uploads?: string;
    };
  };
};

type PlaylistItem = {
  contentDetails?: {
    videoId?: string;
    videoPublishedAt?: string;
  };
};

function emptyQuota(): QuotaCounter {
  return {
    searchCalls: 0,
    videoCalls: 0,
    channelCalls: 0,
    playlistCalls: 0,
    estimatedUnits: 0,
  };
}

function finalizeQuota(quota: QuotaCounter): void {
  quota.estimatedUnits =
    quota.searchCalls * 100 +
    quota.videoCalls +
    quota.channelCalls +
    quota.playlistCalls;
}

async function fetchYouTube<T>(
  path: string,
  params: Record<string, string | number | undefined>,
  apiKey: string,
): Promise<YouTubeListResponse<T>> {
  const url = new URL(`${API_BASE}/${path}`);
  url.searchParams.set("key", apiKey);
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== "") url.searchParams.set(key, String(value));
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 14_000);
  let response: Response;
  try {
    response = await fetch(url, {
      signal: controller.signal,
      headers: { accept: "application/json" },
    });
  } catch (error) {
    throw new YouTubeApiError(
      error instanceof Error && error.name === "AbortError"
        ? "YouTube API timed out"
        : "YouTube API could not be reached",
    );
  } finally {
    clearTimeout(timeout);
  }

  const payload = (await response.json().catch(() => ({}))) as YouTubeListResponse<T>;
  if (!response.ok) {
    const reason = payload.error?.errors?.[0]?.reason;
    const message = payload.error?.message ?? `YouTube API returned ${response.status}`;
    throw new YouTubeApiError(message, response.status, reason);
  }
  return payload;
}

function chunks<T>(items: T[], size: number): T[][] {
  const output: T[][] = [];
  for (let index = 0; index < items.length; index += size) {
    output.push(items.slice(index, index + size));
  }
  return output;
}

async function mapLimit<T, R>(
  items: T[],
  limit: number,
  worker: (item: T) => Promise<R>,
): Promise<R[]> {
  const results: R[] = new Array(items.length);
  let cursor = 0;
  async function run(): Promise<void> {
    while (cursor < items.length) {
      const index = cursor;
      cursor += 1;
      results[index] = await worker(items[index]);
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, run));
  return results;
}

function numberOrZero(value?: string): number {
  const parsed = Number(value ?? 0);
  return Number.isFinite(parsed) ? parsed : 0;
}

function pickThumbnail(
  thumbnails?: Record<string, { url?: string }>,
  preferred = "medium",
): string | undefined {
  return (
    thumbnails?.[preferred]?.url ??
    thumbnails?.high?.url ??
    thumbnails?.medium?.url ??
    thumbnails?.default?.url
  );
}

function queryScore(video: RawVideo, query: string): number {
  const haystack = `${video.title} ${video.channel.title} ${video.topics.join(" ")}`.toLowerCase();
  const tokens = query
    .toLowerCase()
    .split(/[^a-z0-9à-ÿ]+/i)
    .filter((token) => token.length >= 2);
  if (tokens.length === 0) return 1;
  return tokens.reduce((score, token) => score + (haystack.includes(token) ? 1 : 0), 0);
}

export function getDemoSearchResponse(filters: SearchFilters): SearchResponse {
  const started = performance.now();
  const analyzed = analyzeVideos(DEMO_RAW_VIDEOS);
  const relevant = analyzed.filter((video) => queryScore(video, filters.query) > 0);
  const items = sortVideos(applyFilters(relevant, filters), filters.sort);
  const quota = emptyQuota();
  finalizeQuota(quota);
  const warnings = [
    "Demo mode uses synthetic labeled examples. Add a YouTube Data API key for live research.",
  ];
  if (performance.now() - started > 20) {
    warnings.push("Demo scoring took longer than expected on this device.");
  }
  return {
    mode: "demo",
    items,
    meta: {
      query: filters.query,
      generatedAt: new Date().toISOString(),
      total: items.length,
      scannedVideos: analyzed.length,
      scannedChannels: new Set(analyzed.map((video) => video.channel.id)).size,
      exactBaselines: items.filter((video) => video.baseline.kind === "channel-median").length,
      estimatedBaselines: items.filter((video) => video.baseline.kind === "subscriber-proxy").length,
      cacheHit: false,
      quota,
      warnings,
    },
  };
}

async function searchVideoIds(
  filters: SearchFilters,
  apiKey: string,
  quota: QuotaCounter,
): Promise<string[]> {
  const maxResults = filters.scanDepth === "deep" ? 50 : 30;
  const orders = filters.scanDepth === "deep" ? ["viewCount", "date"] : ["viewCount"];
  const publishedAfter =
    filters.maxAgeDays > 0
      ? new Date(Date.now() - filters.maxAgeDays * 24 * 60 * 60 * 1000).toISOString()
      : undefined;
  const ids = new Set<string>();

  for (const order of orders) {
    const payload = await fetchYouTube<SearchItem>(
      "search",
      {
        part: "snippet",
        q: filters.query,
        type: "video",
        maxResults,
        order,
        publishedAfter,
        relevanceLanguage: filters.language === "any" ? undefined : filters.language,
        regionCode: filters.region === "any" ? undefined : filters.region,
        videoEmbeddable: "true",
        safeSearch: "none",
      },
      apiKey,
    );
    quota.searchCalls += 1;
    for (const item of payload.items ?? []) {
      if (item.id?.videoId) ids.add(item.id.videoId);
    }
  }
  return [...ids];
}

async function getVideoDetails(
  ids: string[],
  apiKey: string,
  quota: QuotaCounter,
): Promise<VideoItem[]> {
  const output: VideoItem[] = [];
  for (const group of chunks(ids, 50)) {
    const payload = await fetchYouTube<VideoItem>(
      "videos",
      {
        part: "snippet,statistics,contentDetails",
        id: group.join(","),
        maxResults: 50,
      },
      apiKey,
    );
    quota.videoCalls += 1;
    output.push(...(payload.items ?? []));
  }
  return output;
}

async function getChannelDetails(
  ids: string[],
  apiKey: string,
  quota: QuotaCounter,
): Promise<Map<string, ChannelItem>> {
  const output = new Map<string, ChannelItem>();
  for (const group of chunks(ids, 50)) {
    const payload = await fetchYouTube<ChannelItem>(
      "channels",
      {
        part: "snippet,statistics,contentDetails",
        id: group.join(","),
        maxResults: 50,
      },
      apiKey,
    );
    quota.channelCalls += 1;
    for (const item of payload.items ?? []) {
      if (item.id) output.set(item.id, item);
    }
  }
  return output;
}

async function getUploadsForChannel(
  channelId: string,
  uploadsPlaylistId: string | undefined,
  apiKey: string,
  quota: QuotaCounter,
): Promise<UploadReference[]> {
  if (!uploadsPlaylistId) return [];
  const cacheKey = `uploads:${channelId}`;
  const cached = getCached<UploadReference[]>(cacheKey);
  if (cached) return cached;

  const playlistPayload = await fetchYouTube<PlaylistItem>(
    "playlistItems",
    {
      part: "contentDetails",
      playlistId: uploadsPlaylistId,
      maxResults: 30,
    },
    apiKey,
  );
  quota.playlistCalls += 1;
  const playlistItems = playlistPayload.items ?? [];
  const ids = playlistItems
    .map((item) => item.contentDetails?.videoId)
    .filter((id): id is string => Boolean(id));
  const publishDates = new Map(
    playlistItems.map((item) => [
      item.contentDetails?.videoId,
      item.contentDetails?.videoPublishedAt,
    ]),
  );
  if (ids.length === 0) {
    setCached(cacheKey, [], UPLOADS_TTL_MS);
    return [];
  }

  const details = await getVideoDetails(ids, apiKey, quota);
  const uploads = details
    .map((item) => ({
      id: item.id ?? "",
      views: numberOrZero(item.statistics?.viewCount),
      durationSeconds: parseISO8601Duration(item.contentDetails?.duration ?? "PT0S"),
      publishedAt:
        item.snippet?.publishedAt ??
        publishDates.get(item.id) ??
        new Date().toISOString(),
    }))
    .filter((item) => item.id && item.durationSeconds > 0);
  setCached(cacheKey, uploads, UPLOADS_TTL_MS);
  return uploads;
}

function videoToRaw(
  item: VideoItem,
  channel: ChannelItem | undefined,
): RawVideo | null {
  const id = item.id;
  const channelId = item.snippet?.channelId;
  const title = item.snippet?.title;
  const durationSeconds = parseISO8601Duration(item.contentDetails?.duration ?? "PT0S");
  if (!id || !channelId || !title || durationSeconds <= 0) return null;
  const subscriberCount = numberOrZero(channel?.statistics?.subscriberCount);
  const format = classifyFormat(durationSeconds);
  return {
    id,
    title,
    description: item.snippet?.description,
    url: `https://www.youtube.com/watch?v=${id}`,
    publishedAt: item.snippet?.publishedAt ?? new Date().toISOString(),
    durationSeconds,
    views: numberOrZero(item.statistics?.viewCount),
    likes: numberOrZero(item.statistics?.likeCount),
    comments: numberOrZero(item.statistics?.commentCount),
    thumbnailUrl: pickThumbnail(item.snippet?.thumbnails, "high"),
    language: item.snippet?.defaultLanguage,
    topics: item.snippet?.tags?.slice(0, 4) ?? [],
    channel: {
      id: channelId,
      title: item.snippet?.channelTitle ?? channel?.snippet?.title ?? "Unknown channel",
      url: `https://www.youtube.com/channel/${channelId}`,
      subscriberCount,
      thumbnailUrl: pickThumbnail(channel?.snippet?.thumbnails),
    },
    baseline: estimateBaseline(subscriberCount, format),
  };
}


export function baselinePriority(video: RawVideo, now = new Date()): number {
  const baselineViews = Math.max(1, video.baseline.medianViews);
  const proxyMultiplier = video.views / baselineViews;
  const liftSignal = Math.log2(proxyMultiplier + 1);
  const subscribers = video.channel.subscriberCount;
  const smallChannelBoost = subscribers < 25_000 ? 1.35 : subscribers < 100_000 ? 1.15 : 1;
  const ageDays = Math.max(0, (now.getTime() - new Date(video.publishedAt).getTime()) / 86_400_000);
  const freshnessBoost = ageDays <= 30 ? 1.2 : ageDays <= 90 ? 1.1 : 1;
  return liftSignal * smallChannelBoost * freshnessBoost;
}

async function hydrateBaselines(
  rawVideos: RawVideo[],
  channels: Map<string, ChannelItem>,
  apiKey: string,
  quota: QuotaCounter,
  deep: boolean,
): Promise<{ videos: RawVideo[]; exactCount: number }> {
  const bestVideoByChannel = new Map<string, RawVideo>();
  for (const video of rawVideos) {
    const current = bestVideoByChannel.get(video.channel.id);
    if (!current || baselinePriority(video) > baselinePriority(current)) {
      bestVideoByChannel.set(video.channel.id, video);
    }
  }
  const selectedChannels = [...bestVideoByChannel.values()]
    .sort((a, b) => baselinePriority(b) - baselinePriority(a))
    .slice(0, deep ? 24 : 10)
    .map((video) => video.channel.id);
  const selected = new Set(selectedChannels);

  const uploadsByChannel = new Map<string, UploadReference[]>();
  await mapLimit(selectedChannels, deep ? 5 : 4, async (channelId) => {
    const uploadsPlaylistId = channels.get(channelId)?.contentDetails?.relatedPlaylists?.uploads;
    const uploads = await getUploadsForChannel(channelId, uploadsPlaylistId, apiKey, quota);
    uploadsByChannel.set(channelId, uploads);
  });

  let exactCount = 0;
  const videos = rawVideos.map((video) => {
    if (!selected.has(video.channel.id)) return video;
    const uploads = uploadsByChannel.get(video.channel.id) ?? [];
    const baseline = buildChannelBaseline(uploads, video);
    if (baseline.comparableSampleSize < 3) return video;
    exactCount += 1;
    return { ...video, baseline };
  });
  return { videos, exactCount };
}

export async function getLiveSearchResponse(
  filters: SearchFilters,
  apiKey: string,
): Promise<SearchResponse> {
  const cacheInput = {
    q: filters.query.toLowerCase(),
    depth: filters.scanDepth,
    age: filters.maxAgeDays,
    language: filters.language,
    region: filters.region,
  };
  const cacheKey = `search:${JSON.stringify(cacheInput)}`;
  const cached = getCached<SearchResponse>(cacheKey);
  if (cached) {
    const cachedItems = sortVideos(applyFilters(cached.items, filters), filters.sort);
    return {
      ...cached,
      items: cachedItems,
      meta: {
        ...cached.meta,
        total: cachedItems.length,
        cacheHit: true,
        generatedAt: new Date().toISOString(),
      },
    };
  }

  const quota = emptyQuota();
  const warnings: string[] = [];
  const ids = await searchVideoIds(filters, apiKey, quota);
  if (ids.length === 0) {
    warnings.push("YouTube returned no videos for this query and time window.");
  }
  const details = await getVideoDetails(ids, apiKey, quota);
  const channelIds = [
    ...new Set(
      details
        .map((item) => item.snippet?.channelId)
        .filter((id): id is string => Boolean(id)),
    ),
  ];
  const channels = await getChannelDetails(channelIds, apiKey, quota);
  const preliminary = details
    .map((item) => videoToRaw(item, item.snippet?.channelId ? channels.get(item.snippet.channelId) : undefined))
    .filter((item): item is RawVideo => Boolean(item));

  const hydrated = await hydrateBaselines(
    preliminary,
    channels,
    apiKey,
    quota,
    filters.scanDepth === "deep",
  );
  const analyzed = analyzeVideos(hydrated.videos);
  const items = sortVideos(applyFilters(analyzed, filters), filters.sort);
  const exactInResults = items.filter((video) => video.baseline.kind === "channel-median").length;
  if (exactInResults === 0) {
    warnings.push("No channel median baseline could be computed in this scan. Scores use cautious subscriber proxies.");
  } else if (exactInResults < items.length / 2) {
    warnings.push("Some baselines are estimated. Use deep scan for stronger evidence.");
  }
  finalizeQuota(quota);

  const baseResponse: SearchResponse = {
    mode: "live",
    items: analyzed,
    meta: {
      query: filters.query,
      generatedAt: new Date().toISOString(),
      total: analyzed.length,
      scannedVideos: analyzed.length,
      scannedChannels: channelIds.length,
      exactBaselines: analyzed.filter((video) => video.baseline.kind === "channel-median").length,
      estimatedBaselines: analyzed.filter((video) => video.baseline.kind === "subscriber-proxy").length,
      cacheHit: false,
      quota,
      warnings,
    },
  };
  setCached(cacheKey, baseResponse, SEARCH_TTL_MS);
  return {
    ...baseResponse,
    items,
    meta: {
      ...baseResponse.meta,
      total: items.length,
      exactBaselines: exactInResults,
      estimatedBaselines: items.length - exactInResults,
    },
  };
}
