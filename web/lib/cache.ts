import type { AnalysisResult, Settings } from "./types";

const cache = new Map<string, AnalysisResult>();

function settingsHash(settings: Settings): string {
  return `${settings.model}|${settings.casing}|${settings.maxLength}|${settings.confidenceThreshold}`;
}

export async function computeImageHash(blob: Blob): Promise<string> {
  const buffer = await blob.arrayBuffer();
  const hashBuffer = await crypto.subtle.digest("SHA-256", buffer);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export function getCacheKey(imageHash: string, settings: Settings): string {
  return `${imageHash}:${settingsHash(settings)}`;
}

export function getFromCache(imageHash: string, settings: Settings): AnalysisResult | null {
  return cache.get(getCacheKey(imageHash, settings)) ?? null;
}

export function setCache(imageHash: string, settings: Settings, result: AnalysisResult): void {
  cache.set(getCacheKey(imageHash, settings), result);
}

export function clearCache(): void {
  cache.clear();
}
