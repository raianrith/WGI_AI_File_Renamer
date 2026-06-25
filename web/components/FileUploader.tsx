"use client";

import { useCallback, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CloudUpload, X, AlertCircle, ImageIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { SUPPORTED_EXTENSIONS } from "@/lib/types";

interface FileUploaderProps {
  onFilesSelected: (files: File[]) => void;
  disabled?: boolean;
  fileCount: number;
  isLoading?: boolean;
}

const MAX_FILES = 200;
const MAX_SIZE_MB = 50;

const FORMATS = ["JPEG", "PNG", "HEIC", "SVG", "PDF", "WebP", "GIF"];

export function FileUploader({ onFilesSelected, disabled, fileCount, isLoading }: FileUploaderProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const validateFiles = useCallback(
    (fileList: FileList | File[]) => {
      const files = Array.from(fileList);
      const maxBytes = MAX_SIZE_MB * 1024 * 1024;
      const valid: File[] = [];
      const errors: string[] = [];

      for (const file of files) {
        const ext = file.name.toLowerCase().split(".").pop() ?? "";
        if (!SUPPORTED_EXTENSIONS.includes(ext)) {
          errors.push(`${file.name}: unsupported format`);
          continue;
        }
        if (file.size > maxBytes) {
          errors.push(`${file.name}: exceeds ${MAX_SIZE_MB}MB`);
          continue;
        }
        valid.push(file);
      }

      const total = fileCount + valid.length;
      if (total > MAX_FILES) {
        errors.push(`Maximum ${MAX_FILES} files allowed`);
        valid.splice(MAX_FILES - fileCount);
      }

      if (errors.length) setError(errors.slice(0, 3).join(" · "));
      else setError(null);

      return valid;
    },
    [fileCount]
  );

  const handleFiles = useCallback(
    (fileList: FileList | File[]) => {
      const valid = validateFiles(fileList);
      if (valid.length) onFilesSelected(valid);
    },
    [validateFiles, onFilesSelected]
  );

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      if (disabled) return;
      handleFiles(e.dataTransfer.files);
    },
    [disabled, handleFiles]
  );

  return (
    <div className="space-y-4">
      <div
        onDragOver={(e) => { e.preventDefault(); if (!disabled) setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={onDrop}
        onClick={() => !disabled && inputRef.current?.click()}
        className={cn(
          "relative rounded-2xl border-2 border-dashed p-8 sm:p-12 text-center cursor-pointer transition-all duration-300",
          isDragging
            ? "border-indigo-400/60 bg-indigo-500/[0.06] scale-[1.01]"
            : "border-white/[0.1] bg-white/[0.02] hover:border-indigo-400/30 hover:bg-white/[0.03]",
          disabled && "opacity-40 cursor-not-allowed",
          isLoading && "pointer-events-none"
        )}
      >
        <input
          ref={inputRef}
          type="file"
          multiple
          accept={SUPPORTED_EXTENSIONS.map((e) => `.${e}`).join(",")}
          className="hidden"
          onChange={(e) => e.target.files && handleFiles(e.target.files)}
          disabled={disabled}
        />

        <motion.div
          animate={isDragging ? { y: -4 } : { y: 0 }}
          className="flex flex-col items-center gap-5"
        >
          <div
            className={cn(
              "w-16 h-16 rounded-2xl flex items-center justify-center transition-all duration-300",
              isDragging
                ? "bg-indigo-500/20 shadow-[0_0_30px_rgba(99,102,241,0.3)]"
                : "bg-white/[0.05] border border-white/[0.08]"
            )}
          >
            <CloudUpload
              className={cn("w-7 h-7 transition-colors", isDragging ? "text-indigo-300" : "text-white/40")}
            />
          </div>

          <div>
            <p className="text-lg font-semibold text-white/85 mb-1">
              {isLoading ? "Loading your files..." : "Drop images here"}
            </p>
            <p className="text-sm text-white/40">
              or <span className="text-indigo-300/80 underline underline-offset-2">browse</span> from your computer
            </p>
          </div>

          <div className="flex flex-wrap justify-center gap-1.5">
            {FORMATS.map((f) => (
              <span key={f} className="pill">{f}</span>
            ))}
          </div>

          <p className="text-xs text-white/25">
            Up to {MAX_FILES} files · {MAX_SIZE_MB}MB each
          </p>
        </motion.div>
      </div>

      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="flex items-center gap-2.5 text-sm text-red-300 bg-red-500/10 border border-red-400/20 rounded-xl px-4 py-3"
          >
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span className="flex-1">{error}</span>
            <button onClick={(e) => { e.stopPropagation(); setError(null); }} className="text-red-300/60 hover:text-red-300">
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {fileCount > 0 && (
        <div className="flex items-center gap-2 text-sm text-indigo-300/70 bg-indigo-500/[0.08] border border-indigo-400/15 rounded-xl px-4 py-2.5">
          <ImageIcon className="w-4 h-4" />
          <span>
            <strong className="text-indigo-200">{fileCount}</strong> file{fileCount !== 1 ? "s" : ""} ready to rename
          </span>
        </div>
      )}
    </div>
  );
}
