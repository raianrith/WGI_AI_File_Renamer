"use client";

import { SlidersHorizontal, Zap, Clock, DollarSign } from "lucide-react";
import type { Settings, ModelName, CasingStyle } from "@/lib/types";
import { MODEL_COSTS } from "@/lib/types";
import { SectionCard } from "./SectionCard";

interface SettingsPanelProps {
  settings: Settings;
  onChange: (settings: Settings) => void;
  fileCount: number;
  disabled?: boolean;
}

const MODELS: { value: ModelName; label: string; desc: string }[] = [
  { value: "gemini-2.5-flash", label: "Gemini 2.5 Flash", desc: "Fastest · recommended" },
  { value: "gemini-2.5-pro", label: "Gemini 2.5 Pro", desc: "Higher quality" },
  { value: "gemini-2.0-flash", label: "Gemini 2.0 Flash", desc: "Balanced" },
  { value: "gemini-flash-latest", label: "Flash Latest", desc: "Auto-updated" },
  { value: "gemini-pro-latest", label: "Pro Latest", desc: "Auto-updated pro" },
];

const CASINGS: { value: CasingStyle; label: string; example: string }[] = [
  { value: "kebab", label: "kebab-case", example: "my-cool-photo" },
  { value: "snake", label: "snake_case", example: "my_cool_photo" },
  { value: "camel", label: "camelCase", example: "myCoolPhoto" },
  { value: "title", label: "Title Case", example: "My Cool Photo" },
];

export function SettingsPanel({ settings, onChange, fileCount, disabled }: SettingsPanelProps) {
  const estCost = fileCount * (MODEL_COSTS[settings.model] ?? 0.00001);
  const estTime = fileCount > 0 ? Math.ceil(fileCount / settings.concurrency) * 1.5 : 0;
  const activeCasing = CASINGS.find((c) => c.value === settings.casing);

  return (
    <SectionCard
      title="Settings"
      description="Customize how your files get named"
      icon={SlidersHorizontal}
    >
      <div className="space-y-5">
        <label className="block">
          <span className="label-text">AI Model</span>
          <select
            className="select-field"
            value={settings.model}
            onChange={(e) => onChange({ ...settings, model: e.target.value as ModelName })}
            disabled={disabled}
          >
            {MODELS.map((m) => (
              <option key={m.value} value={m.value} className="bg-void-100">
                {m.label} — {m.desc}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className="label-text">Filename Style</span>
          <select
            className="select-field"
            value={settings.casing}
            onChange={(e) => onChange({ ...settings, casing: e.target.value as CasingStyle })}
            disabled={disabled}
          >
            {CASINGS.map((c) => (
              <option key={c.value} value={c.value} className="bg-void-100">
                {c.label}
              </option>
            ))}
          </select>
          {activeCasing && (
            <p className="text-xs text-white/30 mt-1.5 font-mono">
              e.g. {activeCasing.example}
            </p>
          )}
        </label>

        <div>
          <div className="flex justify-between items-center mb-1.5">
            <span className="label-text mb-0">Max filename length</span>
            <span className="text-xs font-mono text-indigo-300/70">{settings.maxLength} chars</span>
          </div>
          <input
            type="range"
            min={20}
            max={100}
            value={settings.maxLength}
            onChange={(e) => onChange({ ...settings, maxLength: Number(e.target.value) })}
            disabled={disabled}
            className="w-full h-1.5 rounded-full appearance-none bg-white/10 accent-indigo-500 cursor-pointer"
          />
        </div>

        <div>
          <div className="flex justify-between items-center mb-1.5">
            <span className="label-text mb-0">Parallel processing</span>
            <span className="text-xs font-mono text-indigo-300/70">{settings.concurrency} at once</span>
          </div>
          <input
            type="range"
            min={5}
            max={25}
            value={settings.concurrency}
            onChange={(e) => onChange({ ...settings, concurrency: Number(e.target.value) })}
            disabled={disabled}
            className="w-full h-1.5 rounded-full appearance-none bg-white/10 accent-violet-500 cursor-pointer"
          />
          <p className="text-xs text-white/25 mt-1.5">Higher = faster for large batches</p>
        </div>

        <label className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.03] border border-white/[0.06] cursor-pointer hover:bg-white/[0.05] transition-colors">
          <input
            type="checkbox"
            checked={settings.includeExifDate}
            onChange={(e) => onChange({ ...settings, includeExifDate: e.target.checked })}
            disabled={disabled}
            className="w-4 h-4 rounded accent-indigo-500"
          />
          <div>
            <span className="text-sm text-white/80">Add date prefix</span>
            <p className="text-xs text-white/35">Prepends YYYYMMDD_ from photo metadata</p>
          </div>
        </label>

        {fileCount > 0 && (
          <div className="grid grid-cols-3 gap-2 pt-4 border-t border-white/[0.06]">
            <div className="text-center p-3 rounded-xl bg-white/[0.03]">
              <Zap className="w-4 h-4 text-indigo-300 mx-auto mb-1" />
              <div className="text-lg font-semibold text-white/90">{fileCount}</div>
              <div className="text-[10px] text-white/35 uppercase tracking-wider">Files</div>
            </div>
            <div className="text-center p-3 rounded-xl bg-white/[0.03]">
              <DollarSign className="w-4 h-4 text-violet-300 mx-auto mb-1" />
              <div className="text-lg font-semibold text-white/90">${estCost.toFixed(4)}</div>
              <div className="text-[10px] text-white/35 uppercase tracking-wider">Est. cost</div>
            </div>
            <div className="text-center p-3 rounded-xl bg-white/[0.03]">
              <Clock className="w-4 h-4 text-sky-300 mx-auto mb-1" />
              <div className="text-lg font-semibold text-white/90">~{estTime}s</div>
              <div className="text-[10px] text-white/35 uppercase tracking-wider">Est. time</div>
            </div>
          </div>
        )}
      </div>
    </SectionCard>
  );
}
