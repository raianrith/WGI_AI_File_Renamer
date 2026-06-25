"use client";

import { useState } from "react";
import { Replace, Pencil, ArrowRight } from "lucide-react";
import type { FileItem } from "@/lib/types";
import { findAndReplace } from "@/lib/naming";
import { cn } from "@/lib/utils";
import { SectionCard } from "./SectionCard";

interface ReviewTableProps {
  files: FileItem[];
  onUpdate: (id: string, updates: Partial<FileItem>) => void;
  onBulkUpdate: (updates: { id: string; changes: Partial<FileItem> }[]) => void;
}

function ConfidenceBar({ value }: { value: number }) {
  const pct = Math.round(value * 100);
  const color =
    pct >= 70 ? "bg-emerald-500" : pct >= 40 ? "bg-amber-500" : "bg-red-400";

  return (
    <div className="flex items-center gap-2">
      <div className="w-12 h-1.5 rounded-full bg-white/10 overflow-hidden">
        <div className={cn("h-full rounded-full", color)} style={{ width: `${pct}%` }} />
      </div>
      <span className="text-xs font-mono text-white/40 tabular-nums w-7">{pct}%</span>
    </div>
  );
}

export function ReviewTable({ files, onUpdate, onBulkUpdate }: ReviewTableProps) {
  const [findText, setFindText] = useState("");
  const [replaceText, setReplaceText] = useState("");
  const [useRegex, setUseRegex] = useState(false);
  const [showBulkEdit, setShowBulkEdit] = useState(false);

  const handleFindReplace = () => {
    if (!findText) return;
    const baseNames = files.map((f) => f.newName.replace(f.extension, ""));
    const modified = findAndReplace(baseNames, findText, replaceText, useRegex);
    const updates = files.map((f, i) => ({
      id: f.id,
      changes: { newName: modified[i] + f.extension },
    }));
    onBulkUpdate(updates);
  };

  const toggleAll = (include: boolean) => {
    onBulkUpdate(files.map((f) => ({ id: f.id, changes: { include } })));
  };

  const includedCount = files.filter((f) => f.include).length;

  return (
    <SectionCard
      title="Review & edit"
      description="Check AI suggestions and tweak any filename before exporting"
      icon={Pencil}
      badge={`${includedCount}/${files.length} selected`}
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex gap-1">
            <button onClick={() => toggleAll(true)} className="btn-ghost">Select all</button>
            <button onClick={() => toggleAll(false)} className="btn-ghost">Deselect all</button>
          </div>
          <button
            onClick={() => setShowBulkEdit(!showBulkEdit)}
            className="btn-ghost text-indigo-300/70 hover:text-indigo-300"
          >
            <Replace className="w-3.5 h-3.5" />
            Find & replace
          </button>
        </div>

        {showBulkEdit && (
          <div className="flex flex-wrap gap-2 items-end p-3 rounded-xl bg-white/[0.03] border border-white/[0.06]">
            <div className="flex-1 min-w-[100px]">
              <span className="label-text">Find</span>
              <input
                className="input-field"
                value={findText}
                onChange={(e) => setFindText(e.target.value)}
                placeholder="text to find..."
              />
            </div>
            <div className="flex-1 min-w-[100px]">
              <span className="label-text">Replace with</span>
              <input
                className="input-field"
                value={replaceText}
                onChange={(e) => setReplaceText(e.target.value)}
                placeholder="replacement..."
              />
            </div>
            <label className="flex items-center gap-1.5 text-xs text-white/50 pb-2.5 px-1">
              <input type="checkbox" checked={useRegex} onChange={(e) => setUseRegex(e.target.checked)} className="accent-indigo-500 rounded" />
              Regex
            </label>
            <button onClick={handleFindReplace} className="btn-secondary text-sm py-2 mb-0">
              Apply to all
            </button>
          </div>
        )}

        <div className="rounded-xl border border-white/[0.06] overflow-hidden">
          <div className="overflow-x-auto scrollbar-thin max-h-[480px] overflow-y-auto">
            <table className="w-full text-sm">
              <thead className="sticky top-0 bg-void-50/95 backdrop-blur-md z-10">
                <tr className="text-left text-[11px] text-white/40 uppercase tracking-wider">
                  <th className="p-3 w-10" />
                  <th className="p-3 font-medium">Original</th>
                  <th className="p-3 font-medium w-6" />
                  <th className="p-3 font-medium">New name</th>
                  <th className="p-3 font-medium w-28">Confidence</th>
                </tr>
              </thead>
              <tbody>
                {files.map((file) => (
                  <tr
                    key={file.id}
                    className={cn(
                      "border-t border-white/[0.04] transition-colors hover:bg-white/[0.02]",
                      !file.include && "opacity-35",
                      file.status === "error" && "bg-red-500/[0.04]"
                    )}
                  >
                    <td className="p-3 align-middle">
                      <input
                        type="checkbox"
                        checked={file.include}
                        onChange={(e) => onUpdate(file.id, { include: e.target.checked })}
                        className="w-4 h-4 rounded accent-indigo-500"
                      />
                    </td>
                    <td className="p-3 align-top">
                      <div className="flex items-start gap-3 min-w-[180px]">
                        <img
                          src={file.thumbnailUrl}
                          alt={file.originalName}
                          className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl object-cover border border-white/[0.1] shrink-0 shadow-sm"
                        />
                        <span className="text-white/55 text-xs leading-snug pt-1 break-all" title={file.originalName}>
                          {file.originalName}
                        </span>
                      </div>
                    </td>
                    <td className="p-3 text-white/20">
                      <ArrowRight className="w-3.5 h-3.5" />
                    </td>
                    <td className="p-3">
                      <input
                        className="input-field font-mono text-xs py-2"
                        value={file.newName}
                        onChange={(e) => onUpdate(file.id, { newName: e.target.value })}
                      />
                    </td>
                    <td className="p-3">
                      {file.confidence > 0 ? (
                        <ConfidenceBar value={file.confidence} />
                      ) : (
                        <span className="text-xs text-white/25">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </SectionCard>
  );
}
