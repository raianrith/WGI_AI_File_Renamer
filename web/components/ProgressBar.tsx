"use client";

import { motion } from "framer-motion";
import { Loader2, CheckCircle2 } from "lucide-react";
import { formatDuration, formatCost } from "@/lib/utils";
import type { BatchProgress } from "@/lib/batch-processor";

interface ProgressBarProps {
  progress: BatchProgress;
  isProcessing: boolean;
}

export function ProgressBar({ progress, isProcessing }: ProgressBarProps) {
  const pct = progress.total > 0 ? (progress.completed / progress.total) * 100 : 0;

  if (!isProcessing && progress.completed === 0) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass p-5 sm:p-6 border-indigo-400/20"
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2.5">
          {isProcessing ? (
            <Loader2 className="w-5 h-5 text-indigo-400 animate-spin" />
          ) : (
            <CheckCircle2 className="w-5 h-5 text-emerald-400" />
          )}
          <div>
            <p className="text-sm font-semibold text-white/90">
              {isProcessing ? "Analyzing your images..." : "All done!"}
            </p>
            {isProcessing && progress.currentFile && (
              <p className="text-xs text-white/35 truncate max-w-[200px] sm:max-w-xs mt-0.5">
                {progress.currentFile}
              </p>
            )}
          </div>
        </div>
        <span className="text-sm font-mono text-white/50 tabular-nums">
          {progress.completed}/{progress.total}
        </span>
      </div>

      <div className="relative h-2.5 rounded-full bg-white/[0.06] overflow-hidden mb-3">
        <motion.div
          className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-indigo-500 via-violet-500 to-indigo-400"
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.4, ease: "easeOut" }}
        />
        {isProcessing && (
          <div
            className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
            style={{ animation: "shimmer 2s linear infinite", backgroundSize: "200% 100%" }}
          />
        )}
      </div>

      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-white/35">
        {isProcessing && progress.estimatedRemaining > 0 && (
          <span>~{formatDuration(progress.estimatedRemaining)} left</span>
        )}
        {progress.elapsed > 0 && <span>{formatDuration(progress.elapsed / 1000)} elapsed</span>}
        <span>{formatCost(progress.cost)} spent</span>
      </div>
    </motion.div>
  );
}
