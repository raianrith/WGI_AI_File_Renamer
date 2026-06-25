"use client";

import { motion } from "framer-motion";
import { CheckCircle2, AlertTriangle, Loader2, Database, Images } from "lucide-react";
import type { FileItem } from "@/lib/types";
import { cn } from "@/lib/utils";
import { SectionCard } from "./SectionCard";

interface PreviewGridProps {
  files: FileItem[];
}

const statusConfig = {
  pending: { icon: null, color: "" },
  processing: { icon: Loader2, color: "text-indigo-400 animate-spin" },
  done: { icon: CheckCircle2, color: "text-emerald-400" },
  cached: { icon: Database, color: "text-violet-400" },
  error: { icon: AlertTriangle, color: "text-red-400" },
};

export function PreviewGrid({ files }: PreviewGridProps) {
  if (!files.length) return null;

  const show = files.slice(0, 12);
  const remaining = files.length - show.length;

  return (
    <SectionCard
      title="Preview"
      description="Thumbnails of your uploaded files"
      icon={Images}
      badge={files.length}
    >
      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2.5">
        {show.map((file, i) => {
          const cfg = statusConfig[file.status];
          const StatusIcon = cfg.icon;

          return (
            <motion.div
              key={file.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: Math.min(i * 0.02, 0.3) }}
              className="group rounded-xl overflow-hidden bg-white/[0.03] border border-white/[0.06] hover:border-white/[0.12] transition-all"
            >
              <div className="relative aspect-square">
                <img
                  src={file.thumbnailUrl}
                  alt={file.originalName}
                  className="w-full h-full object-cover"
                />
                {StatusIcon && (
                  <div className="absolute top-1.5 right-1.5 w-5 h-5 rounded-md bg-black/50 backdrop-blur-sm flex items-center justify-center">
                    <StatusIcon className={cn("w-3 h-3", cfg.color)} />
                  </div>
                )}
              </div>
              <div className="p-2">
                <p className="text-[11px] text-white/45 truncate" title={file.originalName}>
                  {file.originalName}
                </p>
                {file.newName && (
                  <p className="text-[11px] text-indigo-300/70 truncate font-mono mt-0.5" title={file.newName}>
                    {file.newName}
                  </p>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>

      {remaining > 0 && (
        <p className="text-xs text-white/30 text-center mt-3">
          +{remaining} more file{remaining !== 1 ? "s" : ""}
        </p>
      )}
    </SectionCard>
  );
}
