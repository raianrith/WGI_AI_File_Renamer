"use client";

import { Upload, Sparkles, Pencil, Download, Check } from "lucide-react";
import { cn } from "@/lib/utils";

type Step = "upload" | "analyze" | "review" | "export";

interface WorkflowStepsProps {
  current: Step;
}

const STEPS: { id: Step; label: string; icon: typeof Upload }[] = [
  { id: "upload", label: "Upload", icon: Upload },
  { id: "analyze", label: "Analyze", icon: Sparkles },
  { id: "review", label: "Review", icon: Pencil },
  { id: "export", label: "Export", icon: Download },
];

const ORDER: Step[] = ["upload", "analyze", "review", "export"];

export function WorkflowSteps({ current }: WorkflowStepsProps) {
  const currentIdx = ORDER.indexOf(current);

  return (
    <div className="flex items-center justify-center gap-0 mb-10 px-4">
      {STEPS.map((step, i) => {
        const Icon = step.icon;
        const isDone = i < currentIdx;
        const isActive = i === currentIdx;

        return (
          <div key={step.id} className="flex items-center">
            <div className="flex flex-col items-center gap-2">
              <div
                className={cn(
                  "w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-300",
                  isDone && "bg-indigo-500/20 text-indigo-300 border border-indigo-400/30",
                  isActive && "bg-gradient-to-br from-indigo-500 to-violet-500 text-white shadow-[0_0_20px_rgba(99,102,241,0.4)]",
                  !isDone && !isActive && "bg-white/[0.04] text-white/25 border border-white/[0.06]"
                )}
              >
                {isDone ? <Check className="w-4 h-4" /> : <Icon className="w-4 h-4" />}
              </div>
              <span
                className={cn(
                  "text-xs font-medium hidden sm:block",
                  isActive ? "text-white/90" : isDone ? "text-indigo-300/70" : "text-white/30"
                )}
              >
                {step.label}
              </span>
            </div>
            {i < STEPS.length - 1 && (
              <div
                className={cn(
                  "w-8 sm:w-16 h-px mx-2 sm:mx-3 mb-5 sm:mb-0 transition-colors duration-300",
                  i < currentIdx ? "bg-indigo-400/40" : "bg-white/[0.08]"
                )}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
