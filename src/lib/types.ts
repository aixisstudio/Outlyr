export type VideoFormat = "short" | "long";
export type FormatFilter = "all" | VideoFormat;
export type ScanDepth = "fast" | "deep";
export type BaselineKind = "channel-median" | "subscriber-proxy";
export type SortKey =
  | "outlyrScore"
  | "multiplier"
  | "viewsPerHour"
  | "engagementRate"
  | "views"
  | "publishedAt"
  | "confidence";

export interface SearchFilters {
  query: string;
  format: FormatFilter;
  subscriberMin: number;
  subscriberMax: number;
  minViews: number;
  minMultiplier: number;
  minEngagementRate: number;
  maxAgeDays: number;
  durationMinSeconds: number;
  durationMaxSeconds: number;
  language: string;
  region: string;
  exactOnly: boolean;
  scanDepth: ScanDepth;
  sort: SortKey;
}

export interface ChannelInfo {
  id: string;
  title: string;
  url: string;
  subscriberCount: number;
  thumbnailUrl?: string;
}

export interface BaselineStats {
  kind: BaselineKind;
  medianViews: number;
  sampleSize: number;
  comparableSampleSize: number;
  views: number[];
}

export interface RawVideo {
  id: string;
  title: string;
  description?: string;
  url: string;
  publishedAt: string;
  durationSeconds: number;
  views: number;
  likes: number;
  comments: number;
  thumbnailUrl?: string;
  language?: string;
  topics: string[];
  channel: ChannelInfo;
  baseline: BaselineStats;
}

export interface ScoreComponents {
  multiplier: number;
  momentum: number;
  engagement: number;
  recency: number;
  leverage: number;
}

export interface VideoMetrics {
  multiplier: number;
  robustZ: number | null;
  viewsPerHour: number;
  engagementRate: number;
  viewsPerSubscriber: number;
  ageDays: number;
  componentScores: ScoreComponents;
  outlyrScore: number;
  confidence: number;
}

export interface VideoAnalysis extends RawVideo {
  format: VideoFormat;
  metrics: VideoMetrics;
  evidence: string[];
  risks: string[];
  titleSignals: string[];
  adaptation: string[];
}

export interface SearchMeta {
  query: string;
  generatedAt: string;
  total: number;
  scannedVideos: number;
  scannedChannels: number;
  exactBaselines: number;
  estimatedBaselines: number;
  cacheHit: boolean;
  quota: {
    searchCalls: number;
    videoCalls: number;
    channelCalls: number;
    playlistCalls: number;
    estimatedUnits: number;
  };
  warnings: string[];
}

export interface SearchResponse {
  mode: "demo" | "live";
  items: VideoAnalysis[];
  meta: SearchMeta;
}

export interface UploadReference {
  id: string;
  views: number;
  durationSeconds: number;
  publishedAt: string;
}
