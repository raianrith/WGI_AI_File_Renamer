import { analyzeImage } from "./gemini";
import { computeImageHash, getFromCache, setCache } from "./cache";
import { extractExifDate } from "./exif";
import { blobToBase64 } from "./image-utils";
import {
  sanitizeFilename,
  applyCasing,
  addExifPrefix,
  ensureUniqueness,
} from "./naming";
import type { FileItem, Settings } from "./types";

export interface BatchProgress {
  completed: number;
  total: number;
  currentFile: string;
  elapsed: number;
  estimatedRemaining: number;
  cost: number;
}

type ProgressCallback = (progress: BatchProgress) => void;
type FileUpdateCallback = (id: string, updates: Partial<FileItem>) => void;

async function processOne(
  file: FileItem,
  settings: Settings,
  onUpdate: FileUpdateCallback
): Promise<FileItem> {
  onUpdate(file.id, { status: "processing" });

  try {
    const exifDate = await extractExifDate(file.processedBlob);
    const imageHash = await computeImageHash(file.processedBlob);
    const cached = getFromCache(imageHash, settings);

    let result;
    let latency = 0;

    if (cached) {
      result = cached;
      onUpdate(file.id, { status: "cached" });
    } else {
      const base64 = await blobToBase64(file.processedBlob);
      const mimeType = file.processedBlob.type || "image/jpeg";
      const response = await analyzeImage(base64, mimeType, settings.model);
      result = response.result;
      latency = response.latency;
      setCache(imageHash, settings, result);
    }

    let proposed = sanitizeFilename(result.proposed_filename, settings.maxLength);
    proposed = applyCasing(proposed, settings.casing);
    if (settings.includeExifDate && exifDate) {
      proposed = addExifPrefix(proposed, exifDate);
    }

    const updated: Partial<FileItem> = {
      newName: proposed + file.extension,
      confidence: result.confidence,
      tags: result.semantic_tags,
      reasons: result.reasons,
      exifDate,
      latency,
      status: "done",
    };
    onUpdate(file.id, updated);
    return { ...file, ...updated } as FileItem;
  } catch (err) {
    const error = err instanceof Error ? err.message : "Processing failed";
    const fallbackName = `error-${file.id.slice(0, 6)}${file.extension}`;
    const updates: Partial<FileItem> = {
      status: "error",
      error,
      newName: fallbackName,
      confidence: 0,
      reasons: error,
    };
    onUpdate(file.id, updates);
    return { ...file, ...updates } as FileItem;
  }
}

export async function processBatch(
  files: FileItem[],
  settings: Settings,
  onProgress: ProgressCallback,
  onUpdate: FileUpdateCallback
): Promise<FileItem[]> {
  const startTime = performance.now();
  const total = files.length;
  let completed = 0;
  const results: FileItem[] = new Array(total);
  const concurrency = settings.concurrency;

  const queue = [...files.entries()];
  const inFlight = new Set<Promise<void>>();

  const updateProgress = (currentFile: string) => {
    const elapsed = (performance.now() - startTime) / 1000;
    const avgPerFile = completed > 0 ? elapsed / completed : 2;
    const remaining = (total - completed) * avgPerFile;
    onProgress({
      completed,
      total,
      currentFile,
      elapsed,
      estimatedRemaining: remaining,
      cost: completed * 0.0000075,
    });
  };

  while (queue.length > 0 || inFlight.size > 0) {
    while (inFlight.size < concurrency && queue.length > 0) {
      const [index, file] = queue.shift()!;
      updateProgress(file.originalName);

      const promise = processOne(file, settings, onUpdate).then((result) => {
        results[index] = result;
        completed++;
        updateProgress(file.originalName);
        inFlight.delete(promise);
      });

      inFlight.add(promise);
    }

    if (inFlight.size > 0) {
      await Promise.race(inFlight);
    }
  }

  const baseNames = results.map((f) => f.newName.replace(f.extension, ""));
  const extensions = results.map((f) => f.extension);
  const uniqueNames = ensureUniqueness(baseNames, extensions);

  return results.map((f, i) => {
    const final = { ...f, newName: uniqueNames[i] };
    onUpdate(f.id, { newName: uniqueNames[i] });
    return final;
  });
}
