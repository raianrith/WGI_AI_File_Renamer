import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";

interface SectionCardProps {
  title: string;
  description?: string;
  icon?: LucideIcon;
  badge?: string | number;
  children: React.ReactNode;
  className?: string;
}

export function SectionCard({ title, description, icon: Icon, badge, children, className }: SectionCardProps) {
  return (
    <section className={cn("glass p-5 sm:p-6", className)}>
      <div className="flex items-start justify-between gap-4 mb-5">
        <div className="flex items-start gap-3">
          {Icon && (
            <div className="w-9 h-9 rounded-xl bg-indigo-500/10 border border-indigo-400/20 flex items-center justify-center shrink-0 mt-0.5">
              <Icon className="w-4 h-4 text-indigo-300" />
            </div>
          )}
          <div>
            <h2 className="section-title">{title}</h2>
            {description && <p className="section-desc">{description}</p>}
          </div>
        </div>
        {badge !== undefined && (
          <span className="pill shrink-0">{badge}</span>
        )}
      </div>
      {children}
    </section>
  );
}
