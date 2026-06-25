export type CasingStyle = "kebab" | "snake" | "camel" | "title";

export type ModelName =
  | "gemini-2.5-flash"
  | "gemini-2.5-pro"
  | "gemini-2.0-flash"
  | "gemini-flash-latest"
  | "gemini-pro-latest";

export interface Settings {
  model: ModelName;
  maxLength: number;
  casing: CasingStyle;
  includeExifDate: boolean;
  confidenceThreshold: number;
  concurrency: number;
}

export interface AnalysisResult {
  proposed_filename: string;
  reasons: string;
  semantic_tags: string[];
  confidence: number;
}

export interface FileItem {
  id: string;
  originalName: string;
  extension: string;
  originalFormat: string;
  outputFormat: string;
  thumbnailUrl: string;
  originalBlob: Blob;
  processedBlob: Blob;
  newName: string;
  confidence: number;
  tags: string[];
  reasons: string;
  exifDate: string | null;
  latency: number;
  include: boolean;
  status: "pending" | "processing" | "done" | "error" | "cached";
  error?: string;
}

export const DEFAULT_SETTINGS: Settings = {
  model: "gemini-2.5-flash",
  maxLength: 60,
  casing: "kebab",
  includeExifDate: false,
  confidenceThreshold: 0.4,
  concurrency: 15,
};

export const SUPPORTED_EXTENSIONS = [
  "jpg", "jpeg", "png", "heic", "heif", "svg", "pdf", "gif", "webp", "bmp",
];

export const MODEL_COSTS: Record<ModelName, number> = {
  "gemini-2.5-flash": 0.0000075,
  "gemini-2.5-pro": 0.00025,
  "gemini-2.0-flash": 0.0000075,
  "gemini-flash-latest": 0.0000075,
  "gemini-pro-latest": 0.00025,
};

export const MODEL_TIMES: Record<ModelName, number> = {
  "gemini-2.5-flash": 1.5,
  "gemini-2.5-pro": 3.0,
  "gemini-2.0-flash": 1.5,
  "gemini-flash-latest": 1.5,
  "gemini-pro-latest": 3.0,
};
