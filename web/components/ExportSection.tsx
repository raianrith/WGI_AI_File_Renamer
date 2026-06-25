"use client";

import { useState } from "react";
import { Download, FileSpreadsheet, AlertCircle, Package } from "lucide-react";
import type { FileItem } from "@/lib/types";
import { createZip, validateForExport, createCsvMapping } from "@/lib/zip-export";
import { SectionCard } from "./SectionCard";

interface ExportSectionProps {
  files: FileItem[];
}

export function ExportSection({ files }: ExportSectionProps) {
  const [isExporting, setIsExporting] = useState(false);
  const { valid, errors } = validateForExport(files);
  const includedCount = files.filter((f) => f.include).length;

  const handleZipDownload = async () => {
    if (!valid) return;
    setIsExporting(true);
    try {
      const blob = await createZip(files);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `weidert_renamed_${new Date().toISOString().slice(0, 10)}.zip`;
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setIsExporting(false);
    }
  };

  const handleCsvDownload = () => {
    const csv = createCsvMapping(files);
    if (!csv) return;
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "weidert_filename_mapping.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <SectionCard
      title="Export"
      description="Download your renamed files as a ZIP archive"
      icon={Package}
      badge={`${includedCount} files`}
    >
      {!valid && errors.length > 0 && (
        <div className="flex items-start gap-2.5 text-sm text-red-300 bg-red-500/10 border border-red-400/20 rounded-xl px-4 py-3 mb-4">
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
          <div>{errors.join(" · ")}</div>
        </div>
      )}

      <div className="flex flex-col sm:flex-row gap-3">
        <button
          onClick={handleZipDownload}
          disabled={!valid || isExporting}
          className="btn-primary flex-1"
        >
          <Download className="w-5 h-5" />
          {isExporting ? "Creating ZIP..." : "Download renamed ZIP"}
        </button>

        <button
          onClick={handleCsvDownload}
          disabled={includedCount === 0}
          className="btn-secondary flex-1 sm:flex-none"
        >
          <FileSpreadsheet className="w-5 h-5" />
          CSV mapping
        </button>
      </div>
    </SectionCard>
  );
}
