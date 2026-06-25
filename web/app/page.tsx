"use client";

import { useState, useCallback, useRef, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, RotateCcw, AlertCircle, FolderOpen } from "lucide-react";
import { Header } from "@/components/Header";
import { WorkflowSteps } from "@/components/WorkflowSteps";
import { SettingsPanel } from "@/components/SettingsPanel";
import { FileUploader } from "@/components/FileUploader";
import { PreviewGrid } from "@/components/PreviewGrid";
import { ProgressBar } from "@/components/ProgressBar";
import { ReviewTable } from "@/components/ReviewTable";
import { ExportSection } from "@/components/ExportSection";
import { Footer } from "@/components/Footer";
import { SectionCard } from "@/components/SectionCard";
import { processFile } from "@/lib/image-utils";
import { processBatch, type BatchProgress } from "@/lib/batch-processor";
import { clearCache } from "@/lib/cache";
import { generateId } from "@/lib/utils";
import type { FileItem, Settings } from "@/lib/types";
import { DEFAULT_SETTINGS } from "@/lib/types";

const initialProgress: BatchProgress = {
  completed: 0,
  total: 0,
  currentFile: "",
  elapsed: 0,
  estimatedRemaining: 0,
  cost: 0,
};

export default function Home() {
  const [files, setFiles] = useState<FileItem[]>([]);
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [isLoading, setIsLoading] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingComplete, setProcessingComplete] = useState(false);
  const [progress, setProgress] = useState<BatchProgress>(initialProgress);
  const [apiError, setApiError] = useState<string | null>(null);
  const abortRef = useRef(false);

  const currentStep = useMemo(() => {
    if (processingComplete) return "export" as const;
    if (isProcessing || files.length > 0) return "analyze" as const;
    return "upload" as const;
  }, [files.length, isProcessing, processingComplete]);

  const handleFilesSelected = useCallback(async (newFiles: File[]) => {
    setIsLoading(true);
    setProcessingComplete(false);
    setApiError(null);

    const BATCH = 10;

    for (let i = 0; i < newFiles.length; i += BATCH) {
      const batch = newFiles.slice(i, i + BATCH);
      const results = await Promise.allSettled(
        batch.map(async (file) => {
          const processed = await processFile(file);
          return {
            id: generateId(),
            originalName: file.name,
            extension: processed.extension,
            originalFormat: processed.originalFormat,
            outputFormat: processed.outputFormat,
            thumbnailUrl: processed.thumbnailUrl,
            originalBlob: file,
            processedBlob: processed.processedBlob,
            newName: "",
            confidence: 0,
            tags: [],
            reasons: "",
            exifDate: null,
            latency: 0,
            include: true,
            status: "pending" as const,
          };
        })
      );

      const batchItems: FileItem[] = [];
      for (const result of results) {
        if (result.status === "fulfilled") batchItems.push(result.value);
        else console.error("Failed to process file:", result.reason);
      }

      setFiles((prev) => [...prev, ...batchItems]);
    }

    setIsLoading(false);
  }, []);

  const handleUpdate = useCallback((id: string, updates: Partial<FileItem>) => {
    setFiles((prev) => prev.map((f) => (f.id === id ? { ...f, ...updates } : f)));
  }, []);

  const handleBulkUpdate = useCallback(
    (updates: { id: string; changes: Partial<FileItem> }[]) => {
      setFiles((prev) => {
        const map = new Map(updates.map((u) => [u.id, u.changes]));
        return prev.map((f) => (map.has(f.id) ? { ...f, ...map.get(f.id) } : f));
      });
    },
    []
  );

  const handleProcess = useCallback(async () => {
    if (!files.length || isProcessing) return;

    abortRef.current = false;
    setIsProcessing(true);
    setProcessingComplete(false);
    setApiError(null);
    setProgress({ ...initialProgress, total: files.length });

    const resetFiles = files.map((f) => ({
      ...f,
      status: "pending" as const,
      newName: "",
      confidence: 0,
      tags: [],
      reasons: "",
    }));
    setFiles(resetFiles);

    try {
      const updated = await processBatch(resetFiles, settings, setProgress, handleUpdate);
      setFiles(updated);

      const failed = updated.filter((f) => f.status === "error");
      if (failed.length === updated.length) {
        setApiError(
          failed[0]?.error ?? "All images failed. Check your GEMINI_API_KEY in web/.env.local"
        );
      } else if (failed.length > 0) {
        setApiError(`${failed.length} of ${updated.length} images couldn't be analyzed`);
      }

      setProcessingComplete(true);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Something went wrong";
      setApiError(message);
    } finally {
      setIsProcessing(false);
    }
  }, [files, settings, isProcessing, handleUpdate]);

  const handleReset = useCallback(() => {
    files.forEach((f) => URL.revokeObjectURL(f.thumbnailUrl));
    setFiles([]);
    setProcessingComplete(false);
    setProgress(initialProgress);
    setApiError(null);
    clearCache();
  }, [files]);

  return (
    <main className="min-h-screen pb-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 md:py-10">
        <Header />
        <WorkflowSteps current={currentStep} />

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-5 mb-6">
          <div className="lg:col-span-3 space-y-5">
            <SectionCard
              title="Upload files"
              description="Drag and drop or browse to add images"
              icon={FolderOpen}
            >
              <FileUploader
                onFilesSelected={handleFilesSelected}
                disabled={isProcessing}
                fileCount={files.length}
                isLoading={isLoading}
              />
            </SectionCard>

            {files.length > 0 && <PreviewGrid files={files} />}
          </div>

          <div className="lg:col-span-2">
            <SettingsPanel
              settings={settings}
              onChange={setSettings}
              fileCount={files.length}
              disabled={isProcessing}
            />
          </div>
        </div>

        <AnimatePresence>
          {apiError && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="mb-5 flex items-start gap-3 text-sm text-red-300 bg-red-500/10 border border-red-400/20 rounded-xl px-4 py-3.5"
            >
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
              <span>{apiError}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {(isProcessing || progress.completed > 0) && (
          <div className="mb-6">
            <ProgressBar progress={progress} isProcessing={isProcessing} />
          </div>
        )}

        {files.length > 0 && !processingComplete && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex justify-center mb-8"
          >
            <button
              onClick={handleProcess}
              disabled={isProcessing || isLoading}
              className="btn-primary text-base px-8 py-4"
            >
              <Sparkles className="w-5 h-5" />
              {isProcessing
                ? `Analyzing ${progress.completed}/${progress.total}...`
                : isLoading
                  ? "Loading files..."
                  : `Analyze ${files.length} file${files.length !== 1 ? "s" : ""} with AI`}
            </button>
          </motion.div>
        )}

        {processingComplete && files.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="space-y-5"
          >
            <ReviewTable files={files} onUpdate={handleUpdate} onBulkUpdate={handleBulkUpdate} />
            <ExportSection files={files} />

            <div className="flex justify-center pt-2">
              <button onClick={handleReset} className="btn-secondary">
                <RotateCcw className="w-4 h-4" />
                Start over
              </button>
            </div>
          </motion.div>
        )}

        <Footer />
      </div>
    </main>
  );
}
